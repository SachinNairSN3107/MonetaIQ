import React from 'react';
import { Brain, Target, BarChart, Zap } from 'lucide-react';

const APR = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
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

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <div className="bg-white rounded-2xl p-8 shadow-md hover:shadow-lg transition-shadow">
            <div className="bg-emerald-100 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
              <Target className="w-6 h-6 text-emerald-800" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Goal-Based Planning</h3>
            <p className="text-gray-600">AI analyzes your financial goals and creates tailored investment strategies for each objective.</p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-md hover:shadow-lg transition-shadow">
            <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
              <BarChart className="w-6 h-6 text-blue-800" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Risk Profiling</h3>
            <p className="text-gray-600">Advanced risk assessment algorithms to match investments with your comfort level and capacity.</p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-md hover:shadow-lg transition-shadow">
            <div className="bg-purple-100 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
              <Zap className="w-6 h-6 text-purple-800" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Real-time Optimization</h3>
            <p className="text-gray-600">Continuous portfolio monitoring and rebalancing recommendations based on market conditions.</p>
          </div>
        </div>

        {/* AI Demo Section */}
        <div className="bg-white rounded-3xl shadow-xl p-12 text-center mb-16">
          <div className="max-w-4xl mx-auto">
            <div className="mb-8">
              <div className="bg-gradient-to-r from-emerald-500 to-blue-500 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Brain className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Experience AI-Driven Insights</h2>
              <p className="text-lg text-gray-600 mb-8">
                Our AI Portfolio Recommender uses machine learning to analyze thousands of data points and create optimal investment strategies tailored to your unique profile.
              </p>
            </div>

            <div className="bg-gray-50 rounded-2xl p-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">How It Works</h3>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="bg-emerald-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-emerald-800 font-bold">1</span>
                  </div>
                  <h4 className="font-semibold mb-2">Profile Analysis</h4>
                  <p className="text-sm text-gray-600">Complete risk assessment and goal evaluation</p>
                </div>
                <div className="text-center">
                  <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-blue-800 font-bold">2</span>
                  </div>
                  <h4 className="font-semibold mb-2">AI Processing</h4>
                  <p className="text-sm text-gray-600">Machine learning algorithms analyze optimal allocations</p>
                </div>
                <div className="text-center">
                  <div className="bg-purple-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-purple-800 font-bold">3</span>
                  </div>
                  <h4 className="font-semibold mb-2">Recommendations</h4>
                  <p className="text-sm text-gray-600">Receive personalized portfolio suggestions</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Coming Soon Notice */}
        <div className="bg-gradient-to-r from-emerald-600 to-blue-600 rounded-2xl p-12 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">Advanced AI Investment Platform</h2>
          <p className="text-xl text-emerald-100 mb-6">
            We're developing a sophisticated AI-powered investment recommendation engine with machine learning capabilities and real-time market analysis.
          </p>
          <div className="bg-white/20 rounded-lg p-4 max-w-2xl mx-auto">
            <p className="text-sm">
              🤖 ML algorithms • 📊 Risk profiling • 🎯 Goal tracking • ⚡ Real-time updates
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default APR;