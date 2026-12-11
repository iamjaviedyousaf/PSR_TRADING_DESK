import { useState } from 'react';
import {
  calculatePsr,
  classifyPsr,
  formatCompactVolume,
  type DomTick,
} from '../utils/psr';

interface DomLadderDiagramProps {
  ticks: DomTick[];
  vAvg: number;
  touches: number;
  simulatedPrice: number;
  entryPrice: number;
  selectedPrice: number;
  onSelectPrice: (price: number) => void;
}

type LadderRange = 'key' | 'all';

export function DomLadderDiagram({
  ticks,
  vAvg,
  touches,
  simulatedPrice,
  entryPrice,
  selectedPrice,
  onSelectPrice,
}: DomLadderDiagramProps) {
  const [rangeFilter, setRangeFilter] = useState<LadderRange>('key');

  const maxVol = Math.max(...ticks.map((t) => t.vol160m), 1);
  const maxAbsDelta = Math.max(...ticks.map((t) => Math.abs(t.delta)), 1);

  const visibleTicks =
    rangeFilter === 'all'
      ? ticks
      : ticks.filter((t) => t.price <= 4.045 || Math.abs(t.price - 4.08) < 0.0001);

  const getRoleMarker = (tick: DomTick) => {
    const isSimulatedCurrent = Math.abs(tick.price - simulatedPrice) < 0.0001;
    if (isSimulatedCurrent) {
      return {
        label: simulatedPrice === 4.02 ? 'CURRENT PRICE' : 'SIM PRICE',
        tone: 'text-sky-300',
      };
    }
    if (tick.role === 'entry') {
      return { label: 'YOUR SHORT (-2000)', tone: 'text-amber-300' };
    }
    if (tick.role === 'major_resistance') {
      return { label: 'MAJOR HVN CAP', tone: 'text-rose-300' };
    }
    if (tick.role === 'invalidation') {
      return { label: 'STOP / INVALIDATION', tone: 'text-rose-300' };
    }
    if (tick.role === 'cap') {
      return { label: 'ASK CAP', tone: 'text-rose-300' };
    }
    if (tick.role === 'target1') {
      return { label: 'TARGET 1', tone: 'text-emerald-300' };
    }
    if (tick.role === 'val') {
      return { label: 'VAL', tone: 'text-emerald-300' };
    }
    if (tick.role === 'air_pocket') {
      return { label: 'AIR POCKET', tone: 'text-amber-300' };
    }
    if (tick.role === 'target2') {
      return { label: 'TARGET 2', tone: 'text-emerald-300' };
    }
    if (tick.role === 'target3') {
      return { label: 'TARGET 3', tone: 'text-emerald-300' };
    }
    return null;
  };

  return (
    <section
      aria-label="DOM Price Ladder Diagram"
      className="flex flex-col rounded-lg border border-slate-800 bg-[#0F172A]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-100">
            BTWUSDT Live DOM &amp; PSR Price Ladder
          </h2>
          <p className="text-xs text-slate-400">
            Click any price row to inspect its PSR math and structural liquidity
          </p>
        </div>

          <div
            role="group"
            aria-label="Ladder view filter"
            className="flex items-center gap-1 rounded-md border border-slate-800 bg-slate-900 p-0.5"
          >
            <button
              type="button"
              onClick={() => setRangeFilter('key')}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                rangeFilter === 'key'
                  ? 'bg-slate-800 text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Action Zone (16)
            </button>
            <button
              type="button"
              onClick={() => setRangeFilter('all')}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                rangeFilter === 'all'
                  ? 'bg-slate-800 text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All 25 Levels
            </button>
          </div>
      </div>

      {/* Column headers */}
      <div className="grid grid-cols-[62px_1fr_64px_46px] items-center gap-2 border-b border-slate-800/90 bg-slate-900/60 px-3 py-2 text-xs font-medium text-slate-400 sm:grid-cols-[74px_1fr_76px_122px_52px] sm:px-4">
        <span>Price</span>
        <span>Vol 160m / Role</span>
        <span className="text-right">Delta</span>
        <span className="hidden text-right sm:block">Book &amp; Δ10s</span>
        <span className="text-right">PSR</span>
      </div>

      {/* Ladder rows */}
      <div className="divide-y divide-slate-800/60">
        {visibleTicks.map((tick) => {
          const isSelected = Math.abs(tick.price - selectedPrice) < 0.0001;
          const isEntry = Math.abs(tick.price - entryPrice) < 0.0001;
          const isSimCurrent = Math.abs(tick.price - simulatedPrice) < 0.0001;
          const isSupportZone = tick.price <= 4.015 && tick.vol160m > 0;
          const psr = tick.vol160m > 0 ? calculatePsr(tick.vol160m, vAvg, touches) : null;
          const psrClass = psr !== null ? classifyPsr(psr) : null;
          const volPct = Math.min((tick.vol160m / maxVol) * 100, 100);
          const deltaPct = Math.min((Math.abs(tick.delta) / maxAbsDelta) * 100, 100);
          const marker = getRoleMarker(tick);

          let rowBg = 'hover:bg-slate-800/40';
          if (isSimCurrent) {
            rowBg = 'bg-sky-950/50 hover:bg-sky-950/60';
          } else if (isEntry) {
            rowBg = 'bg-amber-950/30 hover:bg-amber-950/45';
          } else if (isSelected) {
            rowBg = 'bg-slate-800/70';
          }

          return (
            <button
              key={tick.price.toFixed(4)}
              type="button"
              onClick={() => onSelectPrice(tick.price)}
              aria-pressed={isSelected}
              className={`grid w-full grid-cols-[62px_1fr_64px_46px] items-center gap-2 px-3 py-1.5 text-left transition-colors cursor-pointer sm:grid-cols-[74px_1fr_76px_122px_52px] sm:px-4 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-sky-400 ${rowBg}`}
            >
              {/* Price */}
              <span
                className={`font-mono text-xs font-semibold tabular-nums ${
                  isSimCurrent
                    ? 'text-sky-300'
                    : isEntry
                    ? 'text-amber-300'
                    : tick.price >= 4.025
                    ? 'text-rose-300'
                    : tick.price <= 4.0
                    ? 'text-emerald-300'
                    : 'text-slate-200'
                }`}
              >
                {tick.price.toFixed(4)}
              </span>

              {/* Vol 160m + structural marker */}
              <div className="min-w-0">
                <div className="relative flex h-5 items-center overflow-hidden rounded bg-slate-900/80 px-2">
                  {tick.vol160m > 0 && (
                    <div
                      aria-hidden="true"
                      className={`absolute inset-y-0 left-0 ${
                        tick.role === 'major_resistance' || tick.role === 'invalidation'
                          ? 'bg-rose-500/20'
                          : tick.role === 'support' || tick.role === 'target1'
                          ? 'bg-sky-500/25'
                          : 'bg-slate-600/25'
                      }`}
                      style={{ width: `${volPct}%` }}
                    />
                  )}
                  <div className="relative z-10 flex w-full items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-slate-200 tabular-nums shrink-0">
                      {tick.role === 'entry'
                        ? 'Entry'
                        : tick.role === 'target3'
                        ? 'Wall'
                        : tick.vol160m === 0
                        ? 'EMPTY'
                        : formatCompactVolume(tick.vol160m)}
                    </span>
                    {marker && (
                      <span className={`truncate text-[11px] font-semibold ${marker.tone}`}>
                        {marker.label}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Delta */}
              <div className="text-right">
                {tick.delta !== 0 ? (
                  <div className="flex flex-col items-end gap-0.5">
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        tick.delta < 0 ? 'text-rose-400' : 'text-emerald-400'
                      }`}
                    >
                      {formatCompactVolume(tick.delta)}
                    </span>
                    <div className="h-1 w-12 overflow-hidden rounded-full bg-slate-800 sm:w-14">
                      <div
                        className={tick.delta < 0 ? 'h-full bg-rose-500/80' : 'h-full bg-emerald-500/80'}
                        style={{ width: `${deltaPct}%`, marginLeft: tick.delta < 0 ? 'auto' : '0' }}
                      />
                    </div>
                  </div>
                ) : (
                  <span className="font-mono text-xs text-slate-600">--</span>
                )}
              </div>

              {/* Book & 10s liquidity shift (desktop/tablet) */}
              <div className="hidden text-right font-mono text-xs tabular-nums sm:block">
                {tick.askSize && tick.price >= 4.02 ? (
                  <div className="text-rose-300">
                    Ask {formatCompactVolume(tick.askSize)}
                    {tick.delta10sAsk !== undefined && (
                      <span className="ml-1 text-rose-400">+{tick.delta10sAsk}</span>
                    )}
                  </div>
                ) : tick.bidSize ? (
                  <div className="text-emerald-300">
                    Bid {formatCompactVolume(tick.bidSize)}
                    {tick.delta10sBid !== undefined && (
                      <span
                        className={`ml-1 ${
                          tick.delta10sBid < 0 ? 'text-rose-400' : 'text-emerald-400'
                        }`}
                      >
                        {tick.delta10sBid > 0 ? `+${tick.delta10sBid}` : tick.delta10sBid}
                      </span>
                    )}
                  </div>
                ) : (
                  <span className="text-slate-600">--</span>
                )}
                {tick.icebergNote && (
                  <div className="text-[11px] text-amber-300">Ice {tick.icebergNote}</div>
                )}
              </div>

              {/* PSR */}
              <div className="text-right font-mono text-xs tabular-nums">
                {psr !== null && psrClass ? (
                  <span
                    className={
                      isSupportZone
                        ? psrClass.bias === 'short'
                          ? 'font-semibold text-rose-300'
                          : psrClass.bias === 'long'
                          ? 'font-semibold text-emerald-300'
                          : 'font-semibold text-amber-300'
                        : 'text-slate-400'
                    }
                    title={`PSR = (${formatCompactVolume(tick.vol160m)} / ${formatCompactVolume(vAvg)}) × (1 / √${touches})`}
                  >
                    {psr.toFixed(2)}
                  </span>
                ) : (
                  <span className="text-slate-600">--</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Footer note */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-900/40 px-4 py-2.5 text-xs text-slate-400">
        <span>
          Σ Bid: <strong className="font-mono text-emerald-300">87.5K</strong> · Σ Ask:{' '}
          <strong className="font-mono text-rose-300">76.8K</strong>
        </span>
        <span>
          23-tick Avg (V_avg):{' '}
          <strong className="font-mono text-slate-200">{formatCompactVolume(vAvg)}</strong>
        </span>
      </div>
    </section>
  );
}
