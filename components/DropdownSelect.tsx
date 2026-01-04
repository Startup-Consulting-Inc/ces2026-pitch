
import React from 'react';

interface DropdownSelectProps {
  id: string;
  label: string;
  options: string[];
  value: string;
  onChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  required?: boolean;
  disabled?: boolean;
  isLoading?: boolean;
  error?: string;
  className?: string;
  emptyMessage?: string;
}

const DropdownSelect: React.FC<DropdownSelectProps> = ({
  id,
  label,
  options,
  value,
  onChange,
  required = false,
  disabled = false,
  isLoading = false,
  error,
  className = '',
  emptyMessage
}) => {
  // Show loading skeleton
  if (isLoading) {
    return (
      <div className={`mb-4 ${className}`}>
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        <div className="mt-1 block w-full h-10 bg-gray-200 rounded-md animate-pulse"></div>
        <p className="text-gray-500 text-xs mt-1">Loading...</p>
      </div>
    );
  }

  return (
    <div className={`mb-4 ${className}`}>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <select
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled || isLoading}
        className={`mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md shadow-sm ${disabled || isLoading ? 'bg-gray-100 cursor-not-allowed opacity-60' : ''}`}
      >
        <option value="" disabled>
          {isLoading ? 'Loading...' : `Select ${label.toLowerCase()}`}
        </option>
        {options.length === 0 && emptyMessage && (
          <option value="" disabled>{emptyMessage}</option>
        )}
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default DropdownSelect;
