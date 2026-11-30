export enum TabId {
  HOME = 'home',
  MARKET = 'market',
  HOUSING = 'housing',
  FEED = 'feed',
  WAREHOUSE = 'warehouse',
  UPGRADES = 'upgrades',
  DELI = 'deli',
}

export enum HousingType {
  COOP = 'coop',
  FOLD = 'fold',
  APIARY = 'apiary',
  BARN = 'barn',
}

export enum AnimalId {
  MANISA_CHICKEN = 'manisa_chicken',
  ZIBRIT_CHICKEN = 'zibrit_chicken',
  DENIZLI_CHICKEN = 'denizli_chicken',
  ANDALUSIAN_CHICKEN = 'andalusian_chicken',
  ROMANOV_SHEEP = 'romanov_sheep',
  SAANEN_GOAT = 'saanen_goat',
  CARNIOLAN_BEE = 'carniolan_bee',
  ANATOLIAN_COW = 'anatolian_cow',
  TOSUN_STEER = 'tosun_steer',
}

export enum ProductId {
  EGG = 'egg',
  SHEEP_MILK = 'sheep_milk',
  GOAT_MILK = 'goat_milk',
  HONEY = 'honey',
  COW_MILK = 'cow_milk',
  BEEF = 'beef',
}

export enum DeliProductId {
  EGG_CARTON = 'egg_carton',
  TULUM_CHEESE = 'tulum_cheese',
  GOAT_CHEESE = 'goat_cheese',
  CHURN_BUTTER = 'churn_butter',
  JAR_HONEY = 'jar_honey',
  HOMEMADE_SUCUK = 'homemade_sucuk',
}

export enum UpgradeId {
  COOP_CAPACITY = 'coop_capacity',
  FOLD_CAPACITY = 'fold_capacity',
  APIARY_CAPACITY = 'apiary_capacity',
  BARN_CAPACITY = 'barn_capacity',
  FEED_STORAGE = 'feed_storage',
  WAREHOUSE_STORAGE = 'warehouse_storage',
  NURSERY_CAPACITY = 'nursery_capacity',
}

export enum TransactionType {
  BUY_ANIMAL = 'buy_animal',
  BUY_FEED = 'buy_feed',
  SELL_PRODUCT = 'sell_product',
  CRAFT_DELI = 'craft_deli',
  SELL_DELI = 'sell_deli',
  UPGRADE_BUILDING = 'upgrade_building',
  UPGRADE_ANIMAL = 'upgrade_animal',
  BREED_ANIMAL = 'breed_animal',
  COLLECT_OFFSPRING = 'collect_offspring',
  EXPAND_FARM = 'expand_farm',
  PRODUCTION = 'production',
}

export type FeedQuality = 'standard' | 'premium';
export type ProductQuality = 'standard' | 'quality';
export type LifeStage = 'young' | 'adult' | 'prime' | 'senior';

export interface AnimalInstance {
  id: string;
  speciesId: AnimalId;
  level: number;
  acquiredAt: number;
}

export interface BreedingOffspring {
  id: string;
  speciesId: AnimalId;
  startedAt: number;
  durationSeconds: number;
  progress: number;
  inheritedLevel: number;
}

export interface FarmExpansionTier {
  level: number;
  name: string;
  description: string;
  costGold: number;
  maxUpgradeLevel: number;
  capacityMultiplier: number;
  breedingSpeedMultiplier: number;
}

export interface HousingDefinition {
  id: HousingType;
  name: string;
  subtitle: string;
  upgradeId: UpgradeId;
}

export interface ProductDefinition {
  id: ProductId;
  name: string;
  unit: string;
  priceGold: number;
}

export interface AnimalCatalogItem {
  id: AnimalId;
  name: string;
  origin: string;
  housingId: HousingType;
  housingSlots: number;
  priceGold: number;
  cycleSeconds: number;
  feedPerCycle: number;
  productId: ProductId;
  productAmountPerCycle: number;
  careInfo: string;
  imageUrl?: string;
}

export interface DeliRecipe {
  id: DeliProductId;
  name: string;
  description: string;
  inputProductId: ProductId;
  inputAmount: number;
  sellPriceGold: number;
}

export interface UpgradeDefinition {
  id: UpgradeId;
  name: string;
  description: string;
  baseCapacity: number;
  capacityStep: number;
  baseCostGold: number;
  costMultiplier: number;
  maxLevel: number;
  startsLocked?: boolean;
}

export interface FeedPack {
  id: string;
  label: string;
  units: number;
}

export interface TransactionLogItem {
  id: string;
  type: TransactionType;
  title: string;
  detail: string;
  goldDelta: number;
  timestamp: number;
}

export interface FarmGameState {
  version: number;
  gold: number;
  feedStock: number;
  premiumFeedStock: number;
  feedPreference: FeedQuality;
  animals: Record<AnimalId, number>;
  animalRoster: Record<AnimalId, AnimalInstance[]>;
  animalProgress: Record<AnimalId, number>;
  animalPremiumProgress: Record<AnimalId, number>;
  productCarry: Record<AnimalId, number>;
  qualityCarry: Record<AnimalId, number>;
  products: Record<ProductId, number>;
  qualityProducts: Record<ProductId, number>;
  deliStock: Record<DeliProductId, number>;
  qualityDeliStock: Record<DeliProductId, number>;
  offspring: BreedingOffspring[];
  upgrades: Record<UpgradeId, number>;
  farmExpansionLevel: number;
  totalGoldEarned: number;
  totalProductsProduced: number;
  totalProductsSold: number;
  soundEnabled: boolean;
  lastTickAt: number;
  history: TransactionLogItem[];
}

export interface EconomyActionResult {
  state: FarmGameState;
  ok: boolean;
  message: string;
}

export interface HousingUsage {
  used: number;
  capacity: number;
}

export interface EconomyMetrics {
  totalAnimals: number;
  isProducing: boolean;
  pauseReason: 'no_animals' | 'no_feed' | 'warehouse_full' | null;
  activeFeedType: FeedQuality;
  usableFeedStock: number;
  totalFeedStock: number;
  feedPerHour: number;
  feedCapacity: number;
  warehouseUsed: number;
  warehouseCapacity: number;
  warehouseTotalValueGold: number;
  deliTotalValueGold: number;
  estimatedFeedSecondsLeft: number | null;
  housingUsage: Record<HousingType, HousingUsage>;
  nurseryUsed: number;
  nurseryCapacity: number;
  readyOffspringCount: number;
  effectiveMaxUpgradeLevel: number;
  farmExpansionMultiplier: number;
  grossGoldPerHour: number;
  netGoldPerHour: number;
}
