

import React from 'react';
import { MOCK_NOTIFICATIONS } from '../constants';
import { Notification } from '../types';

interface NotificationScreenProps {
  onBack: () => void;
}

const NotificationItem: React.FC<{ notification: Notification }> = ({ notification }) => (
  <div className={`flex items-start space-x-4 p-4 border-b border-[--border] ${!notification.read ? 'bg-[--surface-alt]/50' : ''}`}>
    <div className="flex-shrink-0 mt-1">{notification.icon}</div>
    <div className="flex-grow">
      <h3 className={`font-bold ${!notification.read ? 'text-[--text-primary]' : 'text-[--text-secondary]'}`}>{notification.title}</h3>
      <p className="text-sm text-[--text-secondary]">{notification.message}</p>
      <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
    </div>
    {!notification.read && <div className="w-2.5 h-2.5 bg-[--primary] rounded-full flex-shrink-0 mt-2 self-center"></div>}
  </div>
);

export const NotificationScreen: React.FC<NotificationScreenProps> = ({ onBack }) => {
  return (
    <div className="text-[--text-primary] min-h-screen bg-[--background]">
      <header className="flex items-center p-4 border-b border-[--border] sticky top-0 bg-[--background]/80 backdrop-blur-lg z-10">
        <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-[--surface]">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold">Notifications</h1>
      </header>
      <main>
        {MOCK_NOTIFICATIONS.map(notification => (
          <NotificationItem key={notification.id} notification={notification} />
        ))}
      </main>
    </div>
  );
};