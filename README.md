# PSR Trade Desk

An interactive **Support/Resistance Power Index (PSR)** calculator, DOM order-flow price ladder, and trade execution decision flowchart built with React, TypeScript, Vite, and Tailwind CSS.

## PSR Formula

$$P_{SR} = \left( \frac{\sum V_{\text{level}}}{V_{\text{avg}}} \right) \times \frac{1}{\sqrt{N}}$$

- **$V_{\text{level}}$**: Volume concentration at the target support or resistance node.
- **$V_{\text{avg}}$**: Baseline average volume per price tick/bin across the lookback distribution.
- **$N$**: Number of distinct price touches/retests on that level.

### Execution Regimes
- **`PSR >= 3.0` (Condition Alpha — Fresh Wall):** Protected liquidity wall favoring mean-reversion bounce setups.
- **`2.0 <= PSR < 3.0` (Borderline):** Wait for order-flow delta confirmation.
- **`PSR < 2.0` (Condition Beta — Exhausted Support):** Over-tested, depleted level; avoid counter-trend bounces and favor momentum breakdown continuation.

## Included Views

1. **DOM Diagram (`BTWUSDT M5 · 160m`):**
   - Interactive 25-level DOM price ladder (`4.0850` down to `3.9650`) with `Vol 160m`, signed `Delta`, resting `Bid/Ask` depth, `Δ10s` liquidity shifts, iceberg markers, and per-tick `PSR`.
   - Scenario simulator (`Live 4.0200`, `Break 4.0000`, `Flush 3.9750`, `Reclaim 4.0450`) and retest count `N` controls wired to live PnL and the SVG/node PSR decision flowchart.
2. **M5 Profile:**
   - 17-bin M5 session volume profile (`3.55 – 4.45`, `42.43M` total, `V_avg = 2.50M`, `7.7M` vPOC at `4.08–4.10`) paired with the 4-touch retest timeline.
3. **PSR Calculator:**
   - Preset-driven and custom PSR formula workbench with retest decay schedule (`N = 1..6`) and a copyable terminal ASCII diagram synced with the active parameters.

## Local Development

```bash
npm install
npm run dev
```

### Verification Commands

```bash
# Run unit tests for PSR math and PnL logic
npx tsx --test src/utils/psr.test.ts

# Type-check and build production bundle
npm run lint
npm run build
```
