import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Play, Pause, Square, Clock } from 'lucide-react';
import { useBaby } from '../context/BabyContext';
import { trackerService } from '../services/trackerService';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';
import { format } from 'date-fns';

const Feeding = () => {
  const { selectedBaby } = useBaby();
  const queryClient = useQueryClient();
  const [timer, setTimer] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [feedingType, setFeedingType] = useState<'nursing' | 'bottle' | 'solids'>('nursing');
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [notes, setNotes] = useState('');

  const { data: feedingsData } = useQuery({
    queryKey: ['feedings', selectedBaby?.id],
    queryFn: () => selectedBaby ? trackerService.getFeedings(selectedBaby.id) : null,
    enabled: !!selectedBaby,
  });

  const createFeedingMutation = useMutation({
    mutationFn: trackerService.createFeeding,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feedings', selectedBaby?.id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', selectedBaby?.id] });
      setTimer(0);
      setIsRunning(false);
      setStartTime(null);
      setNotes('');
    },
  });

  const startTimer = () => {
    setIsRunning(true);
    setStartTime(new Date());
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const stopTimer = () => {
    if (startTime && selectedBaby) {
      const endTime = new Date();
      const durationSeconds = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);
      createFeedingMutation.mutate({
        babyId: selectedBaby.id,
        type: feedingType,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        durationSeconds,
        notes: notes || undefined,
      });
    }
  };

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning) {
      interval = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const circumference = 2 * Math.PI * 90;
  const progress = timer > 0 ? (timer / 3600) * circumference : 0;

  if (!selectedBaby) {
    return (
      <div className="pt-20 px-4">
        <PageHeader title="Feeding Tracker" subtitle="Select a baby profile to track feeding" />
      </div>
    );
  }

  return (
    <div className="pt-20 px-4 pb-8">
      <div className="max-w-4xl mx-auto">
        <PageHeader title="Feeding Tracker" subtitle={`Tracking for ${selectedBaby.name}`} />

        {/* Timer */}
        <GlassCard className="mb-8">
          <div className="flex flex-col items-center">
            <div className="mb-6">
              <div className="relative w-64 h-64">
                <svg className="transform -rotate-90 w-64 h-64">
                  <circle
                    cx="128"
                    cy="128"
                    r="90"
                    stroke="rgba(34, 211, 238, 0.2)"
                    strokeWidth="8"
                    fill="none"
                  />
                  <circle
                    cx="128"
                    cy="128"
                    r="90"
                    stroke="#22d3ee"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference - progress}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <Clock className="w-8 h-8 text-primary mx-auto mb-2" />
                    <div className="text-4xl font-bold text-text-primary">{formatTime(timer)}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex space-x-2 mb-4">
              {(['nursing', 'bottle', 'solids'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setFeedingType(type)}
                  className={`pill-button ${
                    feedingType === type
                      ? 'bg-primary/20 text-primary border border-primary/50'
                      : 'bg-background-light/50 text-text-secondary'
                  }`}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </button>
              ))}
            </div>

            <div className="flex space-x-4 mb-4">
              {!isRunning && timer === 0 && (
                <button onClick={startTimer} className="glass-button flex items-center space-x-2">
                  <Play className="w-4 h-4" />
                  <span>Start</span>
                </button>
              )}
              {isRunning && (
                <>
                  <button onClick={pauseTimer} className="glass-button flex items-center space-x-2">
                    <Pause className="w-4 h-4" />
                    <span>Pause</span>
                  </button>
                  <button onClick={stopTimer} className="glass-button flex items-center space-x-2">
                    <Square className="w-4 h-4" />
                    <span>Stop & Save</span>
                  </button>
                </>
              )}
            </div>

            <div className="w-full max-w-md">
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

        {/* Recent Feedings */}
        <GlassCard>
          <h3 className="text-lg font-semibold text-text-primary mb-4">Recent Feedings</h3>
          {feedingsData?.feedings && feedingsData.feedings.length > 0 ? (
            <div className="space-y-2">
              {feedingsData.feedings.slice(0, 10).map((feeding) => (
                <div
                  key={feeding.id}
                  className="p-3 rounded-lg bg-background-light/50 border border-primary/20"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-text-primary font-medium">
                        {feeding.type.charAt(0).toUpperCase() + feeding.type.slice(1)}
                      </span>
                      <span className="text-text-secondary ml-2">
                        {format(new Date(feeding.startTime), 'MMM d, h:mm a')}
                      </span>
                    </div>
                    {feeding.durationSeconds && (
                      <span className="text-primary">
                        {formatTime(feeding.durationSeconds)}
                      </span>
                    )}
                  </div>
                  {feeding.notes && (
                    <p className="text-sm text-text-secondary mt-1">{feeding.notes}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-text-secondary">No feedings logged yet</p>
          )}
        </GlassCard>
      </div>
    </div>
  );
};

export default Feeding;

