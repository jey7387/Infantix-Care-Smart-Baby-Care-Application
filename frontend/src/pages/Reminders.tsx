import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Bell, BellOff, ArrowLeft } from 'lucide-react';
import { useBaby } from '../context/BabyContext';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';
import { Reminder } from '../types';
import { format } from 'date-fns';

const Reminders = () => {
  const navigate = useNavigate();
  const { selectedBaby } = useBaby();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [reminderType, setReminderType] = useState<'feeding' | 'sleep' | 'vaccination' | 'custom'>('feeding');
  const [time, setTime] = useState('');
  const [message, setMessage] = useState('');

  const { data: remindersData } = useQuery({
    queryKey: ['reminders', selectedBaby?.id],
    queryFn: async () => {
      if (!selectedBaby) return null;
      const response = await api.get<{ reminders: Reminder[] }>(
        `/api/reminders?babyId=${selectedBaby.id}`
      );
      return response.data;
    },
    enabled: !!selectedBaby,
  });

  const createReminderMutation = useMutation({
    mutationFn: async (data: {
      babyId: string;
      type: string;
      config: any;
    }) => {
      const response = await api.post('/api/reminders', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders', selectedBaby?.id] });
      setShowForm(false);
      setTime('');
      setMessage('');
    },
  });

  const deleteReminderMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/reminders/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders', selectedBaby?.id] });
    },
  });

  const toggleReminderMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const response = await api.put(`/api/reminders/${id}`, { isActive });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders', selectedBaby?.id] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedBaby) {
      createReminderMutation.mutate({
        babyId: selectedBaby.id,
        type: reminderType,
        config: {
          time,
          message: message || `${reminderType} reminder`,
        },
      });
    }
  };

  if (!selectedBaby) {
    return (
      <div className="pt-20 px-4">
        <PageHeader title="Reminders" subtitle="Select a baby profile to manage reminders" />
      </div>
    );
  }

  const reminders = remindersData?.reminders || [];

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

        <PageHeader
          title="Reminders & Alerts"
          subtitle={`Managing reminders for ${selectedBaby.name}`}
        />

        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="glass-button mb-6"
          >
            <Plus className="w-4 h-4" />
            <span>Create Reminder</span>
          </button>
        )}

        {showForm && (
          <GlassCard className="mb-6">
            <h3 className="text-sm font-medium text-text-primary mb-4">New Reminder</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Type</label>
                <select
                  value={reminderType}
                  onChange={(e) => setReminderType(e.target.value as any)}
                  className="input-field"
                >
                  <option value="feeding">Feeding</option>
                  <option value="sleep">Sleep</option>
                  <option value="vaccination">Vaccination</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Time</label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Message</label>
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Reminder message"
                  className="input-field"
                />
              </div>
              <div className="flex space-x-3">
                <button type="submit" className="glass-button" disabled={createReminderMutation.isPending}>
                  {createReminderMutation.isPending ? 'Creating...' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setTime('');
                    setMessage('');
                  }}
                  className="secondary-button"
                >
                  Cancel
                </button>
              </div>
            </form>
          </GlassCard>
        )}

        <GlassCard>
          <h3 className="text-sm font-medium text-text-primary mb-3">Active Reminders</h3>
          {reminders.length > 0 ? (
            <div className="space-y-2">
              {reminders.map((reminder) => (
                <div
                  key={reminder.id}
                  className="p-3 rounded-xl bg-surface-light border border-border"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        {reminder.isActive ? (
                          <Bell className="w-3.5 h-3.5 text-[#7B6CFF]" />
                        ) : (
                          <BellOff className="w-3.5 h-3.5 text-text-secondary" />
                        )}
                        <span className="text-sm text-text-primary font-medium capitalize">{reminder.type}</span>
                        {!reminder.isActive && (
                          <span className="text-xs text-text-muted">(inactive)</span>
                        )}
                      </div>
                      <p className="text-xs text-text-secondary">{reminder.config.message || reminder.type}</p>
                      {reminder.nextRunAt && (
                        <p className="text-xs text-text-muted mt-0.5">
                          Next: {format(new Date(reminder.nextRunAt), 'MMM d, h:mm a')}
                        </p>
                      )}
                    </div>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => {
                          toggleReminderMutation.mutate({
                            id: reminder.id,
                            isActive: !reminder.isActive,
                          });
                        }}
                        className="p-2 rounded-xl hover:bg-background transition-colors"
                        title={reminder.isActive ? 'Deactivate' : 'Activate'}
                      >
                        {reminder.isActive ? (
                          <Bell className="w-4 h-4 text-[#7B6CFF]" />
                        ) : (
                          <BellOff className="w-4 h-4 text-text-secondary" />
                        )}
                      </button>
                      <button
                        onClick={() => deleteReminderMutation.mutate(reminder.id)}
                        className="p-2 rounded-xl hover:bg-background transition-colors text-[#FF9A76]"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6">
              <div className="w-12 h-12 rounded-xl bg-[#7B6CFF]/10 mx-auto mb-3 flex items-center justify-center">
                <Bell className="w-6 h-6 text-[#7B6CFF]" />
              </div>
              <p className="text-sm text-text-secondary">No reminders created yet</p>
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
};

export default Reminders;