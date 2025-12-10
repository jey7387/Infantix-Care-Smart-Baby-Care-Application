import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Bell, BellOff } from 'lucide-react';
import { useBaby } from '../context/BabyContext';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';
import { Reminder } from '../types';
import { format } from 'date-fns';

const Reminders = () => {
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
        <PageHeader
          title="Reminders & Alerts"
          subtitle={`Managing reminders for ${selectedBaby.name}`}
        />

        {/* Create Reminder Button */}
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="glass-button flex items-center space-x-2 mb-8"
          >
            <Plus className="w-4 h-4" />
            <span>Create Reminder</span>
          </button>
        )}

        {/* Create Reminder Form */}
        {showForm && (
          <GlassCard className="mb-8">
            <h3 className="text-lg font-semibold text-text-primary mb-4">New Reminder</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-text-secondary mb-2">Type</label>
                <select
                  value={reminderType}
                  onChange={(e) => setReminderType(e.target.value as any)}
                  className="w-full px-4 py-2 bg-background-light/50 border border-primary/30 rounded-lg text-text-primary"
                >
                  <option value="feeding">Feeding</option>
                  <option value="sleep">Sleep</option>
                  <option value="vaccination">Vaccination</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-2">Time</label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                  className="w-full px-4 py-2 bg-background-light/50 border border-primary/30 rounded-lg text-text-primary"
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-2">Message</label>
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Reminder message"
                  className="w-full px-4 py-2 bg-background-light/50 border border-primary/30 rounded-lg text-text-primary"
                />
              </div>
              <div className="flex space-x-2">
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
                  className="glass-button"
                >
                  Cancel
                </button>
              </div>
            </form>
          </GlassCard>
        )}

        {/* Reminders List */}
        <GlassCard>
          <h3 className="text-lg font-semibold text-text-primary mb-4">Active Reminders</h3>
          {reminders.length > 0 ? (
            <div className="space-y-2">
              {reminders.map((reminder) => (
                <div
                  key={reminder.id}
                  className="p-4 rounded-lg bg-background-light/50 border border-primary/20"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        {reminder.isActive ? (
                          <Bell className="w-4 h-4 text-primary" />
                        ) : (
                          <BellOff className="w-4 h-4 text-text-secondary" />
                        )}
                        <span className="text-text-primary font-medium capitalize">{reminder.type}</span>
                        {!reminder.isActive && (
                          <span className="text-xs text-text-secondary">(inactive)</span>
                        )}
                      </div>
                      <p className="text-text-secondary text-sm">{reminder.config.message || reminder.type}</p>
                      {reminder.nextRunAt && (
                        <p className="text-xs text-text-secondary mt-1">
                          Next: {format(new Date(reminder.nextRunAt), 'MMM d, h:mm a')}
                        </p>
                      )}
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          toggleReminderMutation.mutate({
                            id: reminder.id,
                            isActive: !reminder.isActive,
                          });
                        }}
                        className="p-2 rounded-lg hover:bg-background-light transition-colors"
                        title={reminder.isActive ? 'Deactivate' : 'Activate'}
                      >
                        {reminder.isActive ? (
                          <Bell className="w-4 h-4 text-primary" />
                        ) : (
                          <BellOff className="w-4 h-4 text-text-secondary" />
                        )}
                      </button>
                      <button
                        onClick={() => deleteReminderMutation.mutate(reminder.id)}
                        className="p-2 rounded-lg hover:bg-background-light transition-colors text-amber-400"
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
            <p className="text-text-secondary">No reminders created yet</p>
          )}
        </GlassCard>
      </div>
    </div>
  );
};

export default Reminders;

