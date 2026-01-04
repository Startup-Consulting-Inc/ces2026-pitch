import type { Organization, Company, CachedData } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

// Cache keys
const CACHE_KEYS = {
  ORGANIZATIONS: 'ces2026_organizations',
  COMPANIES_PREFIX: 'ces2026_companies_'
};

/**
 * Check if cached data is still valid
 */
function isCacheValid<T>(cachedData: CachedData<T> | null): boolean {
  if (!cachedData) return false;
  return Date.now() - cachedData.timestamp < CACHE_TTL;
}

/**
 * Get data from localStorage cache
 */
function getFromCache<T>(key: string): T | null {
  try {
    const cached = localStorage.getItem(key);
    if (!cached) return null;

    const parsedCache: CachedData<T> = JSON.parse(cached);
    if (isCacheValid(parsedCache)) {
      console.log(`[Cache Hit] ${key}`);
      return parsedCache.data;
    }

    // Clear expired cache
    localStorage.removeItem(key);
    return null;
  } catch (error) {
    console.error(`[Cache Error] Failed to read cache for ${key}:`, error);
    return null;
  }
}

/**
 * Save data to localStorage cache
 */
function saveToCache<T>(key: string, data: T): void {
  try {
    const cacheData: CachedData<T> = {
      data,
      timestamp: Date.now()
    };
    localStorage.setItem(key, JSON.stringify(cacheData));
    console.log(`[Cache Set] ${key}`);
  } catch (error) {
    console.error(`[Cache Error] Failed to save cache for ${key}:`, error);
  }
}

/**
 * Fetch with automatic retry and exponential backoff
 */
async function fetchWithRetry(
  url: string,
  options?: RequestInit,
  retries = MAX_RETRIES
): Promise<Response> {
  try {
    const response = await fetch(url, options);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return response;
  } catch (error) {
    if (retries > 0) {
      console.log(`[Retry] Retrying request to ${url}. Attempts remaining: ${retries}`);
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY * (MAX_RETRIES - retries + 1)));
      return fetchWithRetry(url, options, retries - 1);
    }
    throw error;
  }
}

/**
 * Fetch all active organizations
 */
export async function fetchOrganizations(): Promise<Organization[]> {
  // Check cache first
  const cachedOrgs = getFromCache<Organization[]>(CACHE_KEYS.ORGANIZATIONS);
  if (cachedOrgs) {
    return cachedOrgs;
  }

  try {
    console.log('[API] Fetching organizations...');
    const response = await fetchWithRetry(`${API_BASE_URL}/api/organizations`);
    const data = await response.json();

    if (!data.organizations || !Array.isArray(data.organizations)) {
      throw new Error('Invalid response format from organizations endpoint');
    }

    // Save to cache
    saveToCache(CACHE_KEYS.ORGANIZATIONS, data.organizations);

    console.log(`[API] Fetched ${data.count} organizations`);
    return data.organizations;
  } catch (error) {
    console.error('[API Error] Failed to fetch organizations:', error);
    throw new Error('Failed to load organizations. Please check your connection and try again.');
  }
}

/**
 * Fetch active companies filtered by organization
 */
export async function fetchCompaniesByOrganization(
  organizationId: string
): Promise<Company[]> {
  const cacheKey = `${CACHE_KEYS.COMPANIES_PREFIX}${organizationId}`;

  // Check cache first
  const cachedCompanies = getFromCache<Company[]>(cacheKey);
  if (cachedCompanies) {
    return cachedCompanies;
  }

  try {
    console.log(`[API] Fetching companies for organization: ${organizationId}...`);
    const url = `${API_BASE_URL}/api/companies?organizationId=${encodeURIComponent(organizationId)}`;
    const response = await fetchWithRetry(url);
    const data = await response.json();

    if (!data.companies || !Array.isArray(data.companies)) {
      throw new Error('Invalid response format from companies endpoint');
    }

    // Save to cache
    saveToCache(cacheKey, data.companies);

    console.log(`[API] Fetched ${data.count} companies`);
    return data.companies;
  } catch (error) {
    console.error('[API Error] Failed to fetch companies:', error);
    throw new Error('Failed to load companies. Please check your connection and try again.');
  }
}

/**
 * Fetch active companies filtered by organization name
 */
export async function fetchCompaniesByOrganizationName(
  organizationName: string
): Promise<Company[]> {
  const cacheKey = `${CACHE_KEYS.COMPANIES_PREFIX}name_${organizationName}`;

  // Check cache first
  const cachedCompanies = getFromCache<Company[]>(cacheKey);
  if (cachedCompanies) {
    return cachedCompanies;
  }

  try {
    console.log(`[API] Fetching companies for organization: ${organizationName}...`);
    const url = `${API_BASE_URL}/api/companies?organizationName=${encodeURIComponent(organizationName)}`;
    const response = await fetchWithRetry(url);
    const data = await response.json();

    if (!data.companies || !Array.isArray(data.companies)) {
      throw new Error('Invalid response format from companies endpoint');
    }

    // Save to cache
    saveToCache(cacheKey, data.companies);

    console.log(`[API] Fetched ${data.count} companies`);
    return data.companies;
  } catch (error) {
    console.error('[API Error] Failed to fetch companies:', error);
    throw new Error('Failed to load companies. Please check your connection and try again.');
  }
}

/**
 * Fetch all active companies (no filter)
 */
export async function fetchAllCompanies(): Promise<Company[]> {
  const cacheKey = `${CACHE_KEYS.COMPANIES_PREFIX}all`;

  // Check cache first
  const cachedCompanies = getFromCache<Company[]>(cacheKey);
  if (cachedCompanies) {
    return cachedCompanies;
  }

  try {
    console.log('[API] Fetching all companies...');
    const response = await fetchWithRetry(`${API_BASE_URL}/api/companies`);
    const data = await response.json();

    if (!data.companies || !Array.isArray(data.companies)) {
      throw new Error('Invalid response format from companies endpoint');
    }

    // Save to cache
    saveToCache(cacheKey, data.companies);

    console.log(`[API] Fetched ${data.count} companies`);
    return data.companies;
  } catch (error) {
    console.error('[API Error] Failed to fetch all companies:', error);
    throw new Error('Failed to load companies. Please check your connection and try again.');
  }
}

/**
 * Clear all organization and company caches
 */
export function clearCache(): void {
  try {
    // Clear organizations cache
    localStorage.removeItem(CACHE_KEYS.ORGANIZATIONS);

    // Clear all company caches
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith(CACHE_KEYS.COMPANIES_PREFIX)) {
        localStorage.removeItem(key);
      }
    });

    console.log('[Cache] All caches cleared');
  } catch (error) {
    console.error('[Cache Error] Failed to clear cache:', error);
  }
}
