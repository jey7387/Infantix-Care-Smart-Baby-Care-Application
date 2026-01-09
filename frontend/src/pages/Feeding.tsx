import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Play, Pause, Square, Clock, ArrowLeft, Plus, ChevronLeft, ChevronRight, Lightbulb, X, UtensilsCrossed, Baby as BabyIcon, Milk, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBaby } from '../context/BabyContext';
import { trackerService } from '../services/trackerService';
import GlassCard from '../components/GlassCard';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, startOfWeek, addDays, subMonths, addMonths, parseISO } from 'date-fns';

type FeedingMode = 'nursing' | 'bottle' | 'solids';
type NursingSide = 'left' | 'right';
type ViewMode = 'day' | 'week';

const Feeding = () => {
  const navigate = useNavigate();
  const { selectedBaby } = useBaby();
  const queryClient = useQueryClient();
  
  const [timer, setTimer] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [feedingType, setFeedingType] = useState<FeedingMode>('nursing');
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [notes, setNotes] = useState('');
  const [activeSide, setActiveSide] = useState<NursingSide>('left');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('day');
  const [showQuickLog, setShowQuickLog] = useState(false);
  const [quickLogDuration, setQuickLogDuration] = useState('');
  const [quickLogTime, setQuickLogTime] = useState(format(new Date(), 'HH:mm'));
  const [quickLogStartTime, setQuickLogStartTime] = useState('');
  const [quickLogEndTime, setQuickLogEndTime] = useState('');
  const [quickLogQuantity, setQuickLogQuantity] = useState('');
  const [quickLogType, setQuickLogType] = useState<FeedingMode>('nursing');
  const [quickLogSide, setQuickLogSide] = useState<NursingSide>('left');
  const [quickLogNotes, setQuickLogNotes] = useState('');

  const startOfCurrentMonth = startOfMonth(currentMonth);
  const endOfCurrentMonth = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: startOfCurrentMonth, end: endOfCurrentMonth });
  
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const { data: feedingsData, isLoading } = useQuery({
    queryKey: ['feedings', selectedBaby?.id, format(selectedDate, 'yyyy-MM-dd')],
    queryFn: () => selectedBaby ? trackerService.getFeedings(selectedBaby.id, format(selectedDate, 'yyyy-MM-dd')) : null,
    enabled: !!selectedBaby,
  });

  const { data: allFeedingsData } = useQuery({
    queryKey: ['feedings-all', selectedBaby?.id],
    queryFn: () => selectedBaby ? trackerService.getFeedings(selectedBaby.id) : null,
    enabled: !!selectedBaby,
  });

  const createFeedingMutation = useMutation({
    mutationFn: trackerService.createFeeding,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feedings'] });
      queryClient.invalidateQueries({ queryKey: ['feedings-all'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setTimer(0);
      setIsRunning(false);
      setStartTime(null);
      setNotes('');
      setShowQuickLog(false);
      setQuickLogDuration('');
    },
  });

  const deleteFeedingMutation = useMutation({
    mutationFn: trackerService.deleteFeeding,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feedings'] });
      queryClient.invalidateQueries({ queryKey: ['feedings-all'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const startTimer = () => {
    setIsRunning(true);
    setStartTime(new Date());
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const resumeTimer = () => {
    setIsRunning(true);
  };

  const stopTimer = () => {
    if (startTime && selectedBaby) {
      const endTime = new Date();
      const durationSeconds = timer;
      createFeedingMutation.mutate({
        babyId: selectedBaby.id,
        type: feedingType,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        durationSeconds,
        side: feedingType === 'nursing' ? activeSide : undefined,
        notes: notes || undefined,
      });
    }
  };

  const handleQuickLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBaby || !quickLogStartTime || !quickLogEndTime) return;
    
    const start = new Date(quickLogStartTime);
    const end = new Date(quickLogEndTime);
    const durationSeconds = Math.floor((end.getTime() - start.getTime()) / 1000);
    if (durationSeconds <= 0) return;

    createFeedingMutation.mutate({
      babyId: selectedBaby.id,
      type: quickLogType,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      durationSeconds,
      side: quickLogType === 'nursing' ? quickLogSide : undefined,
      quantity: quickLogQuantity ? parseFloat(quickLogQuantity) : undefined,
      notes: quickLogNotes || undefined,
    });
  };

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

  const todayFeedings = useMemo(() => {
    if (!feedingsData?.feedings) return [];
    return feedingsData.feedings;
  }, [feedingsData]);

  const insights = useMemo(() => {
    if (!allFeedingsData?.feedings || allFeedingsData.feedings.length === 0) {
      return null;
    }

    const feedings = allFeedingsData.feedings;
    const totalDuration = feedings.reduce((sum: number, f: any) => sum + (f.durationSeconds || 0), 0);
    const avgDuration = totalDuration / feedings.length;

    const hourCounts: Record<number, number> = {};
    feedings.forEach((f: any) => {
      const hour = new Date(f.startTime).getHours();
      hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    });
    const peakHour = Object.entries(hourCounts).sort((a, b) => b[1] - a[1])[0];

    const todayTotal = todayFeedings.reduce((sum: number, f: any) => sum + (f.durationSeconds || 0), 0);
    const daysMap: Record<string, number> = {};
    feedings.forEach((f: any) => {
      const day = format(parseISO(f.startTime), 'yyyy-MM-dd');
      daysMap[day] = (daysMap[day] || 0) + (f.durationSeconds || 0);
    });
    const days = Object.values(daysMap);
    const dailyAvg = days.length > 0 ? days.reduce((a, b) => a + b, 0) / days.length : 0;

    return {
      avgDuration: Math.round(avgDuration),
      peakWindow: peakHour ? `${peakHour[0]}:00 - ${(parseInt(peakHour[0]) + 1) % 24}:00` : 'N/A',
      todayTotal,
      dailyAvg: Math.round(dailyAvg),
      comparison: todayTotal > dailyAvg ? 'above' : todayTotal < dailyAvg * 0.8 ? 'below' : 'on-track',
    };
  }, [allFeedingsData, todayFeedings]);

  const getCircularTimeData = useMemo(() => {
    if (!feedingsData?.feedings) return [];
    return feedingsData.feedings.map((f: any) => {
      const start = new Date(f.startTime);
      const end = f.endTime ? new Date(f.endTime) : new Date(start.getTime() + (f.durationSeconds || 0) * 1000);
      const startAngle = (start.getHours() + start.getMinutes() / 60) * 15 - 90;
      const endAngle = (end.getHours() + end.getMinutes() / 60) * 15 - 90;
      return { ...f, startAngle, endAngle, start, end };
    });
  }, [feedingsData]);

  const getArcPath = (startAngle: number, endAngle: number, radius: number) => {
    const start = polarToCartesian(100, 100, radius, endAngle);
    const end = polarToCartesian(100, 100, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
  };

  const polarToCartesian = (cx: number, cy: number, radius: number, angleDeg: number) => {
    const angleRad = (angleDeg * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(angleRad),
      y: cy + radius * Math.sin(angleRad),
    };
  };

  const getFeedingColor = (type: string) => {
    switch (type) {
      case 'nursing': return '#7B6CFF';
      case 'bottle': return '#FFCCE5';
      case 'solids': return '#FFBFA3';
      default: return '#7B6CFF';
    }
  };

  if (!selectedBaby) {
    return (
      <div className="pt-20 px-6">
        <div className="max-w-4xl mx-auto text-center py-12">
          <GlassCard>
            <div className="py-8">
              <div className="w-16 h-16 rounded-2xl bg-[#7B6CFF]/10 mx-auto mb-4 flex items-center justify-center">
                <UtensilsCrossed className="w-8 h-8 text-[#7B6CFF]" />
              </div>
              <p className="text-text-secondary mb-6">Select a baby profile to track feeding</p>
              <button onClick={() => navigate('/profiles')} className="glass-button">
                Go to Profiles
              </button>
            </div>
          </GlassCard>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 px-6 pb-24">
      <div className="max-w-5xl mx-auto">
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-text-secondary hover:text-text-primary mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back to Home</span>
        </button>

        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-text-primary">Feeding</h1>
          <p className="text-sm text-text-secondary">Track feeding for {selectedBaby.name}</p>
        </div>

        <div className="flex justify-center mb-6">
          <div className="inline-flex bg-surface-light rounded-2xl p-1 border border-border">
            {(['nursing', 'bottle', 'solids'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setFeedingType(type)}
                className={`relative px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  feedingType === type
                    ? 'text-[#7B6CFF]'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {feedingType === type && (
                  <motion.div
                    layoutId="feedingTab"
                    className="absolute inset-0 bg-[#7B6CFF]/10 border border-[#7B6CFF]/30 rounded-xl"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                  />
                )}
                <span className="relative z-10 capitalize">{type}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard className="p-6">
            <div className="flex flex-col items-center">
              <div className="relative w-56 h-56 mb-6">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="112" cy="112" r="100" stroke="var(--color-border)" strokeWidth="8" fill="none" />
                  <circle
                    cx="112" cy="112" r="100"
                    stroke="var(--color-primary)"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={2 * Math.PI * 100}
                    strokeDashoffset={2 * Math.PI * 100 - (timer / 3600) * 2 * Math.PI * 100}
                    strokeLinecap="round"
                    className="transition-all duration-200"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  {isRunning && (
                    <div className="w-3 h-3 rounded-full bg-primary animate-pulse-soft mb-2" />
                  )}
                  <Clock className="w-5 h-5 text-primary mb-1" />
                  <div className="text-3xl font-semibold text-text-primary">{formatTime(timer)}</div>
                  {feedingType === 'nursing' && startTime && (
                    <div className="mt-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                      {activeSide === 'left' ? 'Left side' : 'Right side'}
                    </div>
                  )}
                </div>
              </div>

              {feedingType === 'nursing' && !isRunning && timer === 0 && (
                <div className="flex space-x-3 mb-4">
                  <button
                    onClick={() => setActiveSide('left')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      activeSide === 'left'
                        ? 'bg-primary/15 text-primary border border-primary/40'
                        : 'bg-background-light text-text-secondary border border-border hover:border-primary/30'
                    }`}
                  >
                    Left
                  </button>
                  <button
                    onClick={() => setActiveSide('right')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      activeSide === 'right'
                        ? 'bg-primary/15 text-primary border border-primary/40'
                        : 'bg-background-light text-text-secondary border border-border hover:border-primary/30'
                    }`}
                  >
                    Right
                  </button>
                </div>
              )}

              <div className="flex space-x-3 mb-4">
                {!isRunning && timer === 0 && (
                  <button onClick={startTimer} className="glass-button">
                    <Play className="w-4 h-4" />
                    <span>Start</span>
                  </button>
                )}
                {isRunning && (
                  <>
                    <button onClick={pauseTimer} className="px-5 py-2.5 border border-border text-text-secondary rounded-lg hover:bg-background-light transition-all text-sm flex items-center space-x-2">
                      <Pause className="w-4 h-4" />
                      <span>Pause</span>
                    </button>
                    <button onClick={stopTimer} className="glass-button">
                      <Square className="w-4 h-4" />
                      <span>Stop & Save</span>
                    </button>
                  </>
                )}
                {!isRunning && timer > 0 && (
                  <>
                    <button onClick={resumeTimer} className="px-5 py-2.5 border border-border text-text-secondary rounded-lg hover:bg-background-light transition-all text-sm flex items-center space-x-2">
                      <Play className="w-4 h-4" />
                      <span>Resume</span>
                    </button>
                    <button onClick={stopTimer} className="glass-button">
                      <Square className="w-4 h-4" />
                      <span>Stop & Save</span>
                    </button>
                  </>
                )}
              </div>

              <div className="w-full">
                <label className="block text-sm text-text-secondary mb-1.5">Notes (optional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="input-field"
                  rows={2}
                  placeholder="Any notes about this feeding..."
                />
              </div>
            </div>
          </GlassCard>

          <div className="space-y-6">
            <GlassCard className="p-4">
              <div className="flex items-center justify-between mb-3">
                <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-1 hover:bg-background-light rounded transition-colors">
                  <ChevronLeft className="w-5 h-5 text-text-secondary" />
                </button>
                <span className="text-sm font-medium text-text-primary">{format(currentMonth, 'MMMM yyyy')}</span>
                <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-1 hover:bg-background-light rounded transition-colors">
                  <ChevronRight className="w-5 h-5 text-text-secondary" />
                </button>
              </div>
              <div className="flex gap-1 overflow-x-auto pb-2">
                {weekDays.map((day) => {
                  const isSelected = isSameDay(day, selectedDate);
                  const isToday = isSameDay(day, new Date());
                  return (
                    <button
                      key={day.toISOString()}
                      onClick={() => setSelectedDate(day)}
                      className={`flex-1 min-w-[48px] py-2 px-2 rounded-lg text-center transition-all ${
                        isSelected
                          ? 'bg-primary/15 border border-primary/40'
                          : isToday
                          ? 'bg-background-light border border-border'
                          : 'hover:bg-background-light border border-transparent'
                      }`}
                    >
                      <div className={`text-xs ${isSelected ? 'text-primary' : 'text-text-muted'}`}>
                        {format(day, 'EEE')}
                      </div>
                      <div className={`text-sm font-medium ${isSelected ? 'text-primary' : 'text-text-primary'}`}>
                        {format(day, 'd')}
                      </div>
                    </button>
                  );
                })}
              </div>
            </GlassCard>

            <GlassCard className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-text-primary">24-Hour View</h3>
                <div className="flex bg-background-light rounded-lg p-0.5 border border-border">
                  {(['day', 'week'] as const).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setViewMode(mode)}
                      className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                        viewMode === mode ? 'bg-primary/15 text-primary' : 'text-text-secondary'
                      }`}
                    >
                      {mode.charAt(0).toUpperCase() + mode.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex justify-center">
                <svg width="200" height="200" viewBox="0 0 200 200">
                  <circle cx="100" cy="100" r="85" fill="none" stroke="var(--color-border)" strokeWidth="2" />
                  <circle cx="100" cy="100" r="70" fill="none" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="4 4" opacity="0.5" />
                  {[0, 3, 6, 9, 12, 15, 18, 21].map((hour) => {
                    const angle = (hour * 15 - 90) * (Math.PI / 180);
                    const x = 100 + 92 * Math.cos(angle);
                    const y = 100 + 92 * Math.sin(angle);
                    return (
                      <text key={hour} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className="text-[10px] fill-text-muted">
                        {hour}
                      </text>
                    );
                  })}
                  {getCircularTimeData.map((feeding, idx) => (
                    <path
                      key={idx}
                      d={getArcPath(feeding.startAngle, feeding.endAngle, 77)}
                      fill="none"
                      stroke={getFeedingColor(feeding.type)}
                      strokeWidth="12"
                      strokeLinecap="round"
                      opacity="0.8"
                    >
                      <title>
                        {feeding.type} • {format(feeding.start, 'h:mm a')} - {format(feeding.end, 'h:mm a')}
                      </title>
                    </path>
                  ))}
                </svg>
              </div>
              <div className="flex justify-center gap-4 mt-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-[#7B6CFF]" />
                  <span className="text-xs text-text-secondary">Nursing</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-[#FFCCE5]" />
                  <span className="text-xs text-text-secondary">Bottle</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-[#FFBFA3]" />
                  <span className="text-xs text-text-secondary">Solids</span>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>

        {insights && (
          <GlassCard className="mt-6 p-5">
            <div className="flex items-center space-x-2 mb-4">
              <Lightbulb className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-medium text-text-primary">Insights</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-3 rounded-lg bg-background-light border border-border">
                <p className="text-xs text-text-muted mb-1">Peak Feeding Window</p>
                <p className="text-lg font-semibold text-text-primary">{insights.peakWindow}</p>
              </div>
              <div className="p-3 rounded-lg bg-background-light border border-border">
                <p className="text-xs text-text-muted mb-1">Avg Session Duration</p>
                <p className="text-lg font-semibold text-text-primary">{formatTime(insights.avgDuration)}</p>
              </div>
              <div className="p-3 rounded-lg bg-background-light border border-border">
                <p className="text-xs text-text-muted mb-1">Today vs Daily Avg</p>
                <p className="text-lg font-semibold text-text-primary">
                  {formatTime(insights.todayTotal)}
                  <span className="text-sm text-text-secondary ml-1">/ {formatTime(insights.dailyAvg)}</span>
                </p>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  insights.comparison === 'above' ? 'bg-success/10 text-success' :
                  insights.comparison === 'below' ? 'bg-warning/10 text-warning' :
                  'bg-primary/10 text-primary'
                }`}>
                  {insights.comparison === 'above' ? 'Above average' : insights.comparison === 'below' ? 'Below average' : 'On track'}
                </span>
              </div>
            </div>
            {!allFeedingsData?.feedings?.length && (
              <p className="text-xs text-text-muted mt-3 text-center">
                Start recording feedings to see insights here.
              </p>
            )}
          </GlassCard>
        )}

        <GlassCard className="mt-6">
          <h3 className="text-sm font-medium text-text-primary mb-3">
            {format(selectedDate, 'EEEE, MMMM d')} • {todayFeedings.length} sessions
          </h3>
          {isLoading ? (
            <p className="text-sm text-text-secondary">Loading...</p>
          ) : todayFeedings.length > 0 ? (
            <div className="space-y-2">
              {todayFeedings.map((feeding: any) => (
                <div key={feeding.id} className="p-3 rounded-lg bg-background-light border border-border flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getFeedingColor(feeding.type) }} />
                    <div>
                      <span className="text-sm text-text-primary font-medium capitalize">{feeding.type}</span>
                      {feeding.side && <span className="text-xs text-text-muted ml-2">({feeding.side})</span>}
                      <span className="text-xs text-text-secondary ml-2">
                        {format(new Date(feeding.startTime), 'h:mm a')}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {feeding.durationSeconds && (
                      <span className="text-sm text-primary font-medium">{formatTime(feeding.durationSeconds)}</span>
                    )}
                    <button
                      onClick={() => {
                        if (confirm('Delete this feeding entry?')) {
                          deleteFeedingMutation.mutate(feeding.id);
                        }
                      }}
                      className="p-2 rounded-lg hover:bg-[#FFBFA3]/10 text-text-secondary hover:text-[#FF9A76] transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-text-secondary text-center py-4">No feedings logged for this day</p>
          )}
        </GlassCard>
      </div>

      <button
        onClick={() => setShowQuickLog(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-br from-primary to-primary-dark text-white shadow-lg hover:shadow-xl transition-all flex items-center justify-center"
      >
        <Plus className="w-6 h-6" />
      </button>

      <AnimatePresence>
        {showQuickLog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowQuickLog(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-surface border border-border rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-text-primary">Add Feeding Entry</h3>
                <button onClick={() => setShowQuickLog(false)} className="p-2 rounded-lg hover:bg-background-light transition-colors">
                  <X className="w-5 h-5 text-text-secondary" />
                </button>
              </div>
              <form onSubmit={handleQuickLog} className="space-y-4">
                <div>
                  <label className="block text-sm text-text-secondary mb-1.5">Feeding Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setQuickLogType('nursing')}
                      className={`p-3 rounded-xl border transition-all flex flex-col items-center space-y-1 ${quickLogType === 'nursing' ? 'border-[#7B6CFF] bg-[#7B6CFF]/10' : 'border-border'}`}
                    >
                      <BabyIcon className="w-5 h-5 text-[#7B6CFF]" />
                      <span className="text-xs">Nursing</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickLogType('bottle')}
                      className={`p-3 rounded-xl border transition-all flex flex-col items-center space-y-1 ${quickLogType === 'bottle' ? 'border-[#FFCCE5] bg-[#FFCCE5]/10' : 'border-border'}`}
                    >
                      <Milk className="w-5 h-5 text-[#FFCCE5]" />
                      <span className="text-xs">Bottle</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickLogType('solids')}
                      className={`p-3 rounded-xl border transition-all flex flex-col items-center space-y-1 ${quickLogType === 'solids' ? 'border-[#FFBFA3] bg-[#FFBFA3]/10' : 'border-border'}`}
                    >
                      <UtensilsCrossed className="w-5 h-5 text-[#FFBFA3]" />
                      <span className="text-xs">Solids</span>
                    </button>
                  </div>
                </div>

                {quickLogType === 'nursing' && (
                  <div>
                    <label className="block text-sm text-text-secondary mb-1.5">Side</label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setQuickLogSide('left')}
                        className={`flex-1 p-3 rounded-xl border transition-all ${quickLogSide === 'left' ? 'border-primary bg-primary/10' : 'border-border'}`}
                      >
                        <span className="text-sm">Left</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuickLogSide('right')}
                        className={`flex-1 p-3 rounded-xl border transition-all ${quickLogSide === 'right' ? 'border-primary bg-primary/10' : 'border-border'}`}
                      >
                        <span className="text-sm">Right</span>
                      </button>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm text-text-secondary mb-1.5">Start Time</label>
                  <input
                    type="datetime-local"
                    value={quickLogStartTime}
                    onChange={(e) => setQuickLogStartTime(e.target.value)}
                    required
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm text-text-secondary mb-1.5">End Time</label>
                  <input
                    type="datetime-local"
                    value={quickLogEndTime}
                    onChange={(e) => setQuickLogEndTime(e.target.value)}
                    required
                    className="input-field"
                  />
                </div>

                {(quickLogType === 'bottle' || quickLogType === 'solids') && (
                  <div>
                    <label className="block text-sm text-text-secondary mb-1.5">
                      Quantity ({quickLogType === 'bottle' ? 'ml' : 'grams'})
                    </label>
                    <input
                      type="number"
                      value={quickLogQuantity}
                      onChange={(e) => setQuickLogQuantity(e.target.value)}
                      placeholder={quickLogType === 'bottle' ? '120' : '50'}
                      className="input-field"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm text-text-secondary mb-1.5">Notes (optional)</label>
                  <textarea
                    value={quickLogNotes}
                    onChange={(e) => setQuickLogNotes(e.target.value)}
                    className="input-field"
                    rows={2}
                    placeholder="Any notes about this feeding..."
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowQuickLog(false)}
                    className="flex-1 px-4 py-3 border border-border rounded-xl text-text-secondary hover:bg-background-light transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={createFeedingMutation.isPending}
                    className="flex-1 glass-button"
                  >
                    {createFeedingMutation.isPending ? 'Saving...' : 'Save Entry'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Feeding;