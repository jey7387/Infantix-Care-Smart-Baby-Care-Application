import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, Baby } from 'lucide-react';
import { useBaby } from '../context/BabyContext';
import { babyService } from '../services/babyService';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';

const Profiles = () => {
  const { selectedBaby, setSelectedBaby, refreshBabies } = useBaby();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingBaby, setEditingBaby] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [avatarColor, setAvatarColor] = useState('#22d3ee');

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
    setAvatarColor('#22d3ee');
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
    setAvatarColor(baby.avatarColor || '#22d3ee');
    setShowForm(true);
  };

  const babies = babiesData?.babies || [];

  return (
    <div className="pt-20 px-4 pb-8">
      <div className="max-w-4xl mx-auto">
        <PageHeader title="Baby Profiles" subtitle="Manage your baby profiles" />

        {/* Create/Edit Form */}
        {showForm && (
          <GlassCard className="mb-8">
            <h3 className="text-lg font-semibold text-text-primary mb-4">
              {editingBaby ? 'Edit Baby' : 'Add New Baby'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-text-secondary mb-2">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-4 py-2 bg-background-light/50 border border-primary/30 rounded-lg text-text-primary"
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-2">Date of Birth</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  required
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-2 bg-background-light/50 border border-primary/30 rounded-lg text-text-primary"
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-2">Gender (optional)</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-4 py-2 bg-background-light/50 border border-primary/30 rounded-lg text-text-primary"
                >
                  <option value="">Not specified</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-2">Avatar Color</label>
                <input
                  type="color"
                  value={avatarColor}
                  onChange={(e) => setAvatarColor(e.target.value)}
                  className="w-full h-12 bg-background-light/50 border border-primary/30 rounded-lg"
                />
              </div>
              <div className="flex space-x-2">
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
                  className="glass-button"
                >
                  Cancel
                </button>
              </div>
            </form>
          </GlassCard>
        )}

        {/* Create Button */}
        {!showForm && (
          <button
            onClick={() => {
              setShowForm(true);
              setEditingBaby(null);
              resetForm();
            }}
            className="glass-button flex items-center space-x-2 mb-8"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Baby</span>
          </button>
        )}

        {/* Babies List */}
        {isLoading ? (
          <div className="text-text-secondary">Loading...</div>
        ) : babies.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {babies.map((baby) => (
              <GlassCard
                key={baby.id}
                className={`cursor-pointer hover:scale-105 transition-transform ${
                  selectedBaby?.id === baby.id ? 'border-primary border-2' : ''
                }`}
                onClick={() => setSelectedBaby(baby)}
              >
                <div className="flex items-center space-x-4 mb-4">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold"
                    style={{ backgroundColor: baby.avatarColor || '#22d3ee' }}
                  >
                    {baby.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-text-primary">{baby.name}</h3>
                    <p className="text-text-secondary">{baby.age || 'Loading...'}</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      startEdit(baby);
                    }}
                    className="flex-1 pill-button bg-primary/20 text-primary hover:bg-primary/30"
                  >
                    <Edit2 className="w-4 h-4 inline mr-2" />
                    Edit
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Delete ${baby.name}? This will remove all associated data.`)) {
                        deleteBabyMutation.mutate(baby.id);
                      }
                    }}
                    className="flex-1 pill-button bg-amber-500/20 text-amber-400 hover:bg-amber-500/30"
                  >
                    <Trash2 className="w-4 h-4 inline mr-2" />
                    Delete
                  </button>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : (
          <GlassCard>
            <div className="text-center py-8">
              <Baby className="w-16 h-16 text-text-secondary mx-auto mb-4" />
              <p className="text-text-secondary">No baby profiles yet</p>
              <button
                onClick={() => {
                  setShowForm(true);
                  resetForm();
                }}
                className="glass-button mt-4"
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

