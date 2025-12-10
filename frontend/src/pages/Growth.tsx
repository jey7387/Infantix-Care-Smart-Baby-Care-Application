import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useBaby } from '../context/BabyContext';
import { trackerService } from '../services/trackerService';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';
import { format } from 'date-fns';

const Growth = () => {
  const { selectedBaby } = useBaby();
  const queryClient = useQueryClient();
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [headCircumference, setHeadCircumference] = useState('');
  const [notes, setNotes] = useState('');

  const { data: growthData } = useQuery({
    queryKey: ['growth', selectedBaby?.id],
    queryFn: () => selectedBaby ? trackerService.getGrowthEntries(selectedBaby.id) : null,
    enabled: !!selectedBaby,
  });

  const createGrowthMutation = useMutation({
    mutationFn: trackerService.createGrowth,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['growth', selectedBaby?.id] });
      setWeight('');
      setHeight('');
      setHeadCircumference('');
      setNotes('');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedBaby) {
      createGrowthMutation.mutate({
        babyId: selectedBaby.id,
        weightKg: weight ? parseFloat(weight) : undefined,
        heightCm: height ? parseFloat(height) : undefined,
        headCircumferenceCm: headCircumference ? parseFloat(headCircumference) : undefined,
        notes: notes || undefined,
      });
    }
  };

  const chartData = growthData?.entries
    .map((entry) => ({
      date: format(new Date(entry.date), 'MMM d'),
      weight: entry.weightKg,
      height: entry.heightCm,
      headCircumference: entry.headCircumferenceCm,
    }))
    .reverse() || [];

  if (!selectedBaby) {
    return (
      <div className="pt-20 px-4">
        <PageHeader title="Growth Tracker" subtitle="Select a baby profile to track growth" />
      </div>
    );
  }

  return (
    <div className="pt-20 px-4 pb-8">
      <div className="max-w-4xl mx-auto">
        <PageHeader title="Growth Tracker" subtitle={`Tracking for ${selectedBaby.name}`} />

        {/* Entry Form */}
        <GlassCard className="mb-8">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Add Growth Entry</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-text-secondary mb-2">Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full px-4 py-2 bg-background-light/50 border border-primary/30 rounded-lg text-text-primary"
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-2">Height (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="w-full px-4 py-2 bg-background-light/50 border border-primary/30 rounded-lg text-text-primary"
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-2">Head Circumference (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  value={headCircumference}
                  onChange={(e) => setHeadCircumference(e.target.value)}
                  className="w-full px-4 py-2 bg-background-light/50 border border-primary/30 rounded-lg text-text-primary"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-2">Notes (optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-2 bg-background-light/50 border border-primary/30 rounded-lg text-text-primary"
                rows={3}
              />
            </div>
            <button type="submit" className="glass-button" disabled={createGrowthMutation.isPending}>
              {createGrowthMutation.isPending ? 'Saving...' : 'Save Entry'}
            </button>
          </form>
        </GlassCard>

        {/* Charts */}
        {chartData.length > 0 && (
          <div className="grid grid-cols-1 gap-6 mb-8">
            <GlassCard>
              <h3 className="text-lg font-semibold text-text-primary mb-4">Weight Over Time</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#22d3ee" opacity={0.2} />
                  <XAxis dataKey="date" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '1px solid #22d3ee',
                      borderRadius: '8px',
                    }}
                  />
                  <Line type="monotone" dataKey="weight" stroke="#22d3ee" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </GlassCard>

            <GlassCard>
              <h3 className="text-lg font-semibold text-text-primary mb-4">Height Over Time</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#22d3ee" opacity={0.2} />
                  <XAxis dataKey="date" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '1px solid #22d3ee',
                      borderRadius: '8px',
                    }}
                  />
                  <Line type="monotone" dataKey="height" stroke="#22d3ee" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </GlassCard>
          </div>
        )}

        {/* Recent Entries */}
        <GlassCard>
          <h3 className="text-lg font-semibold text-text-primary mb-4">Recent Entries</h3>
          {growthData?.entries && growthData.entries.length > 0 ? (
            <div className="space-y-2">
              {growthData.entries.slice(0, 10).map((entry) => (
                <div
                  key={entry.id}
                  className="p-3 rounded-lg bg-background-light/50 border border-primary/20"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-text-secondary">
                      {format(new Date(entry.date), 'MMM d, yyyy')}
                    </span>
                    <div className="flex space-x-4 text-text-primary">
                      {entry.weightKg && <span>Weight: {entry.weightKg} kg</span>}
                      {entry.heightCm && <span>Height: {entry.heightCm} cm</span>}
                      {entry.headCircumferenceCm && (
                        <span>Head: {entry.headCircumferenceCm} cm</span>
                      )}
                    </div>
                  </div>
                  {entry.notes && (
                    <p className="text-sm text-text-secondary mt-1">{entry.notes}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-text-secondary">No growth entries yet</p>
          )}
        </GlassCard>
      </div>
    </div>
  );
};

export default Growth;

