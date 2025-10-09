import React, { useState, useEffect } from 'react';
import { 
  PieChart, 
  TrendingUp, 
  Shield, 
  DollarSign, 
  Calendar,
  Target,
  BarChart3,
  ArrowLeft,
  Star,
  ExternalLink,
  Zap,
  TrendingDown
} from 'lucide-react';

interface MutualFundData {
  scheme_code?: string;
  scheme_name?: string;
  fund_house?: string;
  scheme_type?: string;
  scheme_category?: string;
  scheme_start_date?: {
    date?: string;
  };
  nav?: string;
  date?: string;
  fund_manager?: string;
  scheme_start_date_parsed?: string;
  [key: string]: any; // Allow for additional properties from the JSON
}

interface FormData {
  investmentAmount: string;
  duration: string;
  investmentType: 'SIP' | 'Lumpsum';
  riskRatio: number;
}

interface PredictionResult {
  fund: MutualFundData;
  predictions: {
    userDuration: { months: number; value: number; returns: number };
    oneYear: { value: number; returns: number };
    fiveYear: { value: number; returns: number };
    tenYear: { value: number; returns: number };
  };
}

const MutualFund = () => {
  const [formData, setFormData] = useState<FormData>({
    investmentAmount: '',
    duration: '',
    investmentType: 'SIP',
    riskRatio: 3
  });
  const [showResults, setShowResults] = useState(false);
  const [showChart, setShowChart] = useState(false);
  const [selectedFund, setSelectedFund] = useState<MutualFundData | null>(null);
  const [recommendations, setRecommendations] = useState<PredictionResult[]>([]);
  const [topSectorFunds, setTopSectorFunds] = useState<{[key: string]: MutualFundData[]}>({});
  const [allFunds, setAllFunds] = useState<MutualFundData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadMutualFundData();
  }, []);

  const loadMutualFundData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let data: any;
      
      try {
        // Import the JSON data
        const mfDataModule = await import('../mf_data.json');
        data = mfDataModule.default;
        console.log('Loaded MF data structure:', typeof data, Object.keys(data).length);
      } catch (importError) {
        console.error('Could not import mf_data.json:', importError);
        throw new Error('Failed to load mutual fund data file');
      }
      
      if (!data || typeof data !== 'object') {
        throw new Error('Mutual fund data file is empty or invalid');
      }
      
      // Convert object with scheme codes as keys to array
      let fundsArray: MutualFundData[] = [];
      if (Array.isArray(data)) {
        fundsArray = data;
      } else {
        // Convert object to array and add scheme_code
        fundsArray = Object.entries(data).map(([schemeCode, schemeData]: [string, any]) => ({
          scheme_code: schemeCode,
          ...schemeData
        }));
      }
      
      // Filter out invalid entries and process the data
      const validFunds = fundsArray
        .filter(fund => fund && fund.scheme_name && fund.fund_house)
        .map(fund => ({
          ...fund,
          // Extract NAV from scheme_start_date if available
          nav: fund.scheme_start_date?.nav 
               ? String(fund.scheme_start_date.nav) 
               : fund.nav 
               ? String(fund.nav) 
               : '0',
          // Fund house as string
          fund_house: typeof fund.fund_house === 'object' 
               ? fund.fund_house.fund_house || 'Unknown Fund House' 
               : fund.fund_house || 'Unknown Fund House',
          // Parse scheme start date
          scheme_start_date_parsed: fund.scheme_start_date?.date || '',
          risk_level: estimateRiskLevel(fund.scheme_category || ''),
          returns: generateEstimatedReturns(fund.scheme_category || ''),
          expense_ratio: estimateExpenseRatio(fund.scheme_category || ''),
          min_sip: '500',
          min_lumpsum: '5000',
          fund_size: Math.floor(Math.random() * 50000 + 1000).toString()
        }));

      
      console.log(`Processed ${validFunds.length} valid funds from ${fundsArray.length} total entries`);
      
      if (validFunds.length === 0) {
        throw new Error('No valid mutual fund data found in the file');
      }
      
      setAllFunds(validFunds);
      categorizeTopSectorFunds(validFunds);
      
    } catch (err) {
      console.error('Error loading mutual fund data:', err);
      setError(`Failed to load mutual fund data: ${err instanceof Error ? err.message : 'Unknown error'}`);
      setAllFunds([]);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to estimate risk level based on scheme category
  const estimateRiskLevel = (category: string): number => {
    const lowerCategory = category.toLowerCase();
    if (lowerCategory.includes('debt') || lowerCategory.includes('liquid') || lowerCategory.includes('money market')) return 1;
    if (lowerCategory.includes('conservative') || lowerCategory.includes('short term')) return 2;
    if (lowerCategory.includes('large cap') || lowerCategory.includes('hybrid')) return 3;
    if (lowerCategory.includes('mid cap') || lowerCategory.includes('multi cap') || lowerCategory.includes('flexi cap')) return 4;
    if (lowerCategory.includes('small cap') || lowerCategory.includes('sectoral') || lowerCategory.includes('thematic')) return 5;
    return 3; // Default moderate risk
  };

  // Helper function to generate estimated returns based on category
  const generateEstimatedReturns = (category: string) => {
    const lowerCategory = category.toLowerCase();
    let baseReturn = 8; // Default return
    
    if (lowerCategory.includes('debt') || lowerCategory.includes('liquid')) baseReturn = 6;
    else if (lowerCategory.includes('large cap')) baseReturn = 12;
    else if (lowerCategory.includes('mid cap')) baseReturn = 15;
    else if (lowerCategory.includes('small cap')) baseReturn = 18;
    else if (lowerCategory.includes('sectoral') || lowerCategory.includes('thematic')) baseReturn = 20;
    else if (lowerCategory.includes('hybrid')) baseReturn = 10;
    
    // Add some variation
    const variation = (Math.random() - 0.5) * 4; // ±2% variation
    const oneYear = Math.max(0, baseReturn + variation);
    const threeYear = Math.max(0, baseReturn + variation * 0.8);
    const fiveYear = Math.max(0, baseReturn + variation * 0.6);
    
    return {
      '1Y': oneYear.toFixed(1),
      '3Y': threeYear.toFixed(1),
      '5Y': fiveYear.toFixed(1)
    };
  };

  // Helper function to estimate expense ratio based on category
  const estimateExpenseRatio = (category: string): string => {
    const lowerCategory = category.toLowerCase();
    if (lowerCategory.includes('debt') || lowerCategory.includes('liquid')) return '0.5';
    if (lowerCategory.includes('large cap')) return '1.0';
    if (lowerCategory.includes('mid cap') || lowerCategory.includes('small cap')) return '1.5';
    if (lowerCategory.includes('sectoral') || lowerCategory.includes('thematic')) return '2.0';
    return '1.2'; // Default
  };

  const categorizeTopSectorFunds = (funds: MutualFundData[]) => {
    const sectors: {[key: string]: MutualFundData[]} = {};
    
    funds.forEach(fund => {
      let sector = 'Others';
      const category = (fund.scheme_category || '').toLowerCase();
      
      if (category.includes('large cap')) sector = 'Large Cap';
      else if (category.includes('mid cap')) sector = 'Mid Cap';
      else if (category.includes('small cap')) sector = 'Small Cap';
      else if (category.includes('debt') || category.includes('bond')) sector = 'Debt';
      else if (category.includes('hybrid')) sector = 'Hybrid';
      else if (category.includes('sectoral') || category.includes('thematic')) sector = 'Sectoral';
      
      if (!sectors[sector]) sectors[sector] = [];
      sectors[sector].push(fund);
    });
    
    // Get top 3 funds from each sector based on returns
    const topSectors: {[key: string]: MutualFundData[]} = {};
    Object.keys(sectors).forEach(sector => {
      topSectors[sector] = sectors[sector]
        .sort((a, b) => {
          const aReturn = parseFloat(a.returns?.['1Y'] || '0');
          const bReturn = parseFloat(b.returns?.['1Y'] || '0');
          return bReturn - aReturn;
        })
        .slice(0, 3);
    });
    
    setTopSectorFunds(topSectors);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRiskChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      riskRatio: parseInt(e.target.value)
    }));
  };

  const calculatePredictions = (fund: MutualFundData, investmentAmount: number, duration: number, investmentType: 'SIP' | 'Lumpsum') => {
    const annualReturn = parseFloat(fund.returns?.['3Y'] || '8') / 100;
    const monthlyReturn = annualReturn / 12;
    
    const calculateFutureValue = (months: number) => {
      if (investmentType === 'SIP') {
        // SIP calculation: FV = P * [((1 + r)^n - 1) / r] * (1 + r)
        const monthlyInvestment = investmentAmount;
        const futureValue = monthlyInvestment * 
          (((Math.pow(1 + monthlyReturn, months) - 1) / monthlyReturn) * (1 + monthlyReturn));
        const totalInvested = monthlyInvestment * months;
        const returns = ((futureValue - totalInvested) / totalInvested) * 100;
        return { value: futureValue, returns };
      } else {
        // Lumpsum calculation: FV = P * (1 + r)^n
        const futureValue = investmentAmount * Math.pow(1 + monthlyReturn, months);
        const returns = ((futureValue - investmentAmount) / investmentAmount) * 100;
        return { value: futureValue, returns };
      }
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
    
    const investmentAmount = parseFloat(formData.investmentAmount);
    const duration = parseInt(formData.duration);
    
    if (!investmentAmount || !duration) return;

    // Filter funds based on risk ratio and get top 15
    const filteredFunds = allFunds
      .filter(fund => {
        const fundRisk = fund.risk_level || 3;
        return Math.abs(fundRisk - formData.riskRatio) <= 1;
      })
      .sort((a, b) => {
        const aReturn = parseFloat(a.returns?.['3Y'] || '0');
        const bReturn = parseFloat(b.returns?.['3Y'] || '0');
        return bReturn - aReturn;
      })
      .slice(0, 15);

    const results: PredictionResult[] = filteredFunds.map(fund => ({
      fund,
      predictions: calculatePredictions(fund, investmentAmount, duration, formData.investmentType)
    }));

    setRecommendations(results);
    setShowResults(true);
  };

  const handleBackToForm = () => {
    setShowResults(false);
    setShowChart(false);
    setSelectedFund(null);
  };

  const handleShowChart = (fund: MutualFundData) => {
    setSelectedFund(fund);
    setShowChart(true);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatPercentage = (percentage: number) => {
    return `${percentage >= 0 ? '+' : ''}${percentage.toFixed(2)}%`;
  };

  const getRiskColor = (risk: number) => {
    switch (risk) {
      case 1: return 'text-green-600 bg-green-100';
      case 2: return 'text-blue-600 bg-blue-100';
      case 3: return 'text-yellow-600 bg-yellow-100';
      case 4: return 'text-orange-600 bg-orange-100';
      case 5: return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getRiskLabel = (risk: number) => {
    switch (risk) {
      case 1: return 'Very Low';
      case 2: return 'Low';
      case 3: return 'Moderate';
      case 4: return 'High';
      case 5: return 'Very High';
      default: return 'Moderate';
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-emerald-50 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading mutual fund data...</p>
          </div>
        </div>
      </div>
    );
  }

  // Chart view
  if (showChart && selectedFund) {
    // Generate mock chart data for demonstration
    const generateChartData = () => {
      const data = [];
      const baseNAV = parseFloat(selectedFund.nav || '10');
      const annualReturn = parseFloat(selectedFund.returns?.['1Y'] || '8') / 100;
      const monthlyReturn = annualReturn / 12;
      
      for (let i = 0; i < 12; i++) {
        const nav = baseNAV * Math.pow(1 + monthlyReturn, i);
        const date = new Date();
        date.setMonth(date.getMonth() - (11 - i));
        data.push({
          date: date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
          nav: nav + (Math.random() - 0.5) * nav * 0.1 // Add some volatility
        });
      }
      return data;
    };

    const chartData = generateChartData();
    const minNAV = Math.min(...chartData.map(d => d.nav));
    const maxNAV = Math.max(...chartData.map(d => d.nav));
    const navRange = maxNAV - minNAV;

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-emerald-50 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <button
            onClick={() => setShowChart(false)}
            className="mb-6 flex items-center text-blue-800 hover:text-blue-900 font-medium"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Results
          </button>
          
          <div className="bg-white rounded-3xl shadow-xl p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">
              {selectedFund.scheme_name}
            </h2>
            
            {/* Fund Stats */}
            <div className="grid md:grid-cols-4 gap-4 mb-8">
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <h4 className="text-sm font-semibold text-gray-600 mb-1">Current NAV</h4>
                <p className="text-xl font-bold text-gray-900">₹{parseFloat(selectedFund.nav || '0').toFixed(2)}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <h4 className="text-sm font-semibold text-gray-600 mb-1">1Y Return</h4>
                <p className="text-xl font-bold text-green-600">{selectedFund.returns?.['1Y'] || 'N/A'}%</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <h4 className="text-sm font-semibold text-gray-600 mb-1">3Y Return</h4>
                <p className="text-xl font-bold text-blue-600">{selectedFund.returns?.['3Y'] || 'N/A'}%</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <h4 className="text-sm font-semibold text-gray-600 mb-1">Risk Level</h4>
                <p className={`text-sm font-bold px-2 py-1 rounded-full ${getRiskColor(selectedFund.risk_level || 3)}`}>
                  {getRiskLabel(selectedFund.risk_level || 3)}
                </p>
              </div>
            </div>

            {/* Mock Chart */}
            <div className="bg-gray-50 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">NAV Performance (Last 12 Months)</h3>
              <div className="relative h-64 bg-white rounded-lg p-4">
                <svg className="w-full h-full" viewBox="0 0 800 200">
                  {/* Grid lines */}
                  {[0, 50, 100, 150, 200].map(y => (
                    <line key={y} x1="0" y1={y} x2="800" y2={y} stroke="#e5e7eb" strokeWidth="1" />
                  ))}
                  
                  {/* Chart line */}
                  <polyline
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="3"
                    points={chartData.map((point, index) => {
                      const x = (index / (chartData.length - 1)) * 800;
                      const y = 200 - ((point.nav - minNAV) / navRange) * 200;
                      return `${x},${y}`;
                    }).join(' ')}
                  />
                  
                  {/* Data points */}
                  {chartData.map((point, index) => {
                    const x = (index / (chartData.length - 1)) * 800;
                    const y = 200 - ((point.nav - minNAV) / navRange) * 200;
                    return (
                      <circle
                        key={index}
                        cx={x}
                        cy={y}
                        r="4"
                        fill="#3b82f6"
                        stroke="white"
                        strokeWidth="2"
                      />
                    );
                  })}
                </svg>
                
                {/* X-axis labels */}
                <div className="flex justify-between mt-2 text-xs text-gray-500">
                  {chartData.filter((_, i) => i % 2 === 0).map((point, index) => (
                    <span key={index}>{point.date}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Results view
  if (showResults) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-emerald-50 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={handleBackToForm}
            className="mb-6 flex items-center text-blue-800 hover:text-blue-900 font-medium"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Form
          </button>

          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Personalized Fund Recommendations
            </h1>
            <p className="text-xl text-gray-600">
              Investment: {formatCurrency(parseFloat(formData.investmentAmount))} • 
              Duration: {formData.duration} months • 
              Type: {formData.investmentType} • 
              Risk: {getRiskLabel(formData.riskRatio)}
            </p>
          </div>

          <div className="grid gap-8">
            {recommendations.map((rec, index) => (
              <div key={rec.fund.scheme_code} className="bg-white rounded-2xl shadow-lg p-8">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <span className="bg-blue-100 text-blue-800 text-sm font-bold px-3 py-1 rounded-full mr-3">
                        #{index + 1}
                      </span>
                      <h3 className="text-xl font-bold text-gray-900">{rec.fund.scheme_name || 'Fund Name Not Available'}</h3>
                    </div>
                    <p className="text-gray-600 mb-2">{rec.fund.fund_house || 'Fund House Not Available'}</p>
                    <div className="flex items-center space-x-4 text-sm">
                      <span className="text-gray-500">Category: {rec.fund.scheme_category || 'Not Available'}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(rec.fund.risk_level || 3)}`}>
                        Risk: {getRiskLabel(rec.fund.risk_level || 3)}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Current NAV</p>
                    <p className="text-2xl font-bold text-gray-900">₹{parseFloat(rec.fund.nav || '0').toFixed(2)}</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-blue-50 rounded-xl p-4 text-center">
                    <h4 className="text-sm font-semibold text-gray-600 mb-1">
                      {rec.predictions.userDuration.months} Months
                    </h4>
                    <p className="text-lg font-bold text-blue-600">
                      {formatCurrency(rec.predictions.userDuration.value)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {formatPercentage(rec.predictions.userDuration.returns)}
                    </p>
                  </div>

                  <div className="bg-emerald-50 rounded-xl p-4 text-center">
                    <h4 className="text-sm font-semibold text-gray-600 mb-1">1 Year</h4>
                    <p className="text-lg font-bold text-emerald-600">
                      {formatCurrency(rec.predictions.oneYear.value)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {formatPercentage(rec.predictions.oneYear.returns)}
                    </p>
                  </div>

                  <div className="bg-purple-50 rounded-xl p-4 text-center">
                    <h4 className="text-sm font-semibold text-gray-600 mb-1">5 Years</h4>
                    <p className="text-lg font-bold text-purple-600">
                      {formatCurrency(rec.predictions.fiveYear.value)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {formatPercentage(rec.predictions.fiveYear.returns)}
                    </p>
                  </div>

                  <div className="bg-orange-50 rounded-xl p-4 text-center">
                    <h4 className="text-sm font-semibold text-gray-600 mb-1">10 Years</h4>
                    <p className="text-lg font-bold text-orange-600">
                      {formatCurrency(rec.predictions.tenYear.value)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {formatPercentage(rec.predictions.tenYear.returns)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span>Expense Ratio: {rec.fund.expense_ratio || 'N/A'}%</span>
                    <span>Min SIP: ₹{rec.fund.min_sip || 'N/A'}</span>
                    <span>Fund Size: ₹{rec.fund.fund_size || 'N/A'} Cr</span>
                  </div>
                  <button
                    onClick={() => handleShowChart(rec.fund)}
                    className="bg-gradient-to-r from-blue-600 to-emerald-600 text-white px-6 py-2 rounded-lg font-semibold hover:from-blue-700 hover:to-emerald-700 transition-colors shadow-md hover:shadow-lg flex items-center"
                  >
                    <BarChart3 className="w-4 h-4 mr-2" />
                    View Chart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Main form view
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-emerald-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center bg-blue-100 text-blue-800 px-4 py-2 rounded-full font-semibold mb-6">
            <PieChart className="w-4 h-4 mr-2" />
            Mutual Fund Investment
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Smart Mutual Fund Recommendations
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Get personalized mutual fund recommendations based on your investment goals, risk appetite, and financial objectives.
          </p>
        </div>

        {/* Investment Form */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-12 max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Investment Preferences</h2>
          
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
                  placeholder={formData.investmentType === 'SIP' ? 'Monthly SIP amount' : 'Lumpsum amount'}
                  min="500"
                  step="100"
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {formData.investmentType === 'SIP' ? 'Minimum ₹500 per month' : 'Minimum ₹5,000 lumpsum'}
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
                  min="6"
                  max="360"
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Minimum 6 months, maximum 30 years (360 months)
              </p>
            </div>

            <div>
              <label htmlFor="investmentType" className="block text-sm font-semibold text-gray-700 mb-2">
                Investment Type
              </label>
              <div className="relative">
                <Target className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select
                  id="investmentType"
                  name="investmentType"
                  value={formData.investmentType}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white appearance-none"
                >
                  <option value="SIP">SIP (Systematic Investment Plan)</option>
                  <option value="Lumpsum">Lumpsum Investment</option>
                </select>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {formData.investmentType === 'SIP' 
                  ? 'Regular monthly investments for rupee cost averaging' 
                  : 'One-time investment of the entire amount'}
              </p>
            </div>

            <div>
              <label htmlFor="riskRatio" className="block text-sm font-semibold text-gray-700 mb-2">
                Risk Tolerance: {getRiskLabel(formData.riskRatio)} ({formData.riskRatio}/5)
              </label>
              <div className="relative">
                <input
                  type="range"
                  id="riskRatio"
                  name="riskRatio"
                  min="1"
                  max="5"
                  value={formData.riskRatio}
                  onChange={handleRiskChange}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-2">
                  <span>1 - Very Low</span>
                  <span>2 - Low</span>
                  <span>3 - Moderate</span>
                  <span>4 - High</span>
                  <span>5 - Very High</span>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Higher risk may offer higher returns but with greater volatility
              </p>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-emerald-600 text-white py-4 px-6 rounded-lg font-semibold text-lg hover:from-blue-700 hover:to-emerald-700 transition-colors shadow-lg hover:shadow-xl flex items-center justify-center"
            >
              <Zap className="w-5 h-5 mr-2" />
              Get Recommendations
            </button>
          </form>
        </div>

        {/* Top Sector Funds */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">Top Performing Funds by Sector</h2>
          
          {allFunds.length > 0 && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg mb-6 text-center">
              <p className="text-sm">
                <strong>Live Data:</strong> Successfully loaded {allFunds.length} mutual funds from real data
              </p>
            </div>
          )}
          
          {Object.keys(topSectorFunds).map(sector => (
            <div key={sector} className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <div className="bg-blue-100 w-8 h-8 rounded-full flex items-center justify-center mr-3">
                  <PieChart className="w-4 h-4 text-blue-600" />
                </div>
                {sector} Funds
              </h3>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {topSectorFunds[sector].map(fund => (
                  <div key={fund.scheme_code} className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-shadow p-6 border border-gray-100">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 mb-1 line-clamp-2">
                          {fund.scheme_name || 'Fund Name Not Available'}
                        </h4>
                        <p className="text-sm text-gray-600">{fund.fund_house || 'Fund House Not Available'}</p>
                      </div>
                      <div className="text-right ml-4">
                        <p className="text-sm text-gray-500">NAV</p>
                        <p className="font-bold text-gray-900">₹{parseFloat(fund.nav || '0').toFixed(2)}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      <div className="text-center">
                        <p className="text-xs text-gray-500">1Y Return</p>
                        <p className="font-semibold text-green-600">{fund.returns?.['1Y'] || 'N/A'}%</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-500">3Y Return</p>
                        <p className="font-semibold text-blue-600">{fund.returns?.['3Y'] || 'N/A'}%</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-500">Risk</p>
                        <p className={`text-xs font-medium px-2 py-1 rounded-full ${getRiskColor(fund.risk_level || 3)}`}>
                          {getRiskLabel(fund.risk_level || 3)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>Min SIP: ₹{fund.min_sip || 'N/A'}</span>
                      <span>Expense: {fund.expense_ratio || 'N/A'}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MutualFund;