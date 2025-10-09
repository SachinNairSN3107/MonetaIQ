import React, { useState, useEffect } from 'react';
import { Building, Calendar, TrendingUp, AlertCircle, ExternalLink, DollarSign, Target, Clock } from 'lucide-react';
import nfoData from '../nfo_data.json';

interface NFOScheme {
  "Fund House": string;
  "Scheme Name": string;
  "Mutual Fund": string;
  "Objective of Scheme": string;
  "Scheme Type": string;
  "Scheme Category": string;
  "New Fund Launch Date": string;
  "New Fund Earliest Closure Date": string;
  "New Fund Offer Closure Date": string;
  "Indicate Load Seperately": string;
  "Minimum Subscription Amount": string;
  "For Further Details Please Visit Website": string;
}

const NFO = () => {
  const [schemes, setSchemes] = useState<NFOScheme[]>([]);
  const [filteredSchemes, setFilteredSchemes] = useState<NFOScheme[]>([]);
  const [selectedFundHouse, setSelectedFundHouse] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  useEffect(() => {
    console.log('NFO Data loaded:', nfoData);

    // ✅ Load all NFOs as they are in JSON
    setSchemes(nfoData);
    setFilteredSchemes(nfoData);
  }, []);

  useEffect(() => {
    let filtered = schemes;

    if (selectedFundHouse !== 'all') {
      filtered = filtered.filter(
        (scheme) => scheme["Fund House"] && scheme["Fund House"] === selectedFundHouse
      );
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (scheme) =>
          (scheme["Scheme Name"] &&
            scheme["Scheme Name"].toLowerCase().includes(searchTerm.toLowerCase())) ||
          (scheme["Fund House"] &&
            scheme["Fund House"].toLowerCase().includes(searchTerm.toLowerCase())) ||
          (scheme["Scheme Category"] &&
            scheme["Scheme Category"].toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    setFilteredSchemes(filtered);
  }, [selectedFundHouse, searchTerm, schemes]);

  const fundHouses = [...new Set(schemes.map((scheme) => scheme["Fund House"]).filter(Boolean))].sort();

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Not specified';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  const formatAmount = (amount: string) => {
    if (!amount) return 'Not specified';
    return `₹${parseInt(amount).toLocaleString('en-IN')}`;
  };

  const handleApply = (websiteUrl: string) => {
    if (websiteUrl && websiteUrl !== 'Not specified') {
      let cleanUrl = websiteUrl.replace(/\\\\/g, '/');
      if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
        cleanUrl = 'https://' + cleanUrl;
      }
      window.open(cleanUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const getCategoryColor = (category: string) => {
    if (category.includes('Gold')) return 'from-yellow-500 to-yellow-600';
    if (category.includes('Equity')) return 'from-blue-500 to-blue-600';
    if (category.includes('Debt')) return 'from-green-500 to-green-600';
    if (category.includes('Hybrid')) return 'from-purple-500 to-purple-600';
    return 'from-gray-500 to-gray-600';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center bg-emerald-100 text-emerald-800 px-4 py-2 rounded-full font-semibold mb-6">
            <Building className="w-4 h-4 mr-2" />
            New Fund Offers (NFO)
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Latest NFO Opportunities
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Discover new mutual fund launches with detailed analysis and investment opportunities. Get early access to promising schemes.
          </p>

          {/* Search and Filter */}
          <div className="flex flex-col md:flex-row gap-4 max-w-2xl mx-auto mb-8">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search schemes, fund houses, or categories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
              />
            </div>
            <select
              value={selectedFundHouse}
              onChange={(e) => setSelectedFundHouse(e.target.value)}
              className="px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none bg-white"
            >
              <option value="all">All Fund Houses</option>
              {fundHouses.map((fundHouse) => (
                <option key={fundHouse} value={fundHouse}>
                  {fundHouse}
                </option>
              ))}
            </select>
          </div>

          <div className="text-sm text-gray-600">
            Showing {filteredSchemes.length} of {schemes.length} NFO schemes
          </div>
        </div>

        {/* NFO Cards Grid */}
        {filteredSchemes.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredSchemes.map((scheme, index) => {
              const uniqueKey = `${scheme["Scheme Name"]}-${scheme["Fund House"]}-${index}`;

              return (
                <div
                  key={uniqueKey}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100"
                >
                  {/* Card Header */}
                  <div
                    className={`bg-gradient-to-r ${getCategoryColor(
                      scheme["Scheme Category"]
                    )} p-6 text-white`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold mb-2 leading-tight">
                          {scheme["Scheme Name"] || 'Scheme Name Not Available'}
                        </h3>
                        <p className="text-sm opacity-90">
                          {scheme["Fund House"] || 'Fund House Not Available'}
                        </p>
                      </div>
                      <Building className="w-6 h-6 opacity-80 flex-shrink-0 ml-2" />
                    </div>
                    <div className="bg-white/20 rounded-lg px-3 py-1 text-xs font-medium inline-block">
                      {scheme["Scheme Category"] || 'Category Not Available'}
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-6">
                    <div className="space-y-4 mb-6">
                      <div className="flex items-center text-sm">
                        <Calendar className="w-4 h-4 text-emerald-600 mr-2 flex-shrink-0" />
                        <div>
                          <span className="text-gray-500">Launch: </span>
                          <span className="font-medium">
                            {formatDate(scheme["New Fund Launch Date"])}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center text-sm">
                        <Clock className="w-4 h-4 text-red-600 mr-2 flex-shrink-0" />
                        <div>
                          <span className="text-gray-500">Closes: </span>
                          <span className="font-medium">
                            {formatDate(scheme["New Fund Offer Closure Date"])}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center text-sm">
                        <DollarSign className="w-4 h-4 text-blue-600 mr-2 flex-shrink-0" />
                        <div>
                          <span className="text-gray-500">Min Amount: </span>
                          <span className="font-medium">
                            {formatAmount(scheme["Minimum Subscription Amount"])}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start text-sm">
                        <Target className="w-4 h-4 text-purple-600 mr-2 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="text-gray-500">Type: </span>
                          <span className="font-medium">{scheme["Scheme Type"]}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mb-6">
                      <h4 className="font-semibold text-gray-900 mb-2 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-2 text-gray-600" />
                        Investment Objective
                      </h4>
                      <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">
                        {scheme["Objective of Scheme"]}
                      </p>
                    </div>

                    {scheme["Indicate Load Seperately"] && (
                      <div className="mb-6 p-3 bg-gray-50 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-1 text-sm">Load Structure</h4>
                        <p className="text-xs text-gray-600 whitespace-pre-line">
                          {scheme["Indicate Load Seperately"]}
                        </p>
                      </div>
                    )}

                    <button
                      onClick={() => handleApply(scheme["For Further Details Please Visit Website"])}
                      className="w-full bg-gradient-to-r from-emerald-600 to-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:from-emerald-700 hover:to-blue-700 transition-all duration-300 shadow-md hover:shadow-lg flex items-center justify-center group"
                    >
                      <span>Apply Now</span>
                      <ExternalLink className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="bg-white rounded-2xl shadow-lg p-12 max-w-md mx-auto">
              <Building className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No NFOs Found</h3>
              <p className="text-gray-600">
                {searchTerm || selectedFundHouse !== 'all'
                  ? 'Try adjusting your search criteria or filters.'
                  : 'No new fund offers are currently available.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NFO;
