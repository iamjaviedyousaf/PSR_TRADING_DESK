import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import {
  calculatePsr,
  classifyPsr,
  formatCompactVolume,
} from '../utils/psr';
import type { CalculatorPreset } from '../data/btwuData';

interface PsrCalculatorViewProps {
  presets: CalculatorPreset[];
  asciiDiagram: string;
  onCopyDiagram: () => void;
  copied: boolean;
}

export function PsrCalculatorView({
  presets,
  asciiDiagram,
  onCopyDiagram,
  copied,
}: PsrCalculatorViewProps) {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(presets[0].id);
  const [vLevelInput, setVLevelInput] = useState<string>(String(presets[0].vLevel));
  const [vAvgInput, setVAvgInput] = useState<string>(String(presets[0].vAvg));
  const [touchesInput, setTouchesInput] = useState<string>(String(presets[0].touches));

  const parsedVLevel = Number(vLevelInput);
  const parsedVAvg = Number(vAvgInput);
  const parsedTouches = Number(touchesInput);

  const hasValidationError =
    !Number.isFinite(parsedVLevel) ||
    parsedVLevel < 0 ||
    !Number.isFinite(parsedVAvg) ||
    parsedVAvg <= 0 ||
    !Number.isFinite(parsedTouches) ||
    parsedTouches < 1;

  const psr = hasValidationError
    ? 0
    : calculatePsr(parsedVLevel, parsedVAvg, Math.round(parsedTouches));
  const classification = classifyPsr(psr);
  const volumeRatio = hasValidationError ? 0 : parsedVLevel / parsedVAvg;
  const decayFactor = hasValidationError ? 0 : 1 / Math.sqrt(Math.round(parsedTouches));

  const applyPreset = (preset: CalculatorPreset) => {
    setSelectedPresetId(preset.id);
    setVLevelInput(String(preset.vLevel));
    setVAvgInput(String(preset.vAvg));
    setTouchesInput(String(preset.touches));
  };

  const decayRows = [1, 2, 3, 4, 5, 6].map((n) => {
    const val = hasValidationError ? 0 : calculatePsr(parsedVLevel, parsedVAvg, n);
    return {
      n,
      decay: 1 / Math.sqrt(n),
      psr: val,
      cls: classifyPsr(val),
    };
  });

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      {/* Left: Formula Inputs & Presets */}
      <section
        aria-label="PSR Formula Workbench"
        className="rounded-lg border border-slate-800 bg-[#0F172A] p-5"
      >
        <div className="border-b border-slate-800 pb-3">
          <h2 className="font-display text-base font-semibold text-slate-100">
            PSR Formula Workbench
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            P_SR = (V_level / V_avg) × (1 / √N) — Load a chart preset or test custom node values
          </p>
        </div>

        {/* Presets */}
        <div className="mt-4">
          <div className="text-xs font-medium text-slate-300">Quick Presets</div>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {presets.map((preset, idx) => {
              const active = selectedPresetId === preset.id;
              const isLastOdd = idx === presets.length - 1 && presets.length % 2 === 1;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`rounded-md border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    isLastOdd ? 'sm:col-span-2' : ''
                  } ${
                    active
                      ? 'border-sky-500/70 bg-sky-500/10'
                      : 'border-slate-800 bg-slate-900 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-semibold text-slate-100">{preset.name}</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">{preset.subtitle}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Numeric Inputs */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="psr-vlevel" className="block text-xs font-medium text-slate-300">
              Level Volume (V_level)
            </label>
            <input
              id="psr-vlevel"
              type="number"
              min={0}
              step={1000}
              value={vLevelInput}
              onChange={(e) => {
                setSelectedPresetId('custom');
                setVLevelInput(e.target.value);
              }}
              className="mt-1.5 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-slate-100 tabular-nums focus:border-sky-500 focus:outline-none"
            />
            <span className="mt-1 block font-mono text-[11px] text-slate-400">
              {Number.isFinite(parsedVLevel) && parsedVLevel >= 0
                ? formatCompactVolume(parsedVLevel)
                : 'Invalid'}
            </span>
          </div>

          <div>
            <label htmlFor="psr-vavg" className="block text-xs font-medium text-slate-300">
              Baseline Avg (V_avg)
            </label>
            <input
              id="psr-vavg"
              type="number"
              min={1}
              step={1000}
              value={vAvgInput}
              onChange={(e) => {
                setSelectedPresetId('custom');
                setVAvgInput(e.target.value);
              }}
              className="mt-1.5 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-slate-100 tabular-nums focus:border-sky-500 focus:outline-none"
            />
            <span className="mt-1 block font-mono text-[11px] text-slate-400">
              {Number.isFinite(parsedVAvg) && parsedVAvg > 0
                ? formatCompactVolume(parsedVAvg)
                : 'Must be > 0'}
            </span>
          </div>

          <div>
            <label htmlFor="psr-touches" className="block text-xs font-medium text-slate-300">
              Touches (N)
            </label>
            <input
              id="psr-touches"
              type="number"
              min={1}
              max={50}
              step={1}
              value={touchesInput}
              onChange={(e) => {
                setSelectedPresetId('custom');
                setTouchesInput(e.target.value);
              }}
              className="mt-1.5 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-slate-100 tabular-nums focus:border-sky-500 focus:outline-none"
            />
            <span className="mt-1 block font-mono text-[11px] text-slate-400">
              1/√N = {hasValidationError ? '--' : decayFactor.toFixed(3)}
            </span>
          </div>
        </div>

        {hasValidationError && (
          <p role="alert" className="mt-3 text-xs font-medium text-rose-400">
            Enter a non-negative V_level, V_avg &gt; 0, and Touch count N ≥ 1.
          </p>
        )}

        {/* Calculated Output Box */}
        <div className="mt-5 rounded-md border border-slate-800 bg-slate-900 p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs text-slate-400">Calculated PSR Power Index</div>
              <div
                data-testid="calculator-psr-output"
                className={`mt-1 font-mono text-3xl font-bold tabular-nums ${
                  classification.bias === 'long'
                    ? 'text-emerald-400'
                    : classification.bias === 'short'
                    ? 'text-rose-400'
                    : 'text-amber-300'
                }`}
              >
                {psr.toFixed(2)}
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs font-semibold text-slate-200">
                {classification.conditionName}
              </div>
              <div
                className={`mt-0.5 text-sm font-semibold ${
                  classification.bias === 'long'
                    ? 'text-emerald-300'
                    : classification.bias === 'short'
                    ? 'text-rose-300'
                    : 'text-amber-300'
                }`}
              >
                {classification.label}
              </div>
              <div className="mt-1 font-mono text-xs text-slate-400 tabular-nums">
                ({volumeRatio.toFixed(2)} × {decayFactor.toFixed(2)})
              </div>
            </div>
          </div>
          <p className="mt-3 border-t border-slate-800 pt-2.5 text-xs text-slate-300">
            {classification.action}
          </p>
        </div>

        {/* Decay Curve Table */}
        <div className="mt-5">
          <h3 className="text-xs font-semibold text-slate-300">
            Retest Decay Schedule (N = 1 to 6)
          </h3>
          <div className="mt-2 overflow-hidden rounded-md border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400">
                <tr>
                  <th className="px-3 py-2 font-medium">Touch N</th>
                  <th className="px-3 py-2 font-medium text-right">1 / √N</th>
                  <th className="px-3 py-2 font-medium text-right">PSR</th>
                  <th className="px-3 py-2 font-medium text-right">Regime</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-[#0B111E]">
                {decayRows.map((row) => (
                  <tr
                    key={row.n}
                    className={
                      Math.round(parsedTouches) === row.n ? 'bg-slate-800/60' : ''
                    }
                  >
                    <td className="px-3 py-2 font-mono text-slate-200 tabular-nums">
                      N = {row.n}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-slate-400 tabular-nums">
                      {row.decay.toFixed(2)}
                    </td>
                    <td
                      className={`px-3 py-2 text-right font-mono font-semibold tabular-nums ${
                        row.cls.bias === 'long'
                          ? 'text-emerald-300'
                          : row.cls.bias === 'short'
                          ? 'text-rose-300'
                          : 'text-amber-300'
                      }`}
                    >
                      {row.psr.toFixed(2)}
                    </td>
                    <td className="px-3 py-2 text-right text-slate-300">
                      {row.cls.bias === 'long'
                        ? 'Long Bounce'
                        : row.cls.bias === 'short'
                        ? 'Short Breakdown'
                        : 'Neutral'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Right: Shareable ASCII Diagram Output */}
      <section
        aria-label="Text Diagram Reference"
        className="flex flex-col rounded-lg border border-slate-800 bg-[#0F172A] p-5"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              Compact Terminal Diagram
            </h2>
            <p className="text-xs text-slate-400">
              Synced dynamically with your current touch count N and simulated mark
            </p>
          </div>
          <button
            type="button"
            onClick={onCopyDiagram}
            className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Text</span>
              </>
            )}
          </button>
        </div>

        <pre className="mt-4 flex-1 overflow-x-auto rounded-md border border-slate-800 bg-[#070B14] p-4 font-mono text-xs leading-relaxed text-slate-200">
          {asciiDiagram}
        </pre>
      </section>
    </div>
  );
}
