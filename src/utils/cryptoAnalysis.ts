interface DailyData {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface TimeSeriesData {
  [date: string]: DailyData;
}

export function calculateLinearRegression(prices: number[]): { slope: number; intercept: number } {
  const n = prices.length;
  const sumX = (n * (n - 1)) / 2;
  const sumY = prices.reduce((a, b) => a + b, 0);
  const sumXY = prices.reduce((sum, price, i) => sum + i * price, 0);
  const sumX2 = (n * (n - 1) * (2 * n - 1)) / 6;

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  return { slope, intercept };
}

export function calculateVolatility(prices: number[]): number {
  if (prices.length < 2) return 0;

  const returns = prices.slice(1).map((price, i) =>
    ((price - prices[i]) / prices[i]) * 100
  );

  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((sum, ret) =>
    sum + Math.pow(ret - mean, 2), 0
  ) / returns.length;

  return Math.sqrt(variance);
}

export function calculate24hChange(timeSeries: TimeSeriesData): number {
  const dates = Object.keys(timeSeries).sort();
  if (dates.length < 2) return 0;

  const latest = timeSeries[dates[dates.length - 1]].close;
  const previous = timeSeries[dates[dates.length - 2]].close;

  return ((latest - previous) / previous) * 100;
}

export function calculate7DayChange(timeSeries: TimeSeriesData): number {
  const dates = Object.keys(timeSeries).sort();
  if (dates.length < 8) return 0;

  const latest = timeSeries[dates[dates.length - 1]].close;
  const sevenDaysAgo = timeSeries[dates[dates.length - 8]].close;

  return ((latest - sevenDaysAgo) / sevenDaysAgo) * 100;
}

export function calculateMovingAverage(prices: number[], period: number): number {
  if (prices.length < period) return 0;

  const relevantPrices = prices.slice(-period);
  return relevantPrices.reduce((a, b) => a + b, 0) / period;
}

export function calculateRSI(prices: number[], period: number = 14): number {
  if (prices.length < period + 1) return 50;

  const changes = prices.slice(-period - 1).map((price, i, arr) =>
    i === 0 ? 0 : price - arr[i - 1]
  ).slice(1);

  const gains = changes.map(c => c > 0 ? c : 0);
  const losses = changes.map(c => c < 0 ? Math.abs(c) : 0);

  const avgGain = gains.reduce((a, b) => a + b, 0) / period;
  const avgLoss = losses.reduce((a, b) => a + b, 0) / period;

  if (avgLoss === 0) return 100;

  const rs = avgGain / avgLoss;
  return 100 - (100 / (1 + rs));
}

export function predictPrice(
  historicalPrices: number[],
  daysAhead: number,
  volatility: number
): number {
  const trainingData = historicalPrices.slice(-90);
  const { slope, intercept } = calculateLinearRegression(trainingData);

  const predictedPrice = slope * (trainingData.length + daysAhead) + intercept;

  const volatilityFactor = 1 + (volatility / 100) * (Math.random() - 0.5) * 0.3;
  const adjustedPrice = predictedPrice * volatilityFactor;

  return Math.max(adjustedPrice, predictedPrice * 0.7);
}

export function getChainCategory(symbol: string): string {
  const sym = symbol.toUpperCase();

  if (sym.includes('BTC') || sym === 'BCH' || sym === 'BTG' || sym === 'BSV') {
    return 'Bitcoin';
  }

  if (sym.includes('ETH') || ['UNI', 'AAVE', 'MKR', 'LINK', 'SNX', 'CRV', '1INCH', 'BAL', 'LRC', 'ZRX', 'BAT', 'ENJ', 'MANA', 'SAND', 'AXS'].some(token => sym.includes(token))) {
    return 'Ethereum';
  }

  if (sym.includes('SOL') || sym === 'SRM') {
    return 'Solana';
  }

  if (sym.includes('BNB') || sym === 'CAKE') {
    return 'BNB Chain';
  }

  if (sym === 'ADA') {
    return 'Cardano';
  }

  if (sym === 'DOT' || sym === 'KSM') {
    return 'Polkadot';
  }

  if (sym === 'AVAX') {
    return 'Avalanche';
  }

  if (sym === 'MATIC') {
    return 'Polygon';
  }

  if (sym === 'ATOM') {
    return 'Cosmos';
  }

  return 'Others';
}

export function getRiskLevel(volatility: number): 'low' | 'medium' | 'high' {
  if (volatility < 5) return 'low';
  if (volatility < 15) return 'medium';
  return 'high';
}

export function calculateMomentumScore(timeSeries: TimeSeriesData): number {
  const dates = Object.keys(timeSeries).sort();
  const prices = dates.map(date => timeSeries[date].close);
  const volumes = dates.map(date => timeSeries[date].volume);

  const last7Days = prices.slice(-7);
  const last30Days = prices.slice(-30);

  const change7d = calculate7DayChange(timeSeries);
  const change24h = calculate24hChange(timeSeries);
  const volatility = calculateVolatility(last30Days);
  const rsi = calculateRSI(prices);

  const avgVolume30d = volumes.slice(-30).reduce((a, b) => a + b, 0) / 30;
  const avgVolume7d = volumes.slice(-7).reduce((a, b) => a + b, 0) / 7;
  const volumeStrength = (avgVolume7d / avgVolume30d - 1) * 100;

  const trendScore = (change7d * 0.5) + (change24h * 0.3);
  const rsiScore = (rsi - 50) / 10;
  const volumeScore = Math.min(volumeStrength / 10, 5);
  const volatilityPenalty = volatility > 20 ? -5 : 0;

  return trendScore + rsiScore + volumeScore + volatilityPenalty;
}
