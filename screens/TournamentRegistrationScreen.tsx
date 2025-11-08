import React, { useState, useEffect } from 'react';
import { Tournament } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface TournamentRegistrationScreenProps {
  tournament: Tournament;
  onBack: () => void;
  onConfirm: () => void;
  onRegistrationFailed: () => void;
}

interface TournamentData {
  current_participants: number;
  max_participants: number;
  entry_fee: number;
  prize_pool: number;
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

export const TournamentRegistrationScreen: React.FC<TournamentRegistrationScreenProps> = ({ 
  tournament, 
  onBack, 
  onConfirm, 
  onRegistrationFailed
}) => {
  const { user: authUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [tournamentData, setTournamentData] = useState<TournamentData | null>(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [isQuotaFull, setIsQuotaFull] = useState(false);

  // Fetch tournament data and registration status
  const fetchTournamentData = async () => {
    if (!authUser || !tournament.id) return;

    try {
      // Fetch tournament with current participant count
      const { data: tournamentRecord, error: tournamentError } = await supabase
        .from('tournaments')
        .select('current_participants, max_participants, entry_fee, prize_pool')
        .eq('id', tournament.id)
        .single();

      if (tournamentError) {
        console.error('Error fetching tournament:', tournamentError);
        return;
      }

      if (tournamentRecord) {
        setTournamentData({
          current_participants: tournamentRecord.current_participants || 0,
          max_participants: tournamentRecord.max_participants || 0,
          entry_fee: parseFloat(tournamentRecord.entry_fee) || 0,
          prize_pool: parseFloat(tournamentRecord.prize_pool) || 0,
        });

        const quotaFull = tournamentRecord.current_participants >= tournamentRecord.max_participants;
        setIsQuotaFull(quotaFull);
      }

      // Check if user is already registered
      const { data: registration, error: registrationError } = await supabase
        .from('tournament_registrations')
        .select('id')
        .eq('tournament_id', tournament.id)
        .eq('user_id', authUser.id)
        .maybeSingle();

      if (registrationError && registrationError.code !== 'PGRST116') {
        console.error('Error checking registration:', registrationError);
      } else {
        setIsRegistered(!!registration);
      }
    } catch (error) {
      console.error('Error in fetchTournamentData:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTournamentData();
  }, [tournament.id, authUser?.id]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchTournamentData();
  };

  const handleRegister = async () => {
    if (!authUser || !tournament.id || !tournamentData) return;

    setRegistering(true);

    try {
      // Double-check quota before registering
      const { data: tournamentRecord, error: checkError } = await supabase
        .from('tournaments')
        .select('current_participants, max_participants')
        .eq('id', tournament.id)
        .single();

      if (checkError) {
        console.error('Error checking quota:', checkError);
        setRegistering(false);
        return;
      }

      if (tournamentRecord.current_participants >= tournamentRecord.max_participants) {
        // Quota is full, show failed screen
        setRegistering(false);
        onRegistrationFailed();
        return;
      }

      // Register user
      const { error: registerError } = await supabase
        .from('tournament_registrations')
        .insert({
          tournament_id: tournament.id,
          user_id: authUser.id,
          payment_status: 'PAID',
        });

      if (registerError) {
        // Check if it's a unique constraint violation (already registered)
        if (registerError.code === '23505') {
          setIsRegistered(true);
          setRegistering(false);
          return;
        }

        // Check if quota was full (race condition)
        if (registerError.message.includes('quota') || registerError.message.includes('full')) {
          onRegistrationFailed();
          setRegistering(false);
          return;
        }

        console.error('Error registering:', registerError);
        setRegistering(false);
        return;
      }

      // Registration successful
      setIsRegistered(true);
      await fetchTournamentData(); // Refresh to get updated participant count
      onConfirm();
    } catch (error) {
      console.error('Error in handleRegister:', error);
      setRegistering(false);
    } finally {
      setRegistering(false);
    }
  };

  const currentParticipants = tournamentData?.current_participants ?? tournament.participants;
  const maxParticipants = tournamentData?.max_participants ?? tournament.maxParticipants;
  const entryFee = tournamentData?.entry_fee ?? tournament.entryFee;
  const prizePool = tournamentData?.prize_pool ?? (parseFloat(tournament.prize.replace(/[^0-9.]/g, '')) || 0);
  const quotaFull = isQuotaFull || currentParticipants >= maxParticipants;
  const canRegister = !isRegistered && !quotaFull && !loading;

  if (loading) {
    return (
      <div className="text-(--text-primary) min-h-screen bg-(--background) flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-(--primary) mx-auto mb-4"></div>
          <p className="text-(--text-secondary)">Loading tournament data...</p>
        </div>
      </div>
    );
  }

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
                 <InfoRow label="Prize Pool" value={`🏆 RM ${prizePool.toFixed(2)}`} />
                 <InfoRow 
                   label="Participants" 
                   value={
                     <span className={quotaFull ? 'text-red-400' : ''}>
                       {currentParticipants} / {maxParticipants}
                     </span>
                   } 
                 />
                 {isRegistered && (
                   <div className="mt-2 pt-2 border-t border-(--border)">
                     <div className="flex items-center justify-center gap-2 text-green-400">
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                       </svg>
                       <span className="font-semibold">Already Registered</span>
                     </div>
                   </div>
                 )}
                 {quotaFull && !isRegistered && (
                   <div className="mt-2 pt-2 border-t border-(--border)">
                     <p className="text-red-400 text-sm text-center">Tournament is full</p>
                   </div>
                 )}
            </div>

            <div className="flex justify-center">
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center gap-2 px-4 py-2 bg-(--surface-alt) text-(--text-primary) rounded-lg hover:bg-(--surface) transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`} 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
              </button>
            </div>

            <RulesAccordion />

            <div className="bg-(--surface) rounded-lg p-4 border border-(--border)">
                <h3 className="text-lg font-bold text-(--text-primary) mb-2">Payment Summary</h3>
                <div className="divide-y divide-(--border)">
                    <InfoRow label="Entry Fee" value={`RM ${entryFee.toFixed(2)}`} />
                </div>
            </div>
        </div>
      </main>
      
      <div className="fixed bottom-0 left-0 right-0 bg-(--surface)/80 backdrop-blur-sm py-3 px-6 border-t border-(--border) shadow-lg z-20 max-w-md mx-auto">
        <button 
          onClick={handleRegister}
          disabled={!canRegister || registering || isRegistered}
          className="w-full bg-(--primary) text-black font-bold py-3 rounded-lg text-lg hover:bg-(--primary-hover) transition-colors disabled:bg-(--text-secondary)/50 disabled:cursor-not-allowed"
        >
          {registering ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Registering...
            </span>
          ) : isRegistered ? (
            'Already Registered'
          ) : (
            `Confirm & Pay RM ${entryFee.toFixed(2)}`
          )}
        </button>
      </div>
    </div>
  );
};
