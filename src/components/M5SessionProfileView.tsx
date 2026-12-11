import {
  calculateAverageVolume,
  calculatePsr,
  formatCompactVolume,
  type SessionBin,
  type TouchEventItem,
} from '../utils/psr';

interface M5SessionProfileViewProps {
  bins: SessionBin[];
  timeline: TouchEventItem[];
  touches: number;
  onChangeTouches: (next: number) => void;
}

export function M5SessionProfileView({
  bins,
  timeline,
  touches,
  onChangeTouches,
}: M5SessionProfileViewProps) {
  const totalVolume = bins.reduce((acc, b) => acc + b.volume, 0);
  const avgVolume = calculateAverageVolume(bins.map((b) => b.volume));
  const maxBinVolume = Math.max(...bins.map((b) => b.volume), 1);

  const supportNodePsr = calculatePsr(4_100_000, avgVolume, touches);
  const pocketNodePsr = calculatePsr(657_100, avgVolume, touches);
  const vpocPsr = calculatePsr(7_700_000, avgVolume, touches);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_0.95fr]">
      {/* Left: 17-bin M5 Session Volume Profile */}
      <section
        aria-label="M5 Session Volume Profile"
        className="rounded-lg border border-slate-800 bg-[#0F172A] p-5"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              BTWUSDT M5 Session Volume Profile (3.55 – 4.45)
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              17 visible price bins · Sum {formatCompactVolume(totalVolume)} · V_avg{' '}
              <span className="font-mono text-slate-200">{formatCompactVolume(avgVolume)}</span>
            </p>
          </div>
          <div className="text-right font-mono text-xs text-slate-300 tabular-nums">
            7.7M vPOC @ 4.08–4.10
          </div>
        </div>

        <div className="mt-4 space-y-1.5">
          {bins.map((bin) => {
            const widthPct = Math.max((bin.volume / maxBinVolume) * 100, 3);
            const binPsr = calculatePsr(bin.volume, avgVolume, touches);

            return (
              <div
                key={bin.label}
                className={`grid grid-cols-[94px_1fr_74px_56px] items-center gap-3 rounded px-2 py-1.5 text-xs ${
                  bin.isVpoc
                    ? 'bg-rose-950/35'
                    : bin.isTargetSupport
                    ? 'bg-sky-950/40'
                    : bin.isLowVolumePocket
                    ? 'bg-amber-950/30'
                    : 'hover:bg-slate-800/40'
                }`}
              >
                <span className="font-mono text-slate-300 tabular-nums">{bin.label}</span>

                <div className="relative flex h-6 items-center overflow-hidden rounded bg-slate-900 px-2">
                  <div
                    aria-hidden="true"
                    className={`absolute inset-y-0 left-0 ${
                      bin.isVpoc
                        ? 'bg-rose-500/35'
                        : bin.isTargetSupport
                        ? 'bg-sky-500/35'
                        : bin.isLowVolumePocket
                        ? 'bg-amber-500/30'
                        : 'bg-slate-600/30'
                    }`}
                    style={{ width: `${widthPct}%` }}
                  />
                  {bin.note && (
                    <span
                      className={`relative z-10 truncate text-[11px] font-medium ${
                        bin.isVpoc
                          ? 'text-rose-200'
                          : bin.isTargetSupport
                          ? 'text-sky-200'
                          : bin.isLowVolumePocket
                          ? 'text-amber-200'
                          : 'text-slate-300'
                      }`}
                    >
                      {bin.note}
                    </span>
                  )}
                </div>

                <span className="text-right font-mono font-medium text-slate-200 tabular-nums">
                  {formatCompactVolume(bin.volume)}
                </span>

                <span
                  className={`text-right font-mono tabular-nums ${
                    binPsr >= 3 ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {binPsr.toFixed(2)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Right: Retest Timeline & Macro PSR Breakdown */}
      <div className="flex flex-col gap-5">
        <section
          aria-label="Macro PSR Breakdown"
          className="rounded-lg border border-slate-800 bg-[#0F172A] p-5"
        >
          <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-100">
                Session PSR Summary (N = {touches})
              </h2>
              <p className="text-xs text-slate-400">
                Macro breakdown below 4.08–4.10 vPOC into thin volume vacuum
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Decrease session touch count"
                onClick={() => onChangeTouches(Math.max(1, touches - 1))}
                className="flex h-8 w-8 items-center justify-center rounded border border-slate-700 bg-slate-800 text-sm text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                -
              </button>
              <span className="w-6 text-center font-mono text-sm font-semibold text-slate-100 tabular-nums">
                {touches}
              </span>
              <button
                type="button"
                aria-label="Increase session touch count"
                onClick={() => onChangeTouches(Math.min(12, touches + 1))}
                className="flex h-8 w-8 items-center justify-center rounded border border-slate-700 bg-slate-800 text-sm text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-md border border-slate-800 bg-slate-900 p-3">
              <div className="text-xs text-slate-400">4.00–4.05 Node</div>
              <div className="mt-1 font-mono text-lg font-bold text-rose-300 tabular-nums">
                {supportNodePsr.toFixed(2)}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                4.1M / 2.5M
              </div>
            </div>

            <div className="rounded-md border border-slate-800 bg-slate-900 p-3">
              <div className="text-xs text-slate-400">3.95–4.00 Pocket</div>
              <div className="mt-1 font-mono text-lg font-bold text-rose-300 tabular-nums">
                {pocketNodePsr.toFixed(2)}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                657.1K / 2.5M
              </div>
            </div>

            <div className="rounded-md border border-slate-800 bg-slate-900 p-3">
              <div className="text-xs text-slate-400">4.08–4.10 vPOC</div>
              <div className="mt-1 font-mono text-lg font-bold text-slate-200 tabular-nums">
                {vpocPsr.toFixed(2)}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                7.7M / 2.5M
              </div>
            </div>
          </div>
        </section>

        <section
          aria-label="Support Retest Timeline"
          className="rounded-lg border border-slate-800 bg-[#0F172A] p-5"
        >
          <h2 className="font-display text-base font-semibold text-slate-100">
            4-Touch Exhaustion Sequence
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Consecutive lower highs (4.41 → 4.29 → 4.18 → 4.08) draining the 4.00 support floor
          </p>

          <ol className="mt-4 divide-y divide-slate-800">
            {timeline.map((item) => (
              <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-100">
                    Touch #{item.id} · {item.time}
                  </span>
                  <span className="font-mono text-xs text-sky-300 tabular-nums">
                    {item.priceZone}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-300">{item.reaction}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">{item.deltaContext}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
