export interface OhlcBar {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

function sma(values: number[], period: number): number | null {
  if (values.length < period) return null;
  const slice = values.slice(values.length - period);
  return slice.reduce((a, b) => a + b, 0) / period;
}

function emaSeries(values: number[], period: number): (number | undefined)[] {
  if (values.length < period) return [];
  const k = 2 / (period + 1);
  const result: (number | undefined)[] = [];
  let prev = values.slice(0, period).reduce((a, b) => a + b, 0) / period;
  result[period - 1] = prev;
  for (let i = period; i < values.length; i++) {
    prev = values[i] * k + prev * (1 - k);
    result[i] = prev;
  }
  return result;
}

function ema(values: number[], period: number): number | null {
  const series = emaSeries(values, period);
  const last = series[series.length - 1];
  return last === undefined ? null : last;
}

function rsi(closes: number[], period = 14): number | null {
  if (closes.length < period + 1) return null;
  const deltas: number[] = [];
  for (let i = 1; i < closes.length; i++) deltas.push(closes[i] - closes[i - 1]);

  let avgGain = 0;
  let avgLoss = 0;
  for (let i = 0; i < period; i++) {
    if (deltas[i] >= 0) avgGain += deltas[i];
    else avgLoss -= deltas[i];
  }
  avgGain /= period;
  avgLoss /= period;

  for (let i = period; i < deltas.length; i++) {
    const gain = deltas[i] >= 0 ? deltas[i] : 0;
    const loss = deltas[i] < 0 ? -deltas[i] : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
  }

  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}

function stdDev(values: number[]): number {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length;
  return Math.sqrt(variance);
}

function bollinger(closes: number[], period = 20, mult = 2) {
  if (closes.length < period) return null;
  const slice = closes.slice(closes.length - period);
  const mid = slice.reduce((a, b) => a + b, 0) / period;
  const sd = stdDev(slice);
  return { upper: mid + mult * sd, lower: mid - mult * sd, mid };
}

function atr(bars: OhlcBar[], period = 14): number | null {
  if (bars.length < period + 1) return null;
  const trs: number[] = [];
  for (let i = 1; i < bars.length; i++) {
    const h = bars[i].high;
    const l = bars[i].low;
    const pc = bars[i - 1].close;
    trs.push(Math.max(h - l, Math.abs(h - pc), Math.abs(l - pc)));
  }
  let atrValue = trs.slice(0, period).reduce((a, b) => a + b, 0) / period;
  for (let i = period; i < trs.length; i++) {
    atrValue = (atrValue * (period - 1) + trs[i]) / period;
  }
  return atrValue;
}

function stochasticK(bars: OhlcBar[], period = 14): number | null {
  if (bars.length < period) return null;
  const slice = bars.slice(bars.length - period);
  const highest = Math.max(...slice.map((b) => b.high));
  const lowest = Math.min(...slice.map((b) => b.low));
  const close = bars[bars.length - 1].close;
  if (highest === lowest) return 50;
  return ((close - lowest) / (highest - lowest)) * 100;
}

function williamsR(bars: OhlcBar[], period = 14): number | null {
  const k = stochasticK(bars, period);
  return k === null ? null : k - 100;
}

function macd(closes: number[], fast = 12, slow = 26, signalPeriod = 9) {
  if (closes.length < slow + signalPeriod) return null;
  const fastSeries = emaSeries(closes, fast);
  const slowSeries = emaSeries(closes, slow);
  const macdSeries: number[] = [];
  for (let i = 0; i < closes.length; i++) {
    const f = fastSeries[i];
    const s = slowSeries[i];
    if (f !== undefined && s !== undefined) macdSeries.push(f - s);
  }
  if (macdSeries.length < signalPeriod) return null;
  const signalSeries = emaSeries(macdSeries, signalPeriod);
  const macdLine = macdSeries[macdSeries.length - 1];
  const signalLine = signalSeries[signalSeries.length - 1];
  if (signalLine === undefined) return null;
  return { macdLine, signalLine, histogram: macdLine - signalLine };
}

function periodReturn(closes: number[], lookback: number): number | null {
  if (closes.length < lookback + 1) return null;
  const start = closes[closes.length - 1 - lookback];
  const end = closes[closes.length - 1];
  if (!start) return null;
  return ((end - start) / start) * 100;
}

function annualizedVolatility(closes: number[], period = 20): number | null {
  if (closes.length < period + 1) return null;
  const slice = closes.slice(closes.length - period - 1);
  const rets: number[] = [];
  for (let i = 1; i < slice.length; i++) rets.push(Math.log(slice[i] / slice[i - 1]));
  const sd = stdDev(rets);
  return sd * Math.sqrt(252) * 100;
}

function vwap(bars: OhlcBar[], period = 20): number | null {
  if (bars.length === 0) return null;
  const slice = bars.slice(Math.max(0, bars.length - period));
  let cumPV = 0;
  let cumVol = 0;
  for (const b of slice) {
    const typical = (b.high + b.low + b.close) / 3;
    cumPV += typical * b.volume;
    cumVol += b.volume;
  }
  if (cumVol === 0) return null;
  return cumPV / cumVol;
}

function pivotPoints(high: number, low: number, close: number) {
  const pivot = (high + low + close) / 3;
  return {
    pivot,
    r1: 2 * pivot - low,
    r2: pivot + (high - low),
    s1: 2 * pivot - high,
    s2: pivot - (high - low),
  };
}

export function computeTechnicals(bars: OhlcBar[]) {
  if (!bars || bars.length === 0) return null;
  const sorted = [...bars].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const closes = sorted.map((b) => b.close);
  const volumes = sorted.map((b) => b.volume);
  const last = sorted[sorted.length - 1];
  const highs20 = sorted.slice(-20).map((b) => b.high);
  const lows20 = sorted.slice(-20).map((b) => b.low);
  const atr14 = atr(sorted, 14);

  return {
    barsCount: sorted.length,
    sma5: sma(closes, 5),
    sma10: sma(closes, 10),
    sma20: sma(closes, 20),
    sma50: sma(closes, 50),
    sma200: sma(closes, 200),
    ema9: ema(closes, 9),
    ema12: ema(closes, 12),
    ema20: ema(closes, 20),
    rsi14: rsi(closes, 14),
    stochK14: stochasticK(sorted, 14),
    williamsR14: williamsR(sorted, 14),
    return5d: periodReturn(closes, 5),
    return10d: periodReturn(closes, 10),
    return1m: periodReturn(closes, Math.min(21, closes.length - 1)),
    atr14,
    atr14Percent: atr14 !== null ? (atr14 / last.close) * 100 : null,
    bollinger: bollinger(closes, 20, 2),
    annualizedVolatility20d: annualizedVolatility(closes, 20),
    volume20dAvg: sma(volumes, 20),
    volumeRatio: sma(volumes, 20) ? last.volume / (sma(volumes, 20) as number) : null,
    vwap20d: vwap(sorted, 20),
    high20d: highs20.length ? Math.max(...highs20) : null,
    low20d: lows20.length ? Math.min(...lows20) : null,
    macd: macd(closes),
    pivots: pivotPoints(last.high, last.low, last.close),
  };
}

export type Technicals = NonNullable<ReturnType<typeof computeTechnicals>>;
