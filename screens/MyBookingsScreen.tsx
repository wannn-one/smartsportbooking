import React, { useState } from 'react';
import { MOCK_BOOKINGS } from '../constants';
import { Booking, Sport } from '../types';

interface MyBookingsScreenProps {
    onViewTicket: (booking: Booking) => void;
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

const BookingCard: React.FC<{ booking: Booking; onViewTicket: (booking: Booking) => void; }> = ({ booking, onViewTicket }) => {
    const statusColor = booking.status === 'Completed' ? 'text-green-400' : booking.status === 'Cancelled' ? 'text-red-400' : 'text-blue-400';

    return (
        <div className="bg-[--surface] p-4 rounded-xl border border-[--border]">
            <div className="flex items-center space-x-4">
                <div className="bg-[--surface-alt] p-3 rounded-full flex-shrink-0">
                    {React.cloneElement(booking.icon, {className: 'w-6 h-6 text-[--primary]'})}
                </div>
                <div className="flex-grow">
                    <p className="font-semibold text-[--text-primary]">Badminton Court</p>
                    <p className="text-sm text-[--text-secondary]">{booking.location} - {booking.details}</p>
                    <p className="text-sm text-[--text-secondary]">{booking.date} at {booking.time}</p>
                </div>
                <div className="text-right">
                    <p className={`text-xs font-bold ${statusColor}`}>{booking.status}</p>
                </div>
            </div>
            {booking.status !== 'Cancelled' && (
                 <div className="border-t border-[--border] mt-3 pt-3 flex justify-end gap-2">
                    {booking.status === 'Upcoming' && (
                        <button onClick={() => onViewTicket(booking)} className="text-xs bg-[--primary] text-black font-semibold py-1.5 px-4 rounded-full hover:bg-[--primary-hover] transition-colors">
                            View Ticket
                        </button>
                    )}
                    {booking.status === 'Completed' && (
                        <>
                         <button className="text-xs bg-[--button-secondary-bg] text-[--text-primary] font-semibold py-1.5 px-4 rounded-full hover:bg-[--button-secondary-hover-bg] transition-colors">
                            Leave Review
                         </button>
                         <button className="text-xs bg-[--secondary] text-white font-semibold py-1.5 px-4 rounded-full hover:bg-blue-500 transition-colors">
                            Book Again
                        </button>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

export const MyBookingsScreen: React.FC<MyBookingsScreenProps> = ({ onViewTicket }) => {
    const [activeTab, setActiveTab] = useState('Upcoming');

    const upcomingBookings = MOCK_BOOKINGS.filter(b => b.status === 'Upcoming');
    const pastBookings = MOCK_BOOKINGS.filter(b => b.status !== 'Upcoming');

    const bookingsToShow = activeTab === 'Upcoming' ? upcomingBookings : pastBookings;

    return (
        <div className="text-[--text-primary] min-h-screen pb-24">
            <header className="p-6 sticky top-0 bg-[--background]/80 backdrop-blur-lg z-10">
                <h1 className="text-3xl font-bold">My Bookings</h1>
            </header>
            
            <div className="mx-6 p-1.5 bg-[--surface] rounded-full flex border border-[--border] sticky top-[84px] z-10">
                <TabButton label={`Upcoming (${upcomingBookings.length})`} isActive={activeTab === 'Upcoming'} onClick={() => setActiveTab('Upcoming')} />
                <TabButton label={`Past (${pastBookings.length})`} isActive={activeTab === 'Past'} onClick={() => setActiveTab('Past')} />
            </div>

            <main className="p-6">
                {bookingsToShow.length > 0 ? (
                    <div className="space-y-4">
                        {bookingsToShow.map(booking => (
                            <BookingCard key={booking.id} booking={booking} onViewTicket={onViewTicket} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <p className="text-[--text-secondary]">No {activeTab.toLowerCase()} bookings found.</p>
                        {activeTab === 'Upcoming' && (
                            <button className="mt-4 bg-[--primary] text-black font-bold py-2.5 px-6 rounded-xl hover:bg-[--primary-hover] transition-colors">
                                Book a Sport
                            </button>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
};