import React from 'react';
import { MIN_RATING, MAX_RATING } from '../constants';

interface RatingInputProps {
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  required?: boolean;
  className?: string;
  ratings?: number[];
}

const RatingInput: React.FC<RatingInputProps> = ({
  label,
  value,
  onValueChange,
  required = false,
  className = '',
  ratings,
}: RatingInputProps) => {
  const defaultRatings = Array.from({ length: MAX_RATING - MIN_RATING + 1 }, (_, i) => MIN_RATING + i);
  const ratingOptions = ratings || defaultRatings;

  return (
    <div className={`mb-4 ${className}`}>
      <p className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>} <span className="text-xs text-gray-500">({ratingOptions[0]}-{ratingOptions[ratingOptions.length-1]})</span>
      </p>
      <div className="flex space-x-1 sm:space-x-2 flex-wrap">
        {ratingOptions.map((rate) => (
          <button
            key={rate}
            type="button"
            onClick={() => onValueChange(rate)}
            className={`w-8 h-8 sm:w-10 sm:h-10 rounded-md border text-sm font-medium transition-colors duration-150
                        ${value === rate 
                          ? 'bg-indigo-600 text-white border-indigo-600 ring-2 ring-indigo-400' 
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 focus:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500'
                        }
                        mb-1`} // Added mb-1 for better wrapping
          >
            {rate}
          </button>
        ))}
      </div>
    </div>
  );
};

export default RatingInput;
