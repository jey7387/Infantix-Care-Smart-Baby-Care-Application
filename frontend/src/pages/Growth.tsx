import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowLeft } from 'lucide-react';
import { useBaby } from '../context/BabyContext';
import { useTheme } from '../context/ThemeContext';
import { trackerService } from '../services/trackerService';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';
import { format } from 'date-fns';

const Growth = () => {
  const navigate = useNavigate();
  const { selectedBaby } = useBaby();
  const { theme } = useTheme();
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

  const chartColors = {
    grid: theme === 'dark' ? '#252538' : '#E3E4EC',
    axis: theme === 'dark' ? '#6B6B7B' : '#8B8B97',
    primary: theme === 'dark' ? '#7B6CFF' : '#7B6CFF',
    tooltip: { 
      bg: theme === 'dark' ? '#161623' : '#FFFFFF', 
      border: theme === 'dark' ? '#252538' : '#E3E4EC' 
    },
  };

  if (!selectedBaby) {
    return (
      <div className="pt-20 px-6">
        <PageHeader title="Growth Tracker" subtitle="Select a baby profile to track growth" />
      </div>
    );
  }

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

        <PageHeader title="Growth Tracker" subtitle={`Tracking for ${selectedBaby.name}`} />

        <GlassCard className="mb-6">
          <h3 className="text-sm font-semibold text-text-primary mb-4">Add Growth Entry</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Height (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Head Circumference (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  value={headCircumference}
                  onChange={(e) => setHeadCircumference(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-1.5">Notes (optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="input-field"
                rows={2}
              />
            </div>
            <button type="submit" className="glass-button" disabled={createGrowthMutation.isPending}>
              {createGrowthMutation.isPending ? 'Saving...' : 'Save Entry'}
            </button>
          </form>
        </GlassCard>

        {chartData.length > 0 && (
          <div className="grid grid-cols-1 gap-4 mb-6">
            <GlassCard>
              <h3 className="text-sm font-medium text-text-primary mb-4">Weight Over Time</h3>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                  <XAxis dataKey="date" stroke={chartColors.axis} fontSize={12} />
                  <YAxis stroke={chartColors.axis} fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: chartColors.tooltip.bg,
                      border: `1px solid ${chartColors.tooltip.border}`,
                      borderRadius: '6px',
                      fontSize: '12px',
                    }}
                  />
                  <Line type="monotone" dataKey="weight" stroke={chartColors.primary} strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </GlassCard>

            <GlassCard>
              <h3 className="text-sm font-medium text-text-primary mb-4">Height Over Time</h3>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                  <XAxis dataKey="date" stroke={chartColors.axis} fontSize={12} />
                  <YAxis stroke={chartColors.axis} fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: chartColors.tooltip.bg,
                      border: `1px solid ${chartColors.tooltip.border}`,
                      borderRadius: '6px',
                      fontSize: '12px',
                    }}
                  />
                  <Line type="monotone" dataKey="height" stroke={chartColors.primary} strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </GlassCard>
          </div>
        )}

        <GlassCard>
          <h3 className="text-sm font-medium text-text-primary mb-3">Recent Entries</h3>
          {growthData?.entries && growthData.entries.length > 0 ? (
            <div className="space-y-2">
              {growthData.entries.slice(0, 10).map((entry) => (
                <div
                  key={entry.id}
                  className="p-3 rounded-md bg-background-light border border-border"
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs text-text-secondary">
                      {format(new Date(entry.date), 'MMM d, yyyy')}
                    </span>
                    <div className="flex space-x-3 text-sm text-text-primary">
                      {entry.weightKg && <span>Weight: {entry.weightKg} kg</span>}
                      {entry.heightCm && <span>Height: {entry.heightCm} cm</span>}
                      {entry.headCircumferenceCm && (
                        <span>Head: {entry.headCircumferenceCm} cm</span>
                      )}
                    </div>
                  </div>
                  {entry.notes && (
                    <p className="text-xs text-text-secondary mt-1">{entry.notes}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-text-secondary">No growth entries yet</p>
          )}
        </GlassCard>
      </div>
    </div>
  );
};

export default Growth;