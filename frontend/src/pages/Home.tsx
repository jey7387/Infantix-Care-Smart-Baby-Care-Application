import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  UtensilsCrossed,
  Droplet,
  Moon,
  Activity,
  Ruler,
  Syringe,
  MessageCircle,
  BellRing,
} from 'lucide-react';
import { useBaby } from '../context/BabyContext';
import { aiService } from '../services/aiService';
import GlassCard from '../components/GlassCard';
import StatsCard from '../components/StatsCard';


const Home = () => {
  const navigate = useNavigate();
  const { selectedBaby } = useBaby();

  const { data: dashboardData } = useQuery({
    queryKey: ['dashboard', selectedBaby?.id],
    queryFn: () => (selectedBaby ? aiService.getDashboardData(selectedBaby.id) : null),
    enabled: !!selectedBaby,
  });

  if (!selectedBaby) {
    return (
      <div className="pt-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <GlassCard>
            <p className="text-text-secondary mb-4">No baby profile selected</p>
            <button
              onClick={() => navigate('/profiles')}
              className="glass-button"
            >
              Create or Select a Baby Profile
            </button>
          </GlassCard>
        </div>
      </div>
    );
  }

  const todayStats = dashboardData?.todayStats;
  const avgStats = dashboardData?.avgStats;

  const featureCards = [
    { icon: UtensilsCrossed, label: 'Feeding', route: '/feeding', hint: 'Track feeding to see daily totals.' },
    { icon: Droplet, label: 'Diaper', route: '/diaper', hint: 'Log diapers to watch hydration patterns.' },
    { icon: Moon, label: 'Sleep', route: '/sleep', hint: 'Capture naps and night sleep gently.' },
    { icon: Activity, label: 'Cry Analyzer', route: '/cry-analyzer', hint: 'AI-guided cry insights.' },
    { icon: Ruler, label: 'Growth', route: '/growth', hint: 'Track growth over time with clarity.' },
    { icon: Syringe, label: 'Vaccinations', route: '/vaccinations', hint: 'Stay ahead of due vaccines.' },
    { icon: MessageCircle, label: 'Parent Guide', route: '/guide', hint: 'Gentle, AI-backed parenting notes.' },
    { icon: BellRing, label: 'Reminders', route: '/reminders', hint: 'Set soft nudges so you can relax.' },
  ];
  

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const getStatus = (current: number, average?: number) => {
    if (!average || average === 0) return { label: 'On track', color: 'bg-primary/15 text-primary' };
    const ratio = current / average;
    if (ratio >= 1.1) return { label: 'Above usual', color: 'bg-primary/15 text-primary' };
    if (ratio <= 0.9) return { label: 'Slightly low', color: 'bg-amber-500/15 text-amber-200' };
    return { label: 'On track', color: 'bg-primary/10 text-primary' };
  };

  return (
    <div className="pt-24 px-4 pb-10 relative overflow-hidden">
      {/* Ambient glows */}
      <div className="pointer-events-none absolute -top-10 -left-10 w-64 h-64 bg-primary/10 blur-3xl rounded-full" />
      <div className="pointer-events-none absolute top-10 right-0 w-72 h-72 bg-primary/5 blur-3xl rounded-full" />

      <div className="max-w-7xl mx-auto space-y-8 md:space-y-12">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center relative"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-text-primary mb-3 text-gradient-primary">
            Infantix Care+
          </h1>
          <p className="text-lg md:text-xl text-text-secondary">
            Smart care for every little moment
          </p>
        </motion.div>

        {/* Baby Overview */}
        <GlassCard className="glass-hover">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center space-x-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold border border-primary/40 shadow-lg shadow-primary/20"
                style={{ backgroundColor: selectedBaby.avatarColor || '#22d3ee' }}
              >
                {selectedBaby.name.charAt(0)}
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-text-primary">{selectedBaby.name}</h2>
                <p className="text-text-secondary">{selectedBaby.age || 'Loading...'}</p>
              </div>
            </div>

            {todayStats && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full md:w-auto">
                <div className="p-3 rounded-xl bg-background-light/40 border border-primary/20">
                  <p className="text-xs uppercase tracking-wide text-text-secondary mb-1">Last Feeding</p>
                  <p className="text-lg text-text-primary font-semibold">
                    {todayStats.feedingCount > 0
                      ? `${formatDuration(todayStats.feedingDuration)} today`
                      : 'No feeds yet'}
                  </p>
                  {avgStats && (
                    <span
                      className={`inline-flex mt-2 px-2 py-1 text-xs rounded-full ${getStatus(
                        todayStats.feedingDuration,
                        avgStats.feedingDuration
                      ).color}`}
                    >
                      Feeding: {getStatus(todayStats.feedingDuration, avgStats.feedingDuration).label}
                    </span>
                  )}
                </div>
                <div className="p-3 rounded-xl bg-background-light/40 border border-primary/20">
                  <p className="text-xs uppercase tracking-wide text-text-secondary mb-1">Diapers Today</p>
                  <p className="text-lg text-text-primary font-semibold">{todayStats.diaperCount} changes</p>
                  {avgStats && (
                    <span
                      className={`inline-flex mt-2 px-2 py-1 text-xs rounded-full ${getStatus(
                        todayStats.diaperCount,
                        avgStats.diaperCount
                      ).color}`}
                    >
                      Diapers: {getStatus(todayStats.diaperCount, avgStats.diaperCount).label}
                    </span>
                  )}
                </div>
                <div className="p-3 rounded-xl bg-background-light/40 border border-primary/20">
                  <p className="text-xs uppercase tracking-wide text-text-secondary mb-1">Sleep Today</p>
                  <p className="text-lg text-text-primary font-semibold">
                    {formatDuration(todayStats.sleepDuration)}
                  </p>
                  {avgStats && (
                    <span
                      className={`inline-flex mt-2 px-2 py-1 text-xs rounded-full ${getStatus(
                        todayStats.sleepDuration,
                        avgStats.sleepDuration
                      ).color}`}
                    >
                      Sleep: {getStatus(todayStats.sleepDuration, avgStats.sleepDuration).label}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </GlassCard>

        {/* Feature Grid */}
        <div className="section-gap">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {featureCards.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.route} className="relative group h-full">
                  <GlassCard
                    onClick={() => navigate(feature.route)}
                    className="glass-hover cursor-pointer h-full"
                  >
                    <div className="flex items-start space-x-3">
                      <div className="w-12 h-12 rounded-xl bg-primary/15 border border-primary/40 flex items-center justify-center text-primary">
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-lg font-semibold text-text-primary">{feature.label}</h3>
                        <p className="text-sm text-text-secondary">Tap to open</p>
                      </div>
                    </div>
                  </GlassCard>
                  <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-xs px-3 py-2 rounded-xl bg-background-light/90 border border-primary/30 text-text-secondary shadow-lg shadow-primary/10 whitespace-nowrap">
                      {feature.hint}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Today's Summary */}
        {todayStats && avgStats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatsCard
              title="Feeding"
              value={formatDuration(todayStats.feedingDuration)}
              subtitle={`Avg: ${formatDuration(avgStats.feedingDuration)}`}
              trend={
                todayStats.feedingDuration > avgStats.feedingDuration * 1.1
                  ? 'up'
                  : todayStats.feedingDuration < avgStats.feedingDuration * 0.9
                  ? 'down'
                  : 'neutral'
              }
            />
            <StatsCard
              title="Diapers"
              value={todayStats.diaperCount.toString()}
              subtitle={`Avg: ${avgStats.diaperCount.toFixed(1)} per day`}
            />
            <StatsCard
              title="Sleep"
              value={formatDuration(todayStats.sleepDuration)}
              subtitle={`Avg: ${formatDuration(avgStats.sleepDuration)}`}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;

