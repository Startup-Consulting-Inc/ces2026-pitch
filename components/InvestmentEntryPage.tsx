import React, { useState, useCallback, useEffect } from 'react';
import { InvestmentData, Organization, Company } from '../types';
import {
  SCORING_CATEGORIES,
  MIN_RATING,
  MAX_RATING,
  PROJECTS,
  SCORING_CATEGORY_DESCRIPTIONS
} from '../constants';
import DropdownSelect from './DropdownSelect';
import RatingInput from './RatingInput';
import { saveInvestmentData } from '../services/firebaseService';
import {
  fetchOrganizations,
  fetchCompaniesByOrganizationName
} from '../services/organizationService';

const InvestmentEntryPage: React.FC = () => {
  const initialScores = SCORING_CATEGORIES.reduce((acc, category) => {
    acc[category] = category === 'Innovation and Industry/Social Impact' ? 15 : MIN_RATING + Math.floor((MAX_RATING - MIN_RATING) / 2);
    return acc;
  }, {} as Record<string, number>);

  // Form state
  const [organization, setOrganization] = useState<string>('');
  const [companyName, setCompanyName] = useState<string>('');
  const [scores, setScores] = useState<Record<string, number>>(initialScores);
  const [overallComment, setOverallComment] = useState<string>('');

  // Dynamic data state
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);

  // Loading and error state
  const [isLoadingOrgs, setIsLoadingOrgs] = useState<boolean>(true);
  const [isLoadingCompanies, setIsLoadingCompanies] = useState<boolean>(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submissionMessage, setSubmissionMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Fetch organizations on component mount
  useEffect(() => {
    const loadOrganizations = async () => {
      try {
        setIsLoadingOrgs(true);
        setDataError(null);
        const orgsData = await fetchOrganizations();
        setOrganizations(orgsData);
      } catch (error: any) {
        console.error('Failed to load organizations:', error);
        setDataError(error.message || 'Failed to load organizations');
      } finally {
        setIsLoadingOrgs(false);
      }
    };

    loadOrganizations();
  }, []);

  // Fetch companies when organization changes
  useEffect(() => {
    const loadCompanies = async () => {
      if (!organization) {
        setCompanies([]);
        return;
      }

      try {
        setIsLoadingCompanies(true);
        setDataError(null);
        const companiesData = await fetchCompaniesByOrganizationName(organization);
        setCompanies(companiesData);
      } catch (error: any) {
        console.error('Failed to load companies:', error);
        setDataError(error.message || 'Failed to load companies');
        setCompanies([]);
      } finally {
        setIsLoadingCompanies(false);
      }
    };

    loadCompanies();
  }, [organization]);

  const handleScoreChange = useCallback((category: string, newScore: number) => {
    setScores((prevScores: Record<string, number>) => ({ ...prevScores, [category]: newScore }));
  }, []);

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!organization) errors.organization = "Organization is required.";
    if (!companyName) errors.companyName = "Company name is required.";

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handler for organization change - reset company when organization changes
  const handleOrganizationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newOrganization = e.target.value;
    setOrganization(newOrganization);
    setCompanyName(''); // Reset company selection when organization changes
  };

  // Get filtered companies based on selected organization
  const getFilteredCompanies = (): string[] => {
    return companies.map(company => company.name);
  };

  const resetForm = () => {
    setOrganization('');
    setCompanyName('');
    setScores(initialScores);
    setOverallComment('');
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

    // Note: investorName will be set by backend from authenticated user
    const investmentToSave = {
      organization,
      companyName,
      scores,
      overallComment,
      projectId: PROJECTS[0].id,
    };

    try {
      const docId = await saveInvestmentData(investmentToSave);
      console.log("Investment Decision Submitted to Firestore, ID:", docId);
      // Avoid logging the full investmentToSave object here if it's large or complex,
      // as the primary confirmation is the docId.
      setSubmissionMessage("Investment decision saved successfully! If you submit again for the same company, your previous scores will be updated.");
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
      <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center border-b pb-4">Pitch Score Card</h1>

      {/* Data loading error */}
      {dataError && (
        <div className="p-4 mb-6 rounded-md bg-red-100 text-red-700 border border-red-300" role="alert">
          <p className="font-semibold">Error loading data:</p>
          <p>{dataError}</p>
        </div>
      )}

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
                id="organization"
                label="Organization"
                options={organizations.map(org => org.name)}
                value={organization}
                onChange={handleOrganizationChange}
                required
                isLoading={isLoadingOrgs}
                className={formErrors.organization ? 'border-red-500' : ''}
              />
              {formErrors.organization && <p className="text-red-500 text-xs mt-1">{formErrors.organization}</p>}
            </div>
            <div>
              <DropdownSelect
                id="companyName"
                label="Company Name"
                options={getFilteredCompanies()}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
                disabled={!organization}
                isLoading={isLoadingCompanies}
                className={formErrors.companyName ? 'border-red-500' : ''}
              />
              {formErrors.companyName && <p className="text-red-500 text-xs mt-1">{formErrors.companyName}</p>}
              {!organization && <p className="text-gray-500 text-xs mt-1">Please select an organization first</p>}
            </div>
          </div>
        </section>

        {/* Section 2: Scoring Categories */}
        <section className="p-6 border border-gray-200 rounded-lg shadow-sm bg-gray-50" aria-labelledby="scoring-categories-header">
          <h2 id="scoring-categories-header" className="text-xl font-semibold text-gray-700 mb-4">Scoring Categories</h2>
          <div className="space-y-6">
            {SCORING_CATEGORIES.map((category) => (
              <div key={category} className="mb-6">
                <RatingInput
                  label={category}
                  value={scores[category]}
                  onValueChange={(newScore) => handleScoreChange(category, newScore)}
                  required
                  ratings={category === 'Innovation and Industry/Social Impact' ? Array.from({ length: 11 }, (_, i) => i * 3) : undefined}
                />
                <p className="text-gray-500 text-sm mt-2">{SCORING_CATEGORY_DESCRIPTIONS[category]}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3: Overall Comment */}
        <section className="p-6 border border-gray-200 rounded-lg shadow-sm bg-gray-50" aria-labelledby="comment-header">
          <h2 id="comment-header" className="text-xl font-semibold text-gray-700 mb-4">Overall Comment</h2>
          <div>
            <label htmlFor="overallComment" className="block text-sm font-medium text-gray-700 mb-1">
              Feedback & Notes
            </label>
            <textarea
              id="overallComment"
              name="overallComment"
              rows={4}
              value={overallComment}
              onChange={(e) => setOverallComment(e.target.value)}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md shadow-sm"
              placeholder="Enter your overall feedback or specific notes for this startup..."
            />
          </div>
        </section>

        <div className="pt-5">
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="ml-3 inline-flex justify-center py-3 px-6 border border-transparent shadow-sm text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Recording...' : 'Submit Scoring'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default InvestmentEntryPage;