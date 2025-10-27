import React from 'react';
import { Tournament } from '../types';

interface TournamentResultsScreenProps {
  tournament: Tournament;
  onBack: () => void;
}

const TrophyIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></svg>
);


export const TournamentResultsScreen: React.FC<TournamentResultsScreenProps> = ({ tournament, onBack }) => {
  const { winner, runnerUp } = tournament;
  return (
    <div className="text-[--text-primary] min-h-screen bg-[--background]">
      <header className="flex items-center p-4 border-b border-[--border] sticky top-0 bg-[--background]/80 backdrop-blur-lg z-10">
        <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-[--surface]">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold">{tournament.name} Results</h1>
      </header>

      <main className="p-6 text-center">
        {winner ? (
          <div className="space-y-10">
            {/* Winner Section */}
            <div className="flex flex-col items-center">
              <div className="relative">
                <img src={winner.avatarUrl} alt={winner.name} className="w-40 h-40 rounded-full border-4 border-[--primary] shadow-lg shadow-[--primary]/20" />
                <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-[--primary] text-black px-4 py-1 rounded-full text-sm font-bold uppercase tracking-wider flex items-center gap-1">
                  <TrophyIcon className="w-4 h-4" />
                  Champion
                </div>
              </div>
              <h2 className="text-3xl font-bold mt-8">{winner.name}</h2>
              <p className="text-[--text-secondary]">Winner</p>
            </div>
            
            {/* Runner-up Section */}
            {runnerUp && (
              <div className="flex flex-col items-center opacity-80">
                <img src={runnerUp.avatarUrl} alt={runnerUp.name} className="w-24 h-24 rounded-full border-4 border-[--border]" />
                <h3 className="text-xl font-semibold mt-4">{runnerUp.name}</h3>
                <p className="text-[--text-secondary]">Runner-up</p>
              </div>
            )}
            
            <button
              onClick={onBack} // Can later be changed to view full bracket
              className="w-full max-w-sm mt-8 bg-[--button-secondary-bg] text-[--text-primary] font-bold py-3 rounded-lg hover:bg-[--button-secondary-hover-bg] transition-colors"
            >
              Back to Tournaments
            </button>
          </div>
        ) : (
          <div className="py-20">
            <p className="text-[--text-secondary]">Results are not yet available for this tournament.</p>
          </div>
        )}
      </main>
    </div>
  );
};