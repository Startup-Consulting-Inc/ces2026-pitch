import React from 'react';

const Header: React.FC = () => (
  <header className="bg-gray-800 text-white shadow-md">
    <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between h-16">
        <div className="flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-brand-primary mr-2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
          </svg>
          <div className="ml-3 flex items-center">
            <h1 className="text-xl font-semibold">InvestorHub</h1>
            <span className="ml-6 text-sm text-indigo-200 text-center whitespace-nowrap">Your hub for smart, transparent investments</span>
          </div>
        </div>
      </div>
    </nav>
  </header>
);

export default Header; 