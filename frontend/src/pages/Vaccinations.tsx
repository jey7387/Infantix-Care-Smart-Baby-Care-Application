import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { useBaby } from '../context/BabyContext';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';
import { Vaccination } from '../types';
import { format } from 'date-fns';

const Vaccinations = () => {
  const { selectedBaby } = useBaby();
  const queryClient = useQueryClient();

  const { data: vaccinationsData } = useQuery({
    queryKey: ['vaccinations', selectedBaby?.id],
    queryFn: async () => {
      if (!selectedBaby) return null;
      const response = await api.get<{ vaccinations: Vaccination[] }>(
        `/api/vaccinations/baby/${selectedBaby.id}`
      );
      return response.data;
    },
    enabled: !!selectedBaby,
  });

  const updateVaccinationMutation = useMutation({
    mutationFn: async ({ babyId, vaccinationScheduleId, status, scheduledDate, completedDate }: {
      babyId: string;
      vaccinationScheduleId: string;
      status: string;
      scheduledDate?: string;
      completedDate?: string;
    }) => {
      const response = await api.post(`/api/vaccinations/baby/${babyId}`, {
        vaccinationScheduleId,
        status,
        scheduledDate,
        completedDate,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vaccinations', selectedBaby?.id] });
    },
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-primary" />;
      case 'overdue':
        return <AlertCircle className="w-5 h-5 text-amber-400" />;
      case 'upcoming':
        return <Clock className="w-5 h-5 text-primary" />;
      default:
        return <Clock className="w-5 h-5 text-text-secondary" />;
    }
  };

  if (!selectedBaby) {
    return (
      <div className="pt-20 px-4">
        <PageHeader title="Vaccinations" subtitle="Select a baby profile to view vaccinations" />
      </div>
    );
  }

  const vaccinations = vaccinationsData?.vaccinations || [];
  const upcoming = vaccinations.filter(v => v.status === 'upcoming' || v.status === 'overdue');
  const completed = vaccinations.filter(v => v.status === 'completed');

  return (
    <div className="pt-20 px-4 pb-8">
      <div className="max-w-4xl mx-auto">
        <PageHeader
          title="Vaccination Manager"
          subtitle={`Tracking vaccinations for ${selectedBaby.name}`}
        />

        {/* Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <GlassCard>
            <h3 className="text-lg font-semibold text-text-primary mb-2">Next Vaccine</h3>
            {upcoming.length > 0 ? (
              <div>
                <p className="text-text-primary">{upcoming[0].name}</p>
                {upcoming[0].scheduledDate && (
                  <p className="text-sm text-text-secondary">
                    {format(new Date(upcoming[0].scheduledDate), 'MMM d, yyyy')}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-text-secondary">No upcoming vaccines</p>
            )}
          </GlassCard>
          <GlassCard>
            <h3 className="text-lg font-semibold text-text-primary mb-2">Completed</h3>
            <p className="text-2xl font-bold text-primary">{completed.length}</p>
            <p className="text-sm text-text-secondary">of {vaccinations.length} total</p>
          </GlassCard>
        </div>

        {/* Vaccination List */}
        <GlassCard>
          <h3 className="text-lg font-semibold text-text-primary mb-4">Vaccination Schedule</h3>
          <div className="space-y-2">
            {vaccinations.map((vaccination) => (
              <div
                key={vaccination.id}
                className="p-4 rounded-lg bg-background-light/50 border border-primary/20"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      {getStatusIcon(vaccination.status)}
                      <h4 className="font-semibold text-text-primary">{vaccination.name}</h4>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        vaccination.status === 'completed'
                          ? 'bg-primary/20 text-primary'
                          : vaccination.status === 'overdue'
                          ? 'bg-amber-500/20 text-amber-400'
                          : 'bg-background-light text-text-secondary'
                      }`}>
                        {vaccination.status}
                      </span>
                    </div>
                    {vaccination.description && (
                      <p className="text-sm text-text-secondary mb-2">{vaccination.description}</p>
                    )}
                    <p className="text-xs text-text-secondary">
                      Recommended at {vaccination.recommendedAgeWeeks} weeks
                    </p>
                    {vaccination.scheduledDate && (
                      <p className="text-xs text-text-secondary mt-1">
                        Scheduled: {format(new Date(vaccination.scheduledDate), 'MMM d, yyyy')}
                      </p>
                    )}
                    {vaccination.completedDate && (
                      <p className="text-xs text-primary mt-1">
                        Completed: {format(new Date(vaccination.completedDate), 'MMM d, yyyy')}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      if (selectedBaby) {
                        const newStatus = vaccination.status === 'completed' ? 'pending' : 'completed';
                        updateVaccinationMutation.mutate({
                          babyId: selectedBaby.id,
                          vaccinationScheduleId: vaccination.id,
                          status: newStatus,
                          completedDate: newStatus === 'completed' ? new Date().toISOString() : undefined,
                        });
                      }
                    }}
                    className="pill-button bg-primary/20 text-primary hover:bg-primary/30"
                  >
                    {vaccination.status === 'completed' ? 'Mark Pending' : 'Mark Complete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default Vaccinations;

