import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle, Clock, AlertCircle, ArrowLeft } from 'lucide-react';
import { useBaby } from '../context/BabyContext';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';
import { Vaccination } from '../types';
import { format } from 'date-fns';

const Vaccinations = () => {
  const navigate = useNavigate();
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
        return <CheckCircle className="w-4 h-4 text-accent-success" />;
      case 'overdue':
        return <AlertCircle className="w-4 h-4 text-accent-warning" />;
      case 'upcoming':
        return <Clock className="w-4 h-4 text-primary" />;
      default:
        return <Clock className="w-4 h-4 text-text-secondary" />;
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
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-text-secondary hover:text-text-primary mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back to Home</span>
        </button>

        <PageHeader
          title="Vaccination Manager"
          subtitle={`Tracking vaccinations for ${selectedBaby.name}`}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          <GlassCard>
            <h3 className="text-sm font-medium text-text-primary mb-2">Next Vaccine</h3>
            {upcoming.length > 0 ? (
              <div>
                <p className="text-base text-text-primary">{upcoming[0].name}</p>
                {upcoming[0].scheduledDate && (
                  <p className="text-xs text-text-secondary">
                    {format(new Date(upcoming[0].scheduledDate), 'MMM d, yyyy')}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-text-secondary">No upcoming vaccines</p>
            )}
          </GlassCard>
          <GlassCard>
            <h3 className="text-sm font-medium text-text-primary mb-2">Completed</h3>
            <p className="text-xl font-medium text-primary">{completed.length}</p>
            <p className="text-xs text-text-secondary">of {vaccinations.length} total</p>
          </GlassCard>
        </div>

        <GlassCard>
          <h3 className="text-sm font-medium text-text-primary mb-4">Vaccination Schedule</h3>
          <div className="space-y-2">
            {vaccinations.map((vaccination) => (
              <div
                key={vaccination.id}
                className="p-3 rounded-md bg-background-light border border-border"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      {getStatusIcon(vaccination.status)}
                      <h4 className="text-sm font-medium text-text-primary truncate">{vaccination.name}</h4>
                      <span className={`text-xs px-1.5 py-0.5 rounded ${
                        vaccination.status === 'completed'
                          ? 'bg-accent-success/15 text-accent-success'
                          : vaccination.status === 'overdue'
                          ? 'bg-accent-warning/15 text-accent-warning'
                          : 'bg-background text-text-secondary'
                      }`}>
                        {vaccination.status}
                      </span>
                    </div>
                    {vaccination.description && (
                      <p className="text-xs text-text-secondary mb-1">{vaccination.description}</p>
                    )}
                    <p className="text-xs text-text-muted">
                      Recommended at {vaccination.recommendedAgeWeeks} weeks
                    </p>
                    {vaccination.scheduledDate && (
                      <p className="text-xs text-text-muted">
                        Scheduled: {format(new Date(vaccination.scheduledDate), 'MMM d, yyyy')}
                      </p>
                    )}
                    {vaccination.completedDate && (
                      <p className="text-xs text-accent-success">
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
                    className="pill-button bg-primary/10 text-primary hover:bg-primary/20 text-xs flex-shrink-0"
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