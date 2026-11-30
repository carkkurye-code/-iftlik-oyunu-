import {
  FARM_EXPANSION_TIERS,
  GAME_STATE_VERSION,
  LEGACY_STORAGE_KEY_V1,
  PROGRESSION_CONFIG,
  STORAGE_KEY,
} from '../economy/config';
import {
  createAnimalInstance,
  createEmptyRoster,
  createInitialGameState,
  createZeroRecord,
} from '../economy/engine';
import {
  AnimalId,
  AnimalInstance,
  BreedingOffspring,
  DeliProductId,
  FarmGameState,
  ProductId,
  UpgradeId,
} from '../types/game';

function sanitizeNumberRecord<T extends string>(
  raw: unknown,
  keys: T[],
  min: number = 0,
  max?: number,
): Record<T, number> {
  const rec = createZeroRecord(keys);
  if (typeof raw !== 'object' || raw === null) {
    return rec;
  }
  const obj = raw as Record<string, unknown>;
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'number' && Number.isFinite(val)) {
      const clamped = Math.max(min, val);
      rec[key] = max !== undefined ? Math.min(max, clamped) : clamped;
    } else {
      rec[key] = min;
    }
  }
  return rec;
}

function sanitizeRoster(
  rawRoster: unknown,
  counts: Record<AnimalId, number>,
  fallbackAcquiredAt: number,
): Record<AnimalId, AnimalInstance[]> {
  const roster = createEmptyRoster();
  const rawObj =
    typeof rawRoster === 'object' && rawRoster !== null
      ? (rawRoster as Record<string, unknown>)
      : {};

  for (const speciesId of Object.values(AnimalId)) {
    const targetCount = Math.max(0, Math.floor(counts[speciesId] || 0));
    const listRaw = Array.isArray(rawObj[speciesId]) ? (rawObj[speciesId] as unknown[]) : [];
    const cleaned: AnimalInstance[] = [];

    for (const item of listRaw) {
      if (typeof item === 'object' && item !== null) {
        const obj = item as Partial<AnimalInstance>;
        cleaned.push({
          id:
            typeof obj.id === 'string' && obj.id.length > 0
              ? obj.id
              : `${speciesId}-${fallbackAcquiredAt}-${cleaned.length}`,
          speciesId,
          level:
            typeof obj.level === 'number' && Number.isFinite(obj.level)
              ? Math.min(PROGRESSION_CONFIG.maxAnimalLevel, Math.max(1, Math.floor(obj.level)))
              : 1,
          acquiredAt:
            typeof obj.acquiredAt === 'number' && Number.isFinite(obj.acquiredAt)
              ? Math.min(fallbackAcquiredAt, obj.acquiredAt)
              : fallbackAcquiredAt,
        });
      }
    }

    if (cleaned.length < targetCount) {
      const missing = targetCount - cleaned.length;
      for (let i = 0; i < missing; i++) {
        cleaned.push(createAnimalInstance(speciesId, fallbackAcquiredAt, 1));
      }
    } else if (cleaned.length > targetCount) {
      cleaned.length = targetCount;
    }

    roster[speciesId] = cleaned;
  }

  return roster;
}

function sanitizeOffspring(raw: unknown, fallbackNow: number): BreedingOffspring[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const validSpecies = new Set(Object.values(AnimalId));
  const result: BreedingOffspring[] = [];
  for (const item of raw) {
    if (typeof item === 'object' && item !== null) {
      const o = item as Partial<BreedingOffspring>;
      if (typeof o.speciesId === 'string' && validSpecies.has(o.speciesId as AnimalId)) {
        result.push({
          id: typeof o.id === 'string' && o.id ? o.id : `off-${fallbackNow}-${result.length}`,
          speciesId: o.speciesId as AnimalId,
          startedAt:
            typeof o.startedAt === 'number' && Number.isFinite(o.startedAt)
              ? o.startedAt
              : fallbackNow,
          durationSeconds:
            typeof o.durationSeconds === 'number' && Number.isFinite(o.durationSeconds)
              ? Math.max(60, o.durationSeconds)
              : 3600,
          progress:
            typeof o.progress === 'number' && Number.isFinite(o.progress)
              ? Math.min(1, Math.max(0, o.progress))
              : 0,
          inheritedLevel:
            typeof o.inheritedLevel === 'number' && Number.isFinite(o.inheritedLevel)
              ? Math.min(PROGRESSION_CONFIG.maxAnimalLevel, Math.max(1, Math.floor(o.inheritedLevel)))
              : 1,
        });
      }
    }
  }
  return result;
}

/**
 * Kalıcı depolama adaptörü:
 * Hem v1 hem v2 kayıtlarını veri kaybı olmadan v3 yapısına aktarır.
 */
export function loadGameState(): FarmGameState {
  try {
    const rawV2 = window.localStorage.getItem(STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<FarmGameState>;
      if (
        typeof parsed === 'object' &&
        parsed !== null &&
        (parsed.version === 2 || parsed.version === GAME_STATE_VERSION) &&
        typeof parsed.gold === 'number' &&
        typeof parsed.feedStock === 'number'
      ) {
        const lastTickAt =
          typeof parsed.lastTickAt === 'number' && Number.isFinite(parsed.lastTickAt)
            ? parsed.lastTickAt
            : Date.now();

        const animals = sanitizeNumberRecord(parsed.animals, Object.values(AnimalId), 0);
        for (const k of Object.values(AnimalId)) {
          animals[k] = Math.floor(animals[k]);
        }

        const animalRoster = sanitizeRoster(parsed.animalRoster, animals, lastTickAt);
        for (const k of Object.values(AnimalId)) {
          animals[k] = animalRoster[k].length;
        }

        const products = sanitizeNumberRecord(parsed.products, Object.values(ProductId), 0);
        for (const k of Object.values(ProductId)) {
          products[k] = Math.floor(products[k]);
        }

        const qualityProducts = sanitizeNumberRecord(
          parsed.qualityProducts,
          Object.values(ProductId),
          0,
        );
        for (const k of Object.values(ProductId)) {
          qualityProducts[k] = Math.floor(qualityProducts[k]);
        }

        const deliStock = sanitizeNumberRecord(parsed.deliStock, Object.values(DeliProductId), 0);
        for (const k of Object.values(DeliProductId)) {
          deliStock[k] = Math.floor(deliStock[k]);
        }

        const qualityDeliStock = sanitizeNumberRecord(
          parsed.qualityDeliStock,
          Object.values(DeliProductId),
          0,
        );
        for (const k of Object.values(DeliProductId)) {
          qualityDeliStock[k] = Math.floor(qualityDeliStock[k]);
        }

        const upgrades = sanitizeNumberRecord(parsed.upgrades, Object.values(UpgradeId), 0);
        for (const k of Object.values(UpgradeId)) {
          if (k === UpgradeId.NURSERY_CAPACITY) {
            upgrades[k] = Math.max(0, Math.floor(upgrades[k]));
          } else {
            upgrades[k] = Math.max(1, Math.floor(upgrades[k]));
          }
        }

        const farmExpansionLevel =
          typeof parsed.farmExpansionLevel === 'number' && Number.isFinite(parsed.farmExpansionLevel)
            ? Math.min(FARM_EXPANSION_TIERS.length, Math.max(1, Math.floor(parsed.farmExpansionLevel)))
            : 1;

        return {
          version: GAME_STATE_VERSION,
          gold: Math.max(0, Math.floor(parsed.gold)),
          feedStock: Math.max(0, parsed.feedStock),
          premiumFeedStock:
            typeof parsed.premiumFeedStock === 'number' && Number.isFinite(parsed.premiumFeedStock)
              ? Math.max(0, parsed.premiumFeedStock)
              : 0,
          feedPreference: parsed.feedPreference === 'premium' ? 'premium' : 'standard',
          animals,
          animalRoster,
          animalProgress: sanitizeNumberRecord(parsed.animalProgress, Object.values(AnimalId), 0, 1),
          animalPremiumProgress: sanitizeNumberRecord(
            parsed.animalPremiumProgress,
            Object.values(AnimalId),
            0,
            1,
          ),
          productCarry: sanitizeNumberRecord(parsed.productCarry, Object.values(AnimalId), 0, 1),
          qualityCarry: sanitizeNumberRecord(parsed.qualityCarry, Object.values(AnimalId), 0, 1),
          products,
          qualityProducts,
          deliStock,
          qualityDeliStock,
          offspring: sanitizeOffspring(parsed.offspring, lastTickAt),
          upgrades,
          farmExpansionLevel,
          totalGoldEarned: Math.max(0, Math.floor(parsed.totalGoldEarned ?? 0)),
          totalProductsProduced: Math.max(0, Math.floor(parsed.totalProductsProduced ?? 0)),
          totalProductsSold: Math.max(0, Math.floor(parsed.totalProductsSold ?? 0)),
          soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
          lastTickAt,
          history: Array.isArray(parsed.history) ? parsed.history.slice(0, 20) : [],
        };
      }
    }

    // Migrate Phase 1 (v1) save smoothly if present
    const rawV1 = window.localStorage.getItem(LEGACY_STORAGE_KEY_V1);
    if (rawV1) {
      const v1 = JSON.parse(rawV1) as {
        gold?: number;
        feedStock?: number;
        chickens?: Record<string, number>;
        eggStock?: number;
        cycleProgress?: number;
        totalEggsProduced?: number;
        totalEggsSold?: number;
        totalGoldEarned?: number;
        soundEnabled?: boolean;
        lastTickAt?: number;
      };
      if (typeof v1 === 'object' && v1 !== null && typeof v1.gold === 'number') {
        const tickAt = typeof v1.lastTickAt === 'number' ? v1.lastTickAt : Date.now();
        const base = createInitialGameState(tickAt);
        base.gold = Math.max(0, Math.floor(v1.gold));
        base.feedStock = Math.max(0, v1.feedStock ?? base.feedStock);
        const manisaCount = Math.max(
          0,
          Math.floor(v1.chickens?.[AnimalId.MANISA_CHICKEN] ?? 0),
        );
        base.animals[AnimalId.MANISA_CHICKEN] = manisaCount;
        base.animalRoster[AnimalId.MANISA_CHICKEN] = Array.from({ length: manisaCount }, () =>
          createAnimalInstance(AnimalId.MANISA_CHICKEN, tickAt, 1),
        );
        base.animalProgress[AnimalId.MANISA_CHICKEN] =
          typeof v1.cycleProgress === 'number' ? Math.max(0, Math.min(0.99, v1.cycleProgress)) : 0;
        base.products[ProductId.EGG] = Math.max(0, Math.floor(v1.eggStock ?? 0));
        base.totalProductsProduced = Math.max(0, Math.floor(v1.totalEggsProduced ?? 0));
        base.totalProductsSold = Math.max(0, Math.floor(v1.totalEggsSold ?? 0));
        base.totalGoldEarned = Math.max(0, Math.floor(v1.totalGoldEarned ?? 0));
        base.soundEnabled = typeof v1.soundEnabled === 'boolean' ? v1.soundEnabled : true;
        saveGameState(base);
        return base;
      }
    }

    return createInitialGameState();
  } catch {
    return createInitialGameState();
  }
}

export function saveGameState(state: FarmGameState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function clearGameState(): FarmGameState {
  const fresh = createInitialGameState(Date.now());
  saveGameState(fresh);
  return fresh;
}
