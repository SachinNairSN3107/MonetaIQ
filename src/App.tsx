import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ClerkProvider, SignIn, SignUp } from '@clerk/clerk-react';
import Header from './components/Header';
import Homepage from './pages/Homepage';
import MutualFund from './pages/MutualFund';
import NFO from './pages/NFO';
import IPO from './pages/IPO';
import Stocks from './pages/Stocks';
import StockMarket from './pages/StockMarket';
import Crypto from './pages/Crypto';
import APR from './pages/APR';
import Metals from './pages/Metals';
import GetStarted from './pages/GetStarted';
import ProtectedRoute from './components/ProtectedRoute';

const clerkPublishableKey = "pk_test_aGVyb2ljLXdlYXNlbC01OC5jbGVyay5hY2NvdW50cy5kZXYk";

if (!clerkPublishableKey) {
  throw new Error("Missing Publishable Key")
}
function App() {
  return (
    <ClerkProvider 
      publishableKey={clerkPublishableKey} 
      afterSignInUrl="/" 
      afterSignUpUrl="/"
      appearance={{
        elements: {
          formButtonPrimary: 'bg-blue-800 hover:bg-blue-900 text-sm normal-case',
          socialButtonsBlockButton: 'bg-white border-gray-200 hover:bg-gray-50 text-gray-600 text-sm normal-case',
          socialButtonsBlockButtonText: 'font-medium',
          formFieldInput: 'rounded-md',
          footerActionLink: 'text-blue-800 hover:text-blue-900'
        }
      }}
    >
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Header />
          <Routes>
            <Route path="/" element={<Homepage />} />
            <Route path="/sign-in/*" element={
              <div className="min-h-screen flex items-center justify-center py-12 px-4">
                <SignIn routing="path" path="/sign-in" />
              </div>
            } />
            <Route path="/sign-up/*" element={
              <div className="min-h-screen flex items-center justify-center py-12 px-4">
                <SignUp routing="path" path="/sign-up" />
              </div>
            } />
            <Route path="/mutual-fund" element={
              <ProtectedRoute>
                <MutualFund />
              </ProtectedRoute>
            } />
            <Route path="/nfo" element={
              <ProtectedRoute>
                <NFO />
              </ProtectedRoute>
            } />
            <Route path="/ipo" element={
              <ProtectedRoute>
                <IPO />
              </ProtectedRoute>
            } />
            <Route path="/stocks" element={
              <ProtectedRoute>
                <Stocks />
              </ProtectedRoute>
            } />
            <Route path="/stock-market" element={
              <ProtectedRoute>
                <StockMarket />
              </ProtectedRoute>
            } />
            <Route path="/crypto" element={
              <ProtectedRoute>
                <Crypto />
              </ProtectedRoute>
            } />
            <Route path="/apr" element={
              <ProtectedRoute>
                <APR />
              </ProtectedRoute>
            } />
            <Route path="/metals" element={
              <ProtectedRoute>
                <Metals />
              </ProtectedRoute>
            } />
            <Route path="/get-started" element={<GetStarted />} />
          </Routes>
        </div>
      </Router>
    </ClerkProvider>
  );
}

export default App;