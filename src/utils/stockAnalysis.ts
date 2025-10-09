export interface DailyStockData {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface StockMetaData {
  Symbol: string;
  'Start Date': string;
  'End Date': string;
  'Data Points': number;
}

export interface StockData {
  'Meta Data': StockMetaData;
  'Time Series (Daily)': Record<string, DailyStockData>;
}

export interface ProcessedStock {
  name: string;
  symbol: string;
  currentPrice: number;
  previousPrice: number;
  change: number;
  changePercent: number;
  volume: number;
  high24h: number;
  low24h: number;
  avgVolume: number;
  volatility: number;
  sector: string;
}

export interface PricePrediction {
  predicted1Month: number;
  predicted3Month: number;
  predicted6Month: number;
  confidence: number;
  trend: 'bullish' | 'bearish' | 'neutral';
}

export interface StockRecommendation extends ProcessedStock {
  prediction: PricePrediction;
  score: number;
  reason: string;
  riskLevel: 'low' | 'medium' | 'high';
}

const sectorMapping: Record<string, string> = {
  'Reliance Industries Ltd': 'Energy',
  'Tata Consultancy Services Ltd': 'Technology',
  'HDFC Bank Ltd': 'Banking',
  'Infosys Ltd': 'Technology',
  'ICICI Bank Ltd': 'Banking',
  'Hindustan Unilever Ltd': 'FMCG',
  'Bharti Airtel Ltd': 'Telecom',
  'State Bank of India': 'Banking',
  'Kotak Mahindra Bank Ltd': 'Banking',
  'ITC Ltd': 'FMCG',
  'Larsen & Toubro Ltd': 'Infrastructure',
  'Axis Bank Ltd': 'Banking',
  'Asian Paints Ltd': 'Paints',
  'Maruti Suzuki India Ltd': 'Automobile',
  'Bajaj Finance Ltd': 'Finance',
  'HCL Technologies Ltd': 'Technology',
  'Mahindra & Mahindra Ltd': 'Automobile',
  'Sun Pharmaceutical Industries Ltd': 'Pharma',
  'Titan Company Ltd': 'Consumer Goods',
  'UltraTech Cement Ltd': 'Cement',
};

export function processStockData(stocksData: Record<string, StockData>): ProcessedStock[] {
  const processed: ProcessedStock[] = [];

  for (const [name, data] of Object.entries(stocksData)) {
    const timeSeries = data['Time Series (Daily)'];
    const dates = Object.keys(timeSeries).sort((a, b) =>
      new Date(b).getTime() - new Date(a).getTime()
    );

    if (dates.length < 2) continue;

    const latest = timeSeries[dates[0]];
    const previous = timeSeries[dates[1]];
    const currentPrice = latest.close;
    const previousPrice = previous.close;
    const change = currentPrice - previousPrice;
    const changePercent = (change / previousPrice) * 100;

    const recentVolumes = dates.slice(0, 10).map(d => timeSeries[d].volume);
    const avgVolume = recentVolumes.reduce((a, b) => a + b, 0) / recentVolumes.length;

    const recentPrices = dates.slice(0, 20).map(d => timeSeries[d].close);
    const volatility = calculateVolatility(recentPrices);

    processed.push({
      name,
      symbol: data['Meta Data'].Symbol,
      currentPrice,
      previousPrice,
      change,
      changePercent,
      volume: latest.volume,
      high24h: latest.high,
      low24h: latest.low,
      avgVolume,
      volatility,
      sector: sectorMapping[name] || 'Others',
    });
  }

  return processed;
}

function calculateVolatility(prices: number[]): number {
  if (prices.length < 2) return 0;

  const returns = [];
  for (let i = 1; i < prices.length; i++) {
    returns.push((prices[i] - prices[i - 1]) / prices[i - 1]);
  }

  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - mean, 2), 0) / returns.length;

  return Math.sqrt(variance) * Math.sqrt(252) * 100;
}

export function getTopGainers(stocks: ProcessedStock[], limit: number = 10): ProcessedStock[] {
  return [...stocks]
    .sort((a, b) => b.changePercent - a.changePercent)
    .slice(0, limit);
}

export function getTopLosers(stocks: ProcessedStock[], limit: number = 10): ProcessedStock[] {
  return [...stocks]
    .sort((a, b) => a.changePercent - b.changePercent)
    .slice(0, limit);
}

export function getTopStocksToBuy(stocks: ProcessedStock[], limit: number = 10): ProcessedStock[] {
  return [...stocks]
    .sort((a, b) => {
      const scoreA = (a.changePercent * 0.4) + (a.volume / a.avgVolume * 0.3) - (a.volatility * 0.3);
      const scoreB = (b.changePercent * 0.4) + (b.volume / b.avgVolume * 0.3) - (b.volatility * 0.3);
      return scoreB - scoreA;
    })
    .slice(0, limit);
}

export function getTopStocksToSell(stocks: ProcessedStock[], limit: number = 10): ProcessedStock[] {
  return [...stocks]
    .sort((a, b) => {
      const scoreA = (a.changePercent * 0.5) + (a.volatility * 0.5);
      const scoreB = (b.changePercent * 0.5) + (b.volatility * 0.5);
      return scoreA - scoreB;
    })
    .slice(0, limit);
}

export function getSectorWiseTopStocks(stocks: ProcessedStock[]): Record<string, ProcessedStock[]> {
  const bySector: Record<string, ProcessedStock[]> = {};

  stocks.forEach(stock => {
    if (!bySector[stock.sector]) {
      bySector[stock.sector] = [];
    }
    bySector[stock.sector].push(stock);
  });

  Object.keys(bySector).forEach(sector => {
    bySector[sector].sort((a, b) => b.changePercent - a.changePercent);
    bySector[sector] = bySector[sector].slice(0, 5);
  });

  return bySector;
}

export function predictPrice(
  stockData: StockData,
  stockName: string
): PricePrediction {
  const timeSeries = stockData['Time Series (Daily)'];
  const dates = Object.keys(timeSeries).sort((a, b) =>
    new Date(b).getTime() - new Date(a).getTime()
  );

  const prices = dates.map(date => timeSeries[date].close);
  const currentPrice = prices[0];

  const sma20 = calculateSMA(prices.slice(0, 20));
  const sma50 = calculateSMA(prices.slice(0, 50));
  const sma200 = calculateSMA(prices.slice(0, Math.min(200, prices.length)));

  const momentum = calculateMomentum(prices.slice(0, 20));
  const trend = calculateTrend(prices.slice(0, 60));

  const predicted1Month = currentPrice * (1 + (momentum * 0.3 + trend * 0.7));
  const predicted3Month = currentPrice * (1 + (momentum * 0.2 + trend * 0.8));
  const predicted6Month = currentPrice * (1 + trend);

  const trendDirection =
    sma20 > sma50 && sma50 > sma200 ? 'bullish' :
    sma20 < sma50 && sma50 < sma200 ? 'bearish' :
    'neutral';

  const volatility = calculateVolatility(prices.slice(0, 30));
  const confidence = Math.max(0.5, Math.min(0.95, 1 - (volatility / 100)));

  return {
    predicted1Month,
    predicted3Month,
    predicted6Month,
    confidence,
    trend: trendDirection,
  };
}

function calculateSMA(prices: number[]): number {
  if (prices.length === 0) return 0;
  return prices.reduce((sum, price) => sum + price, 0) / prices.length;
}

function calculateMomentum(prices: number[]): number {
  if (prices.length < 2) return 0;
  const recentChange = (prices[0] - prices[prices.length - 1]) / prices[prices.length - 1];
  return recentChange;
}

function calculateTrend(prices: number[]): number {
  if (prices.length < 2) return 0;

  const n = prices.length;
  const indices = Array.from({ length: n }, (_, i) => i);

  const sumX = indices.reduce((a, b) => a + b, 0);
  const sumY = prices.reduce((a, b) => a + b, 0);
  const sumXY = indices.reduce((sum, x, i) => sum + x * prices[i], 0);
  const sumX2 = indices.reduce((sum, x) => sum + x * x, 0);

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const avgPrice = sumY / n;

  return (slope * n) / avgPrice;
}

export function getRecommendations(
  stocksData: Record<string, StockData>,
  investment: number,
  duration: number,
  riskLevel: 'low' | 'medium' | 'high'
): StockRecommendation[] {
  const processedStocks = processStockData(stocksData);
  const recommendations: StockRecommendation[] = [];

  for (const stock of processedStocks) {
    const prediction = predictPrice(stocksData[stock.name], stock.name);

    const volatilityScore =
      riskLevel === 'low' ? Math.max(0, 100 - stock.volatility * 2) :
      riskLevel === 'medium' ? Math.max(0, 100 - Math.abs(stock.volatility - 20)) :
      Math.min(100, stock.volatility * 2);

    const returnScore = duration <= 3 ?
      ((prediction.predicted1Month - stock.currentPrice) / stock.currentPrice * 100) :
      duration <= 6 ?
      ((prediction.predicted3Month - stock.currentPrice) / stock.currentPrice * 100) :
      ((prediction.predicted6Month - stock.currentPrice) / stock.currentPrice * 100);

    const trendScore =
      prediction.trend === 'bullish' ? 100 :
      prediction.trend === 'bearish' ? 20 :
      60;

    const score = (
      volatilityScore * 0.3 +
      returnScore * 0.4 +
      trendScore * 0.2 +
      prediction.confidence * 100 * 0.1
    );

    const stockRiskLevel =
      stock.volatility < 15 ? 'low' :
      stock.volatility < 30 ? 'medium' :
      'high';

    let reason = '';
    if (prediction.trend === 'bullish' && returnScore > 5) {
      reason = `Strong ${duration}-month outlook with ${returnScore.toFixed(1)}% expected return. ${stockRiskLevel === 'low' ? 'Low volatility' : stockRiskLevel === 'medium' ? 'Moderate volatility' : 'High volatility'} stock suitable for ${riskLevel} risk profile.`;
    } else if (prediction.trend === 'neutral') {
      reason = `Stable performance expected with ${returnScore.toFixed(1)}% potential return over ${duration} months. Suitable for ${riskLevel} risk investors.`;
    } else {
      reason = `Current market conditions suggest caution. Expected ${duration}-month return: ${returnScore.toFixed(1)}%.`;
    }

    recommendations.push({
      ...stock,
      prediction,
      score,
      reason,
      riskLevel: stockRiskLevel,
    });
  }

  const filtered = recommendations.filter(rec => {
    if (riskLevel === 'low') return rec.volatility < 20;
    if (riskLevel === 'medium') return rec.volatility >= 15 && rec.volatility <= 40;
    return rec.volatility >= 25;
  });

  return filtered.sort((a, b) => b.score - a.score).slice(0, 10);
}
