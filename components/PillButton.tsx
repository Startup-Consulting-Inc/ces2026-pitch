
import React from 'react';

interface PillButtonProps {
  label: string;
  isSelected: boolean;
  onClick: () => void;
  className?: string;
}

const PillButton: React.FC<PillButtonProps> = ({ label, isSelected, onClick, className = '' }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1.5 m-1 border rounded-full text-sm font-medium transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-indigo-500
                  ${isSelected 
                    ? 'bg-indigo-600 text-white border-indigo-600' 
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }
                  ${className}`}
    >
      {label}
    </button>
  );
};

export default PillButton;
