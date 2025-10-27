
import React from 'react';

interface TermsOfServiceScreenProps {
  onBack: () => void;
}

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="mb-6">
        <h2 className="text-xl font-bold text-[--text-primary] mb-2">{title}</h2>
        <div className="text-[--text-secondary] space-y-3 leading-relaxed">{children}</div>
    </div>
);

export const TermsOfServiceScreen: React.FC<TermsOfServiceScreenProps> = ({ onBack }) => {
  return (
    <div className="text-[--text-primary] min-h-screen bg-[--background]">
      <header className="flex items-center p-4 border-b border-[--border] sticky top-0 bg-[--background]/80 backdrop-blur-lg z-10">
        <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-[--surface]">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold">Terms of Service</h1>
      </header>

      <main className="p-6">
        <p className="text-sm text-gray-500 mb-6">Last updated: July 26, 2024</p>
        
        <Section title="1. Introduction">
            <p>Welcome to PS Badminton. These Terms of Service govern your use of our app and services. By using our app, you agree to these terms in full. If you disagree with these terms or any part of these terms, you must not use our app.</p>
        </Section>
        
        <Section title="2. Bookings and Payments">
            <p>All bookings are subject to availability. Payments must be completed at the time of booking to secure your slot. We use a third-party payment processor to handle all transactions securely.</p>
            <p>Cancellations must be made at least 24 hours in advance to be eligible for a refund to your wallet balance. Cancellations made less than 24 hours before the scheduled time are non-refundable.</p>
        </Section>

        <Section title="3. User Conduct">
            <p>You agree to use our services for lawful purposes only. You must not use our app in any way that causes, or may cause, damage to the app or impairment of the availability or accessibility of the app; or in any way which is unlawful, illegal, fraudulent, or harmful.</p>
        </Section>

        <Section title="4. Limitation of Liability">
            <p>To the maximum extent permitted by applicable law, in no event shall PS Badminton, its affiliates, directors, or employees, be liable for any indirect, punitive, incidental, special, consequential, or exemplary damages, including without limitation damages for loss of profits, goodwill, use, data, or other intangible losses, arising out of or relating to the use of, or inability to use, the service.</p>
        </Section>
        
        <Section title="5. Changes to Terms">
            <p>We may revise these terms of service from time to time. The revised terms will apply to the use of our app from the date of publication of the revised terms on our app. Please check this page regularly to ensure you are familiar with the current version.</p>
        </Section>
      </main>
    </div>
  );
};