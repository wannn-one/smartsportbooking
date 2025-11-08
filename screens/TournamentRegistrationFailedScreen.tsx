import React from 'react';

interface TournamentRegistrationFailedScreenProps {
  onGoToTournaments: () => void;
  onGoToBookings: () => void;
}

export const TournamentRegistrationFailedScreen: React.FC<TournamentRegistrationFailedScreenProps> = ({ onGoToTournaments, onGoToBookings }) => {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-(--background) text-(--text-primary) p-8 text-center">
      <div className="bg-red-500 rounded-full p-4 animate-bounce">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </div>
      <h1 className="text-3xl font-bold mt-8">Registration Failed!</h1>
      <p className="text-(--text-secondary) mt-2 max-w-sm">Sorry, the tournament quota has been reached. Registration is now closed.</p>
      
      <div className="mt-12 w-full max-w-sm space-y-4">
        <button 
          onClick={onGoToTournaments}
          className="w-full bg-(--primary) text-black font-bold py-3 rounded-lg hover:bg-(--primary-hover) transition-colors">
          Back to Tournaments
        </button>
        <button 
          onClick={onGoToBookings}
          className="w-full bg-(--button-secondary-bg) text-(--text-primary) font-bold py-3 rounded-lg hover:bg-(--button-secondary-hover-bg) transition-colors">
          View My Bookings
        </button>
      </div>
    </div>
  );
};

