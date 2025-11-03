
import React from 'react';
import { Page } from '../types';
import { HomeIcon, CalendarIcon, UserIcon, TrophyIcon, UsersIcon } from './icons/NavigationIcons';

interface BottomNavProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
}

const NavItem: React.FC<{
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => {
  const activeClass = isActive ? 'text-(--primary)' : 'text-(--text-secondary)';
  return (
    <button onClick={onClick} className={`flex flex-col items-center justify-center w-full pt-2 pb-1 transition-all duration-300 ${activeClass} hover:text-(--primary)`}>
      <div className={`relative flex items-center justify-center w-16 h-8 rounded-full transition-all duration-300 ${isActive ? 'bg-(--primary)/20' : ''}`}>
        {icon}
      </div>
      <span className={`text-xs mt-0.5 transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-80'}`}>{label}</span>
    </button>
  );
};

export const BottomNav: React.FC<BottomNavProps> = ({ activePage, setActivePage }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 h-20 bg-[--surface]/80 backdrop-blur-lg border-t border-[--border]/50 shadow-lg z-50">
      <div className="flex justify-around items-center h-full max-w-md mx-auto">
        <NavItem
          label="Home"
          icon={<HomeIcon className="w-6 h-6" />}
          isActive={activePage === Page.Home}
          onClick={() => setActivePage(Page.Home)}
        />
        <NavItem
          label="Bookings"
          icon={<CalendarIcon className="w-6 h-6" />}
          isActive={activePage === Page.Bookings}
          onClick={() => setActivePage(Page.Bookings)}
        />
        <NavItem
          label="Community"
          icon={<UsersIcon className="w-6 h-6" />}
          isActive={activePage === Page.Community}
          onClick={() => setActivePage(Page.Community)}
        />
        <NavItem
          label="Tournaments"
          icon={<TrophyIcon className="w-6 h-6" />}
          isActive={activePage === Page.Tournaments}
          onClick={() => setActivePage(Page.Tournaments)}
        />
        <NavItem
          label="Profile"
          icon={<UserIcon className="w-6 h-6" />}
          isActive={activePage === Page.Profile}
          onClick={() => setActivePage(Page.Profile)}
        />
      </div>
    </div>
  );
};