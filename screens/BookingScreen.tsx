import React, { useState } from 'react';
import { Sport, Location, Court, TimeSlot } from '../types';
import { LOCATIONS, COURTS_DATA } from '../constants';
import { BadmintonIcon } from '../components/icons/SportIcons';

interface BookingScreenProps {
  onBookingComplete: (bookingDetails: any) => void;
  onBack: () => void;
}

interface BadmintonSelection {
  courtId: number;
  courtName: string;
  time: string;
}

const steps = ['Location', 'Date & Time', 'Confirm'];

export const BookingScreen: React.FC<BookingScreenProps> = ({ onBookingComplete, onBack }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  const [selectedBadmintonSlots, setSelectedBadmintonSlots] = useState<BadmintonSelection[]>([]);

  const handleLocationSelect = (location: Location) => {
    setSelectedLocation(location);
    setCurrentStep(1);
  };

  const handleBadmintonSlotToggle = (court: Court, time: string) => {
    setSelectedBadmintonSlots(prev => {
        const index = prev.findIndex(s => s.courtId === court.id && s.time === time);
        if (index > -1) {
            return prev.filter((_, i) => i !== index);
        } else {
            return [...prev, { courtId: court.id, courtName: court.name, time }];
        }
    });
  };

  const renderLocationStep = () => (
    <div>
      <h2 className="text-2xl font-bold text-[--text-primary] mb-6">Select Location</h2>
      <div className="space-y-4">
        {LOCATIONS.map((location) => (
          <div
            key={location.id}
            onClick={() => handleLocationSelect(location)}
            className="bg-[--surface] p-6 rounded-xl cursor-pointer border-2 border-[--border] hover:border-[--primary] transition-all duration-300 transform hover:scale-105"
          >
            <h3 className="text-xl font-semibold text-[--text-primary]">{location.name}</h3>
            <p className="text-[--text-secondary] font-light">{location.address}</p>
          </div>
        ))}
      </div>
    </div>
  );

  const renderDateTimeStep = () => (
    <div>
        <h2 className="text-2xl font-bold text-[--text-primary] mb-2">Select Date & Time</h2>
        <p className="text-[--text-secondary] mb-6">At {selectedLocation?.name}</p>
        
        {selectedLocation && (
            <div className="mb-6">
                <div className="flex overflow-x-auto space-x-3 pb-2 -mx-6 px-6 scrollbar-hide">
                    {selectedLocation.images.map((img, index) => (
                        <img
                            key={index}
                            src={img}
                            alt={`${selectedLocation.name} facility ${index + 1}`}
                            className="w-72 h-48 object-cover rounded-xl flex-shrink-0 shadow-lg"
                        />
                    ))}
                </div>
                <p className="text-[--text-secondary] mt-4 text-sm font-light px-1">{selectedLocation.description}</p>
            </div>
        )}
        
        {/* Date Selector */}
        <div className="flex justify-center space-x-2 mb-6 bg-[--surface] p-1.5 rounded-full border border-[--border]">
            <button className="bg-[--primary] text-black font-semibold px-4 py-2 rounded-full w-full">Today</button>
            <button className="text-[--text-secondary] font-medium px-4 py-2 rounded-full w-full hover:bg-[--button-secondary-bg]">Tomorrow</button>
            <button className="text-[--text-secondary] font-medium px-4 py-2 rounded-full w-full hover:bg-[--button-secondary-bg]">Fri, 26</button>
        </div>
        
        {renderBadmintonSlots()}
        
        <div className="fixed bottom-0 left-0 right-0 bg-[--surface]/80 backdrop-blur-lg py-3 px-6 border-t border-[--border] shadow-lg z-20 max-w-md mx-auto">
            <div className="flex justify-between items-center">
                <div>
                    <p className="text-[--text-primary] font-semibold">{selectedBadmintonSlots.length} slot(s) selected</p>
                    <p className="text-[--primary] font-bold text-lg">Total: RM {(selectedBadmintonSlots.length * 25).toFixed(2)}</p>
                </div>
                <button 
                    onClick={() => setCurrentStep(2)}
                    disabled={selectedBadmintonSlots.length === 0}
                    className="bg-[--primary] text-black font-bold py-3 px-6 rounded-xl disabled:bg-[--text-secondary]/50 disabled:cursor-not-allowed transition-all text-base shadow-lg shadow-[--primary]/20 hover:bg-[--primary-hover]"
                >
                    Confirm
                </button>
            </div>
        </div>
    </div>
  );
  
  const renderBadmintonSlots = () => (
    <div className="space-y-4 pb-28">
      {COURTS_DATA.map((court) => {
        const isSlotSelected = (time: string) => 
            selectedBadmintonSlots.some(s => s.courtId === court.id && s.time === time);

        return (
            <div key={court.id} className="bg-[--surface] p-4 rounded-xl border border-[--border]">
                <h3 className="font-bold text-[--text-primary] mb-3 px-1">{court.name}</h3>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {court.timeSlots.map((slot) => {
                        const selected = isSlotSelected(slot.time);
                        return (
                            <button
                                key={slot.time}
                                onClick={() => slot.isAvailable && handleBadmintonSlotToggle(court, slot.time)}
                                disabled={!slot.isAvailable}
                                className={`p-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                                  selected
                                    ? 'bg-[--primary] text-black ring-2 ring-yellow-200/50 scale-105'
                                    : slot.isAvailable
                                    ? 'bg-[--button-secondary-bg] text-[--text-primary] hover:bg-[--button-secondary-hover-bg]'
                                    : 'bg-[--background] text-[--text-secondary]/50 cursor-not-allowed'
                                }`}
                            >
                                {slot.time}
                            </button>
                        );
                    })}
                </div>
            </div>
        );
      })}
    </div>
  );

  const renderConfirmationStep = () => {
    const pricePerSlot = 25;
    const bookingDetails = {
        price: `RM ${(selectedBadmintonSlots.length * pricePerSlot).toFixed(2)}`,
        slots: selectedBadmintonSlots,
    };

    return (
        <div>
            <h2 className="text-2xl font-bold text-[--text-primary] mb-6">Confirm Booking</h2>
            <div className="bg-[--surface] p-6 rounded-xl space-y-4 border border-[--border]">
                <div className="flex justify-between items-center">
                    <span className="text-[--text-secondary]">Sport</span>
                    <span className="text-[--text-primary] font-semibold flex items-center gap-2">
                        <BadmintonIcon className="w-5 h-5 text-[--primary]" />
                        {Sport.Badminton}
                    </span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-[--text-secondary]">Location</span>
                    <span className="text-[--text-primary] font-semibold">{selectedLocation?.name}</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-[--text-secondary]">Date</span>
                    <span className="text-[--text-primary] font-semibold">{selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
                </div>

                <div className="border-t border-[--border] pt-4">
                    <h4 className="text-base font-semibold text-[--text-primary] mb-2">Selected Slots ({bookingDetails.slots.length})</h4>
                    <div className="max-h-36 overflow-y-auto space-y-2 pr-2">
                        {bookingDetails.slots.map((slot, index) => (
                            <div key={index} className="flex justify-between items-center text-sm bg-[--button-secondary-bg] p-2.5 rounded-md">
                                <span className="text-[--text-primary]">{slot.courtName}</span>
                                <span className="text-[--text-secondary]">{slot.time}</span>
                            </div>
                        ))}
                    </div>
                </div>
                
                <div className="border-t border-[--border] my-4"></div>
                <div className="flex justify-between items-center text-xl">
                    <span className="text-[--text-secondary]">Total Price</span>
                    <span className="text-[--primary] font-bold">{bookingDetails.price}</span>
                </div>
            </div>
            <button onClick={() => onBookingComplete({ sport: Sport.Badminton, details: bookingDetails })} className="mt-8 w-full bg-[--primary] text-black font-bold py-3.5 rounded-xl text-lg hover:bg-[--primary-hover] transition-colors shadow-lg shadow-[--primary]/20">
                Confirm & Pay
            </button>
        </div>
    );
  }

  const renderStep = () => {
    switch(currentStep) {
        case 0: return renderLocationStep();
        case 1: return renderDateTimeStep();
        case 2: return renderConfirmationStep();
        default: return renderLocationStep();
    }
  }

  const handleBack = () => {
    if (currentStep === 0) {
      onBack();
    } else {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="p-6 pb-20 text-[--text-primary] min-h-screen">
      <header className="flex items-center mb-6">
        <button onClick={handleBack} className="mr-4 p-2 rounded-full hover:bg-[--surface]">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
        </button>
        <div>
          <h1 className="text-xl font-bold">Book Badminton Court</h1>
          <p className="text-sm text-[--text-secondary]">{steps[currentStep]}</p>
        </div>
      </header>
      {renderStep()}
    </div>
  );
};