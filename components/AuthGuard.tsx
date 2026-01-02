import React, { useState, useEffect } from 'react';
import { authenticateWithCustomToken, onAuthStateChanged } from '../src/services/authService';
import { User } from 'firebase/auth';

interface AuthGuardProps {
  children: React.ReactNode;
}

const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const code = params.get('code');

    const handleAuth = async () => {
      try {
        let customToken = token;

        // If a code is provided, exchange it for a custom token first
        if (code) {
          const { loginWithCode } = await import('../src/services/authService');
          customToken = await loginWithCode(code);
        }

        if (customToken) {
          const user = await authenticateWithCustomToken(customToken);
          console.log('Authenticated successfully:', user.email);

          // Clear URL parameters
          window.history.replaceState({}, document.title, window.location.pathname);
          setUser(user);
        } else {
          // Check for existing session
          const unsubscribe = onAuthStateChanged((user) => {
            setUser(user);
            setLoading(false);
            if (!user) {
              setError('Please use the authentication link provided to access this page.');
            }
          });
          return unsubscribe;
        }
      } catch (err) {
        console.error('Authentication failed:', err);
        setError('Failed to authenticate. Your link or access code may be invalid or expired.');
      } finally {
        setLoading(false);
      }
    };

    handleAuth();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Authenticating...</p>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="max-w-md p-8 bg-white rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Authentication Required</h2>
          <p className="text-gray-700 mb-4">{error || 'You must use the unique authentication link provided to access this scoring page.'}</p>
          <p className="text-sm text-gray-500">If you need assistance, please contact the event administrator.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {children}
    </>
  );
};

export default AuthGuard;
