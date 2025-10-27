import React from 'react';
import { User, Sport, Booking, Promotion } from '../types';
import { BadmintonIcon } from '../components/icons/SportIcons';
import { MOCK_BOOKINGS, MOCK_NOTIFICATIONS, MOCK_PROMOTIONS } from '../constants';
import { BellIcon } from '../components/icons/NavigationIcons';

interface HomeScreenProps {
  user: User;
  onStartBooking: () => void;
  onViewNotifications: () => void;
}

const SportCard: React.FC<{
    title: string;
    description: string;
    imageUrl: string;
    icon: React.ReactNode;
    onClick: () => void;
}> = ({ title, description, imageUrl, icon, onClick }) => (
    <div
        onClick={onClick}
        className="relative rounded-2xl overflow-hidden shadow-lg h-52 bg-cover bg-center cursor-pointer group transform hover:scale-105 transition-transform duration-300"
        style={{ backgroundImage: `url(${imageUrl})` }}
    >
        <div className="absolute inset-0 bg-gradient-to-t from-[--gradient-from] to-transparent p-6 flex flex-col justify-end">
            <div className="transform group-hover:-translate-y-2 transition-transform duration-300">
                {icon}
                <h3 className="text-3xl font-bold text-white mt-2">{title}</h3>
                <p className="text-gray-200 text-sm font-light">{description}</p>
            </div>
             <button className="absolute bottom-6 right-6 bg-[--primary] text-black font-bold py-2 px-5 rounded-full text-sm opacity-0 group-hover:opacity-100 transform group-hover:scale-100 scale-90 transition-all duration-300">
                Book Now
            </button>
        </div>
    </div>
);

const BookingListItem: React.FC<{ booking: Booking }> = ({ booking }) => (
  <div className="bg-[--surface] p-4 rounded-xl flex items-center space-x-4 border border-[--border] hover:border-[--primary]/50 transition-all">
    <div className="bg-[--surface-alt] p-3 rounded-full">
      {React.cloneElement(booking.icon, { className: 'w-6 h-6 text-[--primary]' })}
    </div>
    <div>
      <p className="font-semibold text-[--text-primary]">Badminton Court</p>
      <p className="text-sm text-[--text-secondary]">{booking.location} - {booking.details}</p>
      <p className="text-sm text-[--text-secondary]">{booking.date} at {booking.time}</p>
    </div>
  </div>
);

const PromotionCard: React.FC<{ promotion: Promotion }> = ({ promotion }) => (
    <div className="relative rounded-2xl overflow-hidden shadow-lg w-72 h-40 flex-shrink-0 group border border-[--border]">
        <img src={promotion.imageUrl} alt={promotion.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"/>
        <div className="absolute inset-0 bg-gradient-to-t from-[--gradient-from] to-transparent p-4 flex flex-col justify-end">
            <h4 className="font-bold text-white text-lg">{promotion.title}</h4>
            <p className="text-sm text-gray-200 font-light">{promotion.description}</p>
        </div>
    </div>
);


export const HomeScreen: React.FC<HomeScreenProps> = ({ user, onStartBooking, onViewNotifications }) => {
  const upcomingBookings = MOCK_BOOKINGS.filter(b => b.status === 'Upcoming');
  const unreadNotificationCount = MOCK_NOTIFICATIONS.filter(n => !n.read).length;

  return (
    <div className="text-[--text-primary] pb-24">
      <header className="p-6 flex justify-between items-center">
        <div>
          <p className="text-[--text-secondary] font-light">Welcome back,</p>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[--text-primary] to-[--text-secondary]">{user.name}</h1>
        </div>
        <button onClick={onViewNotifications} className="relative p-2 rounded-full hover:bg-[--surface] transition-colors">
            <BellIcon className="w-7 h-7 text-[--text-secondary]"/>
            {unreadNotificationCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold ring-2 ring-[--background]">
                    {unreadNotificationCount}
                </span>
            )}
        </button>
      </header>

      <main className="px-6 space-y-10">
        <div>
          <SportCard
            title="Badminton"
            description="Book a court for a match"
            imageUrl="https://picsum.photos/seed/badminton/600/400"
            icon={<BadmintonIcon className="w-10 h-10 text-[--primary]"/>}
            onClick={onStartBooking}
          />
        </div>

        <div>
            <h2 className="text-xl font-bold mb-4">Promotions & News</h2>
            <div className="flex overflow-x-auto space-x-4 pb-2 -mx-6 px-6 scrollbar-hide">
                {MOCK_PROMOTIONS.map(promo => <PromotionCard key={promo.id} promotion={promo} />)}
            </div>
        </div>

        <div>
          <h2 className="text-xl font-bold mb-4">Upcoming Bookings</h2>
          {upcomingBookings.length > 0 ? (
            <div className="space-y-3">
              {upcomingBookings.slice(0, 2).map(booking => (
                <BookingListItem key={booking.id} booking={booking} />
              ))}
            </div>
          ) : (
             <div className="text-center py-10 bg-[--surface] rounded-xl border border-[--border]">
                <p className="text-[--text-secondary]">You have no upcoming bookings.</p>
             </div>
          )}
        </div>
      </main>
    </div>
  );
};