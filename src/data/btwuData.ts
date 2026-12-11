import type { DomTick, SessionBin, TouchEventItem } from '../utils/psr';

export const BTWUSDT_LIVE_CONFIG = {
  symbol: 'BTWUSDT',
  exchange: 'Binance Futures',
  timeframe: 'M5',
  domWindow: '160m',
  timestampLabel: '5:33:18 PM',
  currentPrice: 4.0200,
  entryPrice: 4.0180,
  positionSide: 'short' as const,
  positionSize: 2000,
  touches: 4,
  invalidationPrice: 4.0400,
  majorResistancePrice: 4.0800,
  target1Price: 4.0000,
  target2Price: 3.9750,
  target3Price: 3.9650,
  totalBidDepth: 87_500,
  totalAskDepth: 76_800,
};

// Exact 23 ticks in Vol 160m (4.0850 down to 3.9750, totaling ~6,392.1K -> V_avg = 277.9K)
// plus 3.9650 resting bid wall context row (vol160m: 0 for V_avg alignment)
export const BTWUSDT_DOM_TICKS: DomTick[] = [
  { price: 4.0850, vol160m: 286_400, delta: -19_200, askSize: 4_100, tag: 'Upper Supply' },
  {
    price: 4.0800,
    vol160m: 756_300,
    delta: -37_000,
    askSize: 6_000,
    tag: '756.3K HVN Major Resistance',
    role: 'major_resistance',
  },
  { price: 4.0750, vol160m: 368_500, delta: -36_800, askSize: 3_400 },
  { price: 4.0700, vol160m: 264_000, delta: -16_500, askSize: 2_900 },
  { price: 4.0650, vol160m: 198_600, delta: -14_100, askSize: 2_200 },
  { price: 4.0600, vol160m: 165_200, delta: -11_800, askSize: 1_900 },
  { price: 4.0550, vol160m: 142_800, delta: -10_400, askSize: 2_400 },
  { price: 4.0500, vol160m: 228_100, delta: -15_900, askSize: 3_800 },
  { price: 4.0450, vol160m: 282_000, delta: -17_400, askSize: 4_200 },
  {
    price: 4.0400,
    vol160m: 414_300,
    delta: -25_400,
    askSize: 6_200,
    tag: 'Stop / Invalidation Zone',
    role: 'invalidation',
  },
  { price: 4.0350, vol160m: 289_400, delta: 6_800, askSize: 3_100 },
  { price: 4.0300, vol160m: 241_200, delta: 7_100, askSize: 3_600, delta10sAsk: 44 },
  {
    price: 4.0250,
    vol160m: 234_100,
    delta: -8_900,
    askSize: 5_000,
    delta10sAsk: 675,
    icebergNote: '1x 19',
    tag: 'Immediate Resistance Cap',
    role: 'cap',
  },
  {
    price: 4.0200,
    vol160m: 200_500,
    delta: -18_700,
    bidSize: 270,
    askSize: 2_100,
    icebergNote: '3x 1.5K',
    tag: 'Live Price · Absorption',
    role: 'current',
  },
  {
    price: 4.0180,
    vol160m: 0, // marker row between 4.0200 and 4.0150; excluded from 23-tick V_avg
    delta: 0,
    tag: 'Your Short Entry (-2000)',
    role: 'entry',
  },
  {
    price: 4.0150,
    vol160m: 464_900,
    delta: -15_600,
    bidSize: 3_900,
    delta10sBid: 401,
    tag: 'Primary Cluster Under Entry',
    role: 'support',
  },
  {
    price: 4.0100,
    vol160m: 284_400,
    delta: -22_800,
    bidSize: 2_900,
    delta10sBid: -362,
    tag: 'Bids Pulling',
  },
  {
    price: 4.0050,
    vol160m: 212_400,
    delta: -20_500,
    bidSize: 4_400,
    delta10sBid: -797,
    tag: 'Bids Pulling',
  },
  {
    price: 4.0000,
    vol160m: 178_900,
    delta: -29_800,
    bidSize: 13_300,
    tag: 'Target 1 · 13.3K Bid Wall',
    role: 'target1',
  },
  { price: 3.9950, vol160m: 628_700, delta: -14_200, bidSize: 3_100 },
  { price: 3.9900, vol160m: 438_900, delta: -12_600, bidSize: 2_600 },
  {
    price: 3.9850,
    vol160m: 5_500,
    delta: -3_200,
    bidSize: 4_700,
    tag: 'Value Area Low (VAL)',
    role: 'val',
  },
  {
    price: 3.9800,
    vol160m: 0,
    delta: 0,
    bidSize: 1_200,
    tag: 'Empty Air Pocket · Fast Flush',
    role: 'air_pocket',
  },
  {
    price: 3.9750,
    vol160m: 107_000,
    delta: -11_800,
    bidSize: 3_500,
    tag: 'Target 2 · Recent Sweep Low',
    role: 'target2',
  },
  {
    price: 3.9650,
    vol160m: 0, // outside 23-tick window; resting order-book wall
    delta: 0,
    bidSize: 18_300,
    tag: 'Target 3 · 18.3K Major Bid Wall',
    role: 'target3',
  },
];

// 23-tick Vol 160m average (~277.9K)
export const BTWUSDT_23_TICK_VOLUMES = BTWUSDT_DOM_TICKS
  .filter((t) => t.role !== 'entry' && t.role !== 'target3')
  .map((t) => t.vol160m);

// 17-bin M5 Session Volume Profile (3.55 - 4.45, Sum = 42.43M, V_avg = 2.50M)
export const BTWUSDT_M5_SESSION_BINS: SessionBin[] = [
  { label: '4.40 - 4.45', low: 4.40, high: 4.45, volume: 352_900, note: 'Session High Rejection' },
  { label: '4.35 - 4.40', low: 4.35, high: 4.40, volume: 208_200 },
  { label: '4.30 - 4.35', low: 4.30, high: 4.35, volume: 814_200 },
  { label: '4.25 - 4.30', low: 4.25, high: 4.30, volume: 1_300_000, note: '2:25 PM Lower High (4.29)' },
  { label: '4.20 - 4.25', low: 4.20, high: 4.25, volume: 1_700_000 },
  { label: '4.15 - 4.20', low: 4.15, high: 4.20, volume: 2_700_000 },
  { label: '4.10 - 4.15', low: 4.10, high: 4.15, volume: 5_600_000 },
  { label: '4.05 - 4.10', low: 4.05, high: 4.10, volume: 7_700_000, isVpoc: true, note: 'Session vPOC (4.08 - 4.10)' },
  { label: '4.00 - 4.05', low: 4.00, high: 4.05, volume: 4_100_000, isTargetSupport: true, note: 'Active 4.00 Support Node (PSR 0.82)' },
  { label: '3.95 - 4.00', low: 3.95, high: 4.00, volume: 657_100, isLowVolumePocket: true, note: 'Thin Breakdown Pocket (PSR 0.13)' },
  { label: '3.90 - 3.95', low: 3.90, high: 3.95, volume: 1_400_000 },
  { label: '3.85 - 3.90', low: 3.85, high: 3.90, volume: 1_500_000 },
  { label: '3.80 - 3.85', low: 3.80, high: 3.85, volume: 4_400_000, note: 'Downside Macro Target HVN' },
  { label: '3.75 - 3.80', low: 3.75, high: 3.80, volume: 4_500_000, note: 'Downside Macro Target HVN' },
  { label: '3.70 - 3.75', low: 3.70, high: 3.75, volume: 2_200_000 },
  { label: '3.65 - 3.70', low: 3.65, high: 3.70, volume: 2_000_000 },
  { label: '3.55 - 3.65', low: 3.55, high: 3.65, volume: 1_300_000 },
];

export const BTWUSDT_TOUCH_TIMELINE: TouchEventItem[] = [
  {
    id: 1,
    time: '~2:05 PM',
    priceZone: '3.9900 - 4.0000',
    reaction: 'Sharp post-spike flush & initial bounce',
    deltaContext: 'First liquidity test after 1:55 PM breakout peak',
  },
  {
    id: 2,
    time: '~2:20 - 2:25 PM',
    priceZone: '4.0000 - 4.0100',
    reaction: 'Second retest bounce toward 4.29 lower high',
    deltaContext: 'Resting bids absorbed sell pressure temporarily',
  },
  {
    id: 3,
    time: '~4:45 PM',
    priceZone: '3.9800 - 4.0000',
    reaction: 'Breakdown from 4.10 vPOC, weak bounce to 4.08',
    deltaContext: 'Heavy negative M5 Deltas (-27.9K to -44.3K)',
  },
  {
    id: 4,
    time: '~5:15 - 5:33 PM',
    priceZone: '3.9750 - 4.0000',
    reaction: '4th retest & sweep to 3.9750, capped near 4.0200',
    deltaContext: 'Decay factor 1 / sqrt(4) = 0.50 -> PSR < 2.0 (Exhausted)',
  },
];

export interface CalculatorPreset {
  id: string;
  name: string;
  subtitle: string;
  vLevel: number;
  vAvg: number;
  touches: number;
}

export const CALCULATOR_PRESETS: CalculatorPreset[] = [
  {
    id: 'dom-40150',
    name: 'BTWUSDT 160m DOM · 4.0150',
    subtitle: '464.9K cluster under 4.0180 Short · N=4',
    vLevel: 464_900,
    vAvg: 277_917,
    touches: 4,
  },
  {
    id: 'dom-40000',
    name: 'BTWUSDT 160m DOM · 4.0000 (T1)',
    subtitle: '178.9K node with 13.3K bid wall · N=4',
    vLevel: 178_900,
    vAvg: 277_917,
    touches: 4,
  },
  {
    id: 'm5-400-node',
    name: 'BTWUSDT M5 Session · 4.00-4.05',
    subtitle: '4.1M bin against 2.50M 17-bin avg · N=4',
    vLevel: 4_100_000,
    vAvg: 2_495_847,
    touches: 4,
  },
  {
    id: 'm5-395-pocket',
    name: 'BTWUSDT M5 Pocket · 3.95-4.00',
    subtitle: '657.1K thin zone below 4.00 · N=4',
    vLevel: 657_100,
    vAvg: 2_495_847,
    touches: 4,
  },
  {
    id: 'fresh-wall-long',
    name: 'Reference · Fresh Wall (Long Setup)',
    subtitle: 'High-volume node (3.5x avg) on 1st test · N=1',
    vLevel: 980_000,
    vAvg: 277_917,
    touches: 1,
  },
];
