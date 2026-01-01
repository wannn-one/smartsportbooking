import React from 'react';
import { User, Page } from '../types';
import { BellIcon } from '../components/icons/NavigationIcons';
import { Theme } from '../App';

interface ProfileScreenProps {
  user: User;
  onLogout: () => void;
  setActivePage: (page: Page) => void;
  theme: Theme;
  toggleTheme: () => void;
}

const ProfileMenuItem: React.FC<{ label: string; icon: React.ReactNode; onClick?: () => void }> = ({ label, icon, onClick }) => (
  <button onClick={onClick} className="flex items-center w-full text-left p-4 bg-(--surface) rounded-xl hover:bg-(--surface-alt) transition-colors border border-(--border)">
    <div className="p-2 bg-(--button-secondary-bg) rounded-lg">
      {icon}
    </div>
    <span className="ml-4 text-(--text-primary) font-medium">{label}</span>
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-(--text-secondary) ml-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
  </button>
);

const SunIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="12" r="5"></circle>
        <line x1="12" y1="1" x2="12" y2="3"></line>
        <line x1="12" y1="21" x2="12" y2="23"></line>
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
        <line x1="1" y1="12" x2="3" y2="12"></line>
        <line x1="21" y1="12" x2="23" y2="12"></line>
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
    </svg>
);

const MoonIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
    </svg>
);

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ user, onLogout, setActivePage, theme, toggleTheme }) => {
  return (
    <div className="text-(--text-primary) pb-24 p-6">
      <header className="relative flex flex-col items-center pt-8 pb-6">
        <button onClick={toggleTheme} className="absolute top-0 right-0 p-2 rounded-full bg-(--surface) hover:bg-(--surface-alt) transition-colors border border-(--border)">
            {theme === 'dark' ? <SunIcon className="w-6 h-6 text-yellow-400" /> : <MoonIcon className="w-6 h-6 text-gray-700" />}
        </button>
        <button onClick={() => setActivePage(Page.EditProfile)} className="relative">
            <div className="w-28 h-28 rounded-full bg-linear-to-br from-(--primary) to-orange-400 p-1">
                <img src={user.avatarUrl} alt="User Avatar" className="w-full h-full rounded-full object-cover border-4 border-(--background)" />
            </div>
        </button>
        <h1 className="text-2xl font-bold mt-4">{user.name}</h1>
        <p className="text-(--text-secondary)">{user.email}</p>
      </header>

        {/** Ranking/Points/Leaderboard temporarily hidden (not supported by DB) **/}
        {false && (
          <div className="mb-8 bg-linear-to-r from-(--surface-alt) to-(--surface) p-4 rounded-xl flex justify-around text-center border border-(--border)">
              <div className="flex-1">
                  <p className="text-sm text-(--text-secondary)">Rank</p>
                  <p className="text-2xl font-bold text-(--primary)">#{user.ranking}</p>
              </div>
              <div className="w-px bg-(--border)"></div>
              <div className="flex-1">
                  <p className="text-sm text-(--text-secondary)">Points</p>
                  <p className="text-2xl font-bold text-(--text-primary)">{user.rewardPoints.toLocaleString()}</p>
              </div>
              <div className="w-px bg-(--border)"></div>
              <button onClick={() => setActivePage(Page.Tournaments)} className="flex-1 flex flex-col items-center justify-center hover:bg-(--surface-alt)/50 rounded-lg transition-colors p-1">
                  <span className="w-6 h-6" />
                  <p className="text-xs text-(--text-secondary) mt-1">Leaderboard</p>
              </button>
          </div>
        )}
      
      <main className="space-y-3">
        <ProfileMenuItem 
            label="Booking History" 
            icon={<span className="text-xl">📅</span>} 
            onClick={() => setActivePage(Page.Bookings)}
        />
        {/**
         * Temporarily hidden (DB doesn't support these yet)
         * <div className="mb-8 bg-linear-to-r from-(--surface-alt) to-(--surface) p-4 rounded-xl flex justify-around text-center border border-(--border)">
         *   <div className="flex-1">
         *     <p className="text-sm text-(--text-secondary)">Rank</p>
         *     <p className="text-2xl font-bold text-(--primary)">#{user.ranking}</p>
         *   </div>
         *   <div className="w-px bg-(--border)"></div>
         *   <div className="flex-1">
         *     <p className="text-sm text-(--text-secondary)">Points</p>
         *     <p className="text-2xl font-bold text-(--text-primary)">{user.rewardPoints.toLocaleString()}</p>
         *   </div>
         *   <div className="w-px bg-(--border)"></div>
         *   <button onClick={() => setActivePage(Page.Tournaments)} className="flex-1 flex flex-col items-center justify-center hover:bg-(--surface-alt)/50 rounded-lg transition-colors p-1">
         *     <span className="w-6 h-6" />
         *     <p className="text-xs text-(--text-secondary) mt-1">Leaderboard</p>
         *   </button>
         * </div>
         */}
        {/**
         * Temporarily hidden (DB doesn't support these yet)
         * <ProfileMenuItem label="My Wallet" icon={<span className="text-xl">💳</span>} onClick={() => setActivePage(Page.MyWallet)} />
         * <ProfileMenuItem label="Rewards Center" icon={<GiftIcon className="w-5 h-5 text-yellow-400" />} onClick={() => setActivePage(Page.Rewards)} />
         * <ProfileMenuItem label="Refer & Earn" icon={<GiftIcon className="w-5 h-5 text-[--text-secondary]" />} onClick={() => setActivePage(Page.Referral)} />
         */}
        <ProfileMenuItem 
            label="Notifications" 
            icon={<BellIcon className="w-5 h-5 text-(--text-secondary)" />}
            onClick={() => setActivePage(Page.Notifications)}
        />
        <ProfileMenuItem 
            label="Settings" 
            icon={<span className="text-xl">⚙️</span>} 
            onClick={() => setActivePage(Page.Settings)}
        />
        <ProfileMenuItem 
            label="Help Center" 
            icon={<span className="text-xl">❓</span>} 
            onClick={() => setActivePage(Page.HelpCenter)}
        />
        {user.role === 'ADMIN' && (
          <ProfileMenuItem 
              label="Admin Dashboard" 
              icon={<span className="text-xl">🛡️</span>} 
              onClick={() => setActivePage(Page.AdminDashboard)}
          />
        )}
      </main>

      <div className="mt-12">
        <button 
          onClick={onLogout}
          className="w-full bg-red-600/20 border border-red-500/50 text-red-400 font-bold py-3 rounded-xl hover:bg-red-600/40 transition-colors"
        >
          Logout
        </button>
      </div>
    </div>
  );
};