import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpCircle,
  Coins,
  History,
  Package,
  Play,
  ShoppingBag,
  Store,
  Warehouse,
  Wheat,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { FARM_ASSETS, HOUSING_CATALOG } from '../economy/config';
import { formatDuration } from '../economy/engine';
import { HousingType, TabId, TransactionType } from '../types/game';
import { GameImage } from './GameImage';
import { HOUSING_THEME } from './farmTheme';

export const FarmHomeView: React.FC = () => {
  const { state, metrics, setActiveTab } = useGame();

  const primaryHeroAction = (() => {
    if (metrics.totalAnimals === 0) {
      return { label: 'Hayvan Pazarına Git', tab: TabId.MARKET };
    }
    if (metrics.pauseReason === 'no_feed') {
      return { label: 'Yem Ambarına Git', tab: TabId.FEED };
    }
    if (metrics.pauseReason === 'warehouse_full') {
      return { label: 'Ambarı Boşalt / Sat', tab: TabId.WAREHOUSE };
    }
    if (metrics.warehouseUsed > 0) {
      return { label: `Üretim Ambarı (${metrics.warehouseUsed})`, tab: TabId.WAREHOUSE };
    }
    return { label: 'Kümes ve Ahırı Gör', tab: TabId.HOUSING };
  })();

  const formatTime = (timestamp: number) =>
    new Date(timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

  const feedFillPct =
    metrics.feedCapacity > 0
      ? Math.min(100, Math.round((metrics.usableFeedStock / metrics.feedCapacity) * 100))
      : 0;
  const warehouseFillPct =
    metrics.warehouseCapacity > 0
      ? Math.min(100, Math.round((metrics.warehouseUsed / metrics.warehouseCapacity) * 100))
      : 0;

  return (
    <div className="space-y-6">
      {/* Scenic Hero Farm Panorama */}
      <section className="relative rounded-3xl overflow-hidden border-2 border-[#C8D7BD] bg-[#243827] shadow-[0_6px_0_0_#D5DFCA]">
        <div className="relative aspect-[16/10] sm:aspect-[21/9] w-full">
          <GameImage
            src={FARM_ASSETS.heroPanorama}
            alt="Bereket Çiftliği genel görünümü"
            className="w-full h-full"
            fallbackLabel="Bereket Çiftliği"
          />

          {/* Subtle animated clouds drifting across the sky */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-3 flex justify-between px-6 sm:px-12 opacity-60 animate-farm-cloud"
          >
            <svg viewBox="0 0 120 44" className="w-24 sm:w-32 h-auto">
              <path
                d="M20 34 Q10 34 10 25 Q10 17 18 16 Q22 6 35 6 Q48 6 53 15 Q63 14 67 22 Q74 23 74 30 Q74 34 66 34 Z"
                fill="#FFFFFF"
                opacity="0.75"
              />
            </svg>
            <svg viewBox="0 0 120 44" className="w-20 sm:w-28 h-auto hidden sm:block">
              <path
                d="M28 34 Q18 34 18 26 Q18 19 26 18 Q31 9 43 9 Q55 9 60 17 Q70 17 74 24 Q80 25 80 30 Q80 34 72 34 Z"
                fill="#FFFDF5"
                opacity="0.65"
              />
            </svg>
          </div>

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#132015]/90 via-[#18291B]/40 to-transparent"
          />

          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-xs font-semibold text-[#FCE8A6] tracking-wide">
                Oyun İçi Sanal Ekonomi · Gerçek Para İçermez
              </p>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white leading-tight [text-wrap:balance] drop-shadow-xs">
                Çiftliğini Kur, Üret ve Şarküteride İşle
              </h1>
              <p className="mt-1.5 text-sm text-white/90 leading-relaxed">
                {metrics.totalAnimals === 0
                  ? 'Kümes, ağıl, arılık ve ahır bölümleriyle çiftliğini büyütmeye Hayvan Pazarından başla.'
                  : metrics.isProducing
                    ? `${metrics.totalAnimals} hayvan aktif üretimde. Saatte tahmini +${metrics.netGoldPerHour} altın net verim sağlanıyor.`
                    : metrics.pauseReason === 'no_feed'
                      ? state.feedPreference === 'standard' && state.premiumFeedStock > 0
                        ? 'Normal Yem tükendiği için üretim durdu. Normal Yem alın veya Kaliteli Yeme geçin.'
                        : 'Yem Ambarı boşaldığı için üretim durdu. Yem alarak üretimi devam ettir.'
                      : 'Üretim Ambarı dolu. Ürünleri satarak veya Şarküteride işleyerek yer aç.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab(primaryHeroAction.tab)}
              className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#1F7A4C] hover:bg-[#19633D] border border-[#2F9E66] shadow-[0_3px_0_0_#134E30] active:translate-y-[1px] active:shadow-[0_1px_0_0_#134E30] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0"
            >
              <span>{primaryHeroAction.label}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 4 Tactile Game Resource HUD Cards */}
      <section aria-label="Çiftlik özeti" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => setActiveTab(TabId.WAREHOUSE)}
          className="text-left bg-[#FFFDF8] rounded-2xl border border-[#E5D3A7] shadow-[0_3px_0_0_#E6D9B8] p-4 hover:border-[#D4B36A] active:translate-y-[1px] transition-all"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-[#6F5829]">
            <span>Oyun Altını</span>
            <span className="w-7 h-7 rounded-xl bg-[#FEF3C7] border border-[#F2D58B] flex items-center justify-center shrink-0">
              <Coins className="w-4 h-4 text-[#B77204]" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#1B2A1E] tabular-nums">
            {state.gold.toLocaleString('tr-TR')}
          </p>
          <p className="mt-1 text-xs text-[#6B6352] tabular-nums">
            Toplam kazanç: {state.totalGoldEarned.toLocaleString('tr-TR')}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab(TabId.HOUSING)}
          className="text-left bg-[#FAFDF9] rounded-2xl border border-[#C9DEC9] shadow-[0_3px_0_0_#D2E2D2] p-4 hover:border-[#9EC6A2] active:translate-y-[1px] transition-all"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-[#3C5C43]">
            <span>Toplam Hayvan</span>
            <span className="w-7 h-7 rounded-xl bg-[#E1F2E7] border border-[#B8DFC6] flex items-center justify-center shrink-0">
              <Warehouse className="w-4 h-4 text-[#1F7A4C]" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#1B2A1E] tabular-nums">
            {metrics.totalAnimals}
          </p>
          <p className="mt-1 text-xs text-[#4C6651] tabular-nums">
            {metrics.isProducing ? `Net +${metrics.netGoldPerHour} altın/sa` : 'Kümes, ağıl, arılık, ahır'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab(TabId.FEED)}
          className="text-left bg-[#FFFDF8] rounded-2xl border border-[#E6D4B5] shadow-[0_3px_0_0_#E5D7BF] p-4 hover:border-[#D6B47B] active:translate-y-[1px] transition-all"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-[#6F532A]">
            <span className="truncate pr-1">
              {state.feedPreference === 'premium' ? 'Yem Ambarı · Kaliteli' : 'Yem Ambarı · Normal'}
            </span>
            <span className="w-7 h-7 rounded-xl bg-[#FDEFD9] border border-[#EED09D] flex items-center justify-center shrink-0">
              <Wheat className="w-4 h-4 text-[#B45309]" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#1B2A1E] tabular-nums">
            {metrics.usableFeedStock.toFixed(1)}
            <span className="text-xs font-normal text-[#6B6352]"> / {metrics.feedCapacity}</span>
          </p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-[#EFE7D6] overflow-hidden">
            <div
              className={`h-full rounded-full transition-[width] duration-200 ${
                metrics.pauseReason === 'no_feed' ? 'bg-[#DC2626]' : 'bg-[#D97706]'
              }`}
              style={{ width: `${feedFillPct}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-[#6B5A42] tabular-nums truncate">
            {metrics.totalAnimals > 0
              ? metrics.pauseReason !== 'no_feed'
                ? state.feedPreference === 'premium'
                  ? `${metrics.activeFeedType === 'premium' ? 'Kaliteli · ' : 'Normal (yedek) · '}${formatDuration(metrics.estimatedFeedSecondsLeft)}`
                  : state.premiumFeedStock > 0
                    ? `Normal · ${formatDuration(metrics.estimatedFeedSecondsLeft)} (+${state.premiumFeedStock.toFixed(1)} Kaliteli)`
                    : `Normal · ${formatDuration(metrics.estimatedFeedSecondsLeft)}`
                : state.feedPreference === 'standard' && state.premiumFeedStock > 0
                  ? `Normal tükendi (${state.premiumFeedStock.toFixed(1)} Kaliteli)`
                  : 'Yem tükendi'
              : state.feedPreference === 'standard' && state.premiumFeedStock > 0
                ? `Normal (+${state.premiumFeedStock.toFixed(1)} Kaliteli)`
                : 'Birim hazır yem'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab(TabId.WAREHOUSE)}
          className="text-left bg-[#FAFDF9] rounded-2xl border border-[#CBDCC9] shadow-[0_3px_0_0_#D5E1D4] p-4 hover:border-[#9CC39A] active:translate-y-[1px] transition-all"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-[#3C5C43]">
            <span>Üretim Ambarı</span>
            <span className="w-7 h-7 rounded-xl bg-[#E1F2E7] border border-[#B8DFC6] flex items-center justify-center shrink-0">
              <Package className="w-4 h-4 text-[#1F7A4C]" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#1B2A1E] tabular-nums">
            {metrics.warehouseUsed}
            <span className="text-xs font-normal text-[#5A6B5C]"> / {metrics.warehouseCapacity}</span>
          </p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-[#E3ECE2] overflow-hidden">
            <div
              className={`h-full rounded-full transition-[width] duration-200 ${
                warehouseFillPct >= 95 ? 'bg-[#B42318]' : 'bg-[#1F7A4C]'
              }`}
              style={{ width: `${warehouseFillPct}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-[#4C6651] tabular-nums">
            Değer: {metrics.warehouseTotalValueGold.toLocaleString('tr-TR')} Altın
          </p>
        </button>
      </section>

      {/* Main Split: Visual Farm Courtyard & Quick Yards + Farm Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-[#FFFDF8] rounded-3xl border border-[#D7E0CB] shadow-[0_4px_0_0_#DCE4D2] p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#1B2A1E]">
                Çiftlik Yerleşkesi ve Üretim Durumu
              </h2>
              <p className="text-xs text-[#5A6B5C]">
                Binalara dokunarak hayvanları ve üretimi yönet
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${
                metrics.isProducing
                  ? 'text-[#1F7A4C]'
                  : metrics.pauseReason === 'no_feed' || metrics.pauseReason === 'warehouse_full'
                    ? 'text-[#B42318]'
                    : 'text-[#5A6B5C]'
              }`}
            >
              {metrics.isProducing ? (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  Aktif Üretim
                </>
              ) : metrics.pauseReason === 'no_feed' ? (
                <>
                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  Yem Bitti
                </>
              ) : metrics.pauseReason === 'warehouse_full' ? (
                <>
                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  Ambar Dolu
                </>
              ) : (
                <>
                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  Hayvan Yok
                </>
              )}
            </span>
          </div>

          {/* 4 Illustrated Distinct Farm Buildings */}
          <div className="grid grid-cols-2 gap-3.5">
            {Object.values(HousingType).map((hType) => {
              const def = HOUSING_CATALOG[hType];
              const theme = HOUSING_THEME[hType];
              const usage = metrics.housingUsage[hType];
              const pct = usage.capacity > 0 ? Math.round((usage.used / usage.capacity) * 100) : 0;

              return (
                <button
                  key={hType}
                  type="button"
                  onClick={() => setActiveTab(TabId.HOUSING)}
                  className={`group text-left rounded-2xl overflow-hidden border ${theme.borderColor} ${theme.tintBg} shadow-[0_2px_0_0_rgba(33,52,32,0.08)] hover:shadow-[0_4px_0_0_rgba(33,52,32,0.12)] active:translate-y-[1px] transition-all`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <GameImage
                      src={theme.imageUrl}
                      alt={theme.imageAlt}
                      className="w-full h-full"
                      imgClassName="group-hover:scale-[1.03] transition-transform duration-200"
                      fallbackLabel={def.name}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 px-3 py-2 flex items-end justify-between gap-2">
                      <span className="font-display text-sm sm:text-base font-bold text-white leading-none">
                        {def.name}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#FEF3C7] tabular-nums">
                        {usage.used}/{usage.capacity}
                      </span>
                    </div>
                  </div>
                  <div className={`px-3 py-2.5 ${theme.headerBg}`}>
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#4F6151] mb-1.5">
                      <span className="truncate">{theme.label}</span>
                      <span className="font-mono tabular-nums" style={{ color: theme.accentColor }}>
                        %{pct}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-black/10 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-[width] duration-200"
                        style={{
                          width: `${Math.min(100, pct)}%`,
                          backgroundColor: theme.barColor,
                        }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* All Core Farm Sections Quick Access */}
          <div className="pt-3 border-t border-[#E8EEE1]">
            <p className="text-xs font-semibold text-[#5A6B5C] mb-3">Çiftlik Bölümleri</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setActiveTab(TabId.MARKET)}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-[#D7E0CB] bg-white hover:bg-[#EFF5EB] text-xs font-semibold text-[#1B2A1E] flex items-center gap-2 transition-colors shadow-[0_2px_0_0_#E3EAD9]"
              >
                <ShoppingBag className="w-4 h-4 text-[#1F7A4C] shrink-0" aria-hidden="true" />
                <span className="truncate">Hayvan Pazarı</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab(TabId.HOUSING)}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-[#D7E0CB] bg-white hover:bg-[#EFF5EB] text-xs font-semibold text-[#1B2A1E] flex items-center gap-2 transition-colors shadow-[0_2px_0_0_#E3EAD9]"
              >
                <Warehouse className="w-4 h-4 text-[#1F7A4C] shrink-0" aria-hidden="true" />
                <span className="truncate">Kümes & Ahır</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab(TabId.FEED)}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-[#E5D5B5] bg-white hover:bg-[#FDF6E8] text-xs font-semibold text-[#1B2A1E] flex items-center gap-2 transition-colors shadow-[0_2px_0_0_#EAE0CA]"
              >
                <Wheat className="w-4 h-4 text-[#B45309] shrink-0" aria-hidden="true" />
                <span className="truncate">Yem Ambarı</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab(TabId.WAREHOUSE)}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-[#D7E0CB] bg-white hover:bg-[#EFF5EB] text-xs font-semibold text-[#1B2A1E] flex items-center gap-2 transition-colors shadow-[0_2px_0_0_#E3EAD9]"
              >
                <Package className="w-4 h-4 text-[#1F7A4C] shrink-0" aria-hidden="true" />
                <span className="truncate">Üretim Ambarı</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab(TabId.UPGRADES)}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-[#D7E0CB] bg-white hover:bg-[#EFF5EB] text-xs font-semibold text-[#1B2A1E] flex items-center gap-2 transition-colors shadow-[0_2px_0_0_#E3EAD9]"
              >
                <ArrowUpCircle className="w-4 h-4 text-[#1F7A4C] shrink-0" aria-hidden="true" />
                <span className="truncate">Depo Geliştirme</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab(TabId.DELI)}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-[#E5D5B5] bg-white hover:bg-[#FDF6E8] text-xs font-semibold text-[#1B2A1E] flex items-center gap-2 transition-colors shadow-[0_2px_0_0_#EAE0CA]"
              >
                <Store className="w-4 h-4 text-[#C47F08] shrink-0" aria-hidden="true" />
                <span className="truncate">Şarküteri</span>
              </button>
            </div>
          </div>
        </section>

        {/* Recent Farm Ledger */}
        <section className="lg:col-span-5 bg-[#FFFDF8] rounded-3xl border border-[#D7E0CB] shadow-[0_4px_0_0_#DCE4D2] p-5 sm:p-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#E8EEE1]">
            <div>
              <h2 className="font-display text-lg font-bold text-[#1B2A1E]">
                Çiftlik Defteri
              </h2>
              <p className="text-xs text-[#5A6B5C]">Son ticaret ve üretim kayıtları</p>
            </div>
            <span className="w-8 h-8 rounded-xl bg-[#EFF4EA] border border-[#D7E0CB] flex items-center justify-center">
              <History className="w-4 h-4 text-[#4C6651]" aria-hidden="true" />
            </span>
          </div>

          {state.history.length === 0 ? (
            <p className="mt-4 text-sm text-[#5A6B5C] leading-relaxed">
              Henüz işlem kaydı yok. Hayvan Pazarı, Yem Ambarı veya Şarküteride işlem yaptığında
              burada görünecek.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-[#EDF2E8]">
              {state.history.slice(0, 6).map((item) => (
                <li
                  key={item.id}
                  className="py-3 first:pt-2 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1B2A1E] truncate">{item.title}</p>
                    <p className="text-xs text-[#5A6B5C] truncate">
                      {item.detail} · {formatTime(item.timestamp)}
                    </p>
                  </div>
                  {item.type !== TransactionType.PRODUCTION &&
                    item.type !== TransactionType.CRAFT_DELI && (
                      <span
                        className={`font-mono text-xs font-bold tabular-nums whitespace-nowrap shrink-0 ${
                          item.goldDelta > 0 ? 'text-[#1F7A4C]' : 'text-[#B45309]'
                        }`}
                      >
                        {item.goldDelta > 0 ? `+${item.goldDelta}` : item.goldDelta} Altın
                      </span>
                    )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
