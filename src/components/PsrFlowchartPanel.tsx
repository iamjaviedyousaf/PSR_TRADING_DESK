import { RotateCcw, TrendingDown, TrendingUp } from 'lucide-react';
import {
  calculatePositionPnl,
  calculatePsr,
  classifyPsr,
  evaluateTradeOutcome,
  formatCompactVolume,
  formatSignedCurrency,
  type DomTick,
} from '../utils/psr';

interface PsrFlowchartPanelProps {
  selectedTick: DomTick;
  vAvg: number;
  touches: number;
  onChangeTouches: (next: number) => void;
  simulatedPrice: number;
  onSimulatePrice: (price: number) => void;
  entryPrice: number;
  positionSize: number;
  invalidationPrice: number;
  target1Price: number;
  target2Price: number;
  psr40150: number;
  psr40000: number;
  psr39850: number;
}

const SCENARIO_BUTTONS = [
  { label: 'Live 4.0200', price: 4.0200 },
  { label: 'Break 4.0000', price: 3.9980 },
  { label: 'Flush 3.9750', price: 3.9750 },
  { label: 'Reclaim 4.0450', price: 4.0450 },
];

export function PsrFlowchartPanel({
  selectedTick,
  vAvg,
  touches,
  onChangeTouches,
  simulatedPrice,
  onSimulatePrice,
  entryPrice,
  positionSize,
  invalidationPrice,
  target1Price,
  target2Price,
  psr40150,
  psr40000,
  psr39850,
}: PsrFlowchartPanelProps) {
  const inspectedPsr =
    selectedTick.vol160m > 0
      ? calculatePsr(selectedTick.vol160m, vAvg, touches)
      : psr40150;
  const classification = classifyPsr(inspectedPsr);
  const pnl = calculatePositionPnl('short', positionSize, entryPrice, simulatedPrice);
  const outcome = evaluateTradeOutcome(
    simulatedPrice,
    invalidationPrice,
    target1Price,
    target2Price
  );

  const isShortBias = classification.bias === 'short';
  const isLongBias = classification.bias === 'long';

  return (
    <div className="flex flex-col gap-5">
      {/* Interactive Scenario & Touch Controls */}
      <section
        aria-label="Trade Scenario Simulator"
        className="rounded-lg border border-slate-800 bg-[#0F172A] p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              Scenario Simulator &amp; Touch Decay
            </h2>
            <p className="text-xs text-slate-400">
              Test price triggers or retest count N to see the decision path update
            </p>
          </div>
          {simulatedPrice !== 4.02 && (
            <button
              type="button"
              onClick={() => onSimulatePrice(4.02)}
              className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Live</span>
            </button>
          )}
        </div>

        <div className="mt-3 flex flex-col gap-2.5">
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4" role="group" aria-label="Price simulation presets">
            {SCENARIO_BUTTONS.map((btn) => {
              const active = Math.abs(simulatedPrice - btn.price) < 0.0001;
              return (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => onSimulatePrice(btn.price)}
                  className={`rounded-md border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-sky-500/60 bg-sky-500/15 text-sky-200'
                      : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700 hover:text-slate-100'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 rounded-md border border-slate-800 bg-slate-900 px-3 py-1.5">
            <span className="text-xs text-slate-400">
              Retest Count (N) · Decay <span className="font-mono text-slate-200">1/√{touches} = {(1 / Math.sqrt(touches)).toFixed(2)}</span>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease touch count"
                onClick={() => onChangeTouches(Math.max(1, touches - 1))}
                className="flex h-7 w-7 items-center justify-center rounded border border-slate-700 bg-slate-800 text-sm font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                -
              </button>
              <span
                data-testid="touch-count-value"
                className="w-6 text-center font-mono text-sm font-semibold text-slate-100 tabular-nums"
              >
                {touches}
              </span>
              <button
                type="button"
                aria-label="Increase touch count"
                onClick={() => onChangeTouches(Math.min(12, touches + 1))}
                className="flex h-7 w-7 items-center justify-center rounded border border-slate-700 bg-slate-800 text-sm font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Live Simulated Position Bar */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-3 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <span>Position:</span>
            <strong className="font-mono text-amber-300">
              Short -{positionSize} @ {entryPrice.toFixed(4)}
            </strong>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>Mark:</span>
            <strong className="font-mono text-sky-300">{simulatedPrice.toFixed(4)}</strong>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Simulated PnL:</span>
            <strong
              data-testid="simulated-pnl"
              className={`font-mono text-sm font-semibold tabular-nums ${
                pnl > 0.01 ? 'text-emerald-400' : pnl < -0.01 ? 'text-rose-400' : 'text-slate-200'
              }`}
            >
              {formatSignedCurrency(pnl)}
            </strong>
          </div>
        </div>
      </section>

      {/* Visual PSR Decision Flowchart */}
      <section
        aria-label="PSR Decision Flowchart"
        className="rounded-lg border border-slate-800 bg-[#0F172A] p-4"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              PSR Decision Flowchart
            </h2>
            <p className="text-xs text-slate-400">
              Inspected level:{' '}
              <span className="font-mono text-slate-200">{selectedTick.price.toFixed(4)}</span>
              {' · '}
              <span>
                Vol {selectedTick.vol160m > 0 ? formatCompactVolume(selectedTick.vol160m) : 'Marker'}
              </span>
              {' · '}
              <span>1/√{touches} = {(1 / Math.sqrt(touches)).toFixed(2)}</span>
            </p>
          </div>
          <span
            data-testid="flowchart-verdict"
            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
              isShortBias
                ? 'text-rose-300'
                : isLongBias
                ? 'text-emerald-300'
                : 'text-amber-300'
            }`}
          >
            {isShortBias ? (
              <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {classification.label}
          </span>
        </div>

        {/* Flowchart Nodes */}
        <div className="mt-4 flex flex-col items-center">
          {/* Node 1: Support Nodes & Formula */}
          <div className="w-full max-w-md rounded-md border border-slate-700 bg-slate-900 px-4 py-3 text-center">
            <div className="text-xs font-medium text-slate-400">
              Support Volume Nodes (4.0150 / 4.0000 / 3.9850 VAL)
            </div>
            <div className="mt-1 font-mono text-sm font-semibold text-slate-100 tabular-nums">
              PSR = {psr40150.toFixed(2)} / {psr40000.toFixed(2)} / {psr39850.toFixed(2)}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Inspected {selectedTick.price.toFixed(4)} →{' '}
              <span className="font-mono font-semibold text-sky-300">
                PSR {inspectedPsr.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Vertical connector */}
          <svg
            aria-hidden="true"
            viewBox="0 0 360 36"
            className="h-9 w-full max-w-md text-slate-600"
          >
            <line x1="180" y1="0" x2="180" y2="14" stroke="currentColor" strokeWidth="1.5" />
            <line x1="88" y1="14" x2="272" y2="14" stroke="currentColor" strokeWidth="1.5" />
            <line
              x1="88"
              y1="14"
              x2="88"
              y2="36"
              stroke={isLongBias ? '#34D399' : '#475569'}
              strokeWidth={isLongBias ? '2.2' : '1.5'}
            />
            <line
              x1="272"
              y1="14"
              x2="272"
              y2="36"
              stroke={isShortBias ? '#FB7185' : '#475569'}
              strokeWidth={isShortBias ? '2.2' : '1.5'}
            />
          </svg>

          {/* Threshold Gate: Long vs Short */}
          <div className="grid w-full max-w-md grid-cols-2 gap-3">
            <div
              className={`rounded-md border px-3 py-2.5 text-center transition-colors ${
                isLongBias
                  ? 'border-emerald-500/70 bg-emerald-950/40 text-emerald-100'
                  : 'border-slate-800 bg-slate-900/50 text-slate-500'
              }`}
            >
              <div className="font-mono text-xs font-semibold">PSR ≥ 3.00</div>
              <div className="mt-0.5 text-xs font-medium">Condition Alpha</div>
              <div className="mt-1 text-[11px]">Fresh Wall → Long Bounce</div>
            </div>

            <div
              className={`rounded-md border px-3 py-2.5 text-center transition-colors ${
                isShortBias
                  ? 'border-rose-500/70 bg-rose-950/40 text-rose-100'
                  : 'border-slate-800 bg-slate-900/50 text-slate-500'
              }`}
            >
              <div className="font-mono text-xs font-semibold">PSR &lt; 2.00</div>
              <div className="mt-0.5 text-xs font-medium">Condition Beta (Active)</div>
              <div className="mt-1 text-[11px]">Exhausted → Hold Short (-2000)</div>
            </div>
          </div>

          {/* Outcome Split from Active Short Branch */}
          <svg
            aria-hidden="true"
            viewBox="0 0 360 36"
            className="h-9 w-full max-w-md text-slate-600"
          >
            <line x1="272" y1="0" x2="272" y2="12" stroke="#FB7185" strokeWidth="1.5" />
            <line x1="90" y1="12" x2="272" y2="12" stroke="#475569" strokeWidth="1.5" />
            <line
              x1="90"
              y1="12"
              x2="90"
              y2="36"
              stroke={
                outcome === 'target1_hit' || outcome === 'target2_flush'
                  ? '#34D399'
                  : '#475569'
              }
              strokeWidth={
                outcome === 'target1_hit' || outcome === 'target2_flush' ? '2.2' : '1.5'
              }
            />
            <line
              x1="272"
              y1="12"
              x2="272"
              y2="36"
              stroke={outcome === 'invalidated' ? '#FB7185' : '#475569'}
              strokeWidth={outcome === 'invalidated' ? '2.2' : '1.5'}
            />
          </svg>

          {/* Outcome Leaf Nodes */}
          <div className="grid w-full max-w-md grid-cols-2 gap-3">
            <div
              data-testid="outcome-breakdown"
              className={`rounded-md border px-3 py-2.5 text-center transition-colors ${
                outcome === 'target1_hit' || outcome === 'target2_flush'
                  ? 'border-emerald-500/70 bg-emerald-950/40 text-emerald-100'
                  : 'border-slate-800 bg-slate-900/70 text-slate-300'
              }`}
            >
              <div className="font-mono text-xs font-semibold">Breaks 4.0000</div>
              <div className="mt-0.5 text-[11px] text-slate-400">13.3K Bid Wall Eaten</div>
              <div className="mt-1.5 text-xs font-medium text-emerald-300">
                {outcome === 'target2_flush'
                  ? 'Target 2 Hit (3.9750)'
                  : outcome === 'target1_hit'
                  ? 'Target 1 Broken -> 3.9750'
                  : 'Flush 3.9750 → 3.9650'}
              </div>
            </div>

            <div
              data-testid="outcome-invalidation"
              className={`rounded-md border px-3 py-2.5 text-center transition-colors ${
                outcome === 'invalidated'
                  ? 'border-rose-500/80 bg-rose-950/60 text-rose-100'
                  : 'border-slate-800 bg-slate-900/70 text-slate-300'
              }`}
            >
              <div className="font-mono text-xs font-semibold">Breaks Above 4.0400</div>
              <div className="mt-0.5 text-[11px] text-slate-400">Positive Delta Reclaim</div>
              <div className="mt-1.5 text-xs font-medium text-rose-300">
                {outcome === 'invalidated'
                  ? 'INVALIDATED — Exit Short'
                  : 'Short Invalidated (Exit)'}
              </div>
            </div>
          </div>
        </div>

        {/* Step-by-Step Guide */}
        <div className="mt-5 border-t border-slate-800 pt-4">
          <h3 className="text-xs font-semibold tracking-wide text-slate-300">
            Execution Checklist for BTWUSDT M5
          </h3>
          <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-300">
            <li>
              <strong className="text-slate-100">1. Resistance Cap (4.0200 – 4.0400):</strong>{' '}
              3× 1.5K iceberg absorption at <span className="font-mono text-slate-100">4.0200</span>{' '}
              and <span className="font-mono text-rose-300">+675</span> added asks at{' '}
              <span className="font-mono text-slate-100">4.0250</span> cap bounces while bids at{' '}
              <span className="font-mono text-slate-100">4.0100</span> (<span className="font-mono text-rose-300">-362</span>) and{' '}
              <span className="font-mono text-slate-100">4.0050</span> (<span className="font-mono text-rose-300">-797</span>) pull.
            </li>
            <li>
              <strong className="text-slate-100">2. Target 1 Watch (4.0000):</strong>{' '}
              Monitor the <span className="font-mono text-emerald-300">13.3K</span> resting bid wall.
              If filled by negative Delta, the empty{' '}
              <span className="font-mono text-slate-100">3.9800</span> air pocket accelerates price toward{' '}
              <span className="font-mono text-emerald-300">3.9750</span> (Target 2) and{' '}
              <span className="font-mono text-emerald-300">3.9650</span> (Target 3 · 18.3K wall).
            </li>
            <li>
              <strong className="text-slate-100">3. Risk Invalidation:</strong>{' '}
              Exit short if buyers clear <span className="font-mono text-rose-300">4.0400</span>{' '}
              (414.3K node) with sustained positive Delta, opening a squeeze back to the{' '}
              <span className="font-mono text-rose-300">4.0800</span> HVN (756.3K).
            </li>
          </ol>
        </div>
      </section>
    </div>
  );
}
