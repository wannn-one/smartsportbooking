import React from 'react';
import { Page } from '../../types';
import { ArrowLeft, Trophy, Users, ChevronRight } from 'lucide-react';

interface AdminDashboardScreenProps {
  onBack: () => void;
  onNavigate: (page: Page) => void;
}

export const AdminDashboardScreen: React.FC<AdminDashboardScreenProps> = ({ onBack, onNavigate }) => {
  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white px-6 pt-12 pb-6 shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-800" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div className="grid gap-4">
          {/* Tournaments Management Card */}
          <button
            onClick={() => onNavigate(Page.AdminTournaments)}
            className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Trophy className="w-6 h-6 text-blue-600" />
              </div>
              <div className="text-left">
                <h3 className="text-lg font-bold text-gray-900">Tournaments</h3>
                <p className="text-sm text-gray-500">Manage tournaments, brackets, and scores</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>

          {/* Community Management Card */}
          <button
            onClick={() => onNavigate(Page.AdminCommunity)}
            className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <div className="text-left">
                <h3 className="text-lg font-bold text-gray-900">Community</h3>
                <p className="text-sm text-gray-500">Moderate posts and comments</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </div>
    </div>
  );
};
