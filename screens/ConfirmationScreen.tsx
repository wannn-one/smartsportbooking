

import React from 'react';
import { Page } from '../types';

interface ConfirmationScreenProps {
  onDone: () => void;
  setActivePage: (page: Page) => void;
}

export const ConfirmationScreen: React.FC<ConfirmationScreenProps> = ({ onDone, setActivePage }) => {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-[--background] text-[--text-primary] p-8 text-center">
      <div className="bg-green-500 rounded-full p-4 animate-bounce">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h1 className="text-3xl font-bold mt-8">Booking Confirmed!</h1>
      <p className="text-[--text-secondary] mt-2">Your booking has been successfully made. A confirmation has been sent to your email.</p>
      
      <div className="mt-12 w-full max-w-sm space-y-4">
        <button 
          onClick={() => setActivePage(Page.Bookings)}
          className="w-full bg-[--primary] text-black font-bold py-3 rounded-lg hover:bg-[--primary-hover] transition-colors">
          View My Bookings
        </button>
        <button 
          onClick={onDone}
          className="w-full bg-[--button-secondary-bg] text-[--text-primary] font-bold py-3 rounded-lg hover:bg-[--button-secondary-hover-bg] transition-colors">
          Back to Home
        </button>
      </div>
    </div>
  );
};