import React from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import { 
  TrendingUp, 
  Shield, 
  Target, 
  Brain, 
  PieChart, 
  Coins, 
  Building, 
  Banknote,
  Zap,
  Users,
  Star,
  ArrowRight
} from 'lucide-react';

const Homepage = () => {
  const { isSignedIn } = useUser();

  const features = [
    {
      icon: <PieChart className="w-8 h-8" />,
      title: 'Mutual Funds',
      description: 'Diversified investment options with professional fund management and risk mitigation.',
      path: '/mutual-fund',
      color: 'from-blue-500 to-blue-600'
    },
    {
      icon: <Building className="w-8 h-8" />,
      title: 'New Fund Offers (NFO)',
      description: 'Early access to new mutual fund launches with potential growth opportunities.',
      path: '/nfo',
      color: 'from-emerald-500 to-emerald-600'
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: 'Initial Public Offers (IPO)',
      description: 'Investment opportunities in companies going public with detailed analysis.',
      path: '/ipo',
      color: 'from-purple-500 to-purple-600'
    },
    {
      icon: <Banknote className="w-8 h-8" />,
      title: 'Stocks',
      description: 'Individual stock recommendations based on fundamental and technical analysis.',
      path: '/stocks',
      color: 'from-orange-500 to-orange-600'
    },
    {
      icon: <Coins className="w-8 h-8" />,
      title: 'Cryptocurrency',
      description: 'Digital asset investment guidance with market insights and risk assessment.',
      path: '/crypto',
      color: 'from-yellow-500 to-yellow-600'
    }
  ];

  const additionalFeatures = [
    {
      icon: <Coins className="w-8 h-8" />,
      title: 'Precious Metals',
      description: 'Investment opportunities in gold, silver, platinum and other precious metals with price predictions.',
      path: '/metals',
      color: 'from-yellow-500 to-orange-500'
    }
  ];

  const benefits = [
    {
      icon: <Brain className="w-6 h-6" />,
      title: 'AI-Powered Insights',
      description: 'Advanced algorithms analyze market trends to provide personalized recommendations.'
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: 'Risk Management',
      description: 'Comprehensive risk assessment tools to protect your investment portfolio.'
    },
    {
      icon: <Target className="w-6 h-6" />,
      title: 'Goal-Based Planning',
      description: 'Tailored investment strategies aligned with your financial objectives.'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-emerald-800 text-white py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Smart Investments with
              <span className="text-emerald-400"> MonetaIQ</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100 leading-relaxed">
              Discover the perfect investment medium tailored to your financial goals with our AI-powered recommendations and expert guidance.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Link
                to="/get-started"
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-colors shadow-lg hover:shadow-xl inline-flex items-center justify-center"
              >
                <Zap className="w-5 h-5 mr-2" />
                Start Your Journey
              </Link>
              {!isSignedIn && (
                <Link
                  to="/apr"
                  className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-blue-800 px-8 py-4 rounded-lg font-semibold text-lg transition-colors inline-flex items-center justify-center"
                >
                  <Brain className="w-5 h-5 mr-2" />
                  Try AI Recommender
                </Link>
              )}
            </div>
            
            {/* New Company Notice */}
            <div className="bg-blue-800/50 border border-blue-600 rounded-lg p-4 max-w-2xl mx-auto">
              <div className="flex items-center justify-center text-sm">
                <Star className="w-4 h-4 mr-2 text-emerald-400" />
                <span className="text-blue-100">
                  🚀 <strong>New Launch:</strong> MonetaIQ is a fresh platform focused on delivering cutting-edge investment solutions. Join our growing community of smart investors.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Investment Modules
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Explore our comprehensive suite of investment options, each designed to match different risk profiles and financial objectives.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="group">
                <Link to={feature.path} className="block">
                  <div className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 group-hover:border-gray-200">
                    <div className={`bg-gradient-to-r ${feature.color} p-6 text-white`}>
                      <div className="flex items-center justify-between mb-4">
                        {feature.icon}
                        <ArrowRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all duration-300" />
                      </div>
                      <h3 className="text-xl font-semibold">{feature.title}</h3>
                    </div>
                    <div className="p-6">
                      <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                    </div>
                  </div>
                </Link>
              </div>
            ))}

            {additionalFeatures.map((feature, index) => (
              <div key={`additional-${index}`} className="group">
                <Link to={feature.path} className="block">
                  <div className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 group-hover:border-gray-200">
                    <div className={`bg-gradient-to-r ${feature.color} p-6 text-white`}>
                      <div className="flex items-center justify-between mb-4">
                        {feature.icon}
                        <ArrowRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all duration-300" />
                      </div>
                      <h3 className="text-xl font-semibold">{feature.title}</h3>
                    </div>
                    <div className="p-6">
                      <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Portfolio Recommender Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-emerald-50 to-blue-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center bg-emerald-100 text-emerald-800 px-4 py-2 rounded-full font-semibold mb-6">
              <Brain className="w-4 h-4 mr-2" />
              Powered by AI
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              AI Portfolio Recommender
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              Our advanced AI analyzes your financial profile, risk tolerance, and investment goals to create personalized portfolio recommendations that adapt to market conditions.
            </p>
            <Link
              to="/apr"
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-colors shadow-lg hover:shadow-xl inline-flex items-center"
            >
              <Target className="w-5 h-5 mr-2" />
              Get Your Recommendation
            </Link>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Why Choose MonetaIQ?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We combine cutting-edge technology with financial expertise to deliver unparalleled investment guidance.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => (
              <div key={index} className="text-center p-8 rounded-2xl border border-gray-100 hover:shadow-lg transition-shadow duration-300">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                  <div className="text-blue-800">
                    {benefit.icon}
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">{benefit.title}</h3>
                <p className="text-gray-600 leading-relaxed">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gray-900 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Transform Your Investments?
          </h2>
          <p className="text-xl text-gray-300 mb-8">
            Join MonetaIQ today and discover intelligent investing tailored to your unique financial journey.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/get-started"
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-colors shadow-lg hover:shadow-xl inline-flex items-center justify-center"
            >
              <Users className="w-5 h-5 mr-2" />
              Get Started Free
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Homepage;