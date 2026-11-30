import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  advanceSimulation,
  buyAnimal as engineBuyAnimal,
  buyFeed as engineBuyFeed,
  collectOffspring as engineCollectOffspring,
  computeEconomyMetrics,
  craftDeliProduct as engineCraftDeli,
  expandFarm as engineExpandFarm,
  purchaseUpgrade as enginePurchaseUpgrade,
  sellAllDeliProducts as engineSellAllDeli,
  sellAllProducts as engineSellAllProducts,
  sellDeliProduct as engineSellDeli,
  sellProduct as engineSellProduct,
  setFeedPreference as engineSetFeedPreference,
  startBreeding as engineStartBreeding,
  upgradeAnimalInstance as engineUpgradeAnimal,
} from '../economy/engine';
import { playTone } from '../services/sound';
import { clearGameState, loadGameState, saveGameState } from '../services/storage';
import {
  AnimalId,
  DeliProductId,
  EconomyMetrics,
  FarmGameState,
  FeedQuality,
  ProductId,
  ProductQuality,
  TabId,
  UpgradeId,
} from '../types/game';

interface ToastNotification {
  id: number;
  message: string;
  tone: 'success' | 'error';
}

interface GameContextValue {
  state: FarmGameState;
  metrics: EconomyMetrics;
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  buyAnimal: (animalId: AnimalId, quantity: number) => boolean;
  upgradeAnimalInstance: (speciesId: AnimalId, instanceId: string) => boolean;
  buyFeed: (units: number, quality?: FeedQuality) => boolean;
  setFeedPreference: (preference: FeedQuality) => boolean;
  sellProduct: (productId: ProductId, quantity: number, quality?: ProductQuality) => boolean;
  sellAllProducts: () => boolean;
  craftDeliProduct: (recipeId: DeliProductId, batches: number, quality?: ProductQuality) => boolean;
  sellDeliProduct: (recipeId: DeliProductId, quantity: number, quality?: ProductQuality) => boolean;
  sellAllDeliProducts: () => boolean;
  purchaseUpgrade: (upgradeId: UpgradeId) => boolean;
  startBreeding: (speciesId: AnimalId) => boolean;
  collectOffspring: (offspringId: string) => boolean;
  expandFarm: () => boolean;
  toggleSound: () => void;
  resetGame: () => void;
  toast: ToastNotification | null;
  dismissToast: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<FarmGameState>(() => {
    const loaded = loadGameState();
    const { state: caughtUp } = advanceSimulation(loaded, Date.now());
    saveGameState(caughtUp);
    return caughtUp;
  });

  const [activeTab, setActiveTab] = useState<TabId>(TabId.HOME);
  const [toast, setToast] = useState<ToastNotification | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, tone: 'success' | 'error') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(null);
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setState((prev) => {
        const { state: next, producedNow } = advanceSimulation(prev, Date.now());
        if (producedNow > 0) {
          playTone('egg', prev.soundEnabled);
        }
        return next;
      });
    }, 250);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    saveGameState(state);
  }, [state]);

  useEffect(() => {
    const flushState = () => {
      const { state: synced } = advanceSimulation(stateRef.current, Date.now());
      saveGameState(synced);
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flushState();
      } else if (document.visibilityState === 'visible') {
        setState((prev) => advanceSimulation(prev, Date.now()).state);
      }
    };

    window.addEventListener('pagehide', flushState);
    window.addEventListener('beforeunload', flushState);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('pagehide', flushState);
      window.removeEventListener('beforeunload', flushState);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const runAction = useCallback(
    (
      actionFn: (s: FarmGameState, now: number) => { state: FarmGameState; ok: boolean; message: string },
      toneKind: 'buy' | 'sell',
    ): boolean => {
      const now = Date.now();
      const { state: synced } = advanceSimulation(stateRef.current, now);
      const result = actionFn(synced, now);
      if (!result.ok) {
        playTone('error', synced.soundEnabled);
        showToast(result.message, 'error');
        return false;
      }
      setState(result.state);
      saveGameState(result.state);
      playTone(toneKind, result.state.soundEnabled);
      showToast(result.message, 'success');
      return true;
    },
    [showToast],
  );

  const buyAnimal = useCallback(
    (animalId: AnimalId, quantity: number) =>
      runAction((s, now) => engineBuyAnimal(s, animalId, quantity, now), 'buy'),
    [runAction],
  );

  const upgradeAnimalInstance = useCallback(
    (speciesId: AnimalId, instanceId: string) =>
      runAction((s, now) => engineUpgradeAnimal(s, speciesId, instanceId, now), 'buy'),
    [runAction],
  );

  const buyFeed = useCallback(
    (units: number, quality: FeedQuality = 'standard') =>
      runAction((s, now) => engineBuyFeed(s, units, quality, now), 'buy'),
    [runAction],
  );

  const setFeedPreference = useCallback(
    (preference: FeedQuality) =>
      runAction((s, now) => engineSetFeedPreference(s, preference, now), 'buy'),
    [runAction],
  );

  const sellProduct = useCallback(
    (productId: ProductId, quantity: number, quality: ProductQuality = 'standard') =>
      runAction((s, now) => engineSellProduct(s, productId, quantity, quality, now), 'sell'),
    [runAction],
  );

  const sellAllProducts = useCallback(
    () => runAction((s, now) => engineSellAllProducts(s, now), 'sell'),
    [runAction],
  );

  const craftDeliProduct = useCallback(
    (recipeId: DeliProductId, batches: number, quality: ProductQuality = 'standard') =>
      runAction((s, now) => engineCraftDeli(s, recipeId, batches, quality, now), 'buy'),
    [runAction],
  );

  const sellDeliProduct = useCallback(
    (recipeId: DeliProductId, quantity: number, quality: ProductQuality = 'standard') =>
      runAction((s, now) => engineSellDeli(s, recipeId, quantity, quality, now), 'sell'),
    [runAction],
  );

  const sellAllDeliProducts = useCallback(
    () => runAction((s, now) => engineSellAllDeli(s, now), 'sell'),
    [runAction],
  );

  const purchaseUpgrade = useCallback(
    (upgradeId: UpgradeId) =>
      runAction((s, now) => enginePurchaseUpgrade(s, upgradeId, now), 'buy'),
    [runAction],
  );

  const startBreeding = useCallback(
    (speciesId: AnimalId) =>
      runAction((s, now) => engineStartBreeding(s, speciesId, now), 'buy'),
    [runAction],
  );

  const collectOffspring = useCallback(
    (offspringId: string) =>
      runAction((s, now) => engineCollectOffspring(s, offspringId, now), 'buy'),
    [runAction],
  );

  const expandFarm = useCallback(
    () => runAction((s, now) => engineExpandFarm(s, now), 'buy'),
    [runAction],
  );

  const toggleSound = useCallback(() => {
    setState((prev) => {
      const next = { ...prev, soundEnabled: !prev.soundEnabled };
      saveGameState(next);
      return next;
    });
  }, []);

  const resetGame = useCallback(() => {
    const fresh = clearGameState();
    setState(fresh);
    setActiveTab(TabId.HOME);
    showToast('Çiftlik sıfırlandı, yeni oyun başlatıldı.', 'success');
  }, [showToast]);

  const metrics = useMemo(() => computeEconomyMetrics(state), [state]);

  const value = useMemo(
    () => ({
      state,
      metrics,
      activeTab,
      setActiveTab,
      buyAnimal,
      upgradeAnimalInstance,
      buyFeed,
      setFeedPreference,
      sellProduct,
      sellAllProducts,
      craftDeliProduct,
      sellDeliProduct,
      sellAllDeliProducts,
      purchaseUpgrade,
      startBreeding,
      collectOffspring,
      expandFarm,
      toggleSound,
      resetGame,
      toast,
      dismissToast,
    }),
    [
      state,
      metrics,
      activeTab,
      buyAnimal,
      upgradeAnimalInstance,
      buyFeed,
      setFeedPreference,
      sellProduct,
      sellAllProducts,
      craftDeliProduct,
      sellDeliProduct,
      sellAllDeliProducts,
      purchaseUpgrade,
      startBreeding,
      collectOffspring,
      expandFarm,
      toggleSound,
      resetGame,
      toast,
      dismissToast,
    ],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGame must be used inside GameProvider');
  }
  return ctx;
}
