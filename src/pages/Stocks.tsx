import React from 'react';
import { Banknote, LineChart, Shield, Zap } from 'lucide-react';

const Stocks = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center bg-orange-100 text-orange-800 px-4 py-2 rounded-full font-semibold mb-6">
            <Banknote className="w-4 h-4 mr-2" />
            Stock Investments
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Smart Stock Investments
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Individual stock recommendations based on comprehensive fundamental and technical analysis, market trends, and growth potential.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <div className="bg-white rounded-2xl p-8 shadow-md hover:shadow-lg transition-shadow">
            <div className="bg-orange-100 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
              <LineChart className="w-6 h-6 text-orange-800" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Technical Analysis</h3>
            <p className="text-gray-600">Advanced charting tools and technical indicators for optimal entry and exit points.</p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-md hover:shadow-lg transition-shadow">
            <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
              <Shield className="w-6 h-6 text-blue-800" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Risk Management</h3>
            <p className="text-gray-600">Portfolio diversification strategies and risk assessment tools for balanced stock investments.</p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-md hover:shadow-lg transition-shadow">
            <div className="bg-emerald-100 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
              <Zap className="w-6 h-6 text-emerald-800" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Real-time Alerts</h3>
            <p className="text-gray-600">Instant notifications for price movements, earnings announcements, and trading opportunities.</p>
          </div>
        </div>

        {/* Coming Soon Notice */}
        <div className="bg-gradient-to-r from-orange-600 to-red-600 rounded-2xl p-12 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">Advanced Stock Analysis Platform</h2>
          <p className="text-xl text-orange-100 mb-6">
            We're developing a comprehensive stock research and trading platform with AI-powered recommendations and advanced analytics.
          </p>
          <div className="bg-white/20 rounded-lg p-4 max-w-2xl mx-auto">
            <p className="text-sm">
              📊 Stock screeners • 📈 Portfolio tracking • 🔔 Price alerts • 💡 AI recommendations
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Stocks;