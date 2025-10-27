import React from 'react';
import { PublicUser } from '../types';

interface UserProfileScreenProps {
  user: PublicUser;
  onBack: () => void;
  onChallenge: (user: PublicUser) => void;
}

const StatBox: React.FC<{ label: string; value: string | number; }> = ({ label, value }) => (
    <div className="flex-1 text-center">
        <p className="text-sm text-[--text-secondary]">{label}</p>
        <p className="text-2xl font-bold text-[--primary]">{value}</p>
    </div>
);

export const UserProfileScreen: React.FC<UserProfileScreenProps> = ({ user, onBack, onChallenge }) => {
  return (
    <div className="text-[--text-primary] min-h-screen bg-[--background]">
      <header className="absolute top-0 left-0 right-0 z-10 p-4 flex items-center">
        <button onClick={onBack} className="mr-4 p-2 rounded-full bg-black/30 hover:bg-black/50 backdrop-blur-sm text-white">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </header>
      
      <main className="pb-24">
        {/* Header Section */}
        <div className="relative h-52">
            <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover object-top blur-sm" />
            <div className="absolute inset-0 bg-gradient-to-t from-[--background] via-[--background]/70 to-transparent"></div>
            <div className="absolute -bottom-14 left-1/2 -translate-x-1/2">
                 <div className="w-28 h-28 rounded-full bg-gradient-to-br from-[--primary] to-orange-400 p-1">
                    <img src={user.avatarUrl} alt={user.name} className="w-full h-full rounded-full object-cover border-4 border-[--background]" />
                </div>
            </div>
        </div>

        <div className="pt-20 p-6 text-center">
            <h1 className="text-3xl font-bold text-[--text-primary]">{user.name}</h1>
            <p className="text-sm text-[--text-secondary] mt-1">Joined {user.joinDate}</p>
        </div>

        <div className="px-6">
             <div className="mb-8 bg-gradient-to-r from-[--surface-alt] to-[--surface] p-4 rounded-xl flex justify-around text-center border border-[--border]">
                <StatBox label="Rank" value={`#${user.ranking}`} />
                <div className="w-px bg-[--border]"></div>
                <StatBox label="Points" value={user.points.toLocaleString()} />
                <div className="w-px bg-[--border]"></div>
                <StatBox label="Tier" value={user.tier} />
            </div>
        </div>

        <div className="px-6 space-y-6">
             <div>
                <h2 className="text-lg font-bold text-[--text-primary] mb-3">Bio</h2>
                <p className="text-[--text-secondary] leading-relaxed font-light bg-[--surface] p-4 rounded-lg border border-[--border]">{user.bio || 'This user has not set up a bio yet.'}</p>
             </div>
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 bg-[--surface]/80 backdrop-blur-sm py-3 px-6 border-t border-[--border] shadow-lg z-20 max-w-md mx-auto">
        <button 
            onClick={() => onChallenge(user)}
            className="w-full bg-[--primary] text-black font-bold py-3 px-6 rounded-xl hover:bg-[--primary-hover] transition-colors text-base shadow-lg shadow-[--primary]/20"
        >
            Challenge Player
        </button>
      </div>
    </div>
  );
};