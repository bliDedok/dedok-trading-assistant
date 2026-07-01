export function calculateEMA(values: number[], period: number): number[] {
  if (values.length < period) {
    return [];
  }

  const ema: number[] = [];
  const multiplier = 2 / (period + 1);

  const firstSMA =
    values.slice(0, period).reduce((sum, value) => sum + value, 0) / period;

  ema.push(firstSMA);

  for (let i = period; i < values.length; i++) {
    const currentEMA = (values[i] - ema[ema.length - 1]) * multiplier + ema[ema.length - 1];
    ema.push(currentEMA);
  }

  return ema;
}

export function getLatestValue(values: number[]): number | null {
  if (values.length === 0) {
    return null;
  }

  return values[values.length - 1];
}

export function calculateRSI(values: number[], period = 14): number | null {
  if (values.length <= period) {
    return null;
  }

  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const change = values[i] - values[i - 1];

    if (change >= 0) {
      gains += change;
    } else {
      losses += Math.abs(change);
    }
  }

  let averageGain = gains / period;
  let averageLoss = losses / period;

  for (let i = period + 1; i < values.length; i++) {
    const change = values[i] - values[i - 1];

    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? Math.abs(change) : 0;

    averageGain = (averageGain * (period - 1) + gain) / period;
    averageLoss = (averageLoss * (period - 1) + loss) / period;
  }

  if (averageLoss === 0) {
    return 100;
  }

  const rs = averageGain / averageLoss;
  const rsi = 100 - 100 / (1 + rs);

  return rsi;
}

type SupportResistanceResult = {
  support: number | null;
  resistance: number | null;
};

export function calculateSupportResistance(
  highs: number[],
  lows: number[],
  lookback = 50
): SupportResistanceResult {
  if (highs.length === 0 || lows.length === 0) {
    return {
      support: null,
      resistance: null,
    };
  }

  const recentHighs = highs.slice(-lookback);
  const recentLows = lows.slice(-lookback);

  const support = Math.min(...recentLows);
  const resistance = Math.max(...recentHighs);

  return {
    support,
    resistance,
  };
}