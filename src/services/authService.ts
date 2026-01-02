import { auth } from '../config/firebase';
import { signInWithCustomToken, signOut, User } from 'firebase/auth';

const API_URL = import.meta.env.VITE_API_URL || '';

export const authenticateWithCustomToken = async (token: string): Promise<User> => {
  const userCredential = await signInWithCustomToken(auth, token);
  return userCredential.user;
};

export const loginWithCode = async (code: string): Promise<string> => {
  const response = await fetch(`${API_URL}/auth/verify-code`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ code }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Invalid access code');
  }

  const data = await response.json();
  return data.token; // Returns the custom token
};

export const getCurrentUser = (): User | null => {
  return auth.currentUser;
};

export const getAuthToken = async (): Promise<string | null> => {
  const user = auth.currentUser;
  if (!user) return null;
  return await user.getIdToken();
};

export const logout = async (): Promise<void> => {
  await signOut(auth);
};

export const onAuthStateChanged = (callback: (user: User | null) => void) => {
  return auth.onAuthStateChanged(callback);
};
