import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Upload, CheckCircle, AlertCircle, AlertTriangle } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface AdminCreateTournamentScreenProps {
  onBack: () => void;
  onSuccess: () => void;
}

export const AdminCreateTournamentScreen: React.FC<AdminCreateTournamentScreenProps> = ({ onBack, onSuccess }) => {
  const [locations, setLocations] = useState<{id: string, name: string}[]>([]);
  const [createForm, setCreateForm] = useState({
    name: '',
    description: '',
    sport_type: 'BADMINTON',
    location_id: '',
    start_date: '',
    end_date: '',
    registration_deadline: '',
    entry_fee: '',
    prize_pool: '',
    max_participants: '',
    rules: '',
    banner_url: ''
  });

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

  useEffect(() => {
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    try {
      const { data, error } = await supabase
        .from('locations')
        .select('id, name');
      
      if (error) throw error;
      setLocations(data || []);
      if (data && data.length > 0) {
        setCreateForm(prev => ({ ...prev, location_id: data[0].id }));
      }
    } catch (error) {
      console.error('Error fetching locations:', error);
    }
  };

  const showSuccess = (title: string, message: string) => {
    setModalConfig({
      isOpen: true,
      type: 'success',
      title,
      message,
      onConfirm: () => {
        setModalConfig(prev => ({ ...prev, isOpen: false }));
        onSuccess();
      }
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

  const handleCreateInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCreateForm(prev => ({ ...prev, [name]: value }));
  };

  const handleCreateImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const file = e.target.files[0];
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${fileName}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from('tournaments')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('tournaments')
        .getPublicUrl(filePath);

      setCreateForm(prev => ({ ...prev, banner_url: data.publicUrl }));
    } catch (error: any) {
      showError('Upload Failed', error.message);
    }
  };

  const handleCreateSubmit = async () => {
    try {
      if (!createForm.name || !createForm.start_date || !createForm.location_id) {
        showError('Validation Error', 'Please fill in all required fields');
        return;
      }

      const { error } = await supabase
        .from('tournaments')
        .insert([{
          name: createForm.name,
          description: createForm.description,
          sport_type: createForm.sport_type,
          location_id: createForm.location_id,
          start_date: createForm.start_date,
          end_date: createForm.end_date || createForm.start_date,
          registration_deadline: createForm.registration_deadline || createForm.start_date,
          entry_fee: parseFloat(createForm.entry_fee) || 0,
          prize_pool: parseFloat(createForm.prize_pool) || 0,
          max_participants: parseInt(createForm.max_participants) || 0,
          rules: createForm.rules,
          banner_url: createForm.banner_url,
          status: 'REGISTRATION_OPEN',
          current_participants: 0
        }]);

      if (error) throw error;

      showSuccess('Success', 'Tournament created successfully!');
    } catch (error: any) {
      showError('Creation Failed', error.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white px-6 pt-12 pb-6 shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-800" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Create Tournament</h1>
        </div>
      </div>

      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
          <h3 className="font-bold text-gray-900">Basic Info</h3>
          <div className="grid gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tournament Name *</label>
              <input 
                type="text" 
                name="name"
                value={createForm.name}
                onChange={handleCreateInputChange}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g. Summer Championship 2024"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea 
                name="description"
                value={createForm.description}
                onChange={handleCreateInputChange}
                rows={3}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sport Type</label>
                <select
                  name="sport_type"
                  value={createForm.sport_type}
                  onChange={handleCreateInputChange}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="BADMINTON">Badminton</option>
                  <option value="BOXING">Boxing</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
                <select
                  name="location_id"
                  value={createForm.location_id}
                  onChange={handleCreateInputChange}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Location</option>
                  {locations.map(loc => (
                    <option key={loc.id} value={loc.id}>{loc.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
                <input 
                  type="date" 
                  name="start_date"
                  value={createForm.start_date}
                  onChange={handleCreateInputChange}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                <input 
                  type="date" 
                  name="end_date"
                  value={createForm.end_date}
                  onChange={handleCreateInputChange}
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
                  value={createForm.registration_deadline}
                  onChange={handleCreateInputChange}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Participants</label>
                <input 
                  type="number" 
                  name="max_participants"
                  value={createForm.max_participants}
                  onChange={handleCreateInputChange}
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
                  value={createForm.entry_fee}
                  onChange={handleCreateInputChange}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prize Pool</label>
                <input 
                  type="number" 
                  name="prize_pool"
                  value={createForm.prize_pool}
                  onChange={handleCreateInputChange}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Banner Image</label>
              <div className="flex items-center gap-4">
                {createForm.banner_url && (
                  <img 
                    src={createForm.banner_url} 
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
                    onChange={handleCreateImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Rules</label>
              <textarea 
                name="rules"
                value={createForm.rules}
                onChange={handleCreateInputChange}
                rows={4}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <button 
            onClick={handleCreateSubmit}
            className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
          >
            <Save className="w-5 h-5" />
            Create Tournament
          </button>
        </div>
      </div>
      
      {/* Modal for Create Screen */}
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
