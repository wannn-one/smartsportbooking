import React, { useState, useEffect } from 'react';
import { Page, Tournament, TournamentStatus } from '../../types';
import { ArrowLeft, Plus, Calendar, Users, MoreVertical, Trophy, Trash2, Play, StopCircle, Settings, CheckCircle, AlertCircle, AlertTriangle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { AdminCreateTournamentScreen } from './AdminCreateTournamentScreen';

interface AdminTournamentsScreenProps {
  onBack: () => void;
  onNavigate: (page: Page, params?: any) => void;
  onSelectTournament: (tournament: Tournament) => void;
}

export const AdminTournamentsScreen: React.FC<AdminTournamentsScreenProps> = ({ onBack, onNavigate, onSelectTournament }) => {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  
  // Create Mode State
  const [isCreating, setIsCreating] = useState(false);

  // Modal State
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    type: 'success' | 'error' | 'confirm';
    title: string;
    message: string;
    onConfirm?: () => void;
    onCancel?: () => void;
  }>({
    isOpen: false,
    type: 'success',
    title: '',
    message: ''
  });

  const showSuccess = (title: string, message: string) => {
    setModalConfig({
      isOpen: true,
      type: 'success',
      title,
      message,
      onConfirm: () => setModalConfig(prev => ({ ...prev, isOpen: false }))
    });
  };

  const showError = (title: string, message: string) => {
    setModalConfig({
      isOpen: true,
      type: 'error',
      title,
      message,
      onConfirm: () => setModalConfig(prev => ({ ...prev, isOpen: false }))
    });
  };

  const showConfirm = (title: string, message: string, onConfirm: () => void) => {
    setModalConfig({
      isOpen: true,
      type: 'confirm',
      title,
      message,
      onConfirm: () => {
        onConfirm();
        setModalConfig(prev => ({ ...prev, isOpen: false }));
      },
      onCancel: () => setModalConfig(prev => ({ ...prev, isOpen: false }))
    });
  };

  useEffect(() => {
    fetchTournaments();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setActiveDropdown(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const fetchTournaments = async () => {
    try {
      const { data, error } = await supabase
        .from('tournaments')
        .select('*')
        .order('start_date', { ascending: false });

      if (error) throw error;

      // Map DB types to UI types
      const mappedTournaments: Tournament[] = (data || []).map(t => ({
        id: t.id,
        name: t.name,
        sport: t.sport_type, 
        date: t.start_date,
        prize: t.prize_pool,
        participants: t.current_participants,
        maxParticipants: t.max_participants,
        status: mapStatus(t.status),
        bannerUrl: t.banner_url || 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&q=80&w=2070',
        entryFee: t.entry_fee
      }));

      setTournaments(mappedTournaments);
    } catch (error) {
      console.error('Error fetching tournaments:', error);
    } finally {
      setLoading(false);
    }
  };

  const mapStatus = (status: string): TournamentStatus => {
    switch (status) {
      case 'REGISTRATION_OPEN': return 'Registration Open';
      case 'LIVE': return 'Live';
      case 'COMPLETED': return 'Completed';
      default: return 'Registration Open';
    }
  };

  const getStatusColor = (status: TournamentStatus) => {
    switch (status) {
      case 'Registration Open': return 'bg-green-100 text-green-700';
      case 'Live': return 'bg-red-100 text-red-700';
      case 'Completed': return 'bg-gray-100 text-gray-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
        const { error } = await supabase
            .from('tournaments')
            .update({ status: newStatus })
            .eq('id', id);
        
        if (error) throw error;
        fetchTournaments(); // Refresh list
    } catch (error: any) {
        showError('Error', 'Error updating status: ' + error.message);
    }
  };

  const handleDelete = async (id: string) => {
      showConfirm('Delete Tournament?', 'Are you sure you want to delete this tournament?', async () => {
        try {
            const { error } = await supabase
                .from('tournaments')
                .delete()
                .eq('id', id);
            
            if (error) throw error;
            fetchTournaments(); // Refresh list
            showSuccess('Deleted', 'Tournament deleted successfully');
        } catch (error: any) {
            showError('Error', 'Error deleting tournament: ' + error.message);
        }
      });
  };

  if (isCreating) {
    return (
      <AdminCreateTournamentScreen 
        onBack={() => setIsCreating(false)}
        onSuccess={() => {
          setIsCreating(false);
          fetchTournaments();
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white px-6 pt-12 pb-6 shadow-sm sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-gray-800" />
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Manage Tournaments</h1>
          </div>
          <button 
            className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors shadow-sm"
            onClick={() => setIsCreating(true)}
          >
            <Plus className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div className="p-6 space-y-4">
        {loading ? (
          <div className="text-center py-10 text-gray-500">Loading tournaments...</div>
        ) : tournaments.length === 0 ? (
          <div className="text-center py-10 text-gray-500">No tournaments found.</div>
        ) : (
          tournaments.map((tournament) => (
            <div 
              key={tournament.id}
              className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer relative"
              onClick={() => {
                  onSelectTournament(tournament);
                  onNavigate(Page.AdminTournamentDetail);
              }}
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 line-clamp-1">{tournament.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(tournament.status)}`}>
                      {tournament.status}
                    </span>
                    <span className="text-xs text-gray-500 font-medium px-2 py-1 bg-gray-100 rounded-full">
                      {tournament.sport}
                    </span>
                  </div>
                </div>
                <div className="relative">
                    <button 
                        className="p-1 hover:bg-gray-100 rounded-full text-gray-400"
                        onClick={(e) => {
                            e.stopPropagation();
                            setActiveDropdown(activeDropdown === tournament.id ? null : tournament.id);
                        }}
                    >
                        <MoreVertical className="w-5 h-5" />
                    </button>
                    
                    {activeDropdown === tournament.id && (
                        <div className="absolute right-0 top-8 w-48 bg-white rounded-xl shadow-lg border border-gray-100 z-20 overflow-hidden">
                            <button 
                                className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onSelectTournament(tournament);
                                    onNavigate(Page.AdminTournamentDetail);
                                    setActiveDropdown(null);
                                }}
                            >
                                <Settings className="w-4 h-4" />
                                Manage Details
                            </button>
                            <button 
                                className="w-full text-left px-4 py-3 text-sm text-green-600 hover:bg-green-50 flex items-center gap-2"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleUpdateStatus(tournament.id, 'LIVE');
                                    setActiveDropdown(null);
                                }}
                            >
                                <Play className="w-4 h-4" />
                                Start Tournament
                            </button>
                            <button 
                                className="w-full text-left px-4 py-3 text-sm text-orange-600 hover:bg-orange-50 flex items-center gap-2"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleUpdateStatus(tournament.id, 'COMPLETED');
                                    setActiveDropdown(null);
                                }}
                            >
                                <StopCircle className="w-4 h-4" />
                                End Tournament
                            </button>
                            <button 
                                className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 border-t border-gray-50"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleDelete(tournament.id);
                                    setActiveDropdown(null);
                                }}
                            >
                                <Trash2 className="w-4 h-4" />
                                Delete
                            </button>
                        </div>
                    )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-50">
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm">{new Date(tournament.date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Users className="w-4 h-4" />
                  <span className="text-sm">{tournament.participants}/{tournament.maxParticipants}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600 col-span-2">
                  <Trophy className="w-4 h-4 text-yellow-500" />
                  <span className="text-sm font-medium text-gray-900">{tournament.prize}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal for Main Screen */}
      {modalConfig.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 scale-100 animate-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center gap-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                modalConfig.type === 'success' ? 'bg-green-100 text-green-600' :
                modalConfig.type === 'error' ? 'bg-red-100 text-red-600' :
                'bg-blue-100 text-blue-600'
              }`}>
                {modalConfig.type === 'success' && <CheckCircle className="w-6 h-6" />}
                {modalConfig.type === 'error' && <AlertCircle className="w-6 h-6" />}
                {modalConfig.type === 'confirm' && <AlertTriangle className="w-6 h-6" />}
              </div>
              
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-gray-900">{modalConfig.title}</h3>
                <p className="text-sm text-gray-500">{modalConfig.message}</p>
              </div>

              <div className="flex gap-3 w-full mt-2">
                {modalConfig.type === 'confirm' && (
                  <button
                    onClick={modalConfig.onCancel}
                    className="flex-1 py-2.5 px-4 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                )}
                <button
                  onClick={modalConfig.onConfirm}
                  className={`flex-1 py-2.5 px-4 rounded-xl font-medium text-white transition-colors ${
                    modalConfig.type === 'success' ? 'bg-green-600 hover:bg-green-700' :
                    modalConfig.type === 'error' ? 'bg-red-600 hover:bg-red-700' :
                    'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {modalConfig.type === 'confirm' ? 'Confirm' : 'Okay'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
