import React, { useState } from 'react';
import { PublicUser, Location } from '../types';
import { LOCATIONS } from '../constants';

interface ChallengePlayerScreenProps {
  user: PublicUser;
  onBack: () => void;
  onSendChallenge: () => void;
}

export const ChallengePlayerScreen: React.FC<ChallengePlayerScreenProps> = ({ user, onBack, onSendChallenge }) => {
    const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
    const [selectedDate, setSelectedDate] = useState<string | null>('Today');
    const [selectedTime, setSelectedTime] = useState<string | null>(null);

    const availableTimes = ['17:00', '18:00', '19:00', '20:00', '21:00'];
    const canSend = selectedLocation && selectedDate && selectedTime;

  return (
    <div className="text-(--text-primary) min-h-screen bg-(--background)">
      <header className="flex items-center p-4 border-b border-(--border) sticky top-0 bg-(--background)/80 backdrop-blur-lg z-10">
        <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-(--surface)">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
          <h1 className="text-xl font-bold">Challenge Player</h1>
          <p className="text-sm text-(--text-secondary)">Opponent: {user.name}</p>
        </div>
      </header>
      
      <main className="p-6 pb-28 space-y-8">
        <section>
          <h2 className="text-lg font-bold text-(--text-primary) mb-3">1. Select Location</h2>
          <div className="space-y-3">
            {LOCATIONS.map(location => (
                <button 
                    key={location.id}
                    onClick={() => setSelectedLocation(location)}
                    className={`w-full text-left p-4 rounded-xl transition-colors border-2 ${selectedLocation?.id === location.id ? 'bg-(--primary)/20 border-(--primary)' : 'bg-(--surface) border-(--border) hover:border-(--text-secondary)'}`}>
                    <h3 className="font-semibold text-(--text-primary)">{location.name}</h3>
                    <p className="text-sm text-(--text-secondary)">{location.address}</p>
                </button>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-lg font-bold text-(--text-primary) mb-3">2. Select Date</h2>
          <div className="flex justify-center space-x-2 bg-(--surface) p-1.5 rounded-full border border-(--border)">
            {['Today', 'Tomorrow', 'Other'].map(date => (
                 <button key={date} onClick={() => setSelectedDate(date)} className={`w-full font-semibold px-4 py-2 rounded-full text-sm ${selectedDate === date ? 'bg-(--primary) text-black' : 'text-(--text-secondary) hover:bg-(--surface-alt)'}`}>
                    {date}
                </button>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-lg font-bold text-(--text-primary) mb-3">3. Propose a Time</h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {availableTimes.map(time => (
              <button
                key={time}
                onClick={() => setSelectedTime(time)}
                className={`p-3 rounded-lg text-sm font-semibold transition-all duration-200 ${
                    selectedTime === time 
                    ? 'bg-(--primary) text-black ring-2 ring-(--primary)/50' 
                    : 'bg-(--button-secondary-bg) text-(--text-primary) hover:bg-(--button-secondary-hover-bg)'
                }`}
              >
                {time}
              </button>
            ))}
          </div>
        </section>
      </main>

       <div className="fixed bottom-0 left-0 right-0 bg-(--surface)/80 backdrop-blur-sm py-3 px-6 border-t border-(--border) shadow-lg z-20 max-w-md mx-auto">
        <div className="flex justify-between items-center">
            <div>
                <p className="text-(--text-secondary) text-sm">Challenge Details</p>
                <p className="text-(--text-primary) font-semibold text-sm truncate max-w-[180px]">
                   {selectedLocation?.name || '...'}, {selectedDate || '...'}, {selectedTime || '...'}
                </p>
            </div>
            <button
              onClick={onSendChallenge}
              disabled={!canSend}
              className="bg-(--primary) text-black font-bold py-3 px-6 rounded-xl hover:bg-(--primary-hover) transition-colors text-base shadow-lg shadow-(--primary)/20 disabled:bg-(--text-secondary)/50 disabled:cursor-not-allowed"
            >
                Send Challenge
            </button>
        </div>
      </div>
    </div>
  );
};