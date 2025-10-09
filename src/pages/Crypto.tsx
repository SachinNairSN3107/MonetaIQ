import React from 'react';
import { Coins, TrendingUp, Shield, Zap } from 'lucide-react';

const Crypto = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center bg-yellow-100 text-yellow-800 px-4 py-2 rounded-full font-semibold mb-6">
            <Coins className="w-4 h-4 mr-2" />
            Cryptocurrency
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Digital Asset Investments
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Navigate the cryptocurrency market with expert guidance, risk assessment tools, and strategic investment recommendations for digital assets.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <div className="bg-white rounded-2xl p-8 shadow-md hover:shadow-lg transition-shadow">
            <div className="bg-yellow-100 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
              <TrendingUp className="w-6 h-6 text-yellow-800" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Market Analysis</h3>
            <p className="text-gray-600">Comprehensive cryptocurrency market trends, price analysis, and growth potential assessment.</p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-md hover:shadow-lg transition-shadow">
            <div className="bg-red-100 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
              <Shield className="w-6 h-6 text-red-800" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Risk Assessment</h3>
            <p className="text-gray-600">Advanced risk evaluation tools for volatile cryptocurrency markets and portfolio protection strategies.</p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-md hover:shadow-lg transition-shadow">
            <div className="bg-purple-100 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
              <Zap className="w-6 h-6 text-purple-800" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">DeFi Opportunities</h3>
            <p className="text-gray-600">Explore decentralized finance opportunities, yield farming, and staking strategies for passive income.</p>
          </div>
        </div>

        {/* Coming Soon Notice */}
        <div className="bg-gradient-to-r from-yellow-600 to-orange-600 rounded-2xl p-12 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">Crypto Investment Hub</h2>
          <p className="text-xl text-yellow-100 mb-6">
            We're building a comprehensive cryptocurrency analysis platform with real-time data, portfolio tracking, and DeFi integration.
          </p>
          <div className="bg-white/20 rounded-lg p-4 max-w-2xl mx-auto">
            <p className="text-sm">
              ₿ Portfolio tracking • 📊 Market analysis • 🔔 Price alerts • 🚀 DeFi opportunities
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Crypto;