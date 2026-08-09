import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleProvider, hasValidConfig } from '../firebase';
import { UserProfile } from '../types';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  isConfigured: boolean;
  isAuthorized: boolean;
  allowedEmails: string[];
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  authError: string | null;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isConfigured: false,
  isAuthorized: false,
  allowedEmails: [],
  signInWithGoogle: async () => {},
  logout: async () => {},
  authError: null,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Parse allowed emails whitelist from environment variables
  const rawAllowed = import.meta.env.VITE_ALLOWED_EMAILS || '';
  const allowedEmails = rawAllowed
    .split(',')
    .map((e: string) => e.trim().toLowerCase())
    .filter(Boolean);

  const isEmailAllowed = (email: string | null): boolean => {
    if (!email) return false;
    // If no whitelist configured, default to true or require explicit allowed email
    if (allowedEmails.length === 0) return true;
    return allowedEmails.includes(email.toLowerCase());
  };

  useEffect(() => {
    if (!hasValidConfig || !auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser: User | null) => {
      if (currentUser) {
        setUser({
          uid: currentUser.uid,
          displayName: currentUser.displayName,
          email: currentUser.email,
          photoURL: currentUser.photoURL,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    if (!hasValidConfig || !auth) {
      setAuthError('Firebase environment variables (VITE_FIREBASE_*) not configured yet.');
      return;
    }

    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user && !isEmailAllowed(result.user.email)) {
        setAuthError(`Access Denied: ${result.user.email} is not on the authorized user list.`);
      }
    } catch (err: unknown) {
      const error = err as Error;
      console.error('Google Sign-In Error:', error);
      setAuthError(error.message || 'Failed to sign in with Google');
    }
  };

  const logout = async () => {
    if (auth) {
      try {
        await signOut(auth);
        setUser(null);
      } catch (err) {
        console.error('Logout error:', err);
      }
    }
  };

  const isAuthorized = Boolean(user && isEmailAllowed(user.email));

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isConfigured: hasValidConfig,
        isAuthorized,
        allowedEmails,
        signInWithGoogle,
        logout,
        authError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
