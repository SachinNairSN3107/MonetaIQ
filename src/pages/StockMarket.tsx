import React, { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  BarChart3,
  Target,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Layers,
  Loader2,
} from 'lucide-react';
import {
  processStockData,
  getTopGainers,
  getTopLosers,
  getTopStocksToBuy,
  getTopStocksToSell,
  getSectorWiseTopStocks,
  getRecommendations,
  ProcessedStock,
  StockRecommendation,
} from '../utils/stockAnalysis';

const StockMarket = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'sectors' | 'recommendations'>('overview');
  const [investment, setInvestment] = useState('');
  const [duration, setDuration] = useState('6');
  const [riskLevel, setRiskLevel] = useState<'low' | 'medium' | 'high'>('medium');
  const [recommendations, setRecommendations] = useState<StockRecommendation[]>([]);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [stocksData, setStocksData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/src/stock_data.json')
      .then(res => res.json())
      .then(data => {
        setStocksData(data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error loading stock data:', error);
        setLoading(false);
      });
  }, []);

  const processedStocks = useMemo(() =>
    stocksData ? processStockData(stocksData) : [],
    [stocksData]
  );
  const topGainers = useMemo(() => getTopGainers(processedStocks, 10), [processedStocks]);
  const topLosers = useMemo(() => getTopLosers(processedStocks, 10), [processedStocks]);
  const topBuy = useMemo(() => getTopStocksToBuy(processedStocks, 10), [processedStocks]);
  const topSell = useMemo(() => getTopStocksToSell(processedStocks, 10), [processedStocks]);
  const sectorWise = useMemo(() => getSectorWiseTopStocks(processedStocks), [processedStocks]);

  const handleGetRecommendations = (e: React.FormEvent) => {
    e.preventDefault();
    if (!investment || parseFloat(investment) <= 0) {
      alert('Please enter a valid investment amount');
      return;
    }

    if (!stocksData) {
      alert('Stock data is still loading. Please wait.');
      return;
    }

    const recs = getRecommendations(
      stocksData,
      parseFloat(investment),
      parseInt(duration),
      riskLevel
    );
    setRecommendations(recs);
    setShowRecommendations(true);
    setActiveTab('recommendations');
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-IN').format(value);
  };

  const StockCard = ({ stock }: { stock: ProcessedStock }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h3 className="font-semibold text-gray-900 text-sm">{stock.name}</h3>
          <p className="text-xs text-gray-500">{stock.sector}</p>
        </div>
        <div className={`flex items-center ${stock.changePercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          {stock.changePercent >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
          <span className="text-sm font-semibold ml-1">{Math.abs(stock.changePercent).toFixed(2)}%</span>
        </div>
      </div>
      <div className="space-y-1">
        <div className="flex justify-between">
          <span className="text-xs text-gray-500">Current:</span>
          <span className="text-sm font-semibold">{formatCurrency(stock.currentPrice)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-xs text-gray-500">Volume:</span>
          <span className="text-xs">{formatNumber(stock.volume)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-xs text-gray-500">Volatility:</span>
          <span className="text-xs">{stock.volatility.toFixed(2)}%</span>
        </div>
      </div>
    </div>
  );

  const RecommendationCard = ({ rec }: { rec: StockRecommendation }) => (
    <div className="bg-gradient-to-br from-white to-blue-50 rounded-xl border-2 border-blue-200 p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="font-bold text-gray-900 text-lg">{rec.name}</h3>
          <p className="text-sm text-gray-600">{rec.sector}</p>
          <div className="flex items-center mt-2 space-x-2">
            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
              rec.riskLevel === 'low' ? 'bg-green-100 text-green-800' :
              rec.riskLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }`}>
              {rec.riskLevel.toUpperCase()} RISK
            </span>
            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
              rec.prediction.trend === 'bullish' ? 'bg-emerald-100 text-emerald-800' :
              rec.prediction.trend === 'bearish' ? 'bg-red-100 text-red-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {rec.prediction.trend.toUpperCase()}
            </span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-gray-900">{formatCurrency(rec.currentPrice)}</div>
          <div className={`flex items-center justify-end mt-1 ${rec.changePercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {rec.changePercent >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            <span className="text-sm font-semibold ml-1">{Math.abs(rec.changePercent).toFixed(2)}%</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg p-4 mb-4">
        <h4 className="font-semibold text-gray-900 mb-3 text-sm">Price Predictions</h4>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-gray-500 mb-1">1 Month</p>
            <p className="font-semibold text-sm">{formatCurrency(rec.prediction.predicted1Month)}</p>
            <p className={`text-xs ${rec.prediction.predicted1Month > rec.currentPrice ? 'text-green-600' : 'text-red-600'}`}>
              {((rec.prediction.predicted1Month - rec.currentPrice) / rec.currentPrice * 100).toFixed(1)}%
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">3 Months</p>
            <p className="font-semibold text-sm">{formatCurrency(rec.prediction.predicted3Month)}</p>
            <p className={`text-xs ${rec.prediction.predicted3Month > rec.currentPrice ? 'text-green-600' : 'text-red-600'}`}>
              {((rec.prediction.predicted3Month - rec.currentPrice) / rec.currentPrice * 100).toFixed(1)}%
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">6 Months</p>
            <p className="font-semibold text-sm">{formatCurrency(rec.prediction.predicted6Month)}</p>
            <p className={`text-xs ${rec.prediction.predicted6Month > rec.currentPrice ? 'text-green-600' : 'text-red-600'}`}>
              {((rec.prediction.predicted6Month - rec.currentPrice) / rec.currentPrice * 100).toFixed(1)}%
            </p>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t">
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">Confidence Score</span>
            <span className="text-sm font-semibold text-blue-600">{(rec.prediction.confidence * 100).toFixed(0)}%</span>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 rounded-lg p-4">
        <h4 className="font-semibold text-gray-900 mb-2 text-sm flex items-center">
          <AlertCircle className="w-4 h-4 mr-1" />
          Analysis
        </h4>
        <p className="text-sm text-gray-700">{rec.reason}</p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="bg-white rounded-lg p-3">
          <p className="text-xs text-gray-500 mb-1">Volatility</p>
          <p className="font-semibold text-sm">{rec.volatility.toFixed(2)}%</p>
        </div>
        <div className="bg-white rounded-lg p-3">
          <p className="text-xs text-gray-500 mb-1">Match Score</p>
          <p className="font-semibold text-sm text-blue-600">{rec.score.toFixed(1)}/100</p>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-blue-600 animate-spin mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Loading Stock Data</h2>
          <p className="text-gray-600">Please wait while we fetch the latest market information...</p>
        </div>
      </div>
    );
  }

  if (!stocksData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Failed to Load Data</h2>
          <p className="text-gray-600">Unable to load stock market data. Please refresh the page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center bg-blue-100 text-blue-800 px-4 py-2 rounded-full font-semibold mb-4">
            <BarChart3 className="w-4 h-4 mr-2" />
            Stock Market Analysis
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            AI-Powered Stock Recommendations
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Real-time market analysis with advanced price predictions and personalized investment recommendations
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <Target className="w-6 h-6 mr-2 text-blue-600" />
            Get Personalized Stock Recommendations
          </h2>
          <form onSubmit={handleGetRecommendations} className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Investment Amount (₹)
                </label>
                <input
                  type="number"
                  value={investment}
                  onChange={(e) => setInvestment(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter amount"
                  min="1"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Investment Duration (months)
                </label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="1">1 Month</option>
                  <option value="3">3 Months</option>
                  <option value="6">6 Months</option>
                  <option value="12">12 Months</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Risk Tolerance
                </label>
                <select
                  value={riskLevel}
                  onChange={(e) => setRiskLevel(e.target.value as 'low' | 'medium' | 'high')}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="low">Low Risk</option>
                  <option value="medium">Medium Risk</option>
                  <option value="high">High Risk</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-emerald-600 text-white py-4 rounded-lg font-semibold text-lg hover:from-blue-700 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center"
            >
              <Activity className="w-5 h-5 mr-2" />
              Generate Recommendations
            </button>
          </form>
        </div>

        <div className="mb-6">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'overview'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Market Overview
            </button>
            <button
              onClick={() => setActiveTab('sectors')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'sectors'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Sector Analysis
            </button>
            {showRecommendations && (
              <button
                onClick={() => setActiveTab('recommendations')}
                className={`px-6 py-3 font-semibold transition-colors ${
                  activeTab === 'recommendations'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Your Recommendations
              </button>
            )}
          </div>
        </div>

        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
                  Top Gainers (24H)
                </h3>
                <div className="space-y-3">
                  {topGainers.slice(0, 5).map((stock, idx) => (
                    <StockCard key={idx} stock={stock} />
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <TrendingDown className="w-5 h-5 mr-2 text-red-600" />
                  Top Losers (24H)
                </h3>
                <div className="space-y-3">
                  {topLosers.slice(0, 5).map((stock, idx) => (
                    <StockCard key={idx} stock={stock} />
                  ))}
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <DollarSign className="w-5 h-5 mr-2 text-emerald-600" />
                  Top Stocks to Buy
                </h3>
                <div className="space-y-3">
                  {topBuy.slice(0, 5).map((stock, idx) => (
                    <StockCard key={idx} stock={stock} />
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <AlertCircle className="w-5 h-5 mr-2 text-orange-600" />
                  Top Stocks to Sell
                </h3>
                <div className="space-y-3">
                  {topSell.slice(0, 5).map((stock, idx) => (
                    <StockCard key={idx} stock={stock} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sectors' && (
          <div className="space-y-6">
            {Object.entries(sectorWise).map(([sector, stocks]) => (
              <div key={sector} className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <Layers className="w-5 h-5 mr-2 text-blue-600" />
                  {sector}
                </h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {stocks.map((stock, idx) => (
                    <StockCard key={idx} stock={stock} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'recommendations' && showRecommendations && (
          <div>
            {recommendations.length > 0 ? (
              <div>
                <div className="bg-blue-50 rounded-xl p-6 mb-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">
                    Investment Summary
                  </h3>
                  <div className="grid md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Amount</p>
                      <p className="font-semibold text-gray-900">{formatCurrency(parseFloat(investment))}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Duration</p>
                      <p className="font-semibold text-gray-900">{duration} Months</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Risk Level</p>
                      <p className="font-semibold text-gray-900 capitalize">{riskLevel}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Recommendations</p>
                      <p className="font-semibold text-gray-900">{recommendations.length} Stocks</p>
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {recommendations.map((rec, idx) => (
                    <RecommendationCard key={idx} rec={rec} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No Recommendations Yet
                </h3>
                <p className="text-gray-600">
                  Fill in your investment preferences above to get personalized stock recommendations
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default StockMarket;
