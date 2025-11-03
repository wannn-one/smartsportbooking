
import React, { useState } from 'react';
import { Logo } from '../components/icons/Logo';
import { GoogleIcon } from '../components/icons/NavigationIcons';
import { useAuth } from '../contexts/AuthContext';

interface LoginScreenProps {
  onLogin: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const { signIn, signUp, signInWithGoogle, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleEmailPassword = async () => {
    setSubmitting(true);
    setErrorMessage(null);
    try {
      if (!email || !password || (isSignUp && !fullName)) {
        setErrorMessage(isSignUp ? 'Please enter full name, email, and password' : 'Please enter email and password');
        return;
      }
      if (isSignUp && password !== confirmPassword) {
        setErrorMessage('Passwords do not match');
        return;
      }
      let error = null as any;
      if (isSignUp) {
        ({ error } = await signUp(email, password, fullName));
      } else {
        ({ error } = await signIn(email, password));
      }
      if (error) {
        setErrorMessage(error.message ?? 'Authentication failed');
        return;
      }
      onLogin();
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setSubmitting(true);
    setErrorMessage(null);
    try {
      const { error } = await signInWithGoogle();
      if (error) {
        setErrorMessage(error.message ?? 'Google sign-in failed');
        return;
      }
      // For OAuth redirect flows, onLogin may occur after redirect; safe to call optimistically
      onLogin();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-linear-to-b from-(--background) to-(--surface-alt) text-(--text-primary) p-8">
      <div className="text-center">
        <Logo className="w-28 h-28 mx-auto" />
        <h1 className="text-4xl font-bold mt-6 text-(--text-primary) tracking-tight">Welcome to PS Badminton</h1>
        <p className="text-(--text-secondary) mt-2 font-light">Your Digital Badminton Hub.</p>
      </div>
      <div className="w-full max-w-sm mt-12 space-y-4">
        <div className="bg-(--surface) border border-(--border) rounded-xl p-4 space-y-3">
          <div className="space-y-2">
            {isSignUp && (
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                className="w-full bg-(--surface-alt) border border-(--border) rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-(--primary)"
              />
            )}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full bg-(--surface-alt) border border-(--border) rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-(--primary)"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full bg-(--surface-alt) border border-(--border) rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-(--primary)"
            />
            {isSignUp && (
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm Password"
                className="w-full bg-(--surface-alt) border border-(--border) rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-(--primary)"
              />
            )}
          </div>
          {errorMessage && (
            <div className="text-red-500 text-sm">{errorMessage}</div>
          )}
          <button
            onClick={handleEmailPassword}
            disabled={submitting || loading}
            className="w-full bg-(--primary) text-black font-semibold py-2 px-4 rounded-lg hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSignUp ? (submitting ? 'Creating account...' : 'Sign Up') : (submitting ? 'Signing in...' : 'Sign In')}
          </button>
          <div className="text-center text-sm text-(--text-secondary)">
            {isSignUp ? (
              <span>
                Already have an account?{' '}
                <button onClick={() => setIsSignUp(false)} className="text-(--primary) underline cursor-pointer">Sign In</button>
              </span>
            ) : (
              <span>
                New here?{' '}
                <button onClick={() => setIsSignUp(true)} className="text-(--primary) underline cursor-pointer">Create an account</button>
              </span>
            )}
          </div>
        </div>

        <div className="relative">
          <div className="relative flex justify-center text-sm">
            <span className="bg-(--surface-alt) px-2 text-(--text-secondary)">or continue with</span>
          </div>
        </div>

        <button
          onClick={handleGoogle}
          disabled={submitting || loading}
          className="w-full flex items-center justify-center gap-3 bg-(--surface) text-(--text-primary) font-semibold py-3 px-4 rounded-xl shadow-lg hover:bg-(--surface-alt) transition-all duration-300 transform hover:scale-105 border border-(--border) disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          <GoogleIcon className="w-6 h-6" />
          Sign in with Google
        </button>
      </div>
      <div className="mt-8 text-center text-(--text-secondary) text-xs">
        <p>By signing in, you agree to our</p>
        <p>
            <a href="#" className="underline hover:text-(--primary)">Terms of Service</a> and 
            <a href="#" className="underline hover:text-(--primary)"> Privacy Policy</a>.
        </p>
      </div>
    </div>
  );
};