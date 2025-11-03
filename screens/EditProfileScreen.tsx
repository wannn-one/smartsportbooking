import React, { useState, useEffect } from 'react';
import { User } from '../types';

interface EditProfileScreenProps {
  user: User;
  onBack: () => void;
  onSave: (updatedUser: User) => void;
}

export const EditProfileScreen: React.FC<EditProfileScreenProps> = ({ user, onBack, onSave }) => {
  const [name, setName] = useState(user.name);
  const [hasChanged, setHasChanged] = useState(false);

  useEffect(() => {
    setHasChanged(name !== user.name);
  }, [name, user.name]);

  const handleSave = () => {
    if (hasChanged) {
      onSave({ ...user, name });
    }
  };

  return (
    <div className="text-(--text-primary) min-h-screen bg-(--background)">
      <header className="flex items-center justify-between p-4 border-b border-(--border) sticky top-0 bg-(--background)/80 backdrop-blur-lg z-10">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-(--surface)">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold">Edit Profile</h1>
        <button 
          onClick={handleSave}
          disabled={!hasChanged}
          className="font-semibold text-(--primary) disabled:text-(--text-secondary)/50 transition-colors px-2"
        >
          Save
        </button>
      </header>

      <main className="p-6 space-y-8">
        <div className="flex flex-col items-center">
          <div className="relative">
            <img src={user.avatarUrl} alt="User Avatar" className="w-28 h-28 rounded-full border-4 border-(--border)" />
            <button className="absolute bottom-0 right-0 bg-(--primary) text-black p-2 rounded-full hover:bg-(--primary-hover)">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
              </svg>
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-(--text-secondary) mb-1">Full Name</label>
            <input
              type="text"
              id="fullName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-(--surface) border-(--border) text-(--text-primary) rounded-lg p-3 focus:ring-2 focus:ring-(--primary) focus:border-(--primary) border"
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-(--text-secondary) mb-1">Email Address</label>
            <input
              type="email"
              id="email"
              value={user.email}
              readOnly
              className="w-full bg-(--surface-alt) border-(--border) text-(--text-secondary) rounded-lg p-3 cursor-not-allowed border"
            />
          </div>
        </div>
      </main>
    </div>
  );
};