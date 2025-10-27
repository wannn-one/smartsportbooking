import React from 'react';
import { Coach } from '../types';

interface CoachProfileScreenProps {
  coach: Coach;
  onBack: () => void;
  onBookSession: (coach: Coach) => void;
}

const StarIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
);

export const CoachProfileScreen: React.FC<CoachProfileScreenProps> = ({ coach, onBack, onBookSession }) => {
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
        <div className="relative h-60">
            <img src={coach.avatarUrl} alt={coach.name} className="w-full h-full object-cover object-top" />
            <div className="absolute inset-0 bg-gradient-to-t from-[--background] to-transparent"></div>
            <div className="absolute bottom-0 left-0 right-0 p-6 text-center">
                <h1 className="text-3xl font-bold text-white drop-shadow-lg">{coach.name}</h1>
                 <div className="flex items-center justify-center gap-1 mt-2">
                    <StarIcon className="w-5 h-5 text-yellow-400" />
                    <span className="text-lg font-bold text-white">{coach.rating}</span>
                    <span className="text-sm text-gray-300">({coach.reviews} reviews)</span>
                </div>
            </div>
        </div>

        <div className="p-6 space-y-6">
            {/* Specialties Section */}
            <div>
                <h2 className="text-lg font-bold text-[--text-primary] mb-3">Specialties</h2>
                <div className="flex flex-wrap gap-2">
                    {coach.specialties.map(spec => (
                        <span key={spec} className="bg-[--button-secondary-bg] text-[--text-secondary] text-sm font-medium px-3 py-1.5 rounded-full">{spec}</span>
                    ))}
                </div>
            </div>
            
             {/* About Section */}
             <div>
                <h2 className="text-lg font-bold text-[--text-primary] mb-3">About {coach.name}</h2>
                <p className="text-[--text-secondary] leading-relaxed font-light">{coach.about}</p>
             </div>
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 bg-[--surface]/80 backdrop-blur-sm py-3 px-6 border-t border-[--border] shadow-lg z-20 max-w-md mx-auto">
        <div className="flex justify-between items-center">
            <div>
                <p className="text-[--text-secondary] text-sm">Rate</p>
                <p className="text-[--text-primary] font-bold text-xl">RM {coach.hourlyRate}<span className="text-sm font-normal text-[--text-secondary]">/hour</span></p>
            </div>
            <button onClick={() => onBookSession(coach)} className="bg-[--primary] text-black font-bold py-3 px-6 rounded-xl hover:bg-[--primary-hover] transition-colors text-base shadow-lg shadow-[--primary]/20">
                Book a Session
            </button>
        </div>
      </div>
    </div>
  );
};