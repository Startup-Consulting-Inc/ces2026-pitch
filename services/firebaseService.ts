import { getAuthToken } from '../src/services/authService';

const API_URL = import.meta.env.VITE_API_URL || '';

export const saveInvestmentData = async (investmentData: any): Promise<string> => {
  const token = await getAuthToken();
  if (!token) {
    throw new Error('User not authenticated. Please use the provided authentication link.');
  }

  const response = await fetch(`${API_URL}/investments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(investmentData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to save investment data');
  }

  const data = await response.json();
  return data.id;
};