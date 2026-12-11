import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePsr,
  classifyPsr,
  calculateAverageVolume,
  calculatePositionPnl,
  evaluateTradeOutcome,
  formatCompactVolume,
  generateAsciiDiagram,
} from './psr';
import { BTWUSDT_23_TICK_VOLUMES, BTWUSDT_M5_SESSION_BINS } from '../data/btwuData';

test('calculates 160m DOM average volume and PSR values accurately', () => {
  assert.equal(BTWUSDT_23_TICK_VOLUMES.length, 23);
  const vAvg = calculateAverageVolume(BTWUSDT_23_TICK_VOLUMES);
  assert.ok(Math.abs(vAvg - 277917.39) < 10, `Expected ~277.9K avg, got ${vAvg}`);

  const psr40150 = calculatePsr(464_900, vAvg, 4);
  const psr40000 = calculatePsr(178_900, vAvg, 4);
  const psr39850 = calculatePsr(5_500, vAvg, 4);

  assert.equal(psr40150.toFixed(2), '0.84');
  assert.equal(psr40000.toFixed(2), '0.32');
  assert.equal(psr39850.toFixed(2), '0.01');
});

test('calculates 17-bin M5 session profile average and PSR values accurately', () => {
  assert.equal(BTWUSDT_M5_SESSION_BINS.length, 17);
  const vAvg = calculateAverageVolume(BTWUSDT_M5_SESSION_BINS.map((b) => b.volume));
  assert.ok(Math.abs(vAvg - 2_496_023.53) < 100, `Expected ~2.50M avg, got ${vAvg}`);

  const psr400 = calculatePsr(4_100_000, vAvg, 4);
  const psrPocket = calculatePsr(657_100, vAvg, 4);

  assert.equal(psr400.toFixed(2), '0.82');
  assert.equal(psrPocket.toFixed(2), '0.13');
});

test('classifies PSR regimes correctly', () => {
  assert.equal(classifyPsr(3.52).regime, 'long_bounce');
  assert.equal(classifyPsr(3.0).regime, 'long_bounce');
  assert.equal(classifyPsr(2.45).regime, 'neutral');
  assert.equal(classifyPsr(1.99).regime, 'short_breakdown');
  assert.equal(classifyPsr(0.84).regime, 'short_breakdown');
});

test('computes short and long PnL and trade outcome paths', () => {
  // Short -2000 @ 4.0180
  assert.ok(Math.abs(calculatePositionPnl('short', 2000, 4.0180, 4.0200) - (-4.0)) < 0.01);
  assert.ok(Math.abs(calculatePositionPnl('short', 2000, 4.0180, 3.9750) - 86.0) < 0.01);
  assert.ok(Math.abs(calculatePositionPnl('short', 2000, 4.0180, 4.0450) - (-54.0)) < 0.01);

  assert.equal(evaluateTradeOutcome(4.0200, 4.0400, 4.0000, 3.9750), 'holding');
  assert.equal(evaluateTradeOutcome(3.9980, 4.0400, 4.0000, 3.9750), 'target1_hit');
  assert.equal(evaluateTradeOutcome(3.9750, 4.0400, 4.0000, 3.9750), 'target2_flush');
  assert.equal(evaluateTradeOutcome(4.0400, 4.0400, 4.0000, 3.9750), 'invalidated');
});

test('formats compact volumes and generates ASCII diagram text', () => {
  assert.equal(formatCompactVolume(756_300), '756.3K');
  assert.equal(formatCompactVolume(4_100_000), '4.1M');
  assert.equal(formatCompactVolume(-29_800), '-29.8K');

  const ascii = generateAsciiDiagram({
    symbol: 'BTWUSDT',
    timeframe: 'M5',
    currentPrice: 4.02,
    entryPrice: 4.018,
    positionSize: 2000,
    psr40150: 0.84,
    psr40000: 0.32,
    psr39850: 0.01,
    touches: 4,
  });
  assert.ok(ascii.includes('BTWUSDT M5 - SHORT TRADE DIAGRAM'));
  assert.ok(ascii.includes('PSR = 0.84'));
  assert.ok(ascii.includes('[TARGET 1]'));
});
