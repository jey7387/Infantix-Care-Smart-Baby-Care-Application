import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';
import { Settings as SettingsIcon, User, Bell, Shield } from 'lucide-react';

const Settings = () => {
  const { user } = useAuth();
  const [aiInsights, setAiInsights] = useState(true);
  const [externalResources, setExternalResources] = useState(true);

  return (
    <div className="pt-20 px-4 pb-8">
      <div className="max-w-4xl mx-auto">
        <PageHeader title="Settings" subtitle="Manage your account and preferences" />

        {/* Account Settings */}
        <GlassCard className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <User className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-text-primary">Account</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-text-secondary mb-2">Name</label>
              <input
                type="text"
                value={user?.name || ''}
                disabled
                className="w-full px-4 py-2 bg-background-light/50 border border-primary/30 rounded-lg text-text-primary opacity-50"
              />
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Email</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-4 py-2 bg-background-light/50 border border-primary/30 rounded-lg text-text-primary opacity-50"
              />
            </div>
          </div>
        </GlassCard>

        {/* AI & Permissions */}
        <GlassCard className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <SettingsIcon className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-text-primary">AI & Permissions</h3>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg bg-background-light/50 border border-primary/20">
              <div className="flex-1">
                <p className="text-text-primary font-medium">AI Insights</p>
                <p className="text-sm text-text-secondary">
                  Turning on AI insights lets Infantix Care+ highlight gentle patterns in your baby's day.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={aiInsights}
                  onChange={(e) => setAiInsights(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-background-light peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
            <div className="flex items-center justify-between p-4 rounded-lg bg-background-light/50 border border-primary/20">
              <div className="flex-1">
                <p className="text-text-primary font-medium">External Resources</p>
                <p className="text-sm text-text-secondary">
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
                <div className="w-11 h-6 bg-background-light peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
            <div className="p-4 rounded-lg bg-background-light/50 border border-primary/20">
              <p className="text-text-primary font-medium mb-2">Microphone Access</p>
              <p className="text-sm text-text-secondary">
                We only access your microphone when you start a cry recording. Nothing is recorded without your action.
              </p>
            </div>
          </div>
        </GlassCard>

        {/* Privacy & Security */}
        <GlassCard>
          <div className="flex items-center space-x-3 mb-4">
            <Shield className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-text-primary">Privacy & Security</h3>
          </div>
          <div className="space-y-2 text-sm text-text-secondary">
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

