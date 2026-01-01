import React from 'react';
import InvestmentEntryPage from './components/InvestmentEntryPage';
import Header from './components/Header';
import Footer from './components/Footer';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      <Header />
      <main>
        <InvestmentEntryPage />
      </main>
      <Footer />
    </div>
  );
};

export default App;
