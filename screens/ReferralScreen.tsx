import React, { useState } from 'react';
import { User, ReferredFriend } from '../types';
import { MOCK_REFERRED_FRIENDS } from '../constants';

interface ReferralScreenProps {
  user: User;
  onBack: () => void;
  onViewUserProfile: (userId: string) => void;
}

const CopyIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
);
const ShareIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path><polyline points="16 6 12 2 8 6"></polyline><line x1="12" y1="2" y2="15"></line></svg>
);

const ReferredFriendItem: React.FC<{ friend: ReferredFriend; onViewUserProfile: (userId: string) => void; }> = ({ friend, onViewUserProfile }) => {
    const statusColor = friend.status === 'Reward Earned' ? 'text-green-400' : 'text-[--text-secondary]';
    return (
        <button onClick={() => onViewUserProfile(friend.userId)} className="w-full flex items-center justify-between py-3 text-left hover:bg-[--surface-alt]/50 px-2 -mx-2 rounded-lg transition-colors">
            <div className="flex items-center gap-3">
                <img src={friend.avatarUrl} alt={friend.name} className="w-10 h-10 rounded-full" />
                <div>
                    <p className="font-medium text-[--text-primary]">{friend.name}</p>
                    <p className="text-sm text-gray-500">{friend.date}</p>
                </div>
            </div>
            <div className="text-right">
                <p className={`font-semibold ${statusColor}`}>{friend.status}</p>
                {friend.pointsEarned > 0 && <p className="text-sm text-[--primary]">+{friend.pointsEarned} pts</p>}
            </div>
        </button>
    );
};

export const ReferralScreen: React.FC<ReferralScreenProps> = ({ user, onBack, onViewUserProfile }) => {
    const [codeCopied, setCodeCopied] = useState(false);
    const affiliateLink = `https://ssbsports.app/join?ref=${user.referralCode}`;

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        setCodeCopied(true);
        setTimeout(() => setCodeCopied(false), 2000);
    };

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: 'Join me on SSB!',
                text: `Use my code ${user.referralCode} to sign up for SSB and get exclusive rewards!`,
                url: affiliateLink,
            }).catch(console.error);
        } else {
            navigator.clipboard.writeText(affiliateLink);
            alert('Affiliate link copied to clipboard!');
        }
    };


    return (
    <div className="text-[--text-primary] min-h-screen bg-[--background]">
      <header className="flex items-center p-4 border-b border-[--border] sticky top-0 bg-[--background]/80 backdrop-blur-lg z-10">
        <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-[--surface]">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold">Refer & Earn</h1>
      </header>
      <main className="p-6 space-y-8 pb-10">
        <div className="text-center bg-[--surface] p-6 rounded-lg border border-[--border]">
            <h2 className="text-2xl font-bold text-[--primary]">Invite Friends, Earn Points!</h2>
            <p className="text-[--text-secondary] mt-2">Share your link and earn 50 points for every friend who completes their first booking.</p>
        </div>

        <div className="bg-gradient-to-br from-[--primary] to-orange-500 rounded-xl p-6 text-black shadow-lg text-center">
            <p className="text-sm font-medium opacity-80 uppercase tracking-wider">Your Reward Points</p>
            <p className="text-5xl font-bold mt-1">{user.rewardPoints.toLocaleString()}</p>
        </div>

        <div>
            <label className="block text-sm font-medium text-[--text-secondary] mb-1">Your Referral Code</label>
            <div className="flex items-center gap-2">
                <p className="flex-grow bg-[--surface] border border-dashed border-[--border] rounded-lg p-3 font-mono text-lg text-center">{user.referralCode}</p>
                <button onClick={() => handleCopy(user.referralCode)} className="bg-[--button-secondary-bg] p-3 rounded-lg hover:bg-[--button-secondary-hover-bg] transition-colors">
                    {codeCopied ? 
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-green-400"><path d="M20 6 9 17l-5-5"/></svg>
                        : <CopyIcon className="w-6 h-6 text-[--text-primary]" />
                    }
                </button>
            </div>
        </div>
        
        <div className="w-full text-center">
            <button onClick={handleShare} className="w-full flex items-center justify-center gap-3 bg-[--primary] text-black font-bold py-3 px-4 rounded-lg shadow-md hover:bg-[--primary-hover] transition-colors duration-300">
                <ShareIcon className="w-5 h-5" />
                Share My Link
            </button>
        </div>
        
        <section>
            <h3 className="text-lg font-bold text-[--text-primary] mb-2">Referral History</h3>
            <div className="bg-[--surface] rounded-lg p-2 divide-y divide-[--border]">
                {MOCK_REFERRED_FRIENDS.length > 0 ? (
                     MOCK_REFERRED_FRIENDS.map(friend => <ReferredFriendItem key={friend.id} friend={friend} onViewUserProfile={onViewUserProfile} />)
                ) : (
                    <p className="text-center text-[--text-secondary] py-4">You haven't referred any friends yet.</p>
                )}
            </div>
        </section>

      </main>
    </div>
    );
}