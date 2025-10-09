import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Zap, 
  Shield, 
  Target, 
  Users, 
  CheckCircle, 
  ArrowRight,
  Star,
  TrendingUp
} from 'lucide-react';

const GetStarted = () => {
  const steps = [
    {
      icon: <Users className="w-6 h-6" />,
      title: 'Create Your Account',
      description: 'Sign up for free and join the MonetaIQ community of smart investors.'
    },
    {
      icon: <Target className="w-6 h-6" />,
      title: 'Set Your Goals',
      description: 'Define your investment objectives and risk tolerance for personalized recommendations.'
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: 'Start Investing',
      description: 'Access our full suite of investment tools and AI-powered recommendations.'
    }
  ];

  const features = [
    'AI-powered portfolio recommendations',
    'Access to all investment modules',
    'Real-time market analysis',
    'Risk assessment tools',
    'Goal-based planning',
    'Expert investment insights'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center bg-emerald-100 text-emerald-800 px-4 py-2 rounded-full font-semibold mb-6">
            <Zap className="w-4 h-4 mr-2" />
            Get Started
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Begin Your Investment Journey
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Join MonetaIQ today and transform how you approach investing with AI-powered insights and expert guidance.
          </p>
        </div>

        {/* Steps */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">How to Get Started</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="text-center">
                <div className="bg-white rounded-2xl p-8 shadow-md hover:shadow-lg transition-shadow mb-4">
                  <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                    <div className="text-blue-800">
                      {step.icon}
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">{step.title}</h3>
                  <p className="text-gray-600">{step.description}</p>
                </div>
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 transform -translate-y-1/2 left-full">
                    <ArrowRight className="w-6 h-6 text-gray-400 ml-4" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Features */}
        <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12 mb-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">What You Get With MonetaIQ</h2>
            <p className="text-lg text-gray-600">Everything you need to make informed investment decisions</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {features.map((feature, index) => (
              <div key={index} className="flex items-center space-x-3">
                <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span className="text-gray-700">{feature}</span>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="text-center">
            <Link 
              to="/sign-up"
              className="bg-gradient-to-r from-emerald-600 to-blue-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:from-emerald-700 hover:to-blue-700 transition-colors shadow-lg hover:shadow-xl inline-flex items-center"
            >
              <Zap className="w-5 h-5 mr-2" />
              Start Free Today
            </Link>
            <p className="text-sm text-gray-500 mt-4">
              No credit card required • Get started in minutes
            </p>
          </div>
        </div>

        {/* Trust Indicators */}
        <div className="bg-gray-900 rounded-2xl p-8 text-white text-center">
          <div className="flex items-center justify-center mb-4">
            <Shield className="w-6 h-6 text-emerald-400 mr-2" />
            <span className="font-semibold">Trusted by Smart Investors</span>
          </div>
          <p className="text-gray-300 mb-6">
            MonetaIQ is committed to providing secure, reliable, and intelligent investment guidance for your financial success.
          </p>
          <div className="flex items-center justify-center space-x-1">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
            ))}
            <span className="ml-2 text-sm text-gray-300">Rated 5/5 by early users</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GetStarted;