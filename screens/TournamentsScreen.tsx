import React, { useState, useEffect } from 'react';
import { MOCK_PLAYER_RANKINGS } from '../constants';
import { Tournament, TournamentStatus, Sport, PlayerRanking } from '../types';
import { BadmintonIcon } from '../components/icons/SportIcons';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface TournamentsScreenProps {
    onRegister: (tournament: Tournament) => void;
    onViewBracket: (tournament: Tournament) => void;
    onViewResults: (tournament: Tournament) => void;
    onViewUserProfile: (userId: string) => void;
    onViewRegistration: (tournament: Tournament) => void;
}

type ActiveTab = TournamentStatus | 'Leaderboard';

// Helper function to map DB status to UI status
const mapDbStatusToUiStatus = (dbStatus: string): TournamentStatus => {
    switch (dbStatus) {
        case 'REGISTRATION_OPEN':
            return 'Registration Open';
        case 'LIVE':
            return 'Live';
        case 'COMPLETED':
            return 'Completed';
        default:
            return 'Registration Open';
    }
};

// Helper function to format date
const formatDate = (startDate: string, endDate: string): string => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (startDate === endDate) {
        return start.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
    
    const startMonth = start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const endMonth = end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    return `${startMonth} - ${endMonth}`;
};

// Helper function to format prize
const formatPrize = (prizePool: number | null): string => {
    if (!prizePool || prizePool === 0) {
        return 'Gear & Vouchers';
    }
    return `RM ${prizePool.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
};

const TabButton: React.FC<{ label: string; count?: number; isActive: boolean; onClick: () => void; }> = ({ label, count, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`w-full py-3 text-sm font-semibold transition-colors focus:outline-none flex justify-center items-center gap-2 ${
            isActive ? 'border-b-2 border-(--primary) text-(--primary)' : 'text-(--text-secondary) hover:text-(--text-primary)'
        }`}
    >
        {label} 
        {count !== undefined && <span className={`text-xs px-1.5 py-0.5 rounded-full ${isActive ? 'bg-(--primary) text-black' : 'bg-(--surface-alt) text-(--text-secondary)'}`}>{count}</span>}
    </button>
);

const TournamentCard: React.FC<{ tournament: Tournament; isRegistered: boolean; onRegister: (tournament: Tournament) => void; onViewBracket: (tournament: Tournament) => void; onViewResults: (tournament: Tournament) => void; onViewRegistration: (tournament: Tournament) => void; }> = ({ tournament, isRegistered, onRegister, onViewBracket, onViewResults, onViewRegistration }) => {
    const statusStyles: { [key in TournamentStatus]: string } = {
        'Registration Open': 'bg-green-500',
        'Live': 'bg-red-500 animate-pulse',
        'Completed': 'bg-gray-600',
    };

    const handleButtonClick = () => {
        switch (tournament.status) {
            case 'Registration Open':
                if (isRegistered) {
                    onViewRegistration(tournament);
                } else {
                    onRegister(tournament);
                }
                break;
            case 'Live':
                onViewBracket(tournament);
                break;
            case 'Completed':
                onViewResults(tournament);
                break;
        }
    };
    
    const getButtonText = () => {
        switch (tournament.status) {
            case 'Registration Open': 
                return isRegistered ? 'View Registration' : 'Register Now';
            case 'Live': return 'View Bracket';
            case 'Completed': return 'View Results';
        }
    }

    return (
        <div className="bg-(--surface) rounded-xl overflow-hidden shadow-lg border border-(--border)">
            <img src={tournament.bannerUrl} alt={tournament.name} className="w-full h-36 object-cover" />
            <div className="p-4">
                <div className="flex justify-between items-start">
                    <h3 className="font-bold text-lg text-(--text-primary) mb-1">{tournament.name}</h3>
                    <BadmintonIcon className="w-6 h-6 text-(--primary)" />
                </div>
                <div className="flex items-center text-sm text-(--text-secondary) space-x-4 mb-3">
                    <span>📅 {tournament.date}</span>
                    <span>🏆 {tournament.prize}</span>
                </div>
                 <div className="flex items-center justify-between">
                    <div>
                        <span className="text-(--text-primary) font-semibold">{tournament.participants}</span>
                        <span className="text-(--text-secondary)"> / {tournament.maxParticipants} players</span>
                    </div>
                    <div className={`text-xs font-bold text-white px-2.5 py-1 rounded-full ${statusStyles[tournament.status]}`}>
                        {tournament.status}
                    </div>
                </div>
            </div>
            <div className="bg-(--surface-alt)/50 p-3">
                <button
                    onClick={handleButtonClick}
                    className="w-full bg-(--primary) text-black font-bold py-2.5 rounded-lg hover:bg-(--primary-hover) transition-colors"
                >
                    {getButtonText()}
                </button>
            </div>
        </div>
    );
};

const tierColors: { [key in PlayerRanking['tier']]: string } = {
    'Platinum': 'border-l-4 border-purple-400',
    'Gold': 'border-l-4 border-yellow-400',
    'Silver': 'border-l-4 border-gray-400',
    'Bronze': 'border-l-4 border-orange-400',
};

const Leaderboard: React.FC<{ onViewUserProfile: (userId: string) => void }> = ({ onViewUserProfile }) => {
    const [rankings, setRankings] = useState<PlayerRanking[]>([]);
    const [loading, setLoading] = useState(true);
    const [limit, setLimit] = useState<number>(10);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            setLoading(true);
            try {
                const { data, error } = await supabase.rpc('get_leaderboard', { limit_count: limit });
                
                if (error) {
                    console.error('Error fetching leaderboard:', error);
                    // Fallback to mock data if RPC fails (e.g. function not created yet)
                    setRankings(MOCK_PLAYER_RANKINGS.slice(0, limit));
                } else if (data) {
                    const mappedRankings: PlayerRanking[] = data.map((item: any) => ({
                        rank: Number(item.rank),
                        player: {
                            id: item.user_id,
                            name: item.full_name || 'Unknown User',
                            avatarUrl: item.avatar_url || 'https://picsum.photos/seed/user/200',
                        },
                        points: item.points,
                        tier: item.tier as 'Bronze' | 'Silver' | 'Gold' | 'Platinum',
                    }));
                    setRankings(mappedRankings);
                }
            } catch (err) {
                console.error('Unexpected error fetching leaderboard:', err);
                setRankings(MOCK_PLAYER_RANKINGS.slice(0, limit));
            } finally {
                setLoading(false);
            }
        };

        fetchLeaderboard();
    }, [limit]);

    return (
        <div className="space-y-4">
            <div className="flex space-x-2 overflow-x-auto pb-2">
                {[5, 10, 30].map((l) => (
                    <button
                        key={l}
                        onClick={() => setLimit(l)}
                        className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                            limit === l 
                                ? 'bg-(--primary) text-black' 
                                : 'bg-(--surface-alt) text-(--text-secondary) hover:bg-(--surface-alt)/80'
                        }`}
                    >
                        Top {l}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="flex justify-center py-10">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-(--primary)"></div>
                </div>
            ) : (
                <div className="space-y-2">
                    {rankings.map(p => (
                        <button key={p.rank} onClick={() => onViewUserProfile(p.player.id)} className={`w-full bg-[--surface] p-3 rounded-lg flex items-center space-x-4 text-left ${tierColors[p.tier] || 'border-l-4 border-gray-400'} hover:bg-[--surface-alt] transition-colors`}>
                            <span className="font-bold text-lg text-[--text-secondary] w-8 text-center">{p.rank}</span>
                            <img src={p.player.avatarUrl} alt={p.player.name} className="w-10 h-10 rounded-full object-cover" />
                            <div className="grow">
                                <p className="font-bold text-[--text-primary]">{p.player.name}</p>
                                <p className="text-xs text-[--text-secondary]">{p.tier}</p>
                            </div>
                            <p className="font-bold text-[--primary]">{p.points.toLocaleString()} pts</p>
                        </button>
                    ))}
                    {rankings.length === 0 && (
                        <div className="text-center py-10 text-[--text-secondary]">
                            No rankings available yet.
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export const TournamentsScreen: React.FC<TournamentsScreenProps> = ({ onRegister, onViewBracket, onViewResults, onViewUserProfile, onViewRegistration }) => {
    const { user: authUser } = useAuth();
    const [activeTab, setActiveTab] = useState<ActiveTab>('Registration Open');
    const [tournaments, setTournaments] = useState<Tournament[]>([]);
    const [registeredTournamentIds, setRegisteredTournamentIds] = useState<Set<string>>(new Set());
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchTournaments();
    }, []);

    useEffect(() => {
        if (authUser && tournaments.length > 0) {
            fetchRegistrationStatus();
        }
    }, [authUser, tournaments]);

    const fetchTournaments = async () => {
        try {
            setLoading(true);
            setError(null);

            const { data, error: fetchError } = await supabase
                .from('tournaments')
                .select('*')
                .order('start_date', { ascending: true });

            if (fetchError) {
                console.error('Error fetching tournaments:', fetchError);
                setError('Failed to load tournaments');
                return;
            }

            if (data) {
                const mappedTournaments: Tournament[] = data.map((t: any) => ({
                    id: t.id,
                    name: t.name,
                    sport: t.sport_type as Sport,
                    date: formatDate(t.start_date, t.end_date),
                    prize: formatPrize(t.prize_pool),
                    participants: t.current_participants || 0,
                    maxParticipants: t.max_participants,
                    status: mapDbStatusToUiStatus(t.status),
                    bannerUrl: t.banner_url || 'https://picsum.photos/seed/tournament/800/400',
                    entryFee: parseFloat(t.entry_fee) || 0,
                }));

                setTournaments(mappedTournaments);
            }
        } catch (err) {
            console.error('Error in fetchTournaments:', err);
            setError('An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    };

    const fetchRegistrationStatus = async () => {
        if (!authUser || tournaments.length === 0) return;

        try {
            const tournamentIds = tournaments.map(t => t.id);
            const { data, error } = await supabase
                .from('tournament_registrations')
                .select('tournament_id')
                .eq('user_id', authUser.id)
                .in('tournament_id', tournamentIds);

            if (error) {
                console.error('Error fetching registration status:', error);
                return;
            }

            if (data) {
                const registeredIds = new Set(data.map(r => r.tournament_id));
                setRegisteredTournamentIds(registeredIds);
            }
        } catch (err) {
            console.error('Error in fetchRegistrationStatus:', err);
        }
    };

    const upcomingTournaments = tournaments.filter(t => t.status === 'Registration Open');
    const liveTournaments = tournaments.filter(t => t.status === 'Live');
    const completedTournaments = tournaments.filter(t => t.status === 'Completed');
    
    const tabs: { label: string, status: ActiveTab, count?: number, data?: Tournament[] }[] = [
        { label: 'Upcoming', status: 'Registration Open', count: upcomingTournaments.length, data: upcomingTournaments },
        { label: 'Live', status: 'Live', count: liveTournaments.length, data: liveTournaments },
        { label: 'Completed', status: 'Completed', count: completedTournaments.length, data: completedTournaments },
        { label: 'Leaderboard', status: 'Leaderboard' },
    ];

    const currentTournaments = tournaments.filter(t => t.status === activeTab);
    
    return (
        <div className="text-(--text-primary) min-h-screen pb-24">
            <header className="p-6 sticky top-0 bg-(--background)/80 backdrop-blur-lg z-10">
                <h1 className="text-3xl font-bold">Tournaments</h1>
            </header>
            
            <div className="flex border-b border-(--border) sticky top-[84px] bg-(--background)/80 backdrop-blur-lg z-10">
                {tabs.map(tab => (
                    <TabButton 
                        key={tab.label}
                        label={tab.label} 
                        count={tab.count}
                        isActive={activeTab === tab.status} 
                        onClick={() => setActiveTab(tab.status)} 
                    />
                ))}
            </div>

            <main className="p-6">
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-(--primary) mx-auto mb-4"></div>
                            <p className="text-(--text-secondary)">Loading tournaments...</p>
                        </div>
                    </div>
                ) : error ? (
                    <div className="text-center py-20">
                        <p className="text-red-400 mb-4">{error}</p>
                        <button
                            onClick={fetchTournaments}
                            className="px-4 py-2 bg-(--primary) text-black font-bold rounded-lg hover:bg-(--primary-hover) transition-colors"
                        >
                            Retry
                        </button>
                    </div>
                ) : activeTab === 'Leaderboard' ? (
                    <Leaderboard onViewUserProfile={onViewUserProfile} />
                ) : currentTournaments.length > 0 ? (
                    <div className="space-y-4">
                        {currentTournaments.map(tournament => (
                            <TournamentCard 
                                key={tournament.id} 
                                tournament={tournament}
                                isRegistered={registeredTournamentIds.has(tournament.id)}
                                onRegister={onRegister}
                                onViewBracket={onViewBracket}
                                onViewResults={onViewResults}
                                onViewRegistration={onViewRegistration}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <p className="text-(--text-secondary)">No tournaments found in this category.</p>
                    </div>
                )}
            </main>
        </div>
    );
};
