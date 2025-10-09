import React, { useState, useEffect } from 'react';
import { TrendingUp, Building2, Calendar, DollarSign, ExternalLink, Users, Clock, MapPin, AlertCircle } from 'lucide-react';

interface IPOData {
  Company: string;
  "Company URL": string;
  "Opening Date": string;
  "Closing Date": string;
  "Listing Date": string;
  "Issue Price (Rs.)": string;
  "Total Issue Amount (Rs.cr.)": string;
  "~IPO": string;
  "~URLRewrite_Folder_Name": string;
  "~Issue_Open_Date": string;
  "~IssueCloseDate": string;
  "~ListingDate": string;
  "~Highlight_Row": string;
  "~compare_name": string;
  "~compare_image": string;
  "~orderdate": string;
  "Listing at": string;
  "Lead Manager": string;
  "Lead Manager URL": string;
}

const IPO = () => {
  const [ipoData, setIpoData] = useState<IPOData[]>([]);
  const [filteredIPOs, setFilteredIPOs] = useState<IPOData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'upcoming' | 'open' | 'closed'>('all');

  useEffect(() => {
    loadIPOData();
  }, []);

  useEffect(() => {
    filterIPOs();
  }, [ipoData, searchTerm, statusFilter]);

  const loadIPOData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Import the JSON data directly
      const ipoDataModule = await import('../ipo_data.json');
      const data: IPOData[] = ipoDataModule.default;

      if (!data || !Array.isArray(data) || data.length === 0) {
        throw new Error('IPO data file is empty or invalid');
      }

      setIpoData(data);
      console.log('Loaded IPO data:', data.length, 'IPOs');
    } catch (err) {
      console.error('Error loading IPO data:', err);
      setError(`Failed to load IPO data: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const filterIPOs = () => {
    let filtered = ipoData;

    if (searchTerm) {
      filtered = filtered.filter(ipo =>
        (ipo.Company && ipo.Company.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (ipo["Lead Manager"] && ipo["Lead Manager"].toLowerCase().includes(searchTerm.toLowerCase())) ||
        (ipo["Listing at"] && ipo["Listing at"].toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (statusFilter !== 'all') {
      const currentDate = new Date();
      filtered = filtered.filter(ipo => {
        const openDateStr = ipo["~Issue_Open_Date"] || ipo["Opening Date"];
        const closeDateStr = ipo["~IssueCloseDate"] || ipo["Closing Date"];
        
        if (!openDateStr || !closeDateStr) return true;

        try {
          const openDate = new Date(openDateStr);
          const closeDate = new Date(closeDateStr);

          switch (statusFilter) {
            case 'upcoming':
              return openDate > currentDate;
            case 'open':
              return openDate <= currentDate && closeDate >= currentDate;
            case 'closed':
              return closeDate < currentDate;
            default:
              return true;
          }
        } catch {
          return true;
        }
      });
    }

    setFilteredIPOs(filtered);
  };

  const extractCompanyName = (companyHtml: string) => {
    if (!companyHtml) return 'Company Name Not Available';
    
    // Remove HTML tags if present
    const withoutTags = companyHtml.replace(/<[^>]*>/g, '');
    return withoutTags.trim() || 'Company Name Not Available';
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Not specified';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      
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
    
    // Remove any non-numeric characters except decimal points and commas
    const numericAmount = amount.replace(/[^\d.,]/g, '');
    if (!numericAmount) return amount;
    
    try {
      const num = parseFloat(numericAmount.replace(/,/g, ''));
      if (isNaN(num)) return amount;
      
      return `₹${num.toLocaleString('en-IN')}`;
    } catch {
      return amount;
    }
  };

  const getIPOStatus = (ipo: IPOData) => {
    const currentDate = new Date();
    const openDateStr = ipo["~Issue_Open_Date"] || ipo["Opening Date"];
    const closeDateStr = ipo["~IssueCloseDate"] || ipo["Closing Date"];

    if (!openDateStr || !closeDateStr) {
      return { status: 'unknown', color: 'bg-gray-100 text-gray-800', label: 'Status Unknown' };
    }

    try {
      const openDate = new Date(openDateStr);
      const closeDate = new Date(closeDateStr);

      if (isNaN(openDate.getTime()) || isNaN(closeDate.getTime())) {
        return { status: 'unknown', color: 'bg-gray-100 text-gray-800', label: 'Status Unknown' };
      }

      if (openDate > currentDate) {
        return { status: 'upcoming', color: 'bg-blue-100 text-blue-800', label: 'Upcoming' };
      } else if (openDate <= currentDate && closeDate >= currentDate) {
        return { status: 'open', color: 'bg-green-100 text-green-800', label: 'Open Now' };
      } else {
        return { status: 'closed', color: 'bg-gray-100 text-gray-800', label: 'Closed' };
      }
    } catch {
      return { status: 'unknown', color: 'bg-gray-100 text-gray-800', label: 'Status Unknown' };
    }
  };

  const handleApply = (ipo: IPOData) => {
    const url = ipo["Company URL"];
    if (url) {
      let cleanUrl = url;
      if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
        cleanUrl = 'https://' + cleanUrl;
      }
      window.open(cleanUrl, '_blank', 'noopener,noreferrer');
    } else {
      // If no URL is available, show a message
      alert('Direct application link not available. Please visit the company\'s official website or contact your broker.');
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading IPO data...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg max-w-md mx-auto">
              <div className="flex items-center mb-2">
                <AlertCircle className="w-5 h-5 mr-2" />
                <p className="font-semibold">Error Loading IPO Data</p>
              </div>
              <p className="text-sm mb-4">{error}</p>
              <button
                onClick={loadIPOData}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center bg-purple-100 text-purple-800 px-4 py-2 rounded-full font-semibold mb-6">
            <TrendingUp className="w-4 h-4 mr-2" />
            Initial Public Offers (IPO)
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            IPO Investment Opportunities
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Discover and analyze upcoming IPOs with detailed company research, valuation insights, and investment opportunities.
          </p>

          {/* Search and Filter */}
          <div className="flex flex-col md:flex-row gap-4 max-w-2xl mx-auto mb-8">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search IPOs, companies, or lead managers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none bg-white"
            >
              <option value="all">All IPOs</option>
              <option value="upcoming">Upcoming</option>
              <option value="open">Open Now</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          <div className="text-sm text-gray-600">
            Showing {filteredIPOs.length} of {ipoData.length} IPO opportunities
          </div>
        </div>

        {/* IPO Cards */}
        {filteredIPOs.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredIPOs.map((ipo, index) => {
              const companyName = extractCompanyName(ipo.Company);
              const statusInfo = getIPOStatus(ipo);
              const key = `${ipo["~URLRewrite_Folder_Name"] || companyName}-${index}`;

              return (
                <div
                  key={key}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 group"
                >
                  {/* Card Header */}
                  <div className="bg-gradient-to-r from-purple-500 to-blue-500 p-6 text-white relative overflow-hidden">
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-black/5 transition-colors"></div>
                    <div className="relative z-10">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold mb-2 leading-tight">
                            {companyName}
                          </h3>
                          <p className="text-sm opacity-90">
                            {ipo["Listing at"] || 'Exchange Not Specified'}
                          </p>
                        </div>
                        <Building2 className="w-6 h-6 opacity-80 flex-shrink-0 ml-2" />
                      </div>
                      <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                        {statusInfo.label}
                      </div>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-6">
                    <div className="space-y-4 mb-6">
                      <div className="flex items-center text-sm">
                        <Calendar className="w-4 h-4 text-purple-600 mr-2 flex-shrink-0" />
                        <div>
                          <span className="text-gray-500">Opens: </span>
                          <span className="font-medium">
                            {formatDate(ipo["~Issue_Open_Date"] || ipo["Opening Date"])}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center text-sm">
                        <Clock className="w-4 h-4 text-red-600 mr-2 flex-shrink-0" />
                        <div>
                          <span className="text-gray-500">Closes: </span>
                          <span className="font-medium">
                            {formatDate(ipo["~IssueCloseDate"] || ipo["Closing Date"])}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center text-sm">
                        <DollarSign className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                        <div>
                          <span className="text-gray-500">Price: </span>
                          <span className="font-medium">
                            ₹{ipo["Issue Price (Rs.)"] || 'TBD'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center text-sm">
                        <TrendingUp className="w-4 h-4 text-blue-600 mr-2 flex-shrink-0" />
                        <div>
                          <span className="text-gray-500">Issue Size: </span>
                          <span className="font-medium">
                            ₹{ipo["Total Issue Amount (Rs.cr.)"]} Cr
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start text-sm">
                        <Users className="w-4 h-4 text-orange-600 mr-2 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="text-gray-500">Lead Manager: </span>
                          <span className="font-medium">{ipo["Lead Manager"] || 'Not specified'}</span>
                        </div>
                      </div>

                      {(ipo["~ListingDate"] || ipo["Listing Date"]) && (
                        <div className="flex items-center text-sm">
                          <MapPin className="w-4 h-4 text-emerald-600 mr-2 flex-shrink-0" />
                          <div>
                            <span className="text-gray-500">Listing: </span>
                            <span className="font-medium">
                              {formatDate(ipo["~ListingDate"] || ipo["Listing Date"])}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => handleApply(ipo)}
                      className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all duration-300 shadow-md hover:shadow-lg flex items-center justify-center group"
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
              <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No IPOs Found</h3>
              <p className="text-gray-600">
                {searchTerm || statusFilter !== 'all'
                  ? 'Try adjusting your search criteria or filters.'
                  : 'No IPO opportunities are currently available.'}
              </p>
            </div>
          </div>
        )}

        {/* Additional Info Section */}
        <div className="mt-16 bg-white rounded-3xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Invest in IPOs?</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Initial Public Offerings provide unique opportunities to invest in companies at their public market debut, potentially offering significant growth potential.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6 rounded-2xl bg-gradient-to-br from-purple-50 to-blue-50">
              <div className="bg-purple-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Growth Potential</h3>
              <p className="text-gray-600">Early access to companies with high growth potential and innovative business models.</p>
            </div>

            <div className="text-center p-6 rounded-2xl bg-gradient-to-br from-blue-50 to-emerald-50">
              <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                <Building2 className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Market Entry</h3>
              <p className="text-gray-600">Opportunity to invest in companies at their market debut before widespread adoption.</p>
            </div>

            <div className="text-center p-6 rounded-2xl bg-gradient-to-br from-emerald-50 to-yellow-50">
              <div className="bg-emerald-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                <DollarSign className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Portfolio Diversification</h3>
              <p className="text-gray-600">Add new sectors and companies to your investment portfolio for better diversification.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IPO;