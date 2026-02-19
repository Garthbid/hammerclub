import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPhoneNumber,
  signOut as firebaseSignOut,
  RecaptchaVerifier,
  ConfirmationResult,
} from 'firebase/auth';
import { auth } from '../firebase';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  sendOtp: (phoneNumber: string, recaptchaContainer: HTMLElement) => Promise<void>;
  confirmOtp: (code: string) => Promise<void>;
  signOut: () => Promise<void>;
  error: string | null;
  otpSent: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [recaptchaVerifier, setRecaptchaVerifier] = useState<RecaptchaVerifier | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const sendOtp = async (phoneNumber: string, recaptchaContainer: HTMLElement) => {
    setError(null);
    try {
      // Always destroy previous verifier and clear the container
      if (recaptchaVerifier) {
        recaptchaVerifier.clear();
        setRecaptchaVerifier(null);
      }
      recaptchaContainer.innerHTML = '';

      const verifier = new RecaptchaVerifier(auth, recaptchaContainer, {
        size: 'invisible',
      });
      setRecaptchaVerifier(verifier);

      const result = await signInWithPhoneNumber(auth, phoneNumber, verifier);
      setConfirmationResult(result);
      setOtpSent(true);
    } catch (err: any) {
      // Clean up broken verifier so next attempt starts fresh
      if (recaptchaVerifier) {
        try { recaptchaVerifier.clear(); } catch {}
        setRecaptchaVerifier(null);
      }
      recaptchaContainer.innerHTML = '';
      setError(err.message || 'Failed to send verification code');
      setOtpSent(false);
    }
  };

  const confirmOtp = async (code: string) => {
    setError(null);
    if (!confirmationResult) {
      setError('No verification in progress. Please request a new code.');
      return;
    }
    try {
      await confirmationResult.confirm(code);
      setOtpSent(false);
      setConfirmationResult(null);
    } catch (err: any) {
      setError(err.message || 'Invalid verification code');
    }
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
    setOtpSent(false);
    setConfirmationResult(null);
    setError(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, sendOtp, confirmOtp, signOut, error, otpSent }}>
      {children}
    </AuthContext.Provider>
  );
}
