import React, { useState, useEffect, useMemo } from 'react';
import {
  Coins,
  TrendingUp,
  TrendingDown,
  Shield,
  Zap,
  DollarSign,
  Calendar,
  Target,
  ArrowLeft,
  BarChart3,
  Activity,
  AlertCircle
} from 'lucide-react';
import {
  calculateLinearRegression,
  calculateVolatility,
  calculate24hChange,
  calculate7DayChange,
  predictPrice,
  getChainCategory,
  getRiskLevel,
  calculateMomentumScore
} from '../utils/cryptoAnalysis';

interface DailyData {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface CryptoMetaData {
  Symbol: string;
  'Start Date': string;
  'End Date': string;
  'Data Points': number;
}

interface CryptoData {
  'Meta Data': CryptoMetaData;
  'Time Series (Daily)': {
    [date: string]: DailyData;
  };
}

interface ProcessedCrypto {
  symbol: string;
  currentPrice: number;
  change24h: number;
  change7d: number;
  volume: number;
  volatility: number;
  momentumScore: number;
  timeSeries: { [date: string]: DailyData };
  chain: string;
}

interface FormData {
  investmentAmount: string;
  duration: string;
  riskTolerance: 'low' | 'medium' | 'high';
}

interface PredictionResult {
  symbol: string;
  currentPrice: number;
  predictions: {
    userDuration: { months: number; price: number; returnPercent: number };
    oneYear: { price: number; returnPercent: number };
    fiveYear: { price: number; returnPercent: number };
    tenYear: { price: number; returnPercent: number };
  };
  riskScore: number;
  volatility: number;
  recommendedAllocation: number;
  chain: string;
}

const Crypto = () => {
  const [allCryptos, setAllCryptos] = useState<ProcessedCrypto[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState<FormData>({
    investmentAmount: '',
    duration: '',
    riskTolerance: 'medium'
  });
  const [showResults, setShowResults] = useState(false);
  const [recommendations, setRecommendations] = useState<PredictionResult[]>([]);

  useEffect(() => {
    loadCryptoData();
  }, []);

  const loadCryptoData = async () => {
    try {
      setLoading(true);
      const cryptoDataModule = await import('../crypto_data.json');
      const data = cryptoDataModule.default as { [key: string]: CryptoData };

      const processed: ProcessedCrypto[] = Object.entries(data).map(([symbol, cryptoData]) => {
        const timeSeries = cryptoData['Time Series (Daily)'];
        const dates = Object.keys(timeSeries).sort();
        const latestDate = dates[dates.length - 1];
        const prices = dates.map(date => timeSeries[date].close);

        return {
          symbol,
          currentPrice: timeSeries[latestDate].close,
          change24h: calculate24hChange(timeSeries),
          change7d: calculate7DayChange(timeSeries),
          volume: timeSeries[latestDate].volume,
          volatility: calculateVolatility(prices.slice(-30)),
          momentumScore: calculateMomentumScore(timeSeries),
          timeSeries,
          chain: getChainCategory(symbol)
        };
      });

      setAllCryptos(processed);
    } catch (error) {
      console.error('Failed to load crypto data:', error);
    } finally {
      setLoading(false);
    }
  };

  const topGainers = useMemo(() => {
    return [...allCryptos]
      .sort((a, b) => b.change24h - a.change24h)
      .slice(0, 5);
  }, [allCryptos]);

  const topLosers = useMemo(() => {
    return [...allCryptos]
      .sort((a, b) => a.change24h - b.change24h)
      .slice(0, 5);
  }, [allCryptos]);

  const topBuySignals = useMemo(() => {
    return [...allCryptos]
      .sort((a, b) => b.momentumScore - a.momentumScore)
      .slice(0, 5);
  }, [allCryptos]);

  const topSellSignals = useMemo(() => {
    return [...allCryptos]
      .sort((a, b) => a.momentumScore - b.momentumScore)
      .slice(0, 5);
  }, [allCryptos]);

  const chainWiseTop = useMemo(() => {
    const chains: { [key: string]: ProcessedCrypto[] } = {};

    allCryptos.forEach(crypto => {
      if (!chains[crypto.chain]) {
        chains[crypto.chain] = [];
      }
      chains[crypto.chain].push(crypto);
    });

    const result: { [key: string]: ProcessedCrypto[] } = {};
    Object.keys(chains).forEach(chain => {
      result[chain] = chains[chain]
        .sort((a, b) => b.change7d - a.change7d)
        .slice(0, 3);
    });

    return result;
  }, [allCryptos]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const calculatePredictions = (crypto: ProcessedCrypto, investmentAmount: number, duration: number): PredictionResult => {
    const dates = Object.keys(crypto.timeSeries).sort();
    const prices = dates.map(date => crypto.timeSeries[date].close);

    const predictFuture = (months: number) => {
      const days = months * 30;
      const predictedPrice = predictPrice(prices, days, crypto.volatility);
      const returnPercent = ((predictedPrice - crypto.currentPrice) / crypto.currentPrice) * 100;
      return { price: predictedPrice, returnPercent };
    };

    const volatilityRiskMap: { [key: string]: number } = {
      low: 2,
      medium: 5,
      high: 8
    };

    const riskScore = Math.min(10, crypto.volatility / 2 + volatilityRiskMap[formData.riskTolerance]);

    return {
      symbol: crypto.symbol,
      currentPrice: crypto.currentPrice,
      predictions: {
        userDuration: { months: duration, ...predictFuture(duration) },
        oneYear: predictFuture(12),
        fiveYear: predictFuture(60),
        tenYear: predictFuture(120)
      },
      riskScore: Math.round(riskScore),
      volatility: crypto.volatility,
      recommendedAllocation: 0,
      chain: crypto.chain
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const investmentAmount = parseFloat(formData.investmentAmount);
    const duration = parseInt(formData.duration);

    if (!investmentAmount || !duration) return;

    const volatilityThresholds = {
      low: 5,
      medium: 15,
      high: 100
    };

    const filteredCryptos = allCryptos
      .filter(crypto => {
        const riskLevel = getRiskLevel(crypto.volatility);
        if (formData.riskTolerance === 'low') return riskLevel === 'low';
        if (formData.riskTolerance === 'medium') return riskLevel === 'low' || riskLevel === 'medium';
        return true;
      })
      .sort((a, b) => {
        const scoreA = a.momentumScore + (a.change7d * 0.5);
        const scoreB = b.momentumScore + (b.change7d * 0.5);
        return scoreB - scoreA;
      })
      .slice(0, 5);

    const results = filteredCryptos.map(crypto =>
      calculatePredictions(crypto, investmentAmount, duration)
    );

    const totalScore = results.reduce((sum, r) => sum + (r.predictions.userDuration.returnPercent || 1), 0);
    results.forEach(result => {
      const weight = (result.predictions.userDuration.returnPercent || 1) / totalScore;
      result.recommendedAllocation = investmentAmount * Math.max(0.1, weight);
    });

    setRecommendations(results);
    setShowResults(true);
  };

  const handleBackToForm = () => {
    setShowResults(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const formatPercentage = (percentage: number) => {
    return `${percentage >= 0 ? '+' : ''}${percentage.toFixed(2)}%`;
  };

  const getRiskColor = (risk: number) => {
    if (risk <= 3) return 'text-green-600 bg-green-100';
    if (risk <= 6) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getRiskLabel = (risk: number) => {
    if (risk <= 3) return 'Low Risk';
    if (risk <= 6) return 'Medium Risk';
    return 'High Risk';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading cryptocurrency data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (showResults) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={handleBackToForm}
            className="mb-6 flex items-center text-yellow-800 hover:text-yellow-900 font-medium"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Form
          </button>

          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Personalized Crypto Recommendations
            </h1>
            <p className="text-xl text-gray-600">
              Investment: {formatCurrency(parseFloat(formData.investmentAmount))} •
              Duration: {formData.duration} months •
              Risk: {formData.riskTolerance.charAt(0).toUpperCase() + formData.riskTolerance.slice(1)}
            </p>
          </div>

          <div className="grid gap-8">
            {recommendations.map((rec, index) => (
              <div key={rec.symbol} className="bg-white rounded-2xl shadow-lg p-8">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <span className="bg-yellow-100 text-yellow-800 text-sm font-bold px-3 py-1 rounded-full mr-3">
                        #{index + 1}
                      </span>
                      <h3 className="text-2xl font-bold text-gray-900">{rec.symbol}</h3>
                      <span className="ml-3 px-3 py-1 bg-gray-100 text-gray-600 text-sm rounded-full">
                        {rec.chain}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Current Price</p>
                    <p className="text-3xl font-bold text-gray-900">{formatCurrency(rec.currentPrice)}</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-blue-50 rounded-xl p-4 text-center">
                    <h4 className="text-sm font-semibold text-gray-600 mb-1">
                      {rec.predictions.userDuration.months} Months
                    </h4>
                    <p className="text-lg font-bold text-blue-600">
                      {formatCurrency(rec.predictions.userDuration.price)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {formatPercentage(rec.predictions.userDuration.returnPercent)}
                    </p>
                  </div>

                  <div className="bg-emerald-50 rounded-xl p-4 text-center">
                    <h4 className="text-sm font-semibold text-gray-600 mb-1">1 Year</h4>
                    <p className="text-lg font-bold text-emerald-600">
                      {formatCurrency(rec.predictions.oneYear.price)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {formatPercentage(rec.predictions.oneYear.returnPercent)}
                    </p>
                  </div>

                  <div className="bg-orange-50 rounded-xl p-4 text-center">
                    <h4 className="text-sm font-semibold text-gray-600 mb-1">5 Years</h4>
                    <p className="text-lg font-bold text-orange-600">
                      {formatCurrency(rec.predictions.fiveYear.price)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {formatPercentage(rec.predictions.fiveYear.returnPercent)}
                    </p>
                  </div>

                  <div className="bg-purple-50 rounded-xl p-4 text-center">
                    <h4 className="text-sm font-semibold text-gray-600 mb-1">10 Years</h4>
                    <p className="text-lg font-bold text-purple-600">
                      {formatCurrency(rec.predictions.tenYear.price)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {formatPercentage(rec.predictions.tenYear.returnPercent)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t pt-6">
                  <div className="flex items-center space-x-6 text-sm">
                    <div className="flex items-center">
                      <Shield className="w-4 h-4 text-gray-500 mr-2" />
                      <span className={`px-3 py-1 rounded-full font-medium ${getRiskColor(rec.riskScore)}`}>
                        {getRiskLabel(rec.riskScore)}
                      </span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Activity className="w-4 h-4 mr-2" />
                      Volatility: {rec.volatility.toFixed(2)}%
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Recommended Allocation</p>
                    <p className="text-xl font-bold text-yellow-600">
                      {formatCurrency(rec.recommendedAllocation)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-xl p-6">
            <div className="flex items-start">
              <AlertCircle className="w-6 h-6 text-yellow-600 mr-3 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Investment Disclaimer</h4>
                <p className="text-sm text-gray-600">
                  These predictions are based on historical data and mathematical models. Cryptocurrency markets are highly volatile and unpredictable. Past performance does not guarantee future results. Always conduct your own research and consider consulting with a financial advisor before making investment decisions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center bg-yellow-100 text-yellow-800 px-4 py-2 rounded-full font-semibold mb-6">
            <Coins className="w-4 h-4 mr-2" />
            Cryptocurrency
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Digital Asset Market Analysis
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Navigate the cryptocurrency market with data-driven insights, price predictions, and strategic investment recommendations based on your risk profile.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Top Gainers (24h)</h3>
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <div className="space-y-3">
              {topGainers.map(crypto => (
                <div key={crypto.symbol} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">{crypto.symbol.split('-')[0]}</span>
                  <span className="text-sm font-bold text-green-600">{formatPercentage(crypto.change24h)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Top Losers (24h)</h3>
              <TrendingDown className="w-6 h-6 text-red-600" />
            </div>
            <div className="space-y-3">
              {topLosers.map(crypto => (
                <div key={crypto.symbol} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">{crypto.symbol.split('-')[0]}</span>
                  <span className="text-sm font-bold text-red-600">{formatPercentage(crypto.change24h)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Buy Signals</h3>
              <Zap className="w-6 h-6 text-emerald-600" />
            </div>
            <div className="space-y-3">
              {topBuySignals.map(crypto => (
                <div key={crypto.symbol} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">{crypto.symbol.split('-')[0]}</span>
                  <span className="text-sm font-bold text-emerald-600">{formatPercentage(crypto.change7d)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Sell Signals</h3>
              <AlertCircle className="w-6 h-6 text-orange-600" />
            </div>
            <div className="space-y-3">
              {topSellSignals.map(crypto => (
                <div key={crypto.symbol} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">{crypto.symbol.split('-')[0]}</span>
                  <span className="text-sm font-bold text-orange-600">{formatPercentage(crypto.change7d)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">Chain-wise Top Performers</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Object.entries(chainWiseTop)
              .filter(([chain]) => chain !== 'Others')
              .slice(0, 6)
              .map(([chain, cryptos]) => (
                <div key={chain} className="bg-white rounded-2xl p-6 shadow-md">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                    <div className="bg-yellow-100 w-10 h-10 rounded-full flex items-center justify-center mr-3">
                      <Coins className="w-5 h-5 text-yellow-600" />
                    </div>
                    {chain}
                  </h3>
                  <div className="space-y-4">
                    {cryptos.map(crypto => (
                      <div key={crypto.symbol} className="border-l-4 border-yellow-400 pl-4">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-gray-900">{crypto.symbol.split('-')[0]}</span>
                          <span className="text-sm font-bold text-green-600">{formatPercentage(crypto.change7d)}</span>
                        </div>
                        <p className="text-sm text-gray-600">{formatCurrency(crypto.currentPrice)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-8 mb-12 max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Investment Recommendation</h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="investmentAmount" className="block text-sm font-semibold text-gray-700 mb-2">
                Investment Amount (USD)
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="number"
                  id="investmentAmount"
                  name="investmentAmount"
                  value={formData.investmentAmount}
                  onChange={handleInputChange}
                  placeholder="Enter amount in USD"
                  min="100"
                  step="100"
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent outline-none"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Minimum $100</p>
            </div>

            <div>
              <label htmlFor="duration" className="block text-sm font-semibold text-gray-700 mb-2">
                Investment Duration (Months)
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="number"
                  id="duration"
                  name="duration"
                  value={formData.duration}
                  onChange={handleInputChange}
                  placeholder="Enter duration in months"
                  min="1"
                  max="120"
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent outline-none"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">1 to 120 months (10 years)</p>
            </div>

            <div>
              <label htmlFor="riskTolerance" className="block text-sm font-semibold text-gray-700 mb-2">
                Risk Tolerance
              </label>
              <div className="relative">
                <Target className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select
                  id="riskTolerance"
                  name="riskTolerance"
                  value={formData.riskTolerance}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent outline-none bg-white appearance-none"
                >
                  <option value="low">Low Risk (Conservative)</option>
                  <option value="medium">Medium Risk (Balanced)</option>
                  <option value="high">High Risk (Aggressive)</option>
                </select>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {formData.riskTolerance === 'low' && 'Focus on established cryptocurrencies with lower volatility'}
                {formData.riskTolerance === 'medium' && 'Balanced mix of established and emerging cryptocurrencies'}
                {formData.riskTolerance === 'high' && 'Include high-growth potential cryptocurrencies with higher volatility'}
              </p>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-yellow-600 to-orange-600 text-white py-4 px-6 rounded-lg font-semibold text-lg hover:from-yellow-700 hover:to-orange-700 transition-colors shadow-lg hover:shadow-xl flex items-center justify-center"
            >
              <BarChart3 className="w-5 h-5 mr-2" />
              Get Recommendations
            </button>
          </form>
        </div>

        <div className="bg-gradient-to-r from-yellow-600 to-orange-600 rounded-2xl p-8 text-white text-center">
          <Zap className="w-12 h-12 mx-auto mb-4" />
          <h2 className="text-3xl font-bold mb-4">Real-Time Crypto Intelligence</h2>
          <p className="text-xl text-yellow-100 mb-6">
            Powered by advanced algorithms analyzing historical data, market trends, and momentum indicators to provide actionable investment insights.
          </p>
          <div className="grid md:grid-cols-3 gap-4 max-w-3xl mx-auto">
            <div className="bg-white/20 rounded-lg p-4">
              <p className="text-3xl font-bold">{allCryptos.length}</p>
              <p className="text-sm text-yellow-100">Cryptocurrencies Tracked</p>
            </div>
            <div className="bg-white/20 rounded-lg p-4">
              <p className="text-3xl font-bold">365</p>
              <p className="text-sm text-yellow-100">Days of Historical Data</p>
            </div>
            <div className="bg-white/20 rounded-lg p-4">
              <p className="text-3xl font-bold">24/7</p>
              <p className="text-sm text-yellow-100">Market Analysis</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Crypto;
