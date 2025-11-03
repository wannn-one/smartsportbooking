

import React, { useState } from 'react';

interface HelpCenterScreenProps {
  onBack: () => void;
}

const FAQItem: React.FC<{ question: string; answer: string }> = ({ question, answer }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="border-b border-(--border)">
            <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center text-left py-4">
                <span className="font-medium text-(--text-primary)">{question}</span>
                <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 text-(--text-secondary) transition-transform ${isOpen ? 'transform rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            {isOpen && (
                <div className="pb-4 text-(--text-secondary)">
                    {answer}
                </div>
            )}
        </div>
    );
}

export const HelpCenterScreen: React.FC<HelpCenterScreenProps> = ({ onBack }) => {
  return (
    <div className="text-(--text-primary) min-h-screen bg-(--background)">
      <header className="flex items-center p-4 border-b border-(--border) sticky top-0 bg-(--background)/80 backdrop-blur-lg z-10">
        <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-(--surface)">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold">Help Center</h1>
      </header>
      <main className="p-6">
        <div className="text-center mb-8">
            <h2 className="text-2xl font-bold">Hello, how can we help?</h2>
            <div className="mt-4 relative">
                <input type="text" placeholder="Search for help..." className="w-full bg-(--surface) border border-(--border) rounded-full py-3 px-5 pl-12 text-(--text-primary) placeholder-(--text-secondary)"/>
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-(--text-secondary) absolute left-4 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </div>
        </div>

        <section>
            <h3 className="text-lg font-bold text-(--text-primary) mb-3">Frequently Asked Questions</h3>
            <div className="bg-(--surface) rounded-lg p-4 border border-(--border)">
                <FAQItem 
                    question="How do I cancel a booking?"
                    answer="You can cancel a booking up to 24 hours before the scheduled time by going to 'My Bookings', selecting the booking, and clicking the 'Cancel' button. Refunds will be processed to your wallet."
                />
                 <FAQItem 
                    question="What payment methods are accepted?"
                    answer="We accept various payment methods including Credit/Debit Cards (Visa, Mastercard), Online Banking (FPX), and popular e-Wallets integrated via our secure payment gateway."
                />
                 <FAQItem 
                    question="How do I update my profile?"
                    answer="Navigate to the 'Profile' tab, then go to 'Settings' > 'Edit Profile'. Here you can update your name, email, and profile picture."
                />
            </div>
        </section>

        <section className="mt-10">
            <h3 className="text-lg font-bold text-(--text-primary) mb-3 text-center">Still need help?</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button className="flex flex-col items-center justify-center p-6 bg-(--surface) rounded-lg hover:bg-(--surface-alt) transition-colors border border-(--border)">
                    <span className="text-2xl mb-2">📧</span>
                    <span className="font-semibold">Email Support</span>
                </button>
                 <button className="flex flex-col items-center justify-center p-6 bg-(--surface) rounded-lg hover:bg-(--surface-alt) transition-colors border border-(--border)">
                    <span className="text-2xl mb-2">💬</span>
                    <span className="font-semibold">Live Chat</span>
                </button>
            </div>
        </section>
      </main>
    </div>
  );
};