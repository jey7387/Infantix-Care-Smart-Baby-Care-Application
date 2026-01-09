import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, Baby, ArrowLeft } from 'lucide-react';
import { useBaby } from '../context/BabyContext';
import { babyService } from '../services/babyService';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Profiles = () => {
  const navigate = useNavigate();
  const { selectedBaby, setSelectedBaby, refreshBabies } = useBaby();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingBaby, setEditingBaby] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [avatarColor, setAvatarColor] = useState('#7B6CFF');

  const { data: babiesData, isLoading } = useQuery({
    queryKey: ['babies'],
    queryFn: babyService.getBabies,
  });

  const createBabyMutation = useMutation({
    mutationFn: babyService.createBaby,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['babies'] });
      refreshBabies();
      setShowForm(false);
      resetForm();
    },
  });

  const updateBabyMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => babyService.updateBaby(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['babies'] });
      refreshBabies();
      setEditingBaby(null);
      resetForm();
    },
  });

  const deleteBabyMutation = useMutation({
    mutationFn: babyService.deleteBaby,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['babies'] });
      refreshBabies();
    },
  });

  const resetForm = () => {
    setName('');
    setDob('');
    setGender('');
    setAvatarColor('#7B6CFF');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBaby) {
      updateBabyMutation.mutate({
        id: editingBaby,
        data: { name, dob, gender: gender || undefined, avatarColor },
      });
    } else {
      createBabyMutation.mutate({ name, dob, gender: gender || undefined, avatarColor });
    }
  };

  const startEdit = (baby: any) => {
    setEditingBaby(baby.id);
    setName(baby.name);
    setDob(baby.dob.split('T')[0]);
    setGender(baby.gender || '');
    setAvatarColor(baby.avatarColor || '#7B6CFF');
    setShowForm(true);
  };

  const getBabyPhotoUrl = (photoUrl?: string) => {
    if (photoUrl) {
      return `${API_URL}${photoUrl}`;
    }
    return null;
  };

  const babies = babiesData?.babies || [];

  return (
    <div className="pt-20 px-4 pb-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-text-secondary hover:text-text-primary mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back to Home</span>
        </button>

        <PageHeader title="Baby Profiles" subtitle="Manage your baby profiles" />

        {showForm && (
          <GlassCard className="mb-6">
            <h3 className="text-sm font-medium text-text-primary mb-4">
              {editingBaby ? 'Edit Baby' : 'Add New Baby'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Date of Birth</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  required
                  max={new Date().toISOString().split('T')[0]}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Gender (optional)</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="input-field"
                >
                  <option value="">Not specified</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Avatar Color</label>
                <input
                  type="color"
                  value={avatarColor}
                  onChange={(e) => setAvatarColor(e.target.value)}
                  className="w-full h-10 bg-surface-light border border-border rounded-xl cursor-pointer"
                />
              </div>
              <div className="flex space-x-3">
                <button type="submit" className="glass-button" disabled={createBabyMutation.isPending || updateBabyMutation.isPending}>
                  {editingBaby ? (updateBabyMutation.isPending ? 'Saving...' : 'Save') : (createBabyMutation.isPending ? 'Creating...' : 'Create')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingBaby(null);
                    resetForm();
                  }}
                  className="secondary-button"
                >
                  Cancel
                </button>
              </div>
            </form>
          </GlassCard>
        )}

        {!showForm && (
          <button
            onClick={() => {
              setShowForm(true);
              setEditingBaby(null);
              resetForm();
            }}
            className="glass-button mb-6"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Baby</span>
          </button>
        )}

        {isLoading ? (
          <div className="text-text-secondary text-sm">Loading...</div>
        ) : babies.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {babies.map((baby) => (
              <GlassCard
                key={baby.id}
                className={`cursor-pointer ${
                  selectedBaby?.id === baby.id ? 'border-[#7B6CFF]' : ''
                }`}
                onClick={() => setSelectedBaby(baby)}
              >
                <div className="flex items-center space-x-4 mb-3">
                  {getBabyPhotoUrl(baby.photoUrl) ? (
                    <img
                      src={getBabyPhotoUrl(baby.photoUrl)!}
                      alt={baby.name}
                      className="w-14 h-14 rounded-xl object-cover border-2 border-border"
                    />
                  ) : (
                    <div
                      className="w-14 h-14 rounded-xl flex items-center justify-center text-lg font-semibold text-white"
                      style={{ backgroundColor: baby.avatarColor || '#7B6CFF' }}
                    >
                      {baby.name.charAt(0)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-text-primary truncate">{baby.name}</h3>
                    <p className="text-sm text-text-secondary">{baby.age || 'Loading...'}</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      startEdit(baby);
                    }}
                    className="flex-1 pill-button bg-[#7B6CFF]/10 text-[#7B6CFF] hover:bg-[#7B6CFF]/20 text-sm"
                  >
                    <Edit2 className="w-3.5 h-3.5 inline mr-1.5" />
                    Edit
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Delete ${baby.name}? This will remove all associated data.`)) {
                        deleteBabyMutation.mutate(baby.id);
                      }
                    }}
                    className="flex-1 pill-button bg-[#FFBFA3]/10 text-[#FF9A76] hover:bg-[#FFBFA3]/20 text-sm"
                  >
                    <Trash2 className="w-3.5 h-3.5 inline mr-1.5" />
                    Delete
                  </button>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : (
          <GlassCard>
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-2xl bg-[#7B6CFF]/10 mx-auto mb-4 flex items-center justify-center">
                <Baby className="w-8 h-8 text-[#7B6CFF]" />
              </div>
              <p className="text-sm text-text-secondary mb-4">No baby profiles yet</p>
              <button
                onClick={() => {
                  setShowForm(true);
                  resetForm();
                }}
                className="glass-button"
              >
                Create Your First Baby Profile
              </button>
            </div>
          </GlassCard>
        )}
      </div>
    </div>
  );
};

export default Profiles;