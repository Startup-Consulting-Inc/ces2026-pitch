// This service now calls the backend API instead of using client-side Firebase.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export const saveInvestmentData = async (investmentData: any): Promise<string> => {
  const response = await fetch(`${API_URL}/investments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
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