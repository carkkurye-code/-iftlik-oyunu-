import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { BottomNav } from './components/BottomNav';
import { DeliView } from './components/DeliView';
import { FarmHomeView } from './components/FarmHomeView';
import { FeedDepotView } from './components/FeedDepotView';
import { HousingView } from './components/HousingView';
import { MarketView } from './components/MarketView';
import { ResetModal } from './components/ResetModal';
import { TopBar } from './components/TopBar';
import { UpgradesView } from './components/UpgradesView';
import { WarehouseView } from './components/WarehouseView';
import { GameProvider, useGame } from './context/GameContext';
import { TabId } from './types/game';

const GameShell: React.FC = () => {
  const { activeTab, toast, dismissToast, resetGame } = useGame();
  const [resetOpen, setResetOpen] = useState(false);

  const renderScreen = () => {
    switch (activeTab) {
      case TabId.HOME:
        return <FarmHomeView />;
      case TabId.MARKET:
        return <MarketView />;
      case TabId.HOUSING:
        return <HousingView />;
      case TabId.FEED:
        return <FeedDepotView />;
      case TabId.WAREHOUSE:
        return <WarehouseView />;
      case TabId.UPGRADES:
        return <UpgradesView />;
      case TabId.DELI:
        return <DeliView />;
      default:
        return <FarmHomeView />;
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-gradient-to-b from-[#E5F2E8] via-[#F4F6EE] to-[#EFECE2] text-[#1B2A1E] overflow-x-hidden">
      {/* Subtle sunlit pastoral horizon backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-72 overflow-hidden z-0 opacity-65"
      >
        <svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0,192 C240,144 480,224 720,180 C960,136 1200,192 1440,160 L1440,320 L0,320 Z"
            fill="#DCEAD8"
            opacity="0.45"
          />
          <path
            d="M0,248 C320,210 640,268 960,234 C1180,210 1330,242 1440,226 L1440,320 L0,320 Z"
            fill="#EAF1E3"
            opacity="0.65"
          />
        </svg>
      </div>

      <TopBar onOpenReset={() => setResetOpen(true)} />

      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-10">
        {renderScreen()}
      </main>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:w-96 z-40 pointer-events-auto animate-farm-toast"
        >
          <div
            className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border-2 shadow-[0_6px_20px_rgba(27,42,30,0.14)] bg-[#FFFDF8] ${
              toast.tone === 'success' ? 'border-[#8AC9A1]' : 'border-[#E8A09A]'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {toast.tone === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-[#1F7A4C] shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-4 h-4 text-[#B42318] shrink-0" aria-hidden="true" />
              )}
              <p className="text-sm font-semibold text-[#1B2A1E] truncate">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Bildirimi kapat"
              className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-[#5A6B5C] hover:bg-[#EFF4EA]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <BottomNav />
      <ResetModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={resetGame}
      />
    </div>
  );
};

export default function App() {
  return (
    <GameProvider>
      <GameShell />
    </GameProvider>
  );
}
