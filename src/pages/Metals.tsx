import React, { useState, useEffect } from 'react';
import { Coins, TrendingUp, TrendingDown, DollarSign, Calendar, BarChart3, ArrowLeft } from 'lucide-react';

interface MetalDataPoint {
  date: string;
  price: number;
}

interface MetalData {
  [key: string]: MetalDataPoint[];
}

interface FormData {
  investmentAmount: string;
  duration: string;
  metal: string;
}

interface PredictionResult {
  metal: string;
  investmentAmount: number;
  duration: number;
  currentPrice: number;
  predictions: {
    userDuration: { months: number; price: number; returns: number };
    oneYear: { price: number; returns: number };
    fiveYear: { price: number; returns: number };
    tenYear: { price: number; returns: number };
  };
}

const Metals = () => {
  const [formData, setFormData] = useState<FormData>({
    investmentAmount: '',
    duration: '',
    metal: ''
  });
  const [showResults, setShowResults] = useState(false);
  const [predictionResult, setPredictionResult] = useState<PredictionResult | null>(null);
  const [showChart, setShowChart] = useState(false);
  const [metalPerformance, setMetalPerformance] = useState<any>({});
  const [metalData, setMetalData] = useState<MetalData>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [availableMetals, setAvailableMetals] = useState<string[]>([]);

  const allMetals = ['Gold', 'Silver', 'Copper', 'Platinum', 'Aluminum'];

  useEffect(() => {
    loadMetalData();
  }, []);

  const loadMetalData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let data: MetalData;
      
      try {
        // Import the JSON data
        const metalDataJson = await import('../metal_data.json');
        data = metalDataJson.default as MetalData;
        console.log('Loaded metal data:', Object.keys(data));
      } catch (importError) {
        console.error('Could not import metal_data.json:', importError);
        throw new Error('Failed to load metal data file');
      }
      
      // Validate that we have some data
      if (!data || typeof data !== 'object' || Object.keys(data).length === 0) {
        throw new Error('Metal data file is empty or invalid');
      }
      
      setMetalData(data);
      calculateMetalPerformance(data);
      
      // Set available metals based on what data we actually have with sufficient data points
      const dataKeys = Object.keys(data).filter(metal => {
        const metalData = data[metal];
        return metalData && Array.isArray(metalData) && metalData.length >= 5;
      });
      setAvailableMetals(dataKeys);
      console.log('Available metals with sufficient data:', dataKeys);
    } catch (err) {
      console.error('Error loading metal data:', err);
      setError(`Failed to load metal data: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const calculateMetalPerformance = (data: MetalData) => {
    const performance: any = {};
    
    Object.keys(data).forEach(metal => {
      const metalDataPoints = data[metal];
      if (metalDataPoints && Array.isArray(metalDataPoints) && metalDataPoints.length >= 2) {
        // Sort data by date to ensure chronological order
        const sortedData = metalDataPoints.sort((a, b) => {
          const dateA = new Date(a.date).getTime();
          const dateB = new Date(b.date).getTime();
          return dateA - dateB;
        });
        
        // Get recent data points for performance calculation
        const recentDays = Math.min(30, sortedData.length);
        const recentData = sortedData.slice(-recentDays);
        
        // Get the first and last prices from recent data
        const firstPoint = recentData[0];
        const lastPoint = recentData[recentData.length - 1];
        
        const startPrice = firstPoint.price;
        const endPrice = lastPoint.price;
        
        // Validate prices
        if (typeof startPrice !== 'number' || typeof endPrice !== 'number' || 
            isNaN(startPrice) || isNaN(endPrice) || startPrice <= 0 || endPrice <= 0) {
          console.warn(`Invalid price data for ${metal}`);
          return;
        }
        
        const change = ((endPrice - startPrice) / startPrice) * 100;
        
        // Get high and low values from recent data prices
        const prices = recentData.map(d => d.price).filter(val => typeof val === 'number' && !isNaN(val));
        
        if (prices.length === 0) {
          console.warn(`No valid price data for ${metal}, using current price`);
          prices.push(endPrice);
        }
        
        performance[metal] = {
          currentPrice: endPrice,
          change: change,
          startPrice: startPrice,
          high: Math.max(...prices),
          low: Math.min(...prices),
          dataPoints: sortedData.length,
          lastUpdated: lastPoint.date
        };
        
        console.log(`${metal} performance:`, performance[metal]);
      } else {
        console.warn(`Insufficient data for ${metal}: ${metalDataPoints?.length || 0} data points (need at least 2)`);
      }
    });
    
    console.log('Final performance data:', performance);
    setMetalPerformance(performance);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const calculatePredictions = (metal: string, currentPrice: number, investmentAmount: number, duration: number) => {
    const historicalData = metalData[metal];
    if (!historicalData || !Array.isArray(historicalData) || historicalData.length < 5) {
      console.warn(`Insufficient data for ${metal}. Need at least 5 data points, have: ${historicalData?.length || 0}`);
      return null;
    }

    // Sort data chronologically
    const sortedData = historicalData.sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return dateA - dateB;
    });

    const dataLength = sortedData.length;
    
    // Use a more reasonable lookback period for better predictions
    const lookbackPeriod = Math.min(Math.max(30, Math.floor(dataLength * 0.3)), dataLength - 1);
    
    if (lookbackPeriod < 2) {
      console.warn(`Insufficient lookback period for ${metal}: ${lookbackPeriod} periods`);
      return null;
    }
    
    const pastDataPoint = sortedData[dataLength - lookbackPeriod];
    const currentDataPoint = sortedData[dataLength - 1];
    
    const pastPrice = pastDataPoint?.price;
    const actualCurrentPrice = currentDataPoint?.price;
    
    if (typeof pastPrice !== 'number' || typeof actualCurrentPrice !== 'number' || 
        isNaN(pastPrice) || isNaN(actualCurrentPrice) || pastPrice <= 0 || actualCurrentPrice <= 0) {
      console.warn(`Invalid price data for ${metal} predictions`);
      return null;
    }
    
    // Calculate time period in years
    const startDate = new Date(pastDataPoint.date);
    const endDate = new Date(currentDataPoint.date);
    const timeDiffYears = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
    
    if (timeDiffYears <= 0) {
      console.warn(`Invalid time period for ${metal}: ${timeDiffYears} years`);
      return null;
    }
    
    // Calculate compound annual growth rate (CAGR)
    const cagr = Math.pow(actualCurrentPrice / pastPrice, 1 / timeDiffYears) - 1;
    
    // Apply more realistic adjustment for metals (they can be volatile but generally appreciate)
    const adjustedGrowthRate = Math.max(-0.15, Math.min(0.20, cagr * 0.8));
    
    console.log(`${metal} prediction data:`, {
      currentPrice: actualCurrentPrice,
      pastPrice,
      timePeriod: timeDiffYears.toFixed(2) + ' years',
      cagr: (cagr * 100).toFixed(2) + '%',
      adjustedGrowthRate: (adjustedGrowthRate * 100).toFixed(2) + '%'
    });

    const calculateFutureValue = (months: number) => {
      const years = months / 12;
      const futurePrice = actualCurrentPrice * Math.pow(1 + adjustedGrowthRate, years);
      
      // Calculate how much metal (in grams) can be bought with investment amount
      const metalQuantity = investmentAmount / actualCurrentPrice; // grams of metal
      
      // Calculate future value of the investment
      const futureValue = metalQuantity * futurePrice;
      
      // Calculate absolute returns and percentage returns
      const absoluteReturns = futureValue - investmentAmount;
      const percentageReturns = (absoluteReturns / investmentAmount) * 100;
      
      return { 
        price: futurePrice, 
        returns: percentageReturns,
        futureValue: futureValue,
        absoluteReturns: absoluteReturns,
        metalQuantity: metalQuantity
      };
    };

    return {
      userDuration: { months: duration, ...calculateFutureValue(duration) },
      oneYear: calculateFutureValue(12),
      fiveYear: calculateFutureValue(60),
      tenYear: calculateFutureValue(120)
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const metal = formData.metal;
    const investmentAmount = parseFloat(formData.investmentAmount);
    const duration = parseInt(formData.duration);
    
    if (!metal || !investmentAmount || !duration) return;

    const metalDataPoints = metalData[metal];
    if (!metalDataPoints || !Array.isArray(metalDataPoints) || metalDataPoints.length === 0) {
      console.error(`No data available for ${metal}`);
      return;
    }

    // Sort and get the latest data point
    const sortedData = metalDataPoints.sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return dateA - dateB;
    });
    
    const latestDataPoint = sortedData[sortedData.length - 1];
    const currentPrice = latestDataPoint?.price;
    
    if (typeof currentPrice !== 'number' || isNaN(currentPrice) || currentPrice <= 0) {
      console.error(`Invalid current price for ${metal}:`, currentPrice);
      return;
    }
    
    const predictions = calculatePredictions(metal, currentPrice, investmentAmount, duration);
    
    if (predictions) {
      setPredictionResult({
        metal,
        investmentAmount,
        duration,
        currentPrice,
        predictions
      });
      setShowResults(true);
    }
  };

  const handleBackToForm = () => {
    setShowResults(false);
    setPredictionResult(null);
    setShowChart(false);
    setFormData({
      investmentAmount: '',
      duration: '',
      metal: ''
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const formatPercentage = (percentage: number) => {
    return `${percentage >= 0 ? '+' : ''}${percentage.toFixed(2)}%`;
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-orange-50 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading metal data...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-orange-50 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg max-w-md mx-auto">
              <p className="font-semibold">Error Loading Data</p>
              <p className="text-sm">{error}</p>
              <button
                onClick={loadMetalData}
                className="mt-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (showChart && predictionResult) {
    const chartData = metalData[predictionResult.metal] || [];
    const sortedChartData = chartData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    // Get price range for chart scaling
    const prices = sortedChartData.map(d => d.price);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice;
    
    // Chart dimensions
    const chartWidth = 800;
    const chartHeight = 400;
    const padding = 60;
    
    // Create SVG path for price line
    const createPath = (data: MetalDataPoint[]) => {
      if (data.length < 2) return '';
      
      return data.map((point, index) => {
        const x = padding + (index / (data.length - 1)) * (chartWidth - 2 * padding);
        const y = chartHeight - padding - ((point.price - minPrice) / priceRange) * (chartHeight - 2 * padding);
        return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
      }).join(' ');
    };
    
    const pathData = createPath(sortedChartData);
    
    // Get recent data for stats
    const recentData = sortedChartData.slice(-30);
    const currentPrice = sortedChartData[sortedChartData.length - 1]?.price || 0;
    const monthAgoPrice = recentData[0]?.price || currentPrice;
    const priceChange = ((currentPrice - monthAgoPrice) / monthAgoPrice) * 100;

    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-orange-50 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <button
            onClick={() => setShowChart(false)}
            className="mb-6 flex items-center text-yellow-800 hover:text-yellow-900 font-medium"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Results
          </button>
          
          <div className="bg-white rounded-3xl shadow-xl p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">
              {predictionResult.metal} Price Chart
            </h2>
            
            {/* Chart Stats */}
            <div className="grid md:grid-cols-4 gap-4 mb-8">
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <h4 className="text-sm font-semibold text-gray-600 mb-1">Current Price</h4>
                <p className="text-xl font-bold text-gray-900">₹{currentPrice.toFixed(2)}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <h4 className="text-sm font-semibold text-gray-600 mb-1">30-Day Change</h4>
                <p className={`text-xl font-bold ${priceChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}%
                </p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <h4 className="text-sm font-semibold text-gray-600 mb-1">High</h4>
                <p className="text-xl font-bold text-gray-900">₹{maxPrice.toFixed(2)}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <h4 className="text-sm font-semibold text-gray-600 mb-1">Low</h4>
                <p className="text-xl font-bold text-gray-900">₹{minPrice.toFixed(2)}</p>
              </div>
            </div>

            {/* Price Chart */}
            <div className="bg-gray-50 rounded-2xl p-6 mb-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Price History (₹ per 10g)</h3>
                <div className="text-sm text-gray-600">
                  {sortedChartData.length} data points
                </div>
              </div>
              
              <div className="relative overflow-x-auto">
                <svg 
                  width={chartWidth} 
                  height={chartHeight} 
                  className="w-full h-auto"
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                >
                  {/* Grid lines */}
                  <defs>
                    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e5e7eb" strokeWidth="1"/>
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />
                  
                  {/* Y-axis labels */}
                  {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
                    const y = chartHeight - padding - ratio * (chartHeight - 2 * padding);
                    const price = minPrice + ratio * priceRange;
                    return (
                      <g key={index}>
                        <line 
                          x1={padding - 5} 
                          y1={y} 
                          x2={padding} 
                          y2={y} 
                          stroke="#6b7280" 
                          strokeWidth="1"
                        />
                        <text 
                          x={padding - 10} 
                          y={y + 4} 
                          textAnchor="end" 
                          fontSize="12" 
                          fill="#6b7280"
                        >
                          ₹{price.toFixed(0)}
                        </text>
                      </g>
                    );
                  })}
                  
                  {/* X-axis labels */}
                  {sortedChartData.filter((_, index) => index % Math.ceil(sortedChartData.length / 6) === 0).map((point, index, filteredData) => {
                    const dataIndex = sortedChartData.indexOf(point);
                    const x = padding + (dataIndex / (sortedChartData.length - 1)) * (chartWidth - 2 * padding);
                    const date = new Date(point.date);
                    const dateStr = date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
                    
                    return (
                      <g key={index}>
                        <line 
                          x1={x} 
                          y1={chartHeight - padding} 
                          x2={x} 
                          y2={chartHeight - padding + 5} 
                          stroke="#6b7280" 
                          strokeWidth="1"
                        />
                        <text 
                          x={x} 
                          y={chartHeight - padding + 18} 
                          textAnchor="middle" 
                          fontSize="12" 
                          fill="#6b7280"
                        >
                          {dateStr}
                        </text>
                      </g>
                    );
                  })}
                  
                  {/* Price line */}
                  <path 
                    d={pathData} 
                    fill="none" 
                    stroke="#f59e0b" 
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  
                  {/* Data points */}
                  {sortedChartData.map((point, index) => {
                    const x = padding + (index / (sortedChartData.length - 1)) * (chartWidth - 2 * padding);
                    const y = chartHeight - padding - ((point.price - minPrice) / priceRange) * (chartHeight - 2 * padding);
                    
                    return (
                      <circle
                        key={index}
                        cx={x}
                        cy={y}
                        r="4"
                        fill="#f59e0b"
                        stroke="white"
                        strokeWidth="2"
                        className="hover:r-6 transition-all cursor-pointer"
                      >
                        <title>{`${point.date}: ₹${point.price.toFixed(2)}`}</title>
                      </circle>
                    );
                  })}
                  
                  {/* Current price line */}
                  <line 
                    x1={padding} 
                    y1={chartHeight - padding - ((currentPrice - minPrice) / priceRange) * (chartHeight - 2 * padding)} 
                    x2={chartWidth - padding} 
                    y2={chartHeight - padding - ((currentPrice - minPrice) / priceRange) * (chartHeight - 2 * padding)} 
                    stroke="#ef4444" 
                    strokeWidth="2" 
                    strokeDasharray="5,5"
                  />
                </svg>
              </div>
            </div>

            {/* Chart Legend */}
            <div className="flex items-center justify-center space-x-6 text-sm">
              <div className="flex items-center">
                <div className="w-4 h-1 bg-yellow-500 mr-2"></div>
                <span className="text-gray-600">Price Trend</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-1 bg-red-500 mr-2" style={{background: 'repeating-linear-gradient(to right, #ef4444 0, #ef4444 5px, transparent 5px, transparent 10px)'}}></div>
                <span className="text-gray-600">Current Price</span>
              </div>
            </div>

            {/* Additional Chart Info */}
            <div className="mt-8 bg-gradient-to-r from-yellow-100 to-orange-100 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">Chart Analysis</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Data Period</h4>
                  <p className="text-gray-600">
                    From {new Date(sortedChartData[0]?.date).toLocaleDateString('en-IN')} to {new Date(sortedChartData[sortedChartData.length - 1]?.date).toLocaleDateString('en-IN')}
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Price Range</h4>
                  <p className="text-gray-600">
                    ₹{minPrice.toFixed(2)} - ₹{maxPrice.toFixed(2)} per 10 grams
                  </p>
                </div>
              </div>
              <div className="mt-4 text-center">
                <p className="text-sm text-gray-600">
                  💡 Hover over data points to see exact prices and dates
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (showResults && predictionResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-orange-50 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <button
            onClick={handleBackToForm}
            className="mb-6 flex items-center text-yellow-800 hover:text-yellow-900 font-medium"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Form
          </button>

          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {predictionResult.metal} Investment Predictions
            </h1>
            <p className="text-xl text-gray-600">
              Investment Amount: {formatCurrency(predictionResult.investmentAmount)} • 
              Current Price: ₹{predictionResult.currentPrice.toFixed(2)}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-blue-500">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {predictionResult.predictions.userDuration.months} Months
              </h3>
              <p className="text-2xl font-bold text-blue-600 mb-1">
                ₹{predictionResult.predictions.userDuration.price.toFixed(2)}
              </p>
              <p className="text-sm text-gray-600 mb-1">
                Investment Value: {formatCurrency(predictionResult.predictions.userDuration.futureValue || 0)}
              </p>
              <p className={`text-sm font-medium ${
                predictionResult.predictions.userDuration.returns >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {formatPercentage(predictionResult.predictions.userDuration.returns)}
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-emerald-500">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">1 Year</h3>
              <p className="text-2xl font-bold text-emerald-600 mb-1">
                ₹{predictionResult.predictions.oneYear.price.toFixed(2)}
              </p>
              <p className="text-sm text-gray-600 mb-1">
                Investment Value: {formatCurrency(predictionResult.predictions.oneYear.futureValue || 0)}
              </p>
              <p className={`text-sm font-medium ${
                predictionResult.predictions.oneYear.returns >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {formatPercentage(predictionResult.predictions.oneYear.returns)}
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-purple-500">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">5 Years</h3>
              <p className="text-2xl font-bold text-purple-600 mb-1">
                ₹{predictionResult.predictions.fiveYear.price.toFixed(2)}
              </p>
              <p className="text-sm text-gray-600 mb-1">
                Investment Value: {formatCurrency(predictionResult.predictions.fiveYear.futureValue || 0)}
              </p>
              <p className={`text-sm font-medium ${
                predictionResult.predictions.fiveYear.returns >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {formatPercentage(predictionResult.predictions.fiveYear.returns)}
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-orange-500">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">10 Years</h3>
              <p className="text-2xl font-bold text-orange-600 mb-1">
                ₹{predictionResult.predictions.tenYear.price.toFixed(2)}
              </p>
              <p className="text-sm text-gray-600 mb-1">
                Investment Value: {formatCurrency(predictionResult.predictions.tenYear.futureValue || 0)}
              </p>
              <p className={`text-sm font-medium ${
                predictionResult.predictions.tenYear.returns >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {formatPercentage(predictionResult.predictions.tenYear.returns)}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-xl p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Investment Summary</h2>
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gray-50 rounded-xl p-6">
                <h4 className="font-semibold text-gray-900 mb-2">Metal Selected</h4>
                <p className="text-lg text-yellow-600 font-bold">{predictionResult.metal}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-6">
                <h4 className="font-semibold text-gray-900 mb-2">Investment Period</h4>
                <p className="text-lg text-blue-600 font-bold">{predictionResult.duration} Months</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-6">
                <h4 className="font-semibold text-gray-900 mb-2">Metal Quantity</h4>
                <p className="text-lg text-purple-600 font-bold">
                  {(predictionResult.predictions.userDuration.metalQuantity || 0).toFixed(2)} grams
                </p>
              </div>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="bg-gray-50 rounded-xl p-6">
                <h4 className="font-semibold text-gray-900 mb-2">Expected Returns (%)</h4>
                <p className={`text-lg font-bold ${
                  predictionResult.predictions.userDuration.returns >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {formatPercentage(predictionResult.predictions.userDuration.returns)}
                </p>
              </div>
              <div className="bg-gray-50 rounded-xl p-6">
                <h4 className="font-semibold text-gray-900 mb-2">Absolute Returns (₹)</h4>
                <p className={`text-lg font-bold ${
                  (predictionResult.predictions.userDuration.absoluteReturns || 0) >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {formatCurrency(predictionResult.predictions.userDuration.absoluteReturns || 0)}
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowChart(true)}
              className="bg-gradient-to-r from-yellow-600 to-orange-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:from-yellow-700 hover:to-orange-700 transition-colors shadow-lg hover:shadow-xl inline-flex items-center"
            >
              <BarChart3 className="w-5 h-5 mr-2" />
              View Price Chart
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-orange-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center bg-yellow-100 text-yellow-800 px-4 py-2 rounded-full font-semibold mb-6">
            <Coins className="w-4 h-4 mr-2" />
            Precious Metals
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Metals Investment Platform
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Invest in precious metals with AI-powered price predictions and comprehensive market analysis.
          </p>

          {availableMetals.length > 0 && (
            <div className="mt-4 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg max-w-2xl mx-auto">
              <p className="text-sm">
                <strong>Live Data:</strong> Successfully loaded metal price data. Available metals: {availableMetals.join(', ')}
              </p>
            </div>
          )}
        </div>

        {/* Investment Form */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-12 max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Investment Calculator</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="investmentAmount" className="block text-sm font-semibold text-gray-700 mb-2">
                Investment Amount (INR)
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="number"
                  id="investmentAmount"
                  name="investmentAmount"
                  value={formData.investmentAmount}
                  onChange={handleInputChange}
                  placeholder="Enter amount in INR (e.g., 10000)"
                  min="100"
                  step="0.01"
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent outline-none"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Minimum investment: ₹100.
              </p>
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
            </div>

            <div>
              <label htmlFor="metal" className="block text-sm font-semibold text-gray-700 mb-2">
                Select Metal
              </label>
              <div className="relative">
                <Coins className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select
                  id="metal"
                  name="metal"
                  value={formData.metal}
                  onChange={handleInputChange}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent outline-none bg-white appearance-none"
                >
                  <option value="">Choose a metal</option>
                  {availableMetals.map(metal => (
                    <option key={metal} value={metal}>{metal}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={availableMetals.length === 0}
              className="w-full bg-gradient-to-r from-yellow-600 to-orange-600 text-white py-4 px-6 rounded-lg font-semibold text-lg hover:from-yellow-700 hover:to-orange-700 transition-colors shadow-lg hover:shadow-xl"
            >
              {availableMetals.length === 0 ? 'Loading Metals...' : 'Calculate Predictions'}
            </button>
          </form>
        </div>

        {/* Metal Performance Cards */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">Recent Performance</h2>
          
          {Object.keys(metalPerformance).length === 0 && !loading && (
            <div className="text-center py-8">
              <p className="text-gray-600">No performance data available. Please check the data source.</p>
            </div>
          )}
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {Object.keys(metalPerformance).map(metal => {
              const performance = metalPerformance[metal];
              if (!performance) return null;
              
              const isPositive = performance.change >= 0;
              
              return (
                <div key={metal} className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-gray-900">{metal}</h3>
                    <Coins className="w-6 h-6 text-yellow-600" />
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-500">Current Price</p>
                      <p className="text-xl font-bold text-gray-900">
                        ₹{performance.currentPrice.toFixed(2)}
                      </p>
                    </div>
                    
                    <div className="flex items-center">
                      {isPositive ? (
                        <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-600 mr-1" />
                      )}
                      <span className={`font-semibold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                        {formatPercentage(performance.change)}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <p className="text-gray-500">High</p>
                        <p className="font-semibold">₹{performance.high.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Low</p>
                        <p className="font-semibold">₹{performance.low.toFixed(2)}</p>
                      </div>
                    </div>
                    
                    <div className="mt-2 text-xs text-gray-500">
                      {performance.dataPoints} data points
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Metals;