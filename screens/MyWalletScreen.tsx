

import React from 'react';

interface MyWalletScreenProps {
  onBack: () => void;
}

const TransactionItem: React.FC<{ title: string; subtitle: string; amount: string; isCredit?: boolean }> = ({ title, subtitle, amount, isCredit }) => (
    <div className="flex items-center justify-between py-4">
        <div>
            <p className="font-medium text-[--text-primary]">{title}</p>
            <p className="text-sm text-[--text-secondary]">{subtitle}</p>
        </div>
        <p className={`font-semibold text-lg ${isCredit ? 'text-green-400' : 'text-red-400'}`}>
            {isCredit ? '+' : '-'} {amount}
        </p>
    </div>
);

const PaymentMethodItem: React.FC<{ brand: string; last4: string; isDefault?: boolean }> = ({ brand, last4, isDefault }) => (
    <div className="flex items-center justify-between py-4">
        <div className="flex items-center gap-4">
            <div className="bg-[--button-secondary-bg] p-2.5 rounded-md">
                <span className="text-[--text-primary] font-bold text-sm">{brand}</span>
            </div>
            <div>
                <p className="font-medium text-[--text-primary]">{brand} ending in {last4}</p>
                {isDefault && <p className="text-xs text-[--primary]">Default</p>}
            </div>
        </div>
        <button className="text-[--text-secondary] hover:text-[--text-primary] p-1">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>
        </button>
    </div>
);


export const MyWalletScreen: React.FC<MyWalletScreenProps> = ({ onBack }) => {
  return (
    <div className="text-[--text-primary] min-h-screen bg-[--background]">
      <header className="flex items-center p-4 border-b border-[--border] sticky top-0 bg-[--background]/80 backdrop-blur-lg z-10">
        <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-[--surface]">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold">My Wallet</h1>
      </header>
      <main className="p-6">
        <div className="bg-gradient-to-br from-[--primary] to-orange-400 rounded-2xl p-6 text-black shadow-lg shadow-yellow-500/10">
            <p className="text-sm font-medium opacity-80">Current Balance</p>
            <p className="text-5xl font-bold mt-1">RM 150.00</p>
            <button className="mt-4 w-full bg-black/80 text-white font-bold py-2.5 rounded-lg hover:bg-black transition-colors">
                Top-Up Wallet
            </button>
        </div>

        <section className="mt-10">
            <h2 className="text-lg font-bold text-[--text-primary] mb-2">Transaction History</h2>
            <div className="bg-[--surface] rounded-xl p-4 divide-y divide-[--border]">
                <TransactionItem title="Booking Fee" subtitle="Badminton Court 3" amount="RM 25.00" />
                <TransactionItem title="Top-Up" subtitle="Online Banking" amount="RM 100.00" isCredit />
                <TransactionItem title="Booking Fee" subtitle="Badminton Court 5" amount="RM 25.00" />
            </div>
            <button className="text-center w-full mt-3 text-[--primary] font-semibold text-sm hover:underline">View All</button>
        </section>

        <section className="mt-8">
            <h2 className="text-lg font-bold text-[--text-primary] mb-2">Payment Methods</h2>
             <div className="bg-[--surface] rounded-xl p-4 divide-y divide-[--border]">
                <PaymentMethodItem brand="Visa" last4="1234" isDefault />
                <PaymentMethodItem brand="Mastercard" last4="5678" />
             </div>
             <button className="mt-4 w-full bg-[--button-secondary-bg] text-[--text-primary] font-bold py-3 rounded-xl hover:bg-[--button-secondary-hover-bg] transition-colors">
                Add New Card
            </button>
        </section>
      </main>
    </div>
  );
};