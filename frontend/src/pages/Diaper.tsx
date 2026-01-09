import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Droplet, Wind, ArrowLeft, Clock, Baby, Trash2 } from 'lucide-react';
import { useBaby } from '../context/BabyContext';
import { trackerService } from '../services/trackerService';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';
import { format, isToday } from 'date-fns';

const DiaperIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 7c0-1.1.9-2 2-2h12a2 2 0 0 1 2 2v4c0 4-4 8-8 8s-8-4-8-8V7z" />
    <path d="M8 5v2" />
    <path d="M16 5v2" />
    <path d="M9 12c.5 1.5 1.5 2 3 2s2.5-.5 3-2" />
  </svg>
);

const Diaper = () => {
  const navigate = useNavigate();
  const { selectedBaby } = useBaby();
  const queryClient = useQueryClient();

  const { data: diapersData } = useQuery({
    queryKey: ['diapers', selectedBaby?.id],
    queryFn: () => selectedBaby ? trackerService.getDiapers(selectedBaby.id) : null,
    enabled: !!selectedBaby,
  });

  const createDiaperMutation = useMutation({
    mutationFn: trackerService.createDiaper,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['diapers', selectedBaby?.id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', selectedBaby?.id] });
    },
  });

  const deleteDiaperMutation = useMutation({
    mutationFn: trackerService.deleteDiaper,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['diapers', selectedBaby?.id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', selectedBaby?.id] });
    },
  });

  const handleLog = (type: 'wet' | 'dirty' | 'mixed') => {
    if (selectedBaby) {
      createDiaperMutation.mutate({
        babyId: selectedBaby.id,
        type,
      });
    }
  };

  const todayStats = useMemo(() => {
    if (!diapersData?.diapers) return { total: 0, wet: 0, dirty: 0, mixed: 0, lastChange: null };
    
    const todayDiapers = diapersData.diapers.filter(d => isToday(new Date(d.timestamp)));
    const wet = todayDiapers.filter(d => d.type === 'wet').length;
    const dirty = todayDiapers.filter(d => d.type === 'dirty').length;
    const mixed = todayDiapers.filter(d => d.type === 'mixed').length;
    const lastChange = diapersData.diapers[0] || null;
    
    return {
      total: todayDiapers.length,
      wet,
      dirty,
      mixed,
      lastChange,
    };
  }, [diapersData]);

  if (!selectedBaby) {
    return (
      <div className="pt-20 px-6">
        <PageHeader title="Diaper Tracker" subtitle="Select a baby profile to track diapers" />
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

        <PageHeader title="Diaper Tracker" subtitle={`Tracking for ${selectedBaby.name}`} />

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="premium-card">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-[#A8D8FF]/20 flex items-center justify-center">
                <DiaperIcon className="w-5 h-5 text-[#7AC0F8]" />
              </div>
            </div>
            <p className="text-2xl font-bold text-text-primary">{todayStats.total}</p>
            <p className="text-xs text-text-muted mt-0.5">Today's Total</p>
          </div>

          <div className="premium-card relative">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFBFA3]/20 flex items-center justify-center">
                <Droplet className="w-5 h-5 text-[#FF9A76]" />
              </div>
              {todayStats.wet === 0 && todayStats.total > 0 && (
                <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
              )}
            </div>
            <p className="text-2xl font-bold text-text-primary">{todayStats.wet}</p>
            <p className="text-xs text-text-muted mt-0.5">Wet Today</p>
          </div>

          <div className="premium-card">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-[#7B6CFF]/20 flex items-center justify-center">
                <Clock className="w-5 h-5 text-[#7B6CFF]" />
              </div>
            </div>
            <p className="text-lg font-bold text-text-primary">
              {todayStats.lastChange 
                ? format(new Date(todayStats.lastChange.timestamp), 'hh:mm a')
                : '--:--'}
            </p>
            <p className="text-xs text-text-muted mt-0.5">Last Change</p>
          </div>
        </div>

        <GlassCard className="mb-6">
          <h3 className="text-sm font-medium text-text-primary mb-4">Log Diaper Change</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              onClick={() => handleLog('wet')}
              disabled={createDiaperMutation.isPending}
              className="p-5 rounded-2xl bg-gradient-to-br from-[#A8D8FF]/10 to-[#7AC0F8]/5 border border-[#A8D8FF]/30 hover:border-[#7AC0F8]/50 transition-all flex flex-col items-center space-y-3 hover:scale-[1.02] active:scale-[0.98]"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#A8D8FF]/20 flex items-center justify-center">
                <Droplet className="w-7 h-7 text-[#7AC0F8]" />
              </div>
              <span className="text-sm text-text-primary font-medium">Wet</span>
            </button>
            <button
              onClick={() => handleLog('dirty')}
              disabled={createDiaperMutation.isPending}
              className="p-5 rounded-2xl bg-gradient-to-br from-[#FFBFA3]/10 to-[#FF9A76]/5 border border-[#FFBFA3]/30 hover:border-[#FF9A76]/50 transition-all flex flex-col items-center space-y-3 hover:scale-[1.02] active:scale-[0.98]"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#FFBFA3]/20 flex items-center justify-center">
                <Wind className="w-7 h-7 text-[#FF9A76]" />
              </div>
              <span className="text-sm text-text-primary font-medium">Dirty</span>
            </button>
            <button
              onClick={() => handleLog('mixed')}
              disabled={createDiaperMutation.isPending}
              className="p-5 rounded-2xl bg-gradient-to-br from-[#7CECC3]/10 to-[#4DD9A5]/5 border border-[#7CECC3]/30 hover:border-[#4DD9A5]/50 transition-all flex flex-col items-center space-y-3 hover:scale-[1.02] active:scale-[0.98]"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#7CECC3]/20 flex items-center justify-center">
                <div className="flex space-x-0.5">
                  <Droplet className="w-5 h-5 text-[#4DD9A5]" />
                  <Wind className="w-5 h-5 text-[#4DD9A5]" />
                </div>
              </div>
              <span className="text-sm text-text-primary font-medium">Mixed</span>
            </button>
          </div>
        </GlassCard>

        <GlassCard>
          <h3 className="text-sm font-medium text-text-primary mb-3">Recent Diaper Changes</h3>
          {diapersData?.diapers && diapersData.diapers.length > 0 ? (
            <div className="space-y-2">
              {diapersData.diapers.slice(0, 20).map((diaper) => (
                <div
                  key={diaper.id}
                  className="p-3 rounded-xl bg-background-light border border-border flex items-center justify-between"
                >
                  <div className="flex items-center space-x-3">
                    {diaper.type === 'wet' && (
                      <div className="w-8 h-8 rounded-lg bg-[#A8D8FF]/20 flex items-center justify-center">
                        <Droplet className="w-4 h-4 text-[#7AC0F8]" />
                      </div>
                    )}
                    {diaper.type === 'dirty' && (
                      <div className="w-8 h-8 rounded-lg bg-[#FFBFA3]/20 flex items-center justify-center">
                        <Wind className="w-4 h-4 text-[#FF9A76]" />
                      </div>
                    )}
                    {diaper.type === 'mixed' && (
                      <div className="w-8 h-8 rounded-lg bg-[#7CECC3]/20 flex items-center justify-center">
                        <div className="flex space-x-0">
                          <Droplet className="w-3 h-3 text-[#4DD9A5]" />
                          <Wind className="w-3 h-3 text-[#4DD9A5]" />
                        </div>
                      </div>
                    )}
                    <div>
                      <span className="text-sm text-text-primary font-medium capitalize">{diaper.type}</span>
                      <p className="text-xs text-text-muted">
                        {format(new Date(diaper.timestamp), 'MMM d, h:mm a')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {diaper.notes && (
                      <span className="text-xs text-text-secondary bg-background px-2 py-1 rounded-lg">{diaper.notes}</span>
                    )}
                    <button
                      onClick={() => {
                        if (confirm('Delete this diaper entry?')) {
                          deleteDiaperMutation.mutate(diaper.id);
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
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-2xl bg-surface-light mx-auto mb-3 flex items-center justify-center">
                <Baby className="w-8 h-8 text-text-muted" />
              </div>
              <p className="text-sm text-text-secondary">No diaper changes logged yet</p>
              <p className="text-xs text-text-muted mt-1">Start tracking to see history here</p>
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
};

export default Diaper;