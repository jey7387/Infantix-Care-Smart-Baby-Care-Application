import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useBaby } from '../context/BabyContext';
import { aiService } from '../services/aiService';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';
import StatsCard from '../components/StatsCard';
import { format } from 'date-fns';
import { UtensilsCrossed, Baby, Moon, Bell } from 'lucide-react';

const Dashboard = () => {
  const { selectedBaby } = useBaby();

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['dashboard', selectedBaby?.id],
    queryFn: () => selectedBaby ? aiService.getDashboardData(selectedBaby.id) : null,
    enabled: !!selectedBaby,
  });

  if (!selectedBaby) {
    return (
      <div className="pt-20 px-4">
        <PageHeader title="Dashboard" subtitle="Select a baby profile to view analytics" />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="pt-20 px-4">
        <PageHeader title="Dashboard" />
        <div className="text-text-secondary">Loading...</div>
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

  return (
    <div className="pt-20 px-4 pb-8">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          title="Dashboard"
          subtitle={`Analytics for ${selectedBaby.name}`}
        />

        {/* Today at a Glance */}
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

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Feeding Chart */}
          <GlassCard>
            <h3 className="text-lg font-semibold text-text-primary mb-4">Feeding: Last 7 Days</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#22d3ee" opacity={0.2} />
                <XAxis dataKey="date" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #22d3ee',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="feeding" fill="#22d3ee" />
              </BarChart>
            </ResponsiveContainer>
            {todayStats && avgStats && (
              <p className="text-sm text-text-secondary mt-4">
                Today's feeding is {todayStats.feedingDuration > avgStats.feedingDuration
                  ? 'above'
                  : todayStats.feedingDuration < avgStats.feedingDuration
                  ? 'below'
                  : 'at'} your 7-day average.
              </p>
            )}
          </GlassCard>

          {/* Sleep Chart */}
          <GlassCard>
            <h3 className="text-lg font-semibold text-text-primary mb-4">Sleep: Last 7 Days</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#22d3ee" opacity={0.2} />
                <XAxis dataKey="date" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #22d3ee',
                    borderRadius: '8px',
                  }}
                />
                <Line type="monotone" dataKey="sleep" stroke="#22d3ee" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </GlassCard>
        </div>

        {/* Diaper Activity */}
        <GlassCard className="mb-8">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Diaper Activity</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#22d3ee" opacity={0.2} />
              <XAxis dataKey="date" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: '1px solid #22d3ee',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Bar dataKey="diapers" fill="#22d3ee" />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>

        {/* Upcoming Reminders */}
        {dashboardData?.reminders && dashboardData.reminders.length > 0 && (
          <GlassCard>
            <div className="flex items-center space-x-2 mb-4">
              <Bell className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-text-primary">Upcoming Reminders</h3>
            </div>
            <div className="space-y-2">
              {dashboardData.reminders.map((reminder) => (
                <div
                  key={reminder.id}
                  className="p-3 rounded-lg bg-background-light/50 border border-primary/20"
                >
                  <p className="text-text-primary">{reminder.config.message || reminder.type}</p>
                  {reminder.nextRunAt && (
                    <p className="text-sm text-text-secondary">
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

