import React from 'react';

interface PrivacyPolicyScreenProps {
  onBack: () => void;
}

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="mb-6">
        <h2 className="text-xl font-bold text-(--text-primary) mb-2">{title}</h2>
        <div className="text-(--text-secondary) space-y-3 leading-relaxed">{children}</div>
    </div>
);

export const PrivacyPolicyScreen: React.FC<PrivacyPolicyScreenProps> = ({ onBack }) => {
  return (
    <div className="text-(--text-primary) min-h-screen bg-(--background)">
      <header className="flex items-center p-4 border-b border-(--border) sticky top-0 bg-(--background)/80 backdrop-blur-lg z-10">
        <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-(--surface)">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold">Privacy Policy</h1>
      </header>

      <main className="p-6">
        <p className="text-sm text-gray-500 mb-6">Last updated: July 26, 2024</p>

        <Section title="1. Information We Collect">
          <p>We collect information you provide directly to us, such as when you create an account, make a booking, or contact customer support. This information may include your name, email address, and payment information.</p>
          <p>We also collect information automatically when you use our services, such as your IP address, device type, and usage data.</p>
        </Section>

        <Section title="2. How We Use Your Information">
          <p>We use the information we collect to provide, maintain, and improve our services, including to process transactions, send booking confirmations, and respond to your inquiries.</p>
          <p>We may also use your information to send you promotional communications, but you can opt out of receiving these at any time through the app settings.</p>
        </Section>

        <Section title="3. Information Sharing">
          <p>We do not share your personal information with third parties except as described in this policy. We may share your information with vendors and service providers who need access to such information to carry out work on our behalf (e.g., payment processing).</p>
          <p>We may also share information in response to a legal request if we believe disclosure is in accordance with any applicable law, regulation, or legal process.</p>
        </Section>

        <Section title="4. Data Security">
          <p>We take reasonable measures to help protect information about you from loss, theft, misuse, and unauthorized access, disclosure, alteration, and destruction.</p>
        </Section>

        <Section title="5. Your Choices">
          <p>You may update or correct your account information at any time by logging into your account. You can also control notification preferences from the 'Settings' page in the app.</p>
        </Section>
      </main>
    </div>
  );
};