import { useMemo, useState } from 'react';
import { TopBar, type WorkspaceTab } from './components/TopBar';
import { DomLadderDiagram } from './components/DomLadderDiagram';
import { PsrFlowchartPanel } from './components/PsrFlowchartPanel';
import { M5SessionProfileView } from './components/M5SessionProfileView';
import { PsrCalculatorView } from './components/PsrCalculatorView';
import {
  BTWUSDT_23_TICK_VOLUMES,
  BTWUSDT_DOM_TICKS,
  BTWUSDT_LIVE_CONFIG,
  BTWUSDT_M5_SESSION_BINS,
  BTWUSDT_TOUCH_TIMELINE,
  CALCULATOR_PRESETS,
} from './data/btwuData';
import {
  calculateAverageVolume,
  calculatePositionPnl,
  calculatePsr,
  classifyPsr,
  formatCompactVolume,
  formatSignedCurrency,
  generateAsciiDiagram,
} from './utils/psr';

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('diagram');
  const [touches, setTouches] = useState<number>(BTWUSDT_LIVE_CONFIG.touches);
  const [simulatedPrice, setSimulatedPrice] = useState<number>(
    BTWUSDT_LIVE_CONFIG.currentPrice
  );
  const [selectedPrice, setSelectedPrice] = useState<number>(4.0150);
  const [copied, setCopied] = useState<boolean>(false);

  const vAvgDom = useMemo(
    () => calculateAverageVolume(BTWUSDT_23_TICK_VOLUMES),
    []
  );

  const psr40150 = useMemo(() => calculatePsr(464_900, vAvgDom, touches), [vAvgDom, touches]);
  const psr40000 = useMemo(() => calculatePsr(178_900, vAvgDom, touches), [vAvgDom, touches]);
  const psr39850 = useMemo(() => calculatePsr(5_500, vAvgDom, touches), [vAvgDom, touches]);

  const selectedTick = useMemo(
    () =>
      BTWUSDT_DOM_TICKS.find((t) => Math.abs(t.price - selectedPrice) < 0.0001) ??
      BTWUSDT_DOM_TICKS[15],
    [selectedPrice]
  );

  const livePnl = calculatePositionPnl(
    BTWUSDT_LIVE_CONFIG.positionSide,
    BTWUSDT_LIVE_CONFIG.positionSize,
    BTWUSDT_LIVE_CONFIG.entryPrice,
    simulatedPrice
  );

  const activeBias = classifyPsr(psr40150);

  const asciiDiagram = useMemo(
    () =>
      generateAsciiDiagram({
        symbol: BTWUSDT_LIVE_CONFIG.symbol,
        timeframe: BTWUSDT_LIVE_CONFIG.timeframe,
        currentPrice: simulatedPrice,
        entryPrice: BTWUSDT_LIVE_CONFIG.entryPrice,
        positionSize: BTWUSDT_LIVE_CONFIG.positionSize,
        psr40150,
        psr40000,
        psr39850,
        touches,
      }),
    [simulatedPrice, psr40150, psr40000, psr39850, touches]
  );

  const handleCopyDiagram = async () => {
    try {
      await navigator.clipboard.writeText(asciiDiagram);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div id="top" className="min-h-screen bg-[#0B111E] text-slate-100">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onCopyDiagram={handleCopyDiagram}
        copied={copied}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
        {/* Context Header & 4-Column Summary Strip */}
        <div className="mb-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="font-display text-xl font-bold tracking-tight text-slate-50 sm:text-2xl">
              BTWUSDT M5 Order-Flow &amp; PSR Execution Map
            </h1>
            <p className="text-xs text-slate-400">
              <span>{BTWUSDT_LIVE_CONFIG.exchange}</span>
              <span aria-hidden="true" className="mx-2 text-slate-600">·</span>
              <span>{BTWUSDT_LIVE_CONFIG.domWindow} DOM Window</span>
              <span aria-hidden="true" className="mx-2 text-slate-600">·</span>
              <span className="font-mono">{BTWUSDT_LIVE_CONFIG.timestampLabel}</span>
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-slate-800 bg-slate-800 lg:grid-cols-4">
            <div className="bg-[#0F172A] px-4 py-3">
              <div className="text-xs text-slate-400">
                {simulatedPrice === 4.02 ? 'Live Price' : 'Simulated Mark'}
              </div>
              <div className="mt-1 font-mono text-lg font-semibold text-sky-300 tabular-nums">
                {simulatedPrice.toFixed(4)}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                3× 1.5K Iceberg at 4.0200
              </div>
            </div>

            <div className="bg-[#0F172A] px-4 py-3">
              <div className="text-xs text-slate-400">Short Position (-2,000)</div>
              <div
                className={`mt-1 font-mono text-lg font-semibold tabular-nums ${
                  livePnl > 0.01
                    ? 'text-emerald-400'
                    : livePnl < -0.01
                    ? 'text-rose-400'
                    : 'text-slate-100'
                }`}
              >
                {formatSignedCurrency(livePnl)}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-400 tabular-nums">
                Entry {BTWUSDT_LIVE_CONFIG.entryPrice.toFixed(4)}
              </div>
            </div>

            <div className="bg-[#0F172A] px-4 py-3">
              <div className="text-xs text-slate-400">Support PSR (4.0150 / 4.0000)</div>
              <div className="mt-1 font-mono text-lg font-semibold text-rose-300 tabular-nums">
                {psr40150.toFixed(2)} / {psr40000.toFixed(2)}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-400 tabular-nums">
                N = {touches} · V_avg {formatCompactVolume(vAvgDom)}
              </div>
            </div>

            <div className="bg-[#0F172A] px-4 py-3">
              <div className="text-xs text-slate-400">PSR Bias Verdict</div>
              <div
                className={`mt-1 text-base font-semibold ${
                  activeBias.bias === 'short'
                    ? 'text-rose-300'
                    : activeBias.bias === 'long'
                    ? 'text-emerald-300'
                    : 'text-amber-300'
                }`}
              >
                {activeBias.label}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                {activeBias.conditionName}
              </div>
            </div>
          </div>
        </div>

        {/* Active View */}
        {activeTab === 'diagram' && (
          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <DomLadderDiagram
              ticks={BTWUSDT_DOM_TICKS}
              vAvg={vAvgDom}
              touches={touches}
              simulatedPrice={simulatedPrice}
              entryPrice={BTWUSDT_LIVE_CONFIG.entryPrice}
              selectedPrice={selectedPrice}
              onSelectPrice={setSelectedPrice}
            />
            <PsrFlowchartPanel
              selectedTick={selectedTick}
              vAvg={vAvgDom}
              touches={touches}
              onChangeTouches={setTouches}
              simulatedPrice={simulatedPrice}
              onSimulatePrice={setSimulatedPrice}
              entryPrice={BTWUSDT_LIVE_CONFIG.entryPrice}
              positionSize={BTWUSDT_LIVE_CONFIG.positionSize}
              invalidationPrice={BTWUSDT_LIVE_CONFIG.invalidationPrice}
              target1Price={BTWUSDT_LIVE_CONFIG.target1Price}
              target2Price={BTWUSDT_LIVE_CONFIG.target2Price}
              psr40150={psr40150}
              psr40000={psr40000}
              psr39850={psr39850}
            />
          </div>
        )}

        {activeTab === 'profile' && (
          <M5SessionProfileView
            bins={BTWUSDT_M5_SESSION_BINS}
            timeline={BTWUSDT_TOUCH_TIMELINE}
            touches={touches}
            onChangeTouches={setTouches}
          />
        )}

        {activeTab === 'calculator' && (
          <PsrCalculatorView
            presets={CALCULATOR_PRESETS}
            asciiDiagram={asciiDiagram}
            onCopyDiagram={handleCopyDiagram}
            copied={copied}
          />
        )}
      </main>
    </div>
  );
}
