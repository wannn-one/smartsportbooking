import React, { useState, useEffect } from 'react';
import { Tournament } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface TournamentRegistrationDetailScreenProps {
  tournament: Tournament;
  onBack: () => void;
}

interface RegistrationData {
  id: string;
  registration_date: string;
  payment_status: string;
  tournament_name: string;
  entry_fee: number;
  prize_pool: number;
  start_date: string;
  end_date: string;
  location_name?: string;
}

const InfoRow: React.FC<{ label: string; value: string | React.ReactNode }> = ({ label, value }) => (
  <div className="flex justify-between items-center py-2">
    <span className="text-(--text-secondary)">{label}</span>
    <span className="text-(--text-primary) font-semibold text-right">{value}</span>
  </div>
);

export const TournamentRegistrationDetailScreen: React.FC<TournamentRegistrationDetailScreenProps> = ({ 
  tournament, 
  onBack 
}) => {
  const { user: authUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [registrationData, setRegistrationData] = useState<RegistrationData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRegistrationDetail();
  }, [tournament.id, authUser?.id]);

  const fetchRegistrationDetail = async () => {
    if (!authUser || !tournament.id) return;

    try {
      setLoading(true);
      setError(null);

      // Fetch registration with tournament details
      const { data: registration, error: regError } = await supabase
        .from('tournament_registrations')
        .select(`
          id,
          registration_date,
          payment_status,
          tournaments (
            name,
            entry_fee,
            prize_pool,
            start_date,
            end_date,
            locations (
              name
            )
          )
        `)
        .eq('tournament_id', tournament.id)
        .eq('user_id', authUser.id)
        .single();

      if (regError) {
        console.error('Error fetching registration:', regError);
        setError('Failed to load registration details');
        return;
      }

      if (registration && registration.tournaments) {
        const tournamentData = registration.tournaments as any;
        setRegistrationData({
          id: registration.id,
          registration_date: registration.registration_date,
          payment_status: registration.payment_status,
          tournament_name: tournamentData.name,
          entry_fee: parseFloat(tournamentData.entry_fee) || 0,
          prize_pool: parseFloat(tournamentData.prize_pool) || 0,
          start_date: tournamentData.start_date,
          end_date: tournamentData.end_date,
          location_name: tournamentData.locations?.name,
        });
      }
    } catch (err) {
      console.error('Error in fetchRegistrationDetail:', err);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const formatDateTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPaymentStatusColor = (status: string): string => {
    switch (status.toUpperCase()) {
      case 'PAID':
        return 'text-green-400';
      case 'PENDING':
        return 'text-yellow-400';
      case 'REFUNDED':
        return 'text-red-400';
      default:
        return 'text-(--text-secondary)';
    }
  };

  if (loading) {
    return (
      <div className="text-(--text-primary) min-h-screen bg-(--background) flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-(--primary) mx-auto mb-4"></div>
          <p className="text-(--text-secondary)">Loading registration details...</p>
        </div>
      </div>
    );
  }

  if (error || !registrationData) {
    return (
      <div className="text-(--text-primary) min-h-screen bg-(--background)">
        <header className="flex items-center p-4 border-b border-(--border) sticky top-0 bg-(--background)/80 backdrop-blur-lg z-10">
          <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-(--surface)">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-xl font-bold">Registration Details</h1>
        </header>
        <main className="p-6">
          <div className="text-center py-20">
            <p className="text-red-400 mb-4">{error || 'Registration not found'}</p>
            <button
              onClick={onBack}
              className="px-4 py-2 bg-(--primary) text-black font-bold rounded-lg hover:bg-(--primary-hover) transition-colors"
            >
              Go Back
            </button>
          </div>
        </main>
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
        <h1 className="text-xl font-bold">Registration Details</h1>
      </header>

      <main className="p-6 pb-24">
        <div className="space-y-6">
          <img src={tournament.bannerUrl} alt={tournament.name} className="w-full h-40 object-cover rounded-lg" />

          <div>
            <h2 className="text-2xl font-bold text-(--text-primary)">{registrationData.tournament_name}</h2>
            <p className="text-(--text-secondary)">{formatDate(registrationData.start_date)}</p>
          </div>

          <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
            <div className="flex items-center gap-2 text-green-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="font-semibold">Successfully Registered</span>
            </div>
          </div>

          <div className="bg-(--surface) rounded-lg p-4 border border-(--border)">
            <h3 className="text-lg font-bold text-(--text-primary) mb-3">Registration Information</h3>
            <div className="space-y-2">
              <InfoRow label="Registration ID" value={`#${registrationData.id.substring(0, 8).toUpperCase()}`} />
              <InfoRow label="Registration Date" value={formatDateTime(registrationData.registration_date)} />
              <InfoRow 
                label="Payment Status" 
                value={
                  <span className={getPaymentStatusColor(registrationData.payment_status)}>
                    {registrationData.payment_status}
                  </span>
                } 
              />
              <InfoRow label="Entry Fee" value={`RM ${registrationData.entry_fee.toFixed(2)}`} />
            </div>
          </div>

          <div className="bg-(--surface) rounded-lg p-4 border border-(--border)">
            <h3 className="text-lg font-bold text-(--text-primary) mb-3">Tournament Details</h3>
            <div className="space-y-2">
              <InfoRow label="Tournament Date" value={formatDate(registrationData.start_date)} />
              {registrationData.location_name && (
                <InfoRow label="Venue" value={registrationData.location_name} />
              )}
              <InfoRow label="Prize Pool" value={`RM ${registrationData.prize_pool.toFixed(2)}`} />
            </div>
          </div>

          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-400 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <p className="text-yellow-400 font-semibold text-sm mb-1">Important Notice</p>
                <p className="text-(--text-secondary) text-sm">
                  Please arrive 30 minutes before the tournament starts. Your registration will be confirmed at the venue.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

