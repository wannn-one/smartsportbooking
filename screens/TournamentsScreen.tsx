import React, { useState } from 'react';
import { MOCK_TOURNAMENTS, MOCK_PLAYER_RANKINGS } from '../constants';
import { Tournament, TournamentStatus, Sport, PlayerRanking } from '../types';
import { BadmintonIcon } from '../components/icons/SportIcons';

interface TournamentsScreenProps {
    onRegister: (tournament: Tournament) => void;
    onViewBracket: (tournament: Tournament) => void;
    onViewResults: (tournament: Tournament) => void;
    onViewUserProfile: (userId: string) => void;
}

type ActiveTab = TournamentStatus | 'Leaderboard';

const TabButton: React.FC<{ label: string; count?: number; isActive: boolean; onClick: () => void; }> = ({ label, count, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`w-full py-3 text-sm font-semibold transition-colors focus:outline-none flex justify-center items-center gap-2 ${
            isActive ? 'border-b-2 border-[--primary] text-[--primary]' : 'text-[--text-secondary] hover:text-[--text-primary]'
        }`}
    >
        {label} 
        {count !== undefined && <span className={`text-xs px-1.5 py-0.5 rounded-full ${isActive ? 'bg-[--primary] text-black' : 'bg-[--surface-alt] text-[--text-secondary]'}`}>{count}</span>}
    </button>
);

const TournamentCard: React.FC<{ tournament: Tournament; onRegister: (tournament: Tournament) => void; onViewBracket: (tournament: Tournament) => void; onViewResults: (tournament: Tournament) => void; }> = ({ tournament, onRegister, onViewBracket, onViewResults }) => {
    const statusStyles: { [key in TournamentStatus]: string } = {
        'Registration Open': 'bg-green-500',
        'Live': 'bg-red-500 animate-pulse',
        'Completed': 'bg-gray-600',
    };

    const handleButtonClick = () => {
        switch (tournament.status) {
            case 'Registration Open':
                onRegister(tournament);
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
            case 'Registration Open': return 'Register Now';
            case 'Live': return 'View Bracket';
            case 'Completed': return 'View Results';
        }
    }


    return (
        <div className="bg-[--surface] rounded-xl overflow-hidden shadow-lg border border-[--border]">
            <img src={tournament.bannerUrl} alt={tournament.name} className="w-full h-36 object-cover" />
            <div className="p-4">
                <div className="flex justify-between items-start">
                    <h3 className="font-bold text-lg text-[--text-primary] mb-1">{tournament.name}</h3>
                    <BadmintonIcon className="w-6 h-6 text-[--primary]" />
                </div>
                <div className="flex items-center text-sm text-[--text-secondary] space-x-4 mb-3">
                    <span>📅 {tournament.date}</span>
                    <span>🏆 {tournament.prize}</span>
                </div>
                 <div className="flex items-center justify-between">
                    <div>
                        <span className="text-[--text-primary] font-semibold">{tournament.participants}</span>
                        <span className="text-[--text-secondary]"> / {tournament.maxParticipants} players</span>
                    </div>
                    <div className={`text-xs font-bold text-white px-2.5 py-1 rounded-full ${statusStyles[tournament.status]}`}>
                        {tournament.status}
                    </div>
                </div>
            </div>
             <div className="bg-[--surface-alt]/50 p-3">
                <button
                    onClick={handleButtonClick}
                    className="w-full bg-[--primary] text-black font-bold py-2.5 rounded-lg hover:bg-[--primary-hover] transition-colors"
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
    return (
        <div className="space-y-2">
            {MOCK_PLAYER_RANKINGS.map(p => (
                 <button key={p.rank} onClick={() => onViewUserProfile(p.player.id)} className={`w-full bg-[--surface] p-3 rounded-lg flex items-center space-x-4 text-left ${tierColors[p.tier]} hover:bg-[--surface-alt] transition-colors`}>
                    <span className="font-bold text-lg text-[--text-secondary] w-8 text-center">{p.rank}</span>
                    <img src={p.player.avatarUrl} alt={p.player.name} className="w-10 h-10 rounded-full" />
                    <div className="flex-grow">
                        <p className="font-bold text-[--text-primary]">{p.player.name}</p>
                        <p className="text-xs text-[--text-secondary]">{p.tier}</p>
                    </div>
                    <p className="font-bold text-[--primary]">{p.points.toLocaleString()} pts</p>
                </button>
            ))}
        </div>
    )
}

export const TournamentsScreen: React.FC<TournamentsScreenProps> = ({ onRegister, onViewBracket, onViewResults, onViewUserProfile }) => {
    const [activeTab, setActiveTab] = useState<ActiveTab>('Registration Open');
    
    const upcomingTournaments = MOCK_TOURNAMENTS.filter(t => t.status === 'Registration Open');
    const liveTournaments = MOCK_TOURNAMENTS.filter(t => t.status === 'Live');
    const completedTournaments = MOCK_TOURNAMENTS.filter(t => t.status === 'Completed');
    
    const tabs: { label: string, status: ActiveTab, count?: number, data?: Tournament[] }[] = [
        { label: 'Upcoming', status: 'Registration Open', count: upcomingTournaments.length, data: upcomingTournaments },
        { label: 'Live', status: 'Live', count: liveTournaments.length, data: liveTournaments },
        { label: 'Completed', status: 'Completed', count: completedTournaments.length, data: completedTournaments },
        { label: 'Leaderboard', status: 'Leaderboard' },
    ];

    const currentTournaments = MOCK_TOURNAMENTS.filter(t => t.status === activeTab);
    
    return (
        <div className="text-[--text-primary] min-h-screen pb-24">
            <header className="p-6 sticky top-0 bg-[--background]/80 backdrop-blur-lg z-10">
                <h1 className="text-3xl font-bold">Tournaments</h1>
            </header>
            
            <div className="flex border-b border-[--border] sticky top-[84px] bg-[--background]/80 backdrop-blur-lg z-10">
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
                {activeTab === 'Leaderboard' ? (
                    <Leaderboard onViewUserProfile={onViewUserProfile} />
                ) : currentTournaments.length > 0 ? (
                    <div className="space-y-4">
                        {currentTournaments.map(tournament => (
                            <TournamentCard 
                                key={tournament.id} 
                                tournament={tournament} 
                                onRegister={onRegister}
                                onViewBracket={onViewBracket}
                                onViewResults={onViewResults}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <p className="text-[--text-secondary]">No tournaments found in this category.</p>
                    </div>
                )}
            </main>
        </div>
    );
};