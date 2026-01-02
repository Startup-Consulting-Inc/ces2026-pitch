import React from 'react';

const Footer: React.FC = () => (
  <footer className="bg-gray-800 text-white text-center p-4 mt-12">
    <p>&copy; {new Date().getFullYear()} SL Ventures Inc. All rights reserved.</p>
  </footer>
);

export default Footer; 