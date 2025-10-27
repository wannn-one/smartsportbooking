
import React from 'react';
import { Logo } from '../components/icons/Logo';

export const SplashScreen: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-[--background] text-[--text-primary]">
      <div className="animate-pulse">
        <Logo className="w-32 h-32" />
      </div>
      <p className="mt-4 text-lg text-[--text-secondary]">Smart Sports Booking</p>
    </div>
  );
};