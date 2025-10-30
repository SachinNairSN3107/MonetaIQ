import React, { useState } from 'react';
import { 
  Brain, 
  TrendingUp, 
  BarChart, 
  Briefcase, 
  Coins, 
  Scale, 
  Sparkles,
  Building,
  Package,
  CalendarDays,
  Target
} from 'lucide-react';

const APR = () => {
  const [investment, setInvestment] = useState('');
  const [duration, setDuration] = useState('12');
  const [riskLevel, setRiskLevel] = useState<'low' | 'medium' | 'high'>('medium');
  
  interface Recommendations {
    status: string;
    message?: string;
    allocation?: Record<string, number>;
    crypto?: Array<any>;
    stocks?: Array<any>;
    metals?: Array<any>;
    ipos?: Array<any>;
    nfos?: Array<any>;
    gemini_advice?: string;
  }
  
  const [recommendations, setRecommendations] = useState<Recommendations | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!investment || parseFloat(investment) <= 0) {
      alert('Please enter a valid investment amount');
      return;
    }

    setLoading(true);
    setRecommendations(null); 
    setError(null);

    try {
      const response = await fetch("http://127.0.0.1:5000/api/recommendations", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          investment: parseFloat(investment),
          duration: parseInt(duration),
          risk_level: riskLevel,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.status === 'success') {
        setRecommendations(data);
      } else {
        setError(data.message || 'Failed to fetch recommendations');
      }
    } catch (err: any) {
      console.error('Error fetching recommendations:', err); 
      setError(err.message || 'An error occurred while fetching recommendations.');
    } finally {
      setLoading(false);
    }
  };
  
  const isValidArray = (arr: any) => Array.isArray(arr) && arr.length > 0;

  // Helper component for individual recommendation cards
  const RecCard = ({ title, data, icon }: { title: string, data: any, icon: React.ReactNode }) => (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="p-4 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="text-emerald-600">{icon}</div>
          <h4 className="text-lg font-semibold text-gray-800">{title}</h4>
        </div>
      </div>
      <div className="p-4 space-y-2">
        <div className="flex justify-between text-sm font-medium text-gray-500">
          <span>Current Price:</span>
          <span className="text-gray-900">₹{data.current_price?.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm font-medium text-gray-500">
          <span>Predicted Price:</span>
          <span className="text-emerald-600 font-bold">₹{data.predicted_price?.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm font-medium text-gray-500">
          <span>Volatility:</span>
          <span className="text-gray-900">{data.volatility?.toFixed(2)}%</span>
        </div>
        {data.risk && (
          <div className="flex justify-between text-sm font-medium text-gray-500">
            <span>Risk:</span>
            <span className={`font-semibold capitalize ${
              data.risk === 'low' ? 'text-green-600' : data.risk === 'medium' ? 'text-yellow-600' : 'text-red-600'
            }`}>{data.risk}</span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        
        <div className="text-center mb-12">
          <div className="inline-flex items-center bg-emerald-100 text-emerald-800 px-4 py-2 rounded-full font-semibold mb-6">
            <Brain className="w-4 h-4 mr-2" />
            AI Portfolio Recommender
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            AI-Powered Investment Recommendations
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Get personalized portfolio recommendations powered by advanced AI algorithms that analyze your financial profile, risk tolerance, and investment goals.
          </p>
        </div>

        
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-12 max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Investment Preferences</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="investmentAmount" className="block text-sm font-semibold text-gray-700 mb-2">
                Investment Amount (₹)
              </label>
              <input
                type="number"
                id="investmentAmount"
                value={investment}
                onChange={(e) => setInvestment(e.target.value)}
                className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-emerald-500 focus:border-emerald-500"
                placeholder="Enter amount"
              />
            </div>
            <div>
              <label htmlFor="duration" className="block text-sm font-semibold text-gray-700 mb-2">
                Investment Duration (Months)
              </label>
              <input
                type="number"
                id="duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-emerald-500 focus:border-emerald-500"
                placeholder="Enter duration"
              />
            </div>
            <div>
              <label htmlFor="riskLevel" className="block text-sm font-semibold text-gray-700 mb-2">
                Risk Tolerance
              </label>
              <select
                id="riskLevel"
                value={riskLevel}
                onChange={(e) => setRiskLevel(e.target.value as 'low' | 'medium' | 'high')}
                className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full bg-emerald-600 text-white py-3 rounded-lg font-semibold hover:bg-emerald-700 transition"
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Get Recommendations'}
            </button>
          </form>
        </div>

        {loading && (
          <div className="text-center text-emerald-600">
            <p className="text-lg font-medium">Loading recommendations...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg max-w-4xl mx-auto">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        {recommendations && recommendations.status === 'success' && !loading && (
          <div className="space-y-12 max-w-6xl mx-auto">

            {/* AI Advice Card */}
            {recommendations.gemini_advice && (
              <div className="bg-gradient-to-r from-emerald-600 to-green-600 text-white rounded-xl shadow-2xl p-6">
                <div className="flex items-center space-x-3 mb-3">
                  <Sparkles className="w-6 h-6" />
                  <h3 className="text-2xl font-semibold">Gemini AI Advice</h3>
                </div>
                <p className="text-emerald-50 text-lg">{recommendations.gemini_advice}</p>
              </div>
            )}

            {/* Sector Allocation Card */}
            <div className="bg-white rounded-3xl shadow-xl p-8">
              <div className="flex items-center space-x-3 mb-4">
                <BarChart className="w-6 h-6 text-emerald-600" />
                <h2 className="text-2xl font-bold text-gray-900">Sector Allocation</h2>
              </div>
              {recommendations.allocation && Object.keys(recommendations.allocation).length > 0 ? (
                <ul className="space-y-3">
                  {Object.entries(recommendations.allocation).map(([sector, amount]) => (
                    <li key={sector} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                      <span className="text-base font-semibold text-gray-700 capitalize">{sector}</span>
                      <span className="text-base font-bold text-emerald-700">₹{amount.toFixed(2)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No allocation data available.</p>
              )}
            </div>

            {/* Top Picks Section */}
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">Top Asset Picks</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {isValidArray(recommendations.crypto) && recommendations.crypto?.map((rec: any, idx: number) => (
                  <RecCard key={idx} title={rec.symbol} data={rec} icon={<Coins className="w-6 h-6" />} />
                ))}
                
                {isValidArray(recommendations.stocks) && recommendations.stocks?.map((rec: any, idx: number) => (
                  <RecCard key={idx} title={rec.name} data={rec} icon={<Briefcase className="w-6 h-6" />} />
                ))}

                {isValidArray(recommendations.metals) && recommendations.metals?.map((rec: any, idx: number) => (
                  <RecCard key={idx} title={rec.metal} data={rec} icon={<Scale className="w-6 h-6" />} />
                ))}
              </div>
            </div>

            {/* IPOs and NFOs Section */}
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">New Opportunities</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* IPOs Card */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <Building className="w-6 h-6 text-emerald-600" />
                    <h3 className="text-xl font-semibold text-gray-800">Top IPO Picks</h3>
                  </div>
                  {isValidArray(recommendations.ipos) ? (
                    <ul className="space-y-3">
                      {recommendations.ipos?.map((rec: any, idx: number) => (
                        <li key={idx} className="p-3 bg-gray-50 rounded-lg">
                          <strong className="block text-gray-900">{rec.company}</strong>
                          <span className="text-sm text-gray-600">Issue Price: ₹{rec.issue_price}</span>
                          <div className="flex items-center space-x-2 text-sm text-gray-500 mt-1">
                            <CalendarDays className="w-4 h-4" />
                            <span>{rec.open_date} to {rec.close_date}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-500">No IPO recommendations available.</p>
                  )}
                </div>

                {/* NFOs Card */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <Package className="w-6 h-6 text-emerald-600" />
                    <h3 className="text-xl font-semibold text-gray-800">Top NFO Picks</h3>
                  </div>
                  {isValidArray(recommendations.nfos) ? (
                    <ul className="space-y-3">
                      {recommendations.nfos?.map((rec: any, idx: number) => (
                        <li key={idx} className="p-3 bg-gray-50 rounded-lg">
                          <strong className="block text-gray-900">{rec.scheme_name}</strong>
                          <span className="text-sm text-gray-600">{rec.fund_house}</span>
                          <div className="flex items-center space-x-2 text-sm text-gray-500 mt-1">
                            <Target className="w-4 h-4" />
                            <span>{rec.category} (Min: ₹{rec.min_amount})</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-500">No NFO recommendations available.</p>
                  )}
                </div>
              </div>
            </div>

          </div>
        )}

        {!loading && !error && !recommendations && (
          <div className="text-center text-gray-500">
            Please submit the form to see recommendations.
          </div>
        )}

      </div>
    </div>
  );
};

export default APR;