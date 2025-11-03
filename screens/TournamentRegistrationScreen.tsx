import React, { useState } from 'react';
import { Tournament } from '../types';

interface TournamentRegistrationScreenProps {
  tournament: Tournament;
  onBack: () => void;
  onConfirm: () => void;
}

const InfoRow: React.FC<{ label: string; value: string | React.ReactNode }> = ({ label, value }) => (
    <div className="flex justify-between items-center py-2">
        <span className="text-(--text-secondary)">{label}</span>
        <span className="text-(--text-primary) font-semibold text-right">{value}</span>
    </div>
);

const RulesAccordion: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="bg-(--surface-alt) rounded-lg">
            <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center text-left p-4">
                <span className="font-bold text-(--text-primary)">Rules & Regulations</span>
                <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 text-(--text-secondary) transition-transform ${isOpen ? 'transform rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            {isOpen && (
                <div className="px-4 pb-4 text-(--text-secondary) text-sm space-y-2">
                   <p>1. All players must check in 30 minutes before their scheduled match time.</p>
                   <p>2. Standard BWF rules apply for all badminton matches.</p>
                   <p>3. Unsportsmanlike conduct will result in immediate disqualification without refund.</p>
                   <p>4. The organizers' decisions are final.</p>
                </div>
            )}
        </div>
    );
};

export const TournamentRegistrationScreen: React.FC<TournamentRegistrationScreenProps> = ({ tournament, onBack, onConfirm }) => {
    const walletBalance = 150.00; // Mock wallet balance
    const canAfford = walletBalance >= tournament.entryFee;

  return (
    <div className="text-(--text-primary) min-h-screen bg-(--background)">
      <header className="flex items-center p-4 border-b border-(--border) sticky top-0 bg-(--background)/80 backdrop-blur-lg z-10">
        <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-(--surface)">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold">Tournament Registration</h1>
      </header>

      <main className="p-6 pb-24">
        <div className="space-y-6">
            <img src={tournament.bannerUrl} alt={tournament.name} className="w-full h-40 object-cover rounded-lg" />

            <div>
                <h2 className="text-2xl font-bold text-(--text-primary)">{tournament.name}</h2>
                <p className="text-(--text-secondary)">{tournament.date}</p>
            </div>
            
            <div className="bg-(--surface) rounded-lg p-4 border border-(--border)">
                 <InfoRow label="Prize Pool" value={`🏆 ${tournament.prize}`} />
                 <InfoRow label="Participants" value={`${tournament.participants} / ${tournament.maxParticipants}`} />
            </div>

            <RulesAccordion />

            <div className="bg-(--surface) rounded-lg p-4 border border-(--border)">
                <h3 className="text-lg font-bold text-(--text-primary) mb-2">Payment Summary</h3>
                <div className="divide-y divide-(--border)">
                    <InfoRow label="Your Wallet Balance" value={`RM ${walletBalance.toFixed(2)}`} />
                    <InfoRow label="Entry Fee" value={`- RM ${tournament.entryFee.toFixed(2)}`} />
                    <InfoRow 
                        label="Remaining Balance" 
                        value={
                            <span className={canAfford ? 'text-green-400' : 'text-red-400'}>
                                RM {(walletBalance - tournament.entryFee).toFixed(2)}
                            </span>
                        } 
                    />
                </div>
                {!canAfford && (
                     <p className="text-red-400 text-xs text-center mt-3">Insufficient wallet balance. Please top-up.</p>
                )}
            </div>
        </div>
      </main>
      
      <div className="fixed bottom-0 left-0 right-0 bg-(--surface)/80 backdrop-blur-sm py-3 px-6 border-t border-(--border) shadow-lg z-20 max-w-md mx-auto">
        <button 
            onClick={onConfirm}
            disabled={!canAfford}
            className="w-full bg-(--primary) text-black font-bold py-3 rounded-lg text-lg hover:bg-(--primary-hover) transition-colors disabled:bg-(--text-secondary)/50 disabled:cursor-not-allowed"
        >
            Confirm & Pay RM {tournament.entryFee.toFixed(2)}
        </button>
      </div>

    </div>
  );
};