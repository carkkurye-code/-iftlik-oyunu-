import React from 'react';
import { Coins, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { TabId } from '../types/game';
import { FarmCrestEmblem } from './farmTheme';

interface TopBarProps {
  onOpenReset: () => void;
}

const DESKTOP_NAV: { id: TabId; label: string }[] = [
  { id: TabId.HOME, label: 'Çiftlik' },
  { id: TabId.MARKET, label: 'Hayvan Pazarı' },
  { id: TabId.HOUSING, label: 'Kümes & Ahır' },
  { id: TabId.FEED, label: 'Yem Ambarı' },
  { id: TabId.WAREHOUSE, label: 'Üretim Ambarı' },
  { id: TabId.UPGRADES, label: 'Geliştirme' },
  { id: TabId.DELI, label: 'Şarküteri' },
];

export const TopBar: React.FC<TopBarProps> = ({ onOpenReset }) => {
  const { state, activeTab, setActiveTab, toggleSound } = useGame();

  return (
    <header className="sticky top-0 z-30 h-14 bg-[#FCFBF6]/92 backdrop-blur-md border-b-2 border-[#D7E0CB] shadow-[0_2px_10px_rgba(33,52,32,0.06)] pt-safe">
      <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Brand Emblem + Wordmark */}
        <button
          type="button"
          onClick={() => setActiveTab(TabId.HOME)}
          className="font-display text-lg font-bold tracking-tight text-[#1B2A1E] whitespace-nowrap shrink-0 min-h-[44px] flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F7A4C] rounded-md"
        >
          <FarmCrestEmblem className="w-7 h-7 shrink-0" />
          <span>Bereket Çiftliği</span>
        </button>

        {/* Zone 2: Desktop Single-Line Navigation Links */}
        <nav className="hidden md:flex items-center gap-3 lg:gap-5 overflow-x-auto" aria-label="Ana menü">
          {DESKTOP_NAV.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative py-2 text-xs lg:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F7A4C] rounded-sm ${
                  isActive
                    ? 'text-[#1F7A4C] font-semibold'
                    : 'text-[#526354] hover:text-[#1B2A1E]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[1px] h-[3px] bg-[#1F7A4C] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Tactile Oyun Altını HUD + Utility Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            className="flex items-center gap-1.5 bg-gradient-to-b from-[#FFF7DA] to-[#FDE7A2] border border-[#DFAF3E] shadow-[0_2px_0_0_#CE9E30] px-3 py-1.5 rounded-xl"
            aria-label={`Oyun Altını Bakiyesi: ${state.gold}`}
          >
            <Coins className="w-4 h-4 text-[#B77204] shrink-0" aria-hidden="true" />
            <span className="font-mono text-sm font-bold text-[#6F4300] tabular-nums whitespace-nowrap">
              {state.gold.toLocaleString('tr-TR')}
            </span>
            <span className="text-xs font-semibold text-[#8A5600] whitespace-nowrap hidden xl:inline">
              Altın
            </span>
          </div>

          <button
            type="button"
            onClick={toggleSound}
            aria-label={state.soundEnabled ? 'Sesi kapat' : 'Sesi aç'}
            title={state.soundEnabled ? 'Sesi kapat' : 'Sesi aç'}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#526354] hover:text-[#1B2A1E] hover:bg-[#EAEFE4] transition-colors focus-visible:outline-2 focus-visible:outline-[#1F7A4C]"
          >
            {state.soundEnabled ? (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenReset}
            aria-label="Oyunu sıfırla"
            title="Oyunu sıfırla"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#526354] hover:text-[#B42318] hover:bg-[#FEE4E2]/70 transition-colors focus-visible:outline-2 focus-visible:outline-[#1F7A4C]"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
};
