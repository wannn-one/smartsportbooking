import React, { useRef, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase'; // Pastikan path ini benar
import { Tournament, Round, Match, PublicUser } from '../types'; // Pastikan tipe Round dan Match sesuai

interface TournamentBracketScreenProps {
  tournament: Tournament;
  onBack: () => void;
}

// A dedicated component for a player's row within a match card
const PlayerRow: React.FC<{ player?: PublicUser, score?: number, isWinner?: boolean }> = ({ player, score, isWinner }) => (
    <div className={`flex items-center justify-between p-3 transition-colors ${isWinner ? 'bg-green-500/10' : ''}`}>
        <div className="flex items-center gap-3 min-w-0">
            {player ? (
                <>
                    <img src={player.avatarUrl} alt={player.name} className="w-8 h-8 rounded-full shrink-0" />
                    <span className={`text-sm truncate ${isWinner ? 'font-bold text-text-primary' : 'text-text-secondary'}`}>{player.name}</span>
                </>
            ) : (
                <span className="text-sm text-text-disabled italic">TBD</span>
            )}
        </div>
        {score !== undefined && (
            <span className={`font-bold text-lg ${isWinner ? 'text-primary' : 'text-text-secondary'}`}>
                {score} 
            </span>
        )}
    </div>
);

// Redesigned MatchCard for better visual appeal and clarity
const MatchCard: React.FC<{ match: Match, matchId: string }> = ({ match, matchId }) => {
    // Logika untuk menentukan pemenang berdasarkan skor badminton (best of 3)
    // Ini adalah contoh sederhana, Anda mungkin perlu menyesuaikannya
    const getPlayerScore = (player: 'player1' | 'player2') => {
        if (!match.scores?.sets) return 0;
        return match.scores.sets.reduce((acc: number, set: any) => {
            if (set[player] > set[player === 'player1' ? 'player2' : 'player1']) {
                return acc + 1;
            }
            return acc;
        }, 0);
    };
    const player1SetWins = getPlayerScore('player1');
    const player2SetWins = getPlayerScore('player2');

    return (
        <div id={matchId} className="bg-surface rounded-xl w-60 shadow-lg border border-border overflow-hidden">
            <PlayerRow player={match.player1} score={player1SetWins} isWinner={match.winner_id === match.player1?.id} />
            <div className="border-t border-border"></div>
            <PlayerRow player={match.player2} score={player2SetWins} isWinner={match.winner_id === match.player2?.id} />
        </div>
    );
};

// Redesigned RoundColumn to space out matches vertically
const RoundColumn: React.FC<{ round: Round, roundIndex: number }> = ({ round, roundIndex }) => (
    <div className="flex flex-col items-center shrink-0 w-64 h-full">
        <h3 className="text-xl font-bold text-text-primary tracking-wider pb-4 mb-4 w-full text-center border-b-2 border-border">{round.name}</h3>
        <div className="flex flex-col justify-around items-center grow w-full gap-6">
            {round.matches.map((match, matchIndex) => (
                <MatchCard key={match.id} match={match} matchId={`r${roundIndex}-m${matchIndex}`} />
            ))}
        </div>
    </div>
);

const BracketLine: React.FC<{ from: string, to: string, containerRef: React.RefObject<HTMLDivElement> }> = ({ from, to, containerRef }) => {
    const [path, setPath] = useState<string | null>(null);

    useEffect(() => {
        const fromEl = document.getElementById(from);
        const toEl = document.getElementById(to);
        const container = containerRef.current;

        if (fromEl && toEl && container) {
            const containerRect = container.getBoundingClientRect();
            const fromRect = fromEl.getBoundingClientRect();
            const toRect = toEl.getBoundingClientRect();

            const startX = fromRect.right - containerRect.left;
            const startY = fromRect.top + fromRect.height / 2 - containerRect.top;
            const endX = toRect.left - containerRect.left;
            const endY = toRect.top + toRect.height / 2 - containerRect.top;
            
            const midX = startX + (endX - startX) / 2;

            setPath(`M ${startX},${startY} C ${midX},${startY} ${midX},${endY} ${endX},${endY}`);
        }
    }, [from, to, containerRef]);

    if (!path) return null;

    return (
        <svg className="absolute top-0 left-0 w-full h-full" style={{ pointerEvents: 'none' }}>
            <path d={path} stroke="var(--border)" strokeWidth="2" fill="none" />
        </svg>
    );
};


export const TournamentBracketScreen: React.FC<TournamentBracketScreenProps> = ({ tournament, onBack }) => {
  const bracketContainerRef = useRef<HTMLDivElement>(null);
  const [bracket, setBracket] = useState<Round[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lines, setLines] = useState<{ from: string, to: string }[]>([]);

  useEffect(() => {
    // Definisikan fetchBracket di dalam useEffect atau di luar komponen
    // agar bisa diakses di dalam useEffect tanpa menjadi dependency.
    const fetchBracket = async () => { 
      if (!tournament.id) return;

      setLoading(true);
      setError(null);

      const { data, error } = await supabase.rpc('get_tournament_bracket_details', {
        p_tournament_id: tournament.id,
      });

      if (error) {
        console.error('Error fetching bracket:', error);
        setError('Failed to load tournament bracket.');
      } else {
        // Selalu ambil rounds_config terbaru dari tabel tournaments
        // Ini penting karena prop 'tournament' mungkin tidak selalu memiliki rounds_config yang lengkap
        const { data: currentTournamentData, error: tournamentError } = await supabase
          .from('tournaments')
          .select('rounds_config')
          .eq('id', tournament.id)
          .single();

        if (tournamentError) {
          console.error('Error fetching tournament rounds_config:', tournamentError);
          setError('Failed to load tournament configuration.');
          setLoading(false);
          return;
        }

        const roundsConfig = currentTournamentData?.rounds_config;

        if (data && data.length > 0) {
          // Jika ada data pertandingan aktual, gunakan itu
          setBracket(data);
        } else if (roundsConfig && roundsConfig.length > 0) {
          // Jika tidak ada data pertandingan aktual, tetapi rounds_config tersedia,
          // buat struktur bagan kosong berdasarkan rounds_config tersebut.
          const totalRounds = roundsConfig.length;
          const emptyBracket: Round[] = roundsConfig.map((roundConfig: any) => {
            const matchesInRound = Math.pow(2, totalRounds - roundConfig.round);
            return {
              name: roundConfig.name || `Round ${roundConfig.round}`,
              matches: Array.from({ length: matchesInRound }, (_, i) => ({ id: `empty-${roundConfig.round}-${i}` })),
            };
          });
          setBracket(emptyBracket);
        } else {
          // Jika tidak ada data pertandingan aktual DAN rounds_config juga tidak ada/kosong,
          // maka kita benar-benar tidak memiliki informasi untuk ditampilkan.
          // Dalam kasus ini, set bracket ke null, yang akan memicu pesan "Bracket information is not yet available".
          // Ini adalah skenario terakhir jika turnamen belum memiliki struktur bagan sama sekali.
          setBracket(null);
        }

      }
      setLoading(false);
    };

    fetchBracket();
  }, [tournament.id]); // Dependency tetap tournament.id
  
  useEffect(() => {
    if (bracket) {
        const newLines: { from: string, to: string }[] = [];
        bracket.forEach((round, roundIndex) => {
            if (roundIndex < bracket.length - 1) {
                round.matches.forEach((match, matchIndex) => {
                    // Cari match berikutnya berdasarkan next_match_id
                    const nextRound = bracket[roundIndex + 1];
                    const nextMatch = nextRound?.matches.find(m => m.id === match.next_match_id);
                    if (nextMatch) {
                        const nextMatchIndex = nextRound.matches.indexOf(nextMatch);
                        newLines.push({ from: `r${roundIndex}-m${matchIndex}`, to: `r${roundIndex + 1}-m${nextMatchIndex}` });
                    }
                });
            }
        });
        setLines(newLines);
    }
  }, [bracket]);

  return (
    <div className="text-text-primary min-h-screen bg-background flex flex-col">
      <header className="flex items-center p-4 border-b border-border sticky top-0 bg-background/80 backdrop-blur-sm z-10">
        <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-surface">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
            <h1 className="text-xl font-bold">{tournament.name}</h1>
            <p className="text-sm text-red-400 font-semibold animate-pulse">● Live</p>
        </div>
      </header>

      <main className="grow p-6 overflow-x-auto">
        <div className="relative flex items-stretch gap-8 h-full min-h-[500px]" ref={bracketContainerRef}>
          {loading && (
            <div className="w-full text-center py-20 grow flex items-center justify-center">
                <p className="text-text-secondary">Loading bracket...</p>
            </div>
          )}
          {error && (
            <div className="w-full text-center py-20 grow flex items-center justify-center">
                <p className="text-red-500">{error}</p>
            </div>
          )}
          {!loading && !error && bracket?.map((round, index) => (
            <RoundColumn key={round.name} round={round} roundIndex={index} />
          ))}
          {!loading && lines.map((line, index) => (
            <BracketLine key={index} from={line.from} to={line.to} containerRef={bracketContainerRef} />
          ))}
          {!loading && !error && !bracket && (
            <div className="w-full text-center py-20 grow flex items-center justify-center">
                <p className="text-text-secondary">Bracket information is not yet available.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
