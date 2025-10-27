import React, { useState, useMemo } from 'react';
import { Coach } from '../types';

interface CoachBookingScreenProps {
  coach: Coach;
  onBack: () => void;
  onConfirmBooking: () => void;
}

export const CoachBookingScreen: React.FC<CoachBookingScreenProps> = ({ coach, onBack, onConfirmBooking }) => {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const availableDates = useMemo(() => {
    const dates: { date: Date, dateString: string }[] = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        const dateString = date.toISOString().split('T')[0];
        if (coach.availability[dateString] && coach.availability[dateString].length > 0) {
            dates.push({ date, dateString });
        }
    }
    if (dates.length > 0 && !selectedDate) {
      setSelectedDate(dates[0].dateString);
    }
    return dates;
  }, [coach.availability, selectedDate]);

  const handleDateSelect = (dateString: string) => {
    setSelectedDate(dateString);
    setSelectedTime(null);
  }

  return (
    <div className="text-[--text-primary] min-h-screen bg-[--background]">
      <header className="flex items-center p-4 border-b border-[--border] sticky top-0 bg-[--background]/80 backdrop-blur-lg z-10">
        <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-[--surface]">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
          <h1 className="text-xl font-bold">Book a Session</h1>
          <p className="text-sm text-[--text-secondary]">with {coach.name}</p>
        </div>
      </header>
      
      <main className="p-6 pb-28">
        <section>
          <h2 className="text-lg font-bold text-[--text-primary] mb-3">Select a Date</h2>
          <div className="flex overflow-x-auto space-x-3 pb-2 -mx-6 px-6 scrollbar-hide">
              {availableDates.map(({ date, dateString }) => (
                <button 
                  key={dateString}
                  onClick={() => handleDateSelect(dateString)}
                  className={`flex-shrink-0 text-center p-3 w-20 rounded-xl transition-colors border-2 ${selectedDate === dateString ? 'bg-[--primary]/20 border-[--primary]' : 'bg-[--surface] border-[--border] hover:border-[--text-secondary]'}`}>
                  <p className={`font-semibold text-sm ${selectedDate === dateString ? 'text-[--primary]' : 'text-[--text-secondary]'}`}>
                    {date.toLocaleDateString('en-US', { weekday: 'short' })}
                  </p>
                  <p className={`font-bold text-2xl mt-1 ${selectedDate === dateString ? 'text-[--text-primary]' : 'text-[--text-secondary]'}`}>
                    {date.getDate()}
                  </p>
                </button>
              ))}
          </div>
        </section>

        {selectedDate && (
          <section className="mt-8">
            <h2 className="text-lg font-bold text-[--text-primary] mb-3">Select a Time</h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {coach.availability[selectedDate]?.map(time => (
                <button
                  key={time}
                  onClick={() => setSelectedTime(time)}
                  className={`p-3 rounded-lg text-sm font-semibold transition-all duration-200 ${
                      selectedTime === time 
                      ? 'bg-[--primary] text-black ring-2 ring-[--primary]/50' 
                      : 'bg-[--button-secondary-bg] text-[--text-primary] hover:bg-[--button-secondary-hover-bg]'
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          </section>
        )}
      </main>

      <div className="fixed bottom-0 left-0 right-0 bg-[--surface]/80 backdrop-blur-sm py-3 px-6 border-t border-[--border] shadow-lg z-20 max-w-md mx-auto">
        <div className="flex justify-between items-center">
            <div>
                <p className="text-[--text-secondary] text-sm">Total</p>
                <p className="text-[--text-primary] font-bold text-xl">RM {coach.hourlyRate.toFixed(2)}</p>
            </div>
            <button
              onClick={onConfirmBooking}
              disabled={!selectedTime}
              className="bg-[--primary] text-black font-bold py-3 px-6 rounded-xl hover:bg-[--primary-hover] transition-colors text-base shadow-lg shadow-[--primary]/20 disabled:bg-[--text-secondary]/50 disabled:cursor-not-allowed"
            >
                Confirm Booking
            </button>
        </div>
      </div>
    </div>
  );
};