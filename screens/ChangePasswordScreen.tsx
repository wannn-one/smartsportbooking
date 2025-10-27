import React, { useState, useEffect } from 'react';

interface ChangePasswordScreenProps {
  onBack: () => void;
}

const InputField: React.FC<{ label: string, id: string, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }> = ({ label, id, value, onChange }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-[--text-secondary] mb-1">{label}</label>
        <input
            type="password"
            id={id}
            value={value}
            onChange={onChange}
            className="w-full bg-[--surface] border border-[--border] text-[--text-primary] rounded-lg p-3 focus:ring-2 focus:ring-[--primary] focus:border-[--primary]"
        />
    </div>
);

export const ChangePasswordScreen: React.FC<ChangePasswordScreenProps> = ({ onBack }) => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [canSave, setCanSave] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (newPassword && confirmPassword && newPassword !== confirmPassword) {
            setError('New passwords do not match.');
        } else {
            setError('');
        }

        setCanSave(
            currentPassword.length > 0 &&
            newPassword.length >= 8 &&
            confirmPassword.length > 0 &&
            newPassword === confirmPassword
        );
    }, [currentPassword, newPassword, confirmPassword]);

    const handleSaveChanges = () => {
        if (!canSave) return;
        // Here you would typically call an API
        alert('Password changed successfully!');
        onBack();
    };

    return (
        <div className="text-[--text-primary] min-h-screen bg-[--background]">
            <header className="flex items-center p-4 border-b border-[--border] sticky top-0 bg-[--background]/80 backdrop-blur-lg z-10">
                <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-[--surface]">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <h1 className="text-xl font-bold">Change Password</h1>
            </header>

            <main className="p-6 space-y-6">
                <InputField label="Current Password" id="currentPassword" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                <InputField label="New Password" id="newPassword" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                <InputField label="Confirm New Password" id="confirmPassword" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                
                {newPassword.length > 0 && newPassword.length < 8 && <p className="text-xs text-red-400">Password must be at least 8 characters long.</p>}
                {error && <p className="text-sm text-red-400">{error}</p>}
                
                <button
                    onClick={handleSaveChanges}
                    disabled={!canSave}
                    className="w-full bg-[--primary] text-black font-bold py-3 rounded-lg text-lg hover:bg-[--primary-hover] transition-colors disabled:bg-[--text-secondary]/50 disabled:cursor-not-allowed mt-4"
                >
                    Save Changes
                </button>
            </main>
        </div>
    );
};