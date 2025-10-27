import React from 'react';
import { Booking, Sport } from '../types';

interface BookingTicketScreenProps {
  booking: Booking;
  onBack: () => void;
}

const QRCodePlaceholder: React.FC<{ className?: string }> = ({ className }) => (
    <div className={`aspect-square bg-white p-3 rounded-xl shadow-md ${className}`}>
        <svg viewBox="0 0 250 250" className="w-full h-full">
            <rect x="25" y="25" width="50" height="50" fill="black" />
            <rect x="35" y="35" width="30" height="30" fill="white" />
            <rect x="40" y="40" width="20" height="20" fill="black" />

            <rect x="175" y="25" width="50" height="50" fill="black" />
            <rect x="185" y="35" width="30" height="30" fill="white" />
            <rect x="190" y="40" width="20" height="20" fill="black" />

            <rect x="25" y="175" width="50" height="50" fill="black" />
            <rect x="35" y="185" width="30" height="30" fill="white" />
            <rect x="40" y="190" width="20" height="20" fill="black" />

            <rect x="90" y="90" width="10" height="10" fill="black" />
            <rect x="110" y="50" width="10" height="10" fill="black" />
            <rect x="130" y="70" width="10" height="10" fill="black" />
            <rect x="150" y="30" width="10" height="10" fill="black" />
            <rect x="100" y="120" width="30" height="10" fill="black" />
            <rect x="80" y="150" width="10" height="40" fill="black" />
            <rect x="120" y="140" width="50" height="10" fill="black" />
            <rect x="180" y="100" width="10" height="70" fill="black" />
            <rect x="210" y="90" width="10" height="30" fill="black" />
            <rect x="160" y="180" width="40" height="10" fill="black" />
            <rect x="40" y="110" width="10" height="20" fill="black" />
            <rect x="70" y="40" width="10" height="10" fill="black" />
        </svg>
    </div>
);


const TicketInfoRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
    <div className="flex justify-between items-start py-1">
        <span className="text-[--text-secondary] text-sm">{label}</span>
        <span className="text-[--text-primary] font-semibold text-right text-sm">{value}</span>
    </div>
);

export const BookingTicketScreen: React.FC<BookingTicketScreenProps> = ({ booking, onBack }) => {
  const title = 'Badminton Court';

  return (
    <div className="text-[--text-primary] min-h-screen bg-[--background]">
      <header className="flex items-center p-4 border-b border-[--border] sticky top-0 bg-[--background]/80 backdrop-blur-lg z-10">
        <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-[--surface]">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold">Booking Ticket</h1>
      </header>

      <main className="p-6">
        <div className="bg-gradient-to-br from-[--surface-alt] to-[--surface] rounded-2xl p-1 shadow-lg relative">
          <div className="bg-[--surface] rounded-xl p-6">
            {/* Ticket Header */}
            <div className="flex items-center gap-4 pb-4 border-b border-dashed border-[--border]">
                <div className="bg-[--surface-alt] p-3 rounded-full flex-shrink-0">
                    {React.cloneElement(booking.icon, { className: 'w-8 h-8 text-[--primary]' })}
                </div>
                <div>
                    <h2 className="text-xl font-bold text-[--text-primary]">{title}</h2>
                    <p className="text-sm font-semibold text-green-400">{booking.status}</p>
                </div>
            </div>

            {/* QR Code Section */}
            <div className="py-8 flex flex-col items-center">
                <QRCodePlaceholder className="w-52 h-52" />
                 <p className="text-[--text-secondary] mt-4 text-center text-sm">Present this QR code at the counter to check-in.</p>
            </div>

            {/* Booking Details Section */}
            <div className="space-y-3 pt-4 border-t border-dashed border-[--border]">
                <TicketInfoRow label="Location" value={booking.location} />
                <TicketInfoRow label="Date" value={booking.date} />
                <TicketInfoRow label="Time" value={booking.time} />
                <TicketInfoRow label="Details" value={booking.details} />
                <TicketInfoRow label="Booking ID" value={`#${booking.id.toUpperCase()}`} />
            </div>
          </div>
        </div>

        <button 
          onClick={onBack}
          className="mt-8 w-full bg-[--button-secondary-bg] text-[--text-primary] font-bold py-3 rounded-xl hover:bg-[--button-secondary-hover-bg] transition-colors">
          Back to My Bookings
        </button>
      </main>
    </div>
  );
};