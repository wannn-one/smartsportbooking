import React, { useState } from 'react';
import { User, Reward, Voucher } from '../types';
import { MOCK_REWARDS, MOCK_MY_VOUCHERS } from '../constants';

interface RewardsScreenProps {
  user: User;
  onBack: () => void;
}

const TabButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`w-full py-2.5 text-sm font-semibold rounded-full transition-all duration-300 focus:outline-none ${
            isActive ? 'bg-[--primary] text-black' : 'text-[--text-secondary] hover:bg-[--surface-alt]/50'
        }`}
    >
        {label}
    </button>
);

const RewardCard: React.FC<{ reward: Reward; userPoints: number; onRedeem: (reward: Reward) => void; }> = ({ reward, userPoints, onRedeem }) => {
    const canAfford = userPoints >= reward.points;
    return (
        <div className="bg-[--surface] p-4 rounded-xl border border-[--border] flex items-center gap-4">
            <div className="text-4xl bg-[--surface-alt] p-3 rounded-lg">{reward.icon}</div>
            <div className="flex-1">
                <p className="font-bold text-[--text-primary]">{reward.title}</p>
                <p className="text-sm text-[--text-secondary]">{reward.description}</p>
                 <p className="text-sm font-bold text-[--primary] mt-1">{reward.points.toLocaleString()} pts</p>
            </div>
            <button
                onClick={() => onRedeem(reward)}
                disabled={!canAfford}
                className="bg-[--secondary] text-white font-bold py-2 px-4 rounded-lg text-sm hover:bg-blue-500 transition-colors disabled:bg-[--text-secondary]/50 disabled:cursor-not-allowed"
            >
                Redeem
            </button>
        </div>
    );
};

const VoucherCard: React.FC<{ voucher: Voucher; }> = ({ voucher }) => (
    <div className="bg-[--surface] p-4 rounded-xl border border-dashed border-[--primary]/50 flex items-center gap-4">
        <div className="text-4xl bg-[--surface-alt] p-3 rounded-lg">{voucher.reward.icon}</div>
        <div className="flex-1">
            <p className="font-bold text-[--text-primary]">{voucher.reward.title}</p>
            <p className="text-sm text-[--text-secondary]">Code: <span className="font-mono text-[--text-primary]/80">{voucher.code}</span></p>
            <p className="text-xs text-gray-500 mt-1">Expires: {voucher.expiryDate}</p>
        </div>
        <button className="text-xs bg-[--button-secondary-bg] text-[--text-primary] font-semibold py-1.5 px-3 rounded-full hover:bg-[--button-secondary-hover-bg]">
            Use
        </button>
    </div>
);


export const RewardsScreen: React.FC<RewardsScreenProps> = ({ user, onBack }) => {
    const [activeTab, setActiveTab] = useState<'Redeem' | 'Vouchers'>('Redeem');

    const handleRedeem = (reward: Reward) => {
        alert(`You have successfully redeemed "${reward.title}"!`);
        // In a real app, you would update user points and add to their vouchers.
    };
    
    return (
    <div className="text-[--text-primary] min-h-screen bg-[--background]">
      <header className="flex items-center p-4 border-b border-[--border] sticky top-0 bg-[--background]/80 backdrop-blur-lg z-10">
        <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-[--surface]">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold">Rewards Center</h1>
      </header>

      <main className="p-6 pb-10">
        <div className="bg-gradient-to-br from-[--primary] to-orange-400 rounded-xl p-6 text-black shadow-lg text-center mb-6">
            <p className="text-sm font-medium opacity-80 uppercase tracking-wider">Your Reward Points</p>
            <p className="text-5xl font-bold mt-1">{user.rewardPoints.toLocaleString()}</p>
        </div>

        <div className="p-1.5 bg-[--surface] rounded-full flex border border-[--border] mb-6">
            <TabButton label="Redeem Rewards" isActive={activeTab === 'Redeem'} onClick={() => setActiveTab('Redeem')} />
            <TabButton label="My Vouchers" isActive={activeTab === 'Vouchers'} onClick={() => setActiveTab('Vouchers')} />
        </div>
        
        <div className="space-y-4">
            {activeTab === 'Redeem' && MOCK_REWARDS.map(reward => (
                <RewardCard key={reward.id} reward={reward} userPoints={user.rewardPoints} onRedeem={handleRedeem} />
            ))}
            {activeTab === 'Vouchers' && (
                MOCK_MY_VOUCHERS.length > 0 ? MOCK_MY_VOUCHERS.map(voucher => (
                    <VoucherCard key={voucher.id} voucher={voucher} />
                )) : (
                    <div className="text-center py-10 bg-[--surface] rounded-xl border border-[--border]">
                        <p className="text-[--text-secondary]">You have no active vouchers.</p>
                    </div>
                )
            )}
        </div>

      </main>
    </div>
    );
}