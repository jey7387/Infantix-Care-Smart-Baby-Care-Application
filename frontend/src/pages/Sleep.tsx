import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Moon, Sun, Play, Square, ArrowLeft, Plus, X, ChevronLeft, ChevronRight, Sparkles, TrendingUp, Trash2 } from 'lucide-react';
import { useBaby } from '../context/BabyContext';
import { trackerService } from '../services/trackerService';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';
import { format, startOfWeek, endOfWeek, addWeeks, subWeeks, eachDayOfInterval, isToday, isSameDay } from 'date-fns';

const Sleep = () => {
  const navigate = useNavigate();
  const { selectedBaby } = useBaby();
  const queryClient = useQueryClient();
  const [isTracking, setIsTracking] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [notes, setNotes] = useState('');
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [manualStartTime, setManualStartTime] = useState('');
  const [manualEndTime, setManualEndTime] = useState('');
  const [manualType, setManualType] = useState<'nap' | 'night'>('nap');
  const [manualNotes, setManualNotes] = useState('');
  const [currentWeek, setCurrentWeek] = useState(new Date());

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 6 });
  const weekEnd = endOfWeek(currentWeek, { weekStartsOn: 6 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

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
      setShowManualEntry(false);
      setManualStartTime('');
      setManualEndTime('');
      setManualNotes('');
    },
  });

  const deleteSleepMutation = useMutation({
    mutationFn: trackerService.deleteSleep,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sleep', selectedBaby?.id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', selectedBaby?.id] });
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

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBaby || !manualStartTime || !manualEndTime) return;

    const start = new Date(manualStartTime);
    const end = new Date(manualEndTime);
    const durationSeconds = Math.floor((end.getTime() - start.getTime()) / 1000);

    createSleepMutation.mutate({
      babyId: selectedBaby.id,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      durationSeconds,
      classification: manualType,
      notes: manualNotes || undefined,
    });
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const weeklyStats = useMemo(() => {
    if (!sleepData?.sessions) return { dayAvg: 0, nightAvg: 0, totalWeek: 0, dailyData: [] };
    
    const dailyData = weekDays.map(day => {
      const daySessions = sleepData.sessions.filter(s => isSameDay(new Date(s.startTime), day));
      const napTime = daySessions.filter(s => s.classification === 'nap').reduce((sum, s) => sum + (s.durationSeconds || 0), 0);
      const nightTime = daySessions.filter(s => s.classification === 'night').reduce((sum, s) => sum + (s.durationSeconds || 0), 0);
      return { date: day, nap: napTime, night: nightTime, total: napTime + nightTime };
    });

    const totalDays = dailyData.filter(d => d.total > 0).length || 1;
    const dayAvg = Math.round(dailyData.reduce((sum, d) => sum + d.nap, 0) / totalDays / 3600);
    const nightAvg = Math.round(dailyData.reduce((sum, d) => sum + d.night, 0) / totalDays / 3600);
    const totalWeek = Math.round(dailyData.reduce((sum, d) => sum + d.total, 0) / 3600);

    return { dayAvg, nightAvg, totalWeek, dailyData };
  }, [sleepData, weekDays]);

  const aiInsight = useMemo(() => {
    if (!sleepData?.sessions || sleepData.sessions.length < 3) return null;
    
    const todaySleep = weeklyStats.dailyData.find(d => isToday(d.date));
    const avgDaily = weeklyStats.totalWeek / 7;
    const todayTotal = todaySleep?.total || 0;
    
    if (todayTotal < avgDaily * 0.8) {
      return {
        insight: `Baby slept ${Math.round((avgDaily - todayTotal / 3600))} hours less than usual today.`,
        tip: 'Try a calming bedtime routine 30 minutes earlier.',
      };
    } else if (todayTotal > avgDaily * 1.2) {
      return {
        insight: 'Great sleep day! Baby rested more than usual.',
        tip: 'Consistent patterns help maintain this quality.',
      };
    }
    return {
      insight: 'Sleep patterns are stable today.',
      tip: 'Keep maintaining the current routine for best results.',
    };
  }, [sleepData, weeklyStats]);

  if (!selectedBaby) {
    return (
      <div className="pt-20 px-6">
        <PageHeader title="Sleep Tracker" subtitle="Select a baby profile to track sleep" />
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

        <PageHeader title="Sleep Tracker" subtitle={`Tracking for ${selectedBaby.name}`} />

        <div className="flex items-center justify-between mb-6 p-3 rounded-2xl bg-surface border border-border">
          <button onClick={() => setCurrentWeek(subWeeks(currentWeek, 1))} className="p-2 rounded-xl hover:bg-surface-light transition-colors">
            <ChevronLeft className="w-5 h-5 text-text-secondary" />
          </button>
          <span className="text-sm font-medium text-text-primary">
            {format(weekStart, 'd MMM')} – {format(weekEnd, 'd MMM')}
          </span>
          <button onClick={() => setCurrentWeek(addWeeks(currentWeek, 1))} className="p-2 rounded-xl hover:bg-surface-light transition-colors">
            <ChevronRight className="w-5 h-5 text-text-secondary" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="stat-card-orange">
            <div className="flex items-center space-x-2 mb-2">
              <Sun className="w-5 h-5" />
              <span className="text-xs opacity-90">Day Avg</span>
            </div>
            <p className="text-2xl font-bold">{weeklyStats.dayAvg}h</p>
          </div>
          <div className="stat-card-purple">
            <div className="flex items-center space-x-2 mb-2">
              <Moon className="w-5 h-5" />
              <span className="text-xs opacity-90">Night Avg</span>
            </div>
            <p className="text-2xl font-bold">{weeklyStats.nightAvg}h</p>
          </div>
          <div className="stat-card-mint">
            <div className="flex items-center space-x-2 mb-2">
              <TrendingUp className="w-5 h-5" />
              <span className="text-xs opacity-90">Total Sleep</span>
            </div>
            <p className="text-2xl font-bold">{weeklyStats.totalWeek}h</p>
          </div>
        </div>

        <GlassCard className="mb-6">
          <h3 className="text-sm font-semibold text-text-primary mb-4">Total Sleep Time (hours)</h3>
          <div className="border-t border-border pt-4">
            <div className="relative">
              <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs text-text-muted pr-2">
                <span>24h</span>
                <span>18h</span>
                <span>12h</span>
                <span>6h</span>
                <span>0h</span>
              </div>
              <div className="ml-10 relative">
                <div className="absolute inset-0 flex flex-col justify-between">
                  <div className="border-t border-border/30"></div>
                  <div className="border-t border-border/30"></div>
                  <div className="border-t border-border/30"></div>
                  <div className="border-t border-border/30"></div>
                </div>
                <div className="flex items-end justify-between h-40 gap-2 relative z-10">
                  {weeklyStats.dailyData.map((day, i) => {
                    const maxHours = 24;
                    const height = Math.min((day.total / 3600 / maxHours) * 100, 100);
                    const isCurrentDay = isToday(day.date);
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center group">
                        {day.total > 0 && (
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mb-2 transition-all ${isCurrentDay ? 'bg-[#7B6CFF] text-white shadow-md' : 'bg-surface-light text-text-secondary group-hover:bg-[#7B6CFF]/10'}`}>
                            {Math.round(day.total / 3600)}
                          </div>
                        )}
                        <div className="w-full flex-1 flex items-end relative">
                          <div
                            className={`w-full rounded-t-xl transition-all duration-300 group-hover:scale-105 ${isCurrentDay ? 'bg-gradient-to-t from-[#7B6CFF] to-[#A18CFF] shadow-lg' : 'bg-gradient-to-t from-[#E3E4EC] to-[#F3F4F9] dark:from-[#252538] dark:to-[#1C1C2E] group-hover:from-[#7B6CFF]/30 group-hover:to-[#A18CFF]/20'}`}
                            style={{ height: `${height}%`, minHeight: day.total > 0 ? '12px' : '0' }}
                          />
                          {day.total > 0 && (
                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                              <div className="bg-surface border border-border shadow-lg rounded-lg px-2 py-1 text-xs text-text-primary whitespace-nowrap">
                                {formatDuration(day.total)}
                              </div>
                            </div>
                          )}
                        </div>
                        <span className={`text-xs mt-2 ${isCurrentDay ? 'text-[#7B6CFF] font-semibold' : 'text-text-muted'}`}>
                          {format(day.date, 'EEE')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </GlassCard>

        {aiInsight && (
          <div className="insight-card mb-6">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-xl bg-[#7B6CFF]/20 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-5 h-5 text-[#7B6CFF]" />
              </div>
              <div>
                <p className="text-sm text-text-primary font-medium mb-1">{aiInsight.insight}</p>
                <p className="text-xs text-text-secondary">{aiInsight.tip}</p>
              </div>
            </div>
          </div>
        )}

        <GlassCard className="mb-6">
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-[#7B6CFF]/10 flex items-center justify-center mb-4">
              <Moon className="w-8 h-8 text-[#7B6CFF]" />
            </div>
            {!isTracking ? (
              <button
                onClick={startSleep}
                className="glass-button flex items-center space-x-2 mb-4"
              >
                <Play className="w-4 h-4" />
                <span>Start Sleep Session</span>
              </button>
            ) : (
              <>
                <div className="text-center mb-4">
                  <p className="text-sm text-text-secondary mb-1">Sleep session started</p>
                  {startTime && (
                    <p className="text-2xl font-bold text-text-primary">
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
            <div className="w-full max-w-sm mt-2">
              <label className="block text-sm text-text-secondary mb-1.5">Notes (optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="input-field"
                rows={2}
              />
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <h3 className="text-sm font-medium text-text-primary mb-3">Recent Sleep Sessions</h3>
          {sleepData?.sessions && sleepData.sessions.length > 0 ? (
            <div className="space-y-2">
              {sleepData.sessions.slice(0, 20).map((session) => (
                <div
                  key={session.id}
                  className="p-3 rounded-xl bg-background-light border border-border"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${session.classification === 'night' ? 'bg-[#7B6CFF]/20' : 'bg-[#FFBFA3]/20'}`}>
                        {session.classification === 'night' ? (
                          <Moon className="w-4 h-4 text-[#7B6CFF]" />
                        ) : (
                          <Sun className="w-4 h-4 text-[#FF9A76]" />
                        )}
                      </div>
                      <div>
                        <span className="text-sm text-text-primary font-medium capitalize">
                          {session.classification}
                        </span>
                        <p className="text-xs text-text-muted">
                          {format(new Date(session.startTime), 'MMM d, h:mm a')}
                          {session.endTime && ` - ${format(new Date(session.endTime), 'h:mm a')}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {session.durationSeconds && (
                        <span className="text-sm font-medium text-primary px-2 py-1 rounded-lg bg-primary/10">
                          {formatDuration(session.durationSeconds)}
                        </span>
                      )}
                      <button
                        onClick={() => {
                          if (confirm('Delete this sleep session?')) {
                            deleteSleepMutation.mutate(session.id);
                          }
                        }}
                        className="p-2 rounded-lg hover:bg-[#FFBFA3]/10 text-text-secondary hover:text-[#FF9A76] transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {session.notes && (
                    <p className="text-xs text-text-secondary mt-2 pl-11">{session.notes}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-text-secondary">No sleep sessions logged yet</p>
          )}
        </GlassCard>

        <button
          onClick={() => setShowManualEntry(true)}
          className="fixed bottom-6 right-6 w-14 h-14 rounded-2xl bg-gradient-to-br from-[#7B6CFF] to-[#3A2E91] text-white shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
        >
          <Plus className="w-6 h-6" />
        </button>

        {showManualEntry && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-surface rounded-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto border border-border">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-text-primary">Add Sleep Entry</h3>
                <button onClick={() => setShowManualEntry(false)} className="p-2 rounded-lg hover:bg-background-light">
                  <X className="w-5 h-5 text-text-secondary" />
                </button>
              </div>
              <form onSubmit={handleManualSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm text-text-secondary mb-1.5">Sleep Type</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setManualType('nap')}
                      className={`flex-1 p-3 rounded-xl border transition-all flex items-center justify-center space-x-2 ${manualType === 'nap' ? 'border-[#FFBFA3] bg-[#FFBFA3]/10' : 'border-border'}`}
                    >
                      <Sun className="w-4 h-4 text-[#FF9A76]" />
                      <span className="text-sm">Nap</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setManualType('night')}
                      className={`flex-1 p-3 rounded-xl border transition-all flex items-center justify-center space-x-2 ${manualType === 'night' ? 'border-[#7B6CFF] bg-[#7B6CFF]/10' : 'border-border'}`}
                    >
                      <Moon className="w-4 h-4 text-[#7B6CFF]" />
                      <span className="text-sm">Night</span>
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-text-secondary mb-1.5">Start Time</label>
                  <input
                    type="datetime-local"
                    value={manualStartTime}
                    onChange={(e) => setManualStartTime(e.target.value)}
                    required
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm text-text-secondary mb-1.5">End Time</label>
                  <input
                    type="datetime-local"
                    value={manualEndTime}
                    onChange={(e) => setManualEndTime(e.target.value)}
                    required
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm text-text-secondary mb-1.5">Notes (optional)</label>
                  <textarea
                    value={manualNotes}
                    onChange={(e) => setManualNotes(e.target.value)}
                    className="input-field"
                    rows={2}
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowManualEntry(false)}
                    className="flex-1 px-4 py-3 border border-border rounded-xl text-text-secondary hover:bg-background-light transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={createSleepMutation.isPending}
                    className="flex-1 glass-button"
                  >
                    {createSleepMutation.isPending ? 'Saving...' : 'Save Entry'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sleep;