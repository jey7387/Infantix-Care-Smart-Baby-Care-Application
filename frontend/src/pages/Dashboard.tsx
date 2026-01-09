import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useBaby } from '../context/BabyContext';
import { aiService } from '../services/aiService';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';
import StatsCard from '../components/StatsCard';
import { format } from 'date-fns';
import { UtensilsCrossed, Baby, Moon, Bell, ArrowLeft } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const { selectedBaby } = useBaby();
  const { theme } = useTheme();

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['dashboard', selectedBaby?.id],
    queryFn: () => selectedBaby ? aiService.getDashboardData(selectedBaby.id) : null,
    enabled: !!selectedBaby,
  });

  if (!selectedBaby) {
    return (
      <div className="pt-20 px-6">
        <PageHeader title="Dashboard" subtitle="Select a baby profile to view analytics" />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="pt-20 px-6">
        <PageHeader title="Dashboard" />
        <div className="text-text-secondary text-sm">Loading...</div>
      </div>
    );
  }

  const todayStats = dashboardData?.todayStats;
  const avgStats = dashboardData?.avgStats;
  const dailyStats = dashboardData?.dailyStats || [];

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const chartData = dailyStats.map((stat) => ({
    date: format(new Date(stat.date), 'MMM d'),
    feeding: Math.round(stat.feedingDuration / 60),
    sleep: Math.round(stat.sleepDuration / 3600 * 10) / 10,
    diapers: stat.diaperCount,
  }));

  const chartColors = {
    grid: theme === 'dark' ? '#252538' : '#E3E4EC',
    axis: theme === 'dark' ? '#6B6B7B' : '#8B8B97',
    primary: theme === 'dark' ? '#7B6CFF' : '#7B6CFF',
    secondary: theme === 'dark' ? '#CFC7FF' : '#A18CFF',
    tooltip: {
      bg: theme === 'dark' ? '#161623' : '#FFFFFF',
      border: theme === 'dark' ? '#252538' : '#E3E4EC',
    },
  };

  return (
    <div className="pt-20 px-6 pb-8">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-text-secondary hover:text-text-primary mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back to Home</span>
        </button>

        <PageHeader
          title="Dashboard"
          subtitle={`Analytics for ${selectedBaby.name}`}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {todayStats && avgStats && (
            <>
              <StatsCard
                title="Feeding Today"
                value={formatDuration(todayStats.feedingDuration)}
                subtitle={`Avg: ${formatDuration(avgStats.feedingDuration)}`}
                icon={UtensilsCrossed}
                trend={
                  todayStats.feedingDuration > avgStats.feedingDuration * 1.1
                    ? 'up'
                    : todayStats.feedingDuration < avgStats.feedingDuration * 0.9
                    ? 'down'
                    : 'neutral'
                }
              />
              <StatsCard
                title="Diapers Today"
                value={todayStats.diaperCount.toString()}
                subtitle={`Avg: ${avgStats.diaperCount.toFixed(1)} per day`}
                icon={Baby}
              />
              <StatsCard
                title="Sleep Today"
                value={formatDuration(todayStats.sleepDuration)}
                subtitle={`Avg: ${formatDuration(avgStats.sleepDuration)}`}
                icon={Moon}
              />
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
          <GlassCard>
            <h3 className="text-sm font-semibold text-text-primary mb-4">Feeding: Last 7 Days</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                <XAxis dataKey="date" stroke={chartColors.axis} fontSize={12} />
                <YAxis stroke={chartColors.axis} fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: chartColors.tooltip.bg,
                    border: `1px solid ${chartColors.tooltip.border}`,
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="feeding" fill={chartColors.primary} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            {todayStats && avgStats && (
              <p className="text-xs text-text-secondary mt-3">
                Today's feeding is {todayStats.feedingDuration > avgStats.feedingDuration
                  ? 'above'
                  : todayStats.feedingDuration < avgStats.feedingDuration
                  ? 'below'
                  : 'at'} your 7-day average.
              </p>
            )}
          </GlassCard>

          <GlassCard>
            <h3 className="text-sm font-semibold text-text-primary mb-4">Sleep: Last 7 Days</h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                <XAxis dataKey="date" stroke={chartColors.axis} fontSize={12} />
                <YAxis stroke={chartColors.axis} fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: chartColors.tooltip.bg,
                    border: `1px solid ${chartColors.tooltip.border}`,
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Line type="monotone" dataKey="sleep" stroke={chartColors.primary} strokeWidth={2} dot={{ r: 4, fill: chartColors.primary }} />
              </LineChart>
            </ResponsiveContainer>
          </GlassCard>
        </div>

        <GlassCard className="mb-8">
          <h3 className="text-sm font-semibold text-text-primary mb-4">Diaper Activity</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
              <XAxis dataKey="date" stroke={chartColors.axis} fontSize={12} />
              <YAxis stroke={chartColors.axis} fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: chartColors.tooltip.bg,
                  border: `1px solid ${chartColors.tooltip.border}`,
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="diapers" fill={chartColors.secondary} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>

        {dashboardData?.reminders && dashboardData.reminders.length > 0 && (
          <GlassCard>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-[#7B6CFF]/10 flex items-center justify-center">
                <Bell className="w-4 h-4 text-[#7B6CFF]" />
              </div>
              <h3 className="text-sm font-semibold text-text-primary">Upcoming Reminders</h3>
            </div>
            <div className="space-y-3">
              {dashboardData.reminders.filter(r => r != null).map((reminder) => (
                <div
                  key={reminder.id}
                  className="p-4 rounded-xl bg-surface-light border border-border"
                >
                  <p className="text-sm text-text-primary font-medium">{reminder?.config?.message || reminder?.type || 'Reminder'}</p>
                  {reminder?.nextRunAt && (
                    <p className="text-xs text-text-secondary mt-1">
                      {format(new Date(reminder.nextRunAt), 'MMM d, h:mm a')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </GlassCard>
        )}
      </div>
    </div>
  );
};

export default Dashboard;