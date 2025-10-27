
import React from 'react';
import { Logo } from '../components/icons/Logo';
import { GoogleIcon } from '../components/icons/NavigationIcons';

interface LoginScreenProps {
  onLogin: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-b from-[--background] to-[--surface-alt] text-[--text-primary] p-8">
      <div className="text-center">
        <Logo className="w-28 h-28 mx-auto" />
        <h1 className="text-4xl font-bold mt-6 text-[--text-primary] tracking-tight">Welcome to PS Badminton</h1>
        <p className="text-[--text-secondary] mt-2 font-light">Your Digital Badminton Hub.</p>
      </div>
      <div className="w-full max-w-sm mt-20">
        <button
          onClick={onLogin}
          className="w-full flex items-center justify-center gap-3 bg-[--surface] text-[--text-primary] font-semibold py-3 px-4 rounded-xl shadow-lg hover:bg-[--surface-alt] transition-all duration-300 transform hover:scale-105 border border-[--border]"
        >
          <GoogleIcon className="w-6 h-6" />
          Sign in with Google
        </button>
      </div>
      <div className="mt-8 text-center text-[--text-secondary] text-xs">
        <p>By signing in, you agree to our</p>
        <p>
            <a href="#" className="underline hover:text-[--primary]">Terms of Service</a> and 
            <a href="#" className="underline hover:text-[--primary]"> Privacy Policy</a>.
        </p>
      </div>
    </div>
  );
};