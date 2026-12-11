export type PsrRegime = 'long_bounce' | 'neutral' | 'short_breakdown';
export type PositionSide = 'short' | 'long';
export type TradeOutcome = 'holding' | 'target1_hit' | 'target2_flush' | 'invalidated';

export interface DomTick {
  price: number;
  vol160m: number; // raw units, e.g. 464900 for 464.9K
  delta: number; // signed delta units
  bidSize?: number;
  askSize?: number;
  delta10sBid?: number;
  delta10sAsk?: number;
  icebergNote?: string;
  tag?: string;
  role?: 'major_resistance' | 'invalidation' | 'cap' | 'current' | 'entry' | 'support' | 'target1' | 'val' | 'air_pocket' | 'target2' | 'target3';
}

export interface SessionBin {
  label: string;
  low: number;
  high: number;
  volume: number;
  isVpoc?: boolean;
  isTargetSupport?: boolean;
  isLowVolumePocket?: boolean;
  note?: string;
}

export interface TouchEventItem {
  id: number;
  time: string;
  priceZone: string;
  reaction: string;
  deltaContext: string;
}

export interface PsrClassification {
  regime: PsrRegime;
  conditionName: string;
  label: string;
  action: string;
  bias: 'long' | 'neutral' | 'short';
}

export function calculatePsr(vLevel: number, vAvg: number, touches: number): number {
  if (vLevel < 0 || vAvg <= 0 || touches <= 0) {
    return 0;
  }
  const volumeRatio = vLevel / vAvg;
  const decayFactor = 1 / Math.sqrt(touches);
  return volumeRatio * decayFactor;
}

export function classifyPsr(psr: number): PsrClassification {
  if (psr >= 3.0) {
    return {
      regime: 'long_bounce',
      conditionName: 'Condition Alpha: Fresh Wall',
      label: 'Long Bounce Favored',
      action: 'Protected wall — mean-reversion bounce setup active',
      bias: 'long',
    };
  }
  if (psr >= 2.0) {
    return {
      regime: 'neutral',
      conditionName: 'Borderline Zone (2.0 - 2.99)',
      label: 'Neutral / Wait Confirmation',
      action: 'Require order-flow delta confirmation before entry',
      bias: 'neutral',
    };
  }
  return {
    regime: 'short_breakdown',
    conditionName: 'Condition Beta: Exhausted Support',
    label: 'Short Breakdown Favored',
    action: 'Avoid Longs — hold or enter momentum breakdown Short',
    bias: 'short',
  };
}

export function calculateAverageVolume(volumes: number[]): number {
  const valid = volumes.filter((v) => Number.isFinite(v) && v >= 0);
  if (valid.length === 0) return 0;
  const sum = valid.reduce((acc, v) => acc + v, 0);
  return sum / valid.length;
}

export function calculatePositionPnl(
  side: PositionSide,
  size: number,
  entryPrice: number,
  currentPrice: number
): number {
  if (size <= 0 || entryPrice <= 0 || currentPrice <= 0) return 0;
  const diff = side === 'short' ? entryPrice - currentPrice : currentPrice - entryPrice;
  return diff * size;
}

export function evaluateTradeOutcome(
  currentPrice: number,
  invalidationPrice: number,
  target1Price: number,
  target2Price: number
): TradeOutcome {
  if (currentPrice >= invalidationPrice) {
    return 'invalidated';
  }
  if (currentPrice <= target2Price) {
    return 'target2_flush';
  }
  if (currentPrice <= target1Price) {
    return 'target1_hit';
  }
  return 'holding';
}

export function formatCompactVolume(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs === 0) return '0';
  if (abs >= 1_000_000) {
    return `${sign}${Number((abs / 1_000_000).toFixed(2))}M`;
  }
  if (abs >= 1_000) {
    return `${sign}${Number((abs / 1_000).toFixed(1))}K`;
  }
  return `${sign}${abs.toFixed(0)}`;
}

export function formatSignedCurrency(value: number): string {
  const abs = Math.abs(value).toFixed(2);
  if (value > 0.005) return `+$${abs}`;
  if (value < -0.005) return `-$${abs}`;
  return '$0.00';
}

export function generateAsciiDiagram(params: {
  symbol: string;
  timeframe: string;
  currentPrice: number;
  entryPrice: number;
  positionSize: number;
  psr40150: number;
  psr40000: number;
  psr39850: number;
  touches: number;
}): string {
  const {
    symbol,
    timeframe,
    currentPrice,
    entryPrice,
    positionSize,
    psr40150,
    psr40000,
    psr39850,
    touches,
  } = params;

  return [
    `      ${symbol} ${timeframe} - SHORT TRADE DIAGRAM`,
    '==============================================',
    '',
    '4.0800 | [756.3K HVN] Major Resistance',
    '   ^   | (Exit/Invalidated if reclaimed)',
    '   |   |',
    '4.0400 | [414.3K | -25.4K Delta] <--- STOP ZONE',
    '4.0250 | Ask +675 added (d10s)  <--- CAP',
    '-------+--------------------------------------',
    `${currentPrice.toFixed(4)} | >>> CURRENT PRICE <<< (3x 1.5K Ice)`,
    `${entryPrice.toFixed(4)} | >>> YOUR SHORT (-${positionSize}) <<<`,
    `4.0150 | PSR = ${psr40150.toFixed(2)} (< 2.0) | Bids pulled`,
    '   |   |                    | below (-362/-797)',
    '   v',
    `4.0000 | [TARGET 1] 13.3K Bid Wall (PSR = ${psr40000.toFixed(2)})`,
    '   |   |  (Break here = fast drop)',
    '   v',
    `3.9850 | VAL (PSR = ${psr39850.toFixed(2)}) - Empty at 3.9800`,
    '3.9750 | [TARGET 2] 107.0K Sweep Low',
    '   |',
    '   v',
    '3.9650 | [TARGET 3] 18.3K Major Bid Wall',
    '',
    '==============================================',
    `      PSR DECISION FLOWCHART (N = ${touches})`,
    '==============================================',
    `PSR = ${psr40150.toFixed(2)} / ${psr40000.toFixed(2)} / ${psr39850.toFixed(2)}`,
    '  -> Breaks 4.0000 (13.3K Bid Eaten) => Flush 3.9750 -> 3.9650',
    '  -> Breaks ABOVE 4.0400 (+Delta)     => Short Invalidated (Exit)',
  ].join('\n');
}
