import React from 'react';
import InvestmentEntryPage from './components/InvestmentEntryPage';
import Header from './components/Header';
import Footer from './components/Footer';
import AuthGuard from './components/AuthGuard';

const App: React.FC = () => {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-100 font-sans">
        <Header />
        <main>
          <InvestmentEntryPage />
        </main>
        <Footer />
      </div>
    </AuthGuard>
  );
};

export default App;
