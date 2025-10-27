import React from 'react';
import { Tournament, Round, Match, PublicUser } from '../types';

interface TournamentBracketScreenProps {
  tournament: Tournament;
  onBack: () => void;
}

// A dedicated component for a player's row within a match card
const PlayerRow: React.FC<{ player: PublicUser, score?: number, isWinner?: boolean }> = ({ player, score, isWinner }) => (
    <div className={`flex items-center justify-between p-3 transition-colors ${isWinner ? 'bg-[--primary]/10' : ''}`}>
        <div className="flex items-center gap-3 min-w-0">
            <img src={player.avatarUrl} alt={player.name} className="w-8 h-8 rounded-full flex-shrink-0" />
            <span className={`text-sm truncate ${isWinner ? 'font-bold text-[--text-primary]' : 'text-[--text-secondary]'}`}>{player.name}</span>
        </div>
        {score !== undefined && (
            <span className={`font-bold text-lg ${isWinner ? 'text-[--primary]' : 'text-[--text-secondary]'}`}>
                {score}
            </span>
        )}
    </div>
);

// Redesigned MatchCard for better visual appeal and clarity
const MatchCard: React.FC<{ match: Match }> = ({ match }) => {
    const winner = match.score ? (match.score[0] > match.score[1] ? match.player1 : match.player2) : null;

    return (
        <div className="bg-[--surface] rounded-xl w-60 shadow-lg border border-[--border] overflow-hidden">
            <PlayerRow player={match.player1} score={match.score?.[0]} isWinner={winner === match.player1} />
            <div className="border-t border-[--border]"></div>
            <PlayerRow player={match.player2} score={match.score?.[1]} isWinner={winner === match.player2} />
        </div>
    );
};

// Redesigned RoundColumn to space out matches vertically
const RoundColumn: React.FC<{ round: Round }> = ({ round }) => (
    <div className="flex flex-col items-center flex-shrink-0 w-64 h-full">
        <h3 className="text-xl font-bold text-[--text-primary] tracking-wider pb-4 mb-4 w-full text-center border-b-2 border-[--border]">{round.name}</h3>
        <div className="flex flex-col justify-around items-center flex-grow w-full gap-6">
            {round.matches.map(match => <MatchCard key={match.id} match={match} />)}
        </div>
    </div>
);

export const TournamentBracketScreen: React.FC<TournamentBracketScreenProps> = ({ tournament, onBack }) => {
  return (
    <div className="text-[--text-primary] min-h-screen bg-[--background] flex flex-col">
      <header className="flex items-center p-4 border-b border-[--border] sticky top-0 bg-[--background]/80 backdrop-blur-sm z-10">
        <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-[--surface]">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
            <h1 className="text-xl font-bold">{tournament.name}</h1>
            <p className="text-sm text-red-400 font-semibold animate-pulse">● Live</p>
        </div>
      </header>

      <main className="flex-grow p-6 overflow-x-auto">
        <div className="flex items-stretch gap-8 h-full min-h-[500px]">
          {tournament.bracket?.map(round => (
            <RoundColumn key={round.name} round={round} />
          ))}
          {!tournament.bracket && (
            <div className="w-full text-center py-20 flex-grow flex items-center justify-center">
                <p className="text-[--text-secondary]">Bracket information is not yet available.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
