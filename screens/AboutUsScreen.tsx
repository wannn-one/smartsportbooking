
import React from 'react';
import { Logo } from '../components/icons/Logo';

interface AboutUsScreenProps {
  onBack: () => void;
}

export const AboutUsScreen: React.FC<AboutUsScreenProps> = ({ onBack }) => {
  const appVersion = '1.0.0'; // Example version

  return (
    <div className="text-[--text-primary] min-h-screen bg-[--background]">
      <header className="flex items-center p-4 border-b border-[--border] sticky top-0 bg-[--background]/80 backdrop-blur-lg z-10">
        <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-[--surface]">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold">About Us</h1>
      </header>

      <main className="p-6 text-center flex flex-col items-center h-[calc(100vh-150px)]">
        <div className="flex-grow flex flex-col items-center justify-center">
            <Logo className="w-24 h-24" />
            <h2 className="text-2xl font-bold text-[--text-primary] mt-4">PS Badminton</h2>
            <p className="text-[--text-secondary] mt-2 max-w-md">
                A smart ecosystem platform that modernizes court management while connecting players, organizers, and communities into one unified digital ecosystem.
            </p>
        </div>
        <div className="text-gray-500 text-sm pb-4">
            Version {appVersion}
        </div>
      </main>
    </div>
  );
};