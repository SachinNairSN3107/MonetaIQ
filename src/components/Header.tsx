import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserButton, useUser } from '@clerk/clerk-react';
import { ChevronDown, Menu, X, TrendingUp } from 'lucide-react';

const Header = () => {
  const { isSignedIn } = useUser();
  const [isFeaturesOpen, setIsFeaturesOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const features = [
    { name: 'Mutual Fund', path: '/mutual-fund' },
    { name: 'NFO', path: '/nfo' },
    { name: 'Metals', path: '/metals' },
    { name: 'IPO', path: '/ipo' },
    { name: 'Stocks', path: '/stocks' },
    { name: 'Stock Market', path: '/stock-market' },
    { name: 'Crypto', path: '/crypto' },
  ];

  return (
    <header className="bg-white shadow-lg border-b border-gray-100 sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 text-2xl font-bold text-blue-800 hover:text-blue-900 transition-colors">
            <TrendingUp className="w-8 h-8" />
            <span>MonetaIQ</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-700 hover:text-blue-800 font-medium transition-colors">
              Home
            </Link>
            
            {/* Features Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsFeaturesOpen(!isFeaturesOpen)}
                className="flex items-center space-x-1 text-gray-700 hover:text-blue-800 font-medium transition-colors"
              >
                <span>Features</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${isFeaturesOpen ? 'rotate-180' : ''}`} />
              </button>
              
              {isFeaturesOpen && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-100 py-2 z-50">
                  {features.map((feature) => (
                    <Link
                      key={feature.path}
                      to={feature.path}
                      className="block px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-blue-800 transition-colors"
                      onClick={() => setIsFeaturesOpen(false)}
                    >
                      {feature.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link to="/apr" className="text-gray-700 hover:text-blue-800 font-medium transition-colors">
              APR
            </Link>

            {/* Auth Section */}
            {isSignedIn ? (
              <UserButton afterSignOutUrl="/" />
            ) : (
              <div className="flex items-center space-x-4">
                <Link 
                  to="/sign-in" 
                  className="text-gray-700 hover:text-blue-800 font-medium transition-colors"
                >
                  Sign In
                </Link>
                <Link 
                  to="/get-started" 
                  className="bg-emerald-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-emerald-700 transition-colors shadow-md hover:shadow-lg"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden absolute top-16 left-0 right-0 bg-white shadow-xl border-b border-gray-100 py-4">
            <div className="flex flex-col space-y-4 px-4">
              <Link to="/" className="text-gray-700 hover:text-blue-800 font-medium transition-colors">
                Home
              </Link>
              
              <div className="space-y-2">
                <span className="text-gray-500 text-sm font-semibold">Features</span>
                {features.map((feature) => (
                  <Link
                    key={feature.path}
                    to={feature.path}
                    className="block pl-4 text-gray-700 hover:text-blue-800 transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {feature.name}
                  </Link>
                ))}
              </div>

              <Link to="/apr" className="text-gray-700 hover:text-blue-800 font-medium transition-colors">
                APR
              </Link>

              {/* Mobile Auth Section */}
              {isSignedIn ? (
                <div className="pt-4 border-t border-gray-100">
                  <UserButton afterSignOutUrl="/" />
                </div>
              ) : (
                <div className="flex flex-col space-y-3 pt-4 border-t border-gray-100">
                  <Link 
                    to="/sign-in" 
                    className="text-gray-700 hover:text-blue-800 font-medium transition-colors text-left"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Sign In
                  </Link>
                  <Link 
                    to="/get-started" 
                    className="bg-emerald-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-emerald-700 transition-colors text-center"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;