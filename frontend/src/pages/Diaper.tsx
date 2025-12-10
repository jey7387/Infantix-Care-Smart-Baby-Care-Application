import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Droplet, Wind } from 'lucide-react';
import { useBaby } from '../context/BabyContext';
import { trackerService } from '../services/trackerService';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';
import { format } from 'date-fns';

const Diaper = () => {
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

  const handleLog = (type: 'wet' | 'dirty' | 'mixed') => {
    if (selectedBaby) {
      createDiaperMutation.mutate({
        babyId: selectedBaby.id,
        type,
      });
    }
  };

  if (!selectedBaby) {
    return (
      <div className="pt-20 px-4">
        <PageHeader title="Diaper Tracker" subtitle="Select a baby profile to track diapers" />
      </div>
    );
  }

  return (
    <div className="pt-20 px-4 pb-8">
      <div className="max-w-4xl mx-auto">
        <PageHeader title="Diaper Tracker" subtitle={`Tracking for ${selectedBaby.name}`} />

        {/* Log Buttons */}
        <GlassCard className="mb-8">
          <h3 className="text-lg font-semibold text-text-primary mb-6">Log Diaper Change</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              onClick={() => handleLog('wet')}
              className="glass-button flex flex-col items-center space-y-2 py-6"
            >
              <Droplet className="w-8 h-8 text-primary" />
              <span className="text-text-primary font-medium">Wet</span>
            </button>
            <button
              onClick={() => handleLog('dirty')}
              className="glass-button flex flex-col items-center space-y-2 py-6"
            >
              <Wind className="w-8 h-8 text-amber-400" />
              <span className="text-text-primary font-medium">Dirty</span>
            </button>
            <button
              onClick={() => handleLog('mixed')}
              className="glass-button flex flex-col items-center space-y-2 py-6"
            >
              <div className="flex space-x-1">
                <Droplet className="w-6 h-6 text-primary" />
                <Wind className="w-6 h-6 text-amber-400" />
              </div>
              <span className="text-text-primary font-medium">Mixed</span>
            </button>
          </div>
        </GlassCard>

        {/* Recent Logs */}
        <GlassCard>
          <h3 className="text-lg font-semibold text-text-primary mb-4">Recent Diaper Changes</h3>
          {diapersData?.diapers && diapersData.diapers.length > 0 ? (
            <div className="space-y-2">
              {diapersData.diapers.slice(0, 20).map((diaper) => (
                <div
                  key={diaper.id}
                  className="p-3 rounded-lg bg-background-light/50 border border-primary/20 flex items-center justify-between"
                >
                  <div className="flex items-center space-x-3">
                    {diaper.type === 'wet' && <Droplet className="w-5 h-5 text-primary" />}
                    {diaper.type === 'dirty' && <Wind className="w-5 h-5 text-amber-400" />}
                    {diaper.type === 'mixed' && (
                      <div className="flex space-x-1">
                        <Droplet className="w-4 h-4 text-primary" />
                        <Wind className="w-4 h-4 text-amber-400" />
                      </div>
                    )}
                    <span className="text-text-primary font-medium capitalize">{diaper.type}</span>
                    <span className="text-text-secondary">
                      {format(new Date(diaper.timestamp), 'MMM d, h:mm a')}
                    </span>
                  </div>
                  {diaper.notes && (
                    <span className="text-sm text-text-secondary">{diaper.notes}</span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-text-secondary">No diaper changes logged yet</p>
          )}
        </GlassCard>
      </div>
    </div>
  );
};

export default Diaper;

