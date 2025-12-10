import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Moon, Play, Square } from 'lucide-react';
import { useBaby } from '../context/BabyContext';
import { trackerService } from '../services/trackerService';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';
import { format } from 'date-fns';

const Sleep = () => {
  const { selectedBaby } = useBaby();
  const queryClient = useQueryClient();
  const [isTracking, setIsTracking] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [notes, setNotes] = useState('');

  const { data: sleepData } = useQuery({
    queryKey: ['sleep', selectedBaby?.id],
    queryFn: () => selectedBaby ? trackerService.getSleepSessions(selectedBaby.id) : null,
    enabled: !!selectedBaby,
  });

  const createSleepMutation = useMutation({
    mutationFn: trackerService.createSleep,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sleep', selectedBaby?.id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', selectedBaby?.id] });
      setIsTracking(false);
      setStartTime(null);
      setNotes('');
    },
  });

  const startSleep = () => {
    setIsTracking(true);
    setStartTime(new Date());
  };

  const stopSleep = () => {
    if (startTime && selectedBaby) {
      const endTime = new Date();
      const hour = endTime.getHours();
      const classification = (hour >= 19 || hour < 7) ? 'night' : 'nap';
      const durationSeconds = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);
      
      createSleepMutation.mutate({
        babyId: selectedBaby.id,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        durationSeconds,
        classification,
        notes: notes || undefined,
      });
    }
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  if (!selectedBaby) {
    return (
      <div className="pt-20 px-4">
        <PageHeader title="Sleep Tracker" subtitle="Select a baby profile to track sleep" />
      </div>
    );
  }

  return (
    <div className="pt-20 px-4 pb-8">
      <div className="max-w-4xl mx-auto">
        <PageHeader title="Sleep Tracker" subtitle={`Tracking for ${selectedBaby.name}`} />

        {/* Sleep Controls */}
        <GlassCard className="mb-8">
          <div className="flex flex-col items-center">
            <Moon className="w-16 h-16 text-primary mb-6" />
            {!isTracking ? (
              <>
                <button
                  onClick={startSleep}
                  className="glass-button flex items-center space-x-2 mb-4"
                >
                  <Play className="w-4 h-4" />
                  <span>Start Sleep Session</span>
                </button>
              </>
            ) : (
              <>
                <div className="text-center mb-4">
                  <p className="text-text-secondary mb-2">Sleep session started</p>
                  {startTime && (
                    <p className="text-lg text-text-primary">
                      {format(startTime, 'h:mm a')}
                    </p>
                  )}
                </div>
                <button
                  onClick={stopSleep}
                  className="glass-button flex items-center space-x-2 mb-4"
                >
                  <Square className="w-4 h-4" />
                  <span>End Sleep Session</span>
                </button>
              </>
            )}
            <div className="w-full max-w-md mt-4">
              <label className="block text-sm text-text-secondary mb-2">Notes (optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-2 bg-background-light/50 border border-primary/30 rounded-lg text-text-primary"
                rows={3}
              />
            </div>
          </div>
        </GlassCard>

        {/* Recent Sessions */}
        <GlassCard>
          <h3 className="text-lg font-semibold text-text-primary mb-4">Recent Sleep Sessions</h3>
          {sleepData?.sessions && sleepData.sessions.length > 0 ? (
            <div className="space-y-2">
              {sleepData.sessions.slice(0, 20).map((session) => (
                <div
                  key={session.id}
                  className="p-3 rounded-lg bg-background-light/50 border border-primary/20"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-text-primary font-medium capitalize">
                        {session.classification}
                      </span>
                      <span className="text-text-secondary ml-2">
                        {format(new Date(session.startTime), 'MMM d, h:mm a')}
                        {session.endTime && ` - ${format(new Date(session.endTime), 'h:mm a')}`}
                      </span>
                    </div>
                    {session.durationSeconds && (
                      <span className="text-primary">
                        {formatDuration(session.durationSeconds)}
                      </span>
                    )}
                  </div>
                  {session.notes && (
                    <p className="text-sm text-text-secondary mt-1">{session.notes}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-text-secondary">No sleep sessions logged yet</p>
          )}
        </GlassCard>
      </div>
    </div>
  );
};

export default Sleep;

