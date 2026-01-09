import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, Settings as SettingsIcon, User, Shield, Camera, Trash2, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBaby } from '../context/BabyContext';
import { useTheme } from '../context/ThemeContext';
import { babyService } from '../services/babyService';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Settings = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { selectedBaby, refreshBabies } = useBaby();
  const { theme, toggleTheme } = useTheme();
  const [aiInsights, setAiInsights] = useState(true);
  const [externalResources, setExternalResources] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = useMutation({
    mutationFn: ({ babyId, file }: { babyId: string; file: File }) =>
      babyService.uploadPhoto(babyId, file),
    onSuccess: () => {
      refreshBabies();
      setUploading(false);
    },
    onError: () => {
      setUploading(false);
    },
  });

  const removeMutation = useMutation({
    mutationFn: (babyId: string) => babyService.removePhoto(babyId),
    onSuccess: () => {
      refreshBabies();
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedBaby) {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }
      setUploading(true);
      uploadMutation.mutate({ babyId: selectedBaby.id, file });
    }
  };

  const handleRemovePhoto = () => {
    if (selectedBaby && confirm('Remove baby photo?')) {
      removeMutation.mutate(selectedBaby.id);
    }
  };

  const getBabyPhotoUrl = () => {
    if (selectedBaby?.photoUrl) {
      return `${API_URL}${selectedBaby.photoUrl}`;
    }
    return null;
  };

  return (
    <div className="pt-20 px-6 pb-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-text-secondary hover:text-text-primary mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back to Home</span>
        </button>

        <PageHeader title="Settings" subtitle="Manage your account and preferences" />

        {selectedBaby && (
          <GlassCard className="mb-6">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 rounded-xl icon-container flex items-center justify-center">
                <Camera className="w-4 h-4 text-[#7B6CFF]" />
              </div>
              <h3 className="text-sm font-semibold text-text-primary">Baby Photo</h3>
            </div>
            <div className="flex items-center space-x-6">
              <div className="relative group">
                {getBabyPhotoUrl() ? (
                  <img
                    src={getBabyPhotoUrl()!}
                    alt={selectedBaby.name}
                    className="w-24 h-24 rounded-2xl object-cover border-2 border-border"
                  />
                ) : (
                  <div
                    className="w-24 h-24 rounded-2xl flex items-center justify-center text-2xl font-semibold text-white border-2 border-border"
                    style={{ backgroundColor: selectedBaby.avatarColor || '#7B6CFF' }}
                  >
                    {selectedBaby.name.charAt(0)}
                  </div>
                )}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Camera className="w-6 h-6 text-white" />
                </button>
              </div>
              <div className="flex-1">
                <p className="text-sm text-text-primary font-medium mb-1">{selectedBaby.name}</p>
                <p className="text-xs text-text-secondary mb-3">
                  {getBabyPhotoUrl() ? 'Click the photo to change' : 'Add a photo of your baby'}
                </p>
                <div className="flex space-x-2">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="pill-button bg-[#7B6CFF]/10 text-[#7B6CFF] hover:bg-[#7B6CFF]/20 text-sm"
                  >
                    {uploading ? 'Uploading...' : getBabyPhotoUrl() ? 'Change Photo' : 'Upload Photo'}
                  </button>
                  {getBabyPhotoUrl() && (
                    <button
                      onClick={handleRemovePhoto}
                      disabled={removeMutation.isPending}
                      className="pill-button bg-[#FFBFA3]/10 text-[#FF9A76] hover:bg-[#FFBFA3]/20 text-sm"
                    >
                      <Trash2 className="w-3.5 h-3.5 inline mr-1" />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileSelect}
              className="hidden"
            />
          </GlassCard>
        )}

        <GlassCard className="mb-6">
          <div className="flex items-center space-x-2 mb-4">
            <div className="w-8 h-8 rounded-xl icon-container flex items-center justify-center">
              <User className="w-4 h-4 text-[#7B6CFF]" />
            </div>
            <h3 className="text-sm font-semibold text-text-primary">Account</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-text-secondary mb-1.5">Name</label>
              <input
                type="text"
                value={user?.name || ''}
                disabled
                className="input-field opacity-50"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-1.5">Email</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="input-field opacity-50"
              />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="mb-6">
          <div className="flex items-center space-x-2 mb-4">
            <div className="w-8 h-8 rounded-xl icon-container flex items-center justify-center">
              <SettingsIcon className="w-4 h-4 text-[#7B6CFF]" />
            </div>
            <h3 className="text-sm font-semibold text-text-primary">Appearance & AI</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 rounded-xl bg-surface-light border border-border">
              <div className="flex-1">
                <p className="text-sm text-text-primary font-medium">Theme</p>
                <p className="text-xs text-text-secondary mt-0.5">
                  {theme === 'dark' ? 'Dark mode for comfortable viewing' : 'Light mode for daytime use'}
                </p>
              </div>
              <button
                onClick={toggleTheme}
                className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#7B6CFF]/10 text-[#7B6CFF] hover:bg-[#7B6CFF]/20 transition-colors"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                <span className="text-sm font-medium">{theme === 'dark' ? 'Light' : 'Dark'}</span>
              </button>
            </div>
            <div className="flex items-center justify-between p-4 rounded-xl bg-surface-light border border-border">
              <div className="flex-1">
                <p className="text-sm text-text-primary font-medium">AI Insights</p>
                <p className="text-xs text-text-secondary mt-0.5">
                  Highlight gentle patterns in your baby's day.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={aiInsights}
                  onChange={(e) => setAiInsights(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-background border border-border rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-text-secondary after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#7B6CFF] peer-checked:after:bg-white"></div>
              </label>
            </div>
            <div className="flex items-center justify-between p-4 rounded-xl bg-surface-light border border-border">
              <div className="flex-1">
                <p className="text-sm text-text-primary font-medium">External Resources</p>
                <p className="text-xs text-text-secondary mt-0.5">
                  Show helpful article links in Parent Guide responses.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={externalResources}
                  onChange={(e) => setExternalResources(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-background border border-border rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-text-secondary after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#7B6CFF] peer-checked:after:bg-white"></div>
              </label>
            </div>
            <div className="p-4 rounded-xl bg-surface-light border border-border">
              <p className="text-sm text-text-primary font-medium mb-1">Microphone Access</p>
              <p className="text-xs text-text-secondary">
                We only access your microphone when you start a cry recording. Nothing is recorded without your action.
              </p>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center space-x-2 mb-4">
            <div className="w-8 h-8 rounded-xl icon-container flex items-center justify-center">
              <Shield className="w-4 h-4 text-[#7B6CFF]" />
            </div>
            <h3 className="text-sm font-semibold text-text-primary">Privacy & Security</h3>
          </div>
          <div className="space-y-1.5 text-xs text-text-secondary">
            <p>• All data is encrypted and stored securely</p>
            <p>• Your information is never shared with third parties</p>
            <p>• You can delete your account and all data at any time</p>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default Settings;