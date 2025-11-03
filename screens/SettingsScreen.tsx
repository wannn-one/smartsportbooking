import React, { useState } from 'react';
import { Page } from '../types';

interface SettingsScreenProps {
  onBack: () => void;
  onNavigate: (page: Page) => void;
}

const SettingsHeader: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <h2 className="text-sm font-semibold text-(--text-secondary) uppercase tracking-wider mt-8 mb-3 px-4">{children}</h2>
);

const SettingItem: React.FC<{ label: string, children?: React.ReactNode, onClick?: () => void }> = ({ label, children, onClick }) => (
    <button onClick={onClick} className="flex items-center justify-between w-full text-left p-4 bg-(--surface) hover:bg-(--surface-alt) transition-colors first:rounded-t-lg last:rounded-b-lg disabled:opacity-50 disabled:cursor-not-allowed">
        <span className="text-(--text-primary) font-medium">{label}</span>
        <div>{children}</div>
    </button>
);

const ToggleSwitch: React.FC<{ enabled: boolean, setEnabled: (enabled: boolean) => void }> = ({ enabled, setEnabled }) => (
    <button onClick={() => setEnabled(!enabled)} className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${enabled ? 'bg-(--primary)' : 'bg-(--button-secondary-bg)'}`}>
        <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
);

const ChevronRightIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-(--text-secondary)" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
);


export const SettingsScreen: React.FC<SettingsScreenProps> = ({ onBack, onNavigate }) => {
    const [pushNotifications, setPushNotifications] = useState(true);
    const [emailNotifications, setEmailNotifications] = useState(true);
    const [promotions, setPromotions] = useState(false);

  return (
    <div className="text-(--text-primary) min-h-screen bg-(--background)">
      <header className="flex items-center p-4 border-b border-(--border) sticky top-0 bg-(--background)/80 backdrop-blur-lg z-10">
        <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-(--surface)">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold">Settings</h1>
      </header>
      <main className="p-2 pb-6">
        <SettingsHeader>Account</SettingsHeader>
        <div className="bg-(--surface) rounded-lg">
            <SettingItem label="Edit Profile" onClick={() => onNavigate(Page.EditProfile)}>
                <ChevronRightIcon />
            </SettingItem>
             <div className="h-px bg-(--border)/50"></div>
            <SettingItem label="Change Password" onClick={() => onNavigate(Page.ChangePassword)}>
                <ChevronRightIcon />
            </SettingItem>
        </div>

        <SettingsHeader>Notifications</SettingsHeader>
        <div className="bg-(--surface) rounded-lg">
            <SettingItem label="Push Notifications">
                <ToggleSwitch enabled={pushNotifications} setEnabled={setPushNotifications} />
            </SettingItem>
            <div className="h-px bg-(--border)/50"></div>
            <SettingItem label="Email Notifications">
                <ToggleSwitch enabled={emailNotifications} setEnabled={setEmailNotifications} />
            </SettingItem>
            <div className="h-px bg-(--border)/50"></div>
            <SettingItem label="Promotional Offers">
                 <ToggleSwitch enabled={promotions} setEnabled={setPromotions} />
            </SettingItem>
        </div>
        
        <SettingsHeader>Legal</SettingsHeader>
        <div className="bg-(--surface) rounded-lg">
             <SettingItem label="About Us" onClick={() => onNavigate(Page.AboutUs)}>
                <ChevronRightIcon />
            </SettingItem>
             <div className="h-px bg-(--border)/50"></div>
            <SettingItem label="Terms of Service" onClick={() => onNavigate(Page.TermsOfService)}>
                <ChevronRightIcon />
            </SettingItem>
             <div className="h-px bg-(--border)/50"></div>
            <SettingItem label="Privacy Policy" onClick={() => onNavigate(Page.PrivacyPolicy)}>
                <ChevronRightIcon />
            </SettingItem>
        </div>
      </main>
    </div>
  );
};