import React, { useState, useCallback, useEffect } from 'react';
import { InvestmentData } from '../types';
import { 
  COMPANY_NAMES, 
  SCORING_CATEGORIES, 
  PREDEFINED_RATIONALE_TAGS,
  MAX_INVESTMENT_AMOUNT,
  MIN_RATING,
  MAX_RATING,
  PROJECTS,
  SCORING_CATEGORY_DESCRIPTIONS
} from '../constants';
import DropdownSelect from './DropdownSelect';
import RatingInput from './RatingInput';
import PillButton from './PillButton';
import { saveInvestmentData } from '../services/firebaseService'; // Import the service

const InvestmentEntryPage: React.FC = () => {
  const [companyName, setCompanyName] = useState<string>('');
  const [investmentAmount, setInvestmentAmount] = useState<string>('0');
  
  const initialScores = SCORING_CATEGORIES.reduce((acc, category) => {
    acc[category] = category === 'Innovation and Industry/Social Impact' ? 15 : MIN_RATING + Math.floor((MAX_RATING - MIN_RATING) / 2);
    return acc;
  }, {} as Record<string, number>);
  const [scores, setScores] = useState<Record<string, number>>(initialScores);

  const [rationaleTags, setRationaleTags] = useState<string[]>([]);
  const [customRationale, setCustomRationale] = useState<string>('');
  const [confidenceLevel, setConfidenceLevel] = useState<number>(MIN_RATING + Math.floor((MAX_RATING - MIN_RATING) / 2));

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submissionMessage, setSubmissionMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [investorEmail, setInvestorEmail] = useState<string>('1');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const email = params.get('email');
    if (email) {
      setInvestorEmail(email);
    }
  }, []);

  const handleScoreChange = useCallback((category: string, newScore: number) => {
    setScores((prevScores: Record<string, number>) => ({ ...prevScores, [category]: newScore }));
  }, []);

  const handleTagToggle = useCallback((tag: string) => {
    setRationaleTags((prevTags: string[]) => 
      prevTags.includes(tag) ? prevTags.filter((t: string) => t !== tag) : [...prevTags, tag]
    );
  }, []);

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!companyName) errors.companyName = "Company name is required.";
    
    const amount = parseFloat(investmentAmount);
    if (isNaN(amount) || amount < 0) {
      errors.investmentAmount = "Investment amount must be zero or a positive number.";
    } else if (amount > MAX_INVESTMENT_AMOUNT) {
      errors.investmentAmount = `Investment amount cannot exceed ${MAX_INVESTMENT_AMOUNT.toLocaleString()}.`;
    }

    if (confidenceLevel < MIN_RATING || confidenceLevel > MAX_RATING) {
        errors.confidenceLevel = `Confidence level must be between ${MIN_RATING} and ${MAX_RATING}.`;
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetForm = () => {
    setCompanyName('');
    setInvestmentAmount('0');
    setScores(initialScores);
    setRationaleTags([]);
    setCustomRationale('');
    setConfidenceLevel(MIN_RATING + Math.floor((MAX_RATING - MIN_RATING) / 2));
    setFormErrors({});
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmissionMessage(null);
    if (!validateForm()) {
      setSubmissionMessage("Please correct the errors in the form.");
      return;
    }

    setIsSubmitting(true);

    const investmentToSave: Omit<InvestmentData, 'id' | 'submissionTimestamp' | 'submissionDate'> & { projectId: number } = {
      investorName: investorEmail,
      companyName,
      investmentAmount: 0,
      scores,
      rationaleTags,
      customRationale,
      confidenceLevel,
      projectId: PROJECTS[0].id,
    };

    try {
      const docId = await saveInvestmentData(investmentToSave);
      console.log("Investment Decision Submitted to Firestore, ID:", docId);
      // Avoid logging the full investmentToSave object here if it's large or complex,
      // as the primary confirmation is the docId.
      setSubmissionMessage("Investment decision recorded successfully in the database!");
      resetForm();
      setTimeout(() => setSubmissionMessage(null), 5000);
    } catch (error: any) { // Explicitly type error as 'any' to access potential custom properties
      let errorMessage = "Failed to record investment. Please check the console for more details.";
      if (error.message) {
        errorMessage += ` Message: ${error.message}`;
      }
      if (error.code) {
        errorMessage += ` Code: ${error.code}`;
      }
      
      console.error("Form submission/Firestore save error message:", error.message);
      if (error.code) {
        console.error("Form submission/Firestore save error code:", error.code);
      }
      // Log the full error object last, as this might be the source of circular JSON errors if expanded in some consoles.
      console.error("Full form submission/Firestore save error object:", error);

      setSubmissionMessage(errorMessage + " (Open browser's developer console (F12) for full error object).");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 lg:p-8 bg-white shadow-xl rounded-lg my-10">
      {/* Project Info */}
      <div className="mb-8 p-6 bg-indigo-50 rounded-lg border border-indigo-200">
        <h2 className="text-2xl font-bold text-indigo-800 mb-2 text-center">
          {PROJECTS[0].name}
        </h2>
        <p className="text-gray-700" style={{ whiteSpace: 'pre-line' }}>
    {PROJECTS[0].description}
       </p>
      </div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center border-b pb-4">Investment Entry</h1>
      
      {submissionMessage && (
        <div className={`p-4 mb-6 rounded-md ${submissionMessage.includes('successfully') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
             role="alert"
        >
          {submissionMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Basic Info */}
        <section className="p-6 border border-gray-200 rounded-lg shadow-sm bg-gray-50" aria-labelledby="basic-info-header">
          <h2 id="basic-info-header" className="text-xl font-semibold text-gray-700 mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <DropdownSelect
                id="companyName"
                label="Company Name"
                options={COMPANY_NAMES}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
                className={formErrors.companyName ? 'border-red-500' : ''}
              />
              {formErrors.companyName && <p className="text-red-500 text-xs mt-1">{formErrors.companyName}</p>}
            </div>
          </div>
        </section>

        {/* Section 2: Scoring Categories */}
        <section className="p-6 border border-gray-200 rounded-lg shadow-sm bg-gray-50" aria-labelledby="scoring-categories-header">
          <h2 id="scoring-categories-header" className="text-xl font-semibold text-gray-700 mb-4">Investment Scoring Categories</h2>
          <div className="space-y-6">
            {SCORING_CATEGORIES.map((category) => (
              <div key={category} className="mb-6">
                <RatingInput
                  label={category}
                  value={scores[category]}
                  onValueChange={(newScore) => handleScoreChange(category, newScore)}
                  required
                  ratings={category === 'Innovation and Industry/Social Impact' ? Array.from({length: 11}, (_, i) => i * 3) : undefined}
                />
                <p className="text-gray-500 text-sm mt-2">{SCORING_CATEGORY_DESCRIPTIONS[category]}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Investment Amount Section (hidden) */}
        <section style={{ display: 'none' }} className="p-6 border border-gray-200 rounded-lg shadow-sm bg-gray-50" aria-labelledby="investment-amount-header">
          <label htmlFor="investmentAmount" className="block text-sm font-medium text-gray-700 mb-1">
            Investment Amount (USD) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            id="investmentAmount"
            name="investmentAmount"
            value={investmentAmount}
            onChange={(e) => setInvestmentAmount(e.target.value)}
            max={MAX_INVESTMENT_AMOUNT}
            min="0"
            step="1000"
            required
            aria-describedby={formErrors.investmentAmount ? "investmentAmount-error" : undefined}
            className={`mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md shadow-sm ${formErrors.investmentAmount ? 'border-red-500' : ''}`}
            placeholder={`Up to ${MAX_INVESTMENT_AMOUNT.toLocaleString()}`}
          />
          {formErrors.investmentAmount && <p id="investmentAmount-error" className="text-red-500 text-xs mt-1">{formErrors.investmentAmount}</p>}
        </section>

        {/* Section 3: Overall Rationale */}
        <section className="p-6 border border-gray-200 rounded-lg shadow-sm bg-gray-50" aria-labelledby="rationale-header">
          <h2 id="rationale-header" className="text-xl font-semibold text-gray-700 mb-4">Overall Investment Rationale</h2>
          <div>
            <p className="block text-sm font-medium text-gray-700 mb-2">Predefined Tags</p>
            <div className="flex flex-wrap mb-4" role="group" aria-label="Predefined Rationale Tags">
              {PREDEFINED_RATIONALE_TAGS.map((tag) => (
                <PillButton
                  key={tag}
                  label={tag}
                  isSelected={rationaleTags.includes(tag)}
                  onClick={() => handleTagToggle(tag)}
                />
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="customRationale" className="block text-sm font-medium text-gray-700 mb-1">
              Additional Reasoning 
            </label>
            <textarea
              id="customRationale"
              name="customRationale"
              rows={4}
              value={customRationale}
              onChange={(e) => setCustomRationale(e.target.value)}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md shadow-sm"
              placeholder="Enter any additional thoughts or specific rationale..."
            />
          </div>
          
          <div className="mt-6">
             <RatingInput
                label="Investment Confidence Level"
                value={confidenceLevel}
                onValueChange={setConfidenceLevel}
                required
              />
            {formErrors.confidenceLevel && <p className="text-red-500 text-xs mt-1">{formErrors.confidenceLevel}</p>}
          </div>
        </section>

        <div className="pt-5">
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="ml-3 inline-flex justify-center py-3 px-6 border border-transparent shadow-sm text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Recording...' : 'Record Investment'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default InvestmentEntryPage;