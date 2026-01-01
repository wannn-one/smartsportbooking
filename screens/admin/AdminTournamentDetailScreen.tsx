import React, { useState, useEffect } from 'react';
import { Tournament, Match, Round, PublicUser } from '../../types';
import { ArrowLeft, Users, Trophy, GitBranch, Save, PlayCircle, Upload, X, CheckCircle, AlertCircle, AlertTriangle } from 'lucide-react';
import { supabase } from '../../lib/supabase';

// ... existing code ...



interface AdminTournamentDetailScreenProps {
  tournament: Tournament;
  onBack: () => void;
}

export const AdminTournamentDetailScreen: React.FC<AdminTournamentDetailScreenProps> = ({ tournament, onBack }) => {
  const [activeTab, setActiveTab] = useState<'details' | 'participants' | 'bracket'>('details');
  interface TournamentParticipant extends PublicUser {
    paymentStatus: string;
    registrationDate: string;
    teamName?: string;
    partner?: PublicUser;
  }

  const [participants, setParticipants] = useState<TournamentParticipant[]>([]);
  const [bracket, setBracket] = useState<Round[]>([]);
  const [loading, setLoading] = useState(false);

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
    if (activeTab === 'participants') {
      fetchParticipants();
    } else if (activeTab === 'bracket') {
      fetchBracket();
    }
  }, [activeTab]);

  const fetchParticipants = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('tournament_registrations')
        .select(`
          user_id,
          payment_status,
          created_at,
          team_name,
          partner_user_id,
          users:user_id (
            id,
            full_name,
            avatar_url,
            points,
            tier
          ),
          partner:partner_user_id (
            id,
            full_name,
            avatar_url,
            points,
            tier
          )
        `)
        .eq('tournament_id', tournament.id);

      if (error) throw error;

      const mappedParticipants: TournamentParticipant[] = (data || [])
        .map((item: any) => ({
        id: item.users?.id || item.user_id,
        name: item.users?.full_name || 'Unknown',
        avatarUrl: item.users?.avatar_url || 'https://picsum.photos/200',
        ranking: 0, // Removed from query, default to 0
        points: item.users?.points || 0,
        tier: item.users?.tier || 'Bronze',
        joinDate: '',
        bio: '',
        paymentStatus: item.payment_status,
        registrationDate: item.created_at,
        teamName: item.team_name,
        partner: item.partner ? {
            id: item.partner.id,
            name: item.partner.full_name || 'Unknown',
            avatarUrl: item.partner.avatar_url || 'https://picsum.photos/200',
            ranking: 0,
            points: item.partner.points || 0,
            tier: item.partner.tier || 'Bronze',
            joinDate: '',
            bio: ''
        } : undefined
      }));

      setParticipants(mappedParticipants);
    } catch (error) {
      console.error('Error fetching participants:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBracket = async () => {
    setLoading(true);
    try {
      // Fetch bracket logic here (similar to TournamentBracketScreen)
      // For now, we'll just mock it or fetch if available
       const { data, error } = await supabase
        .rpc('get_tournament_bracket', { t_id: tournament.id });

      if (error) throw error;

      if (data) {
          // Transform flat matches to Rounds
          // This logic needs to be robust, reusing logic from TournamentBracketScreen if possible
          // For simplicity in this first pass, we might just show raw matches or a simple list
          console.log('Bracket data:', data);
      }
    } catch (error) {
      console.error('Error fetching bracket:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateBracket = async () => {
      showConfirm(
          'Generate Bracket?',
          'Are you sure you want to generate the bracket? This will lock registrations.',
          async () => {
              try {
                  const { data, error } = await supabase.rpc('generate_tournament_bracket', { t_id: tournament.id });
                  if (error) throw error;
                  showSuccess('Success', 'Bracket generated successfully!');
                  fetchBracket();
              } catch (error: any) {
                  showError('Error', 'Error generating bracket: ' + error.message);
              }
          }
      );
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) {
      return;
    }

    const file = e.target.files[0];
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${fileName}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from('tournaments')
        .upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }

      const { data } = supabase.storage
        .from('tournaments')
        .getPublicUrl(filePath);

      setFormData(prev => ({ ...prev, banner_url: data.publicUrl }));
    } catch (error: any) {
      console.error('Error uploading image:', error);
      showError('Upload Failed', 'Error uploading image: ' + error.message);
    }
  };

  const [formData, setFormData] = useState({
    name: tournament.name,
    description: (tournament as any).description || '',
    start_date: new Date(tournament.date).toISOString().split('T')[0],
    end_date: (tournament as any).end_date || new Date(tournament.date).toISOString().split('T')[0],
    registration_deadline: (tournament as any).registration_deadline || new Date().toISOString().split('T')[0],
    entry_fee: tournament.entryFee?.toString() || '0',
    prize_pool: tournament.prize || '0',
    max_participants: tournament.maxParticipants?.toString() || '0',
    rules: (tournament as any).rules || '',
    banner_url: tournament.bannerUrl || ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveChanges = async () => {
    try {
      const { error } = await supabase
        .from('tournaments')
        .update({
          name: formData.name,
          description: formData.description,
          start_date: formData.start_date,
          end_date: formData.end_date,
          registration_deadline: formData.registration_deadline,
          entry_fee: parseFloat(formData.entry_fee) || 0,
          prize_pool: parseFloat(formData.prize_pool.replace(/[^0-9.]/g, '')) || 0,
          max_participants: parseInt(formData.max_participants) || 0,
          rules: formData.rules,
          banner_url: formData.banner_url
        })
        .eq('id', tournament.id);

      if (error) throw error;
      showSuccess('Success', 'Tournament updated successfully!');
    } catch (error: any) {
      console.error('Error updating tournament:', error);
      showError('Update Failed', 'Failed to update tournament: ' + error.message);
    }
  };

  const handleDeleteTournament = async () => {
      showConfirm(
          'Delete Tournament?',
          'Are you sure you want to delete this tournament? This action cannot be undone.',
          async () => {
              try {
                  const { error } = await supabase
                    .from('tournaments')
                    .delete()
                    .eq('id', tournament.id);

                  if (error) throw error;
                  showSuccess('Deleted', 'Tournament deleted successfully!');
                  setTimeout(onBack, 1500); // Wait a bit before going back
              } catch (error: any) {
                  console.error('Error deleting tournament:', error);
                  showError('Delete Failed', 'Failed to delete tournament: ' + error.message);
              }
          }
      );
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 relative">
      {/* Header */}
      <div className="bg-white px-6 pt-12 pb-6 shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-800" />
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-900 line-clamp-1">{tournament.name}</h1>
            <p className="text-sm text-gray-500">Manage Tournament</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 mt-6 p-1 bg-gray-100 rounded-xl">
          <button
            onClick={() => setActiveTab('details')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'details' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Details
          </button>
          <button
            onClick={() => setActiveTab('participants')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'participants' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Participants
          </button>
          <button
            onClick={() => setActiveTab('bracket')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'bracket' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Bracket
          </button>
        </div>
      </div>

      <div className="p-6">
        {activeTab === 'details' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
              <h3 className="font-bold text-gray-900">Basic Info</h3>
              <div className="grid gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tournament Name</label>
                  <input 
                    type="text" 
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea 
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                        <input 
                            type="date" 
                            name="start_date"
                            value={formData.start_date}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                        <input 
                            type="date" 
                            name="end_date"
                            value={formData.end_date}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Registration Deadline</label>
                        <input 
                            type="date" 
                            name="registration_deadline"
                            value={formData.registration_deadline}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Max Participants</label>
                        <input 
                            type="number" 
                            name="max_participants"
                            value={formData.max_participants}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Entry Fee</label>
                        <input 
                            type="number" 
                            name="entry_fee"
                            value={formData.entry_fee}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Prize Pool</label>
                        <input 
                            type="text" 
                            name="prize_pool"
                            value={formData.prize_pool}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Banner Image</label>
                  <div className="flex items-center gap-4">
                    {formData.banner_url && (
                      <img 
                        src={formData.banner_url} 
                        alt="Banner Preview" 
                        className="w-32 h-20 object-cover rounded-lg border border-gray-200"
                      />
                    )}
                    <label className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                      <Upload className="w-4 h-4 text-gray-600" />
                      <span className="text-sm font-medium text-gray-700">Upload Banner</span>
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rules</label>
                  <textarea 
                    name="rules"
                    value={formData.rules}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <button 
                onClick={handleSaveChanges}
                className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                <Save className="w-5 h-5" />
                Save Changes
              </button>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                <h3 className="font-bold text-gray-900">Status Control</h3>
                <div className="flex gap-2">
                    <button className="flex-1 py-2 px-4 rounded-lg bg-green-100 text-green-700 font-medium text-sm">
                        Start Tournament
                    </button>
                    <button className="flex-1 py-2 px-4 rounded-lg bg-red-100 text-red-700 font-medium text-sm">
                        End Tournament
                    </button>
                </div>
                <button 
                    onClick={handleDeleteTournament}
                    className="w-full py-2 px-4 rounded-lg bg-red-50 text-red-600 font-medium text-sm hover:bg-red-100 transition-colors"
                >
                    Delete Tournament
                </button>
            </div>
          </div>
        )}

        {activeTab === 'participants' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="font-bold text-gray-900">Registered Users ({participants.length})</h3>
            </div>
            {loading ? (
                <div className="text-center py-10 text-gray-500">Loading participants...</div>
            ) : (
                participants.map((user) => (
                    <div key={user.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <img src={user.avatarUrl} alt={user.name} className="w-10 h-10 rounded-full object-cover" />
                                <div>
                                    <h4 className="font-semibold text-gray-900">{user.name}</h4>
                                    <p className="text-xs text-gray-500">{user.tier} • {user.points} pts</p>
                                    {user.teamName && <p className="text-xs text-blue-600 font-medium">Team: {user.teamName}</p>}
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className={`px-2 py-1 rounded-md text-xs font-medium ${
                                    user.paymentStatus === 'PAID' ? 'bg-green-100 text-green-700' : 
                                    user.paymentStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700'
                                }`}>
                                    {user.paymentStatus}
                                </span>
                                <button className="text-red-500 text-sm font-medium hover:bg-red-50 px-3 py-1 rounded-lg transition-colors">
                                    Remove
                                </button>
                            </div>
                        </div>
                        {user.partner && (
                            <div className="flex items-center gap-2 ml-12 bg-gray-50 p-2 rounded-lg">
                                <span className="text-xs text-gray-500">Partner:</span>
                                <img src={user.partner.avatarUrl} alt={user.partner.name} className="w-6 h-6 rounded-full object-cover" />
                                <span className="text-sm text-gray-700">{user.partner.name}</span>
                            </div>
                        )}
                    </div>
                ))
            )}
          </div>
        )}

        {activeTab === 'bracket' && (
          <div className="space-y-6">
             <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                <h3 className="font-bold text-blue-900 mb-2">Bracket Actions</h3>
                <p className="text-sm text-blue-700 mb-4">
                    Generate the bracket once registration is closed. This will automatically pair players.
                </p>
                <button 
                    onClick={handleGenerateBracket}
                    className="w-full py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                >
                    <GitBranch className="w-4 h-4" />
                    Generate Bracket
                </button>
             </div>

             {/* Placeholder for matches list */}
             <div className="text-center py-10 text-gray-500">
                 Bracket visualization and match management coming soon.
             </div>
          </div>
        )}
      </div>

      {/* Custom Modal */}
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
