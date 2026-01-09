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
  Sparkles,
  FileText,
  Camera,
  Baby as BabyIcon,
} from 'lucide-react';
import { useBaby } from '../context/BabyContext';
import { aiService } from '../services/aiService';
import api from '../services/api';
import GlassCard from '../components/GlassCard';
import FloatingAssistant from '../components/FloatingAssistant';
import { Reminder } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Home = () => {
  const navigate = useNavigate();
  const { selectedBaby } = useBaby();

  const { data: dashboardData } = useQuery({
    queryKey: ['dashboard', selectedBaby?.id],
    queryFn: () => (selectedBaby ? aiService.getDashboardData(selectedBaby.id) : null),
    enabled: !!selectedBaby,
  });

  const { data: remindersData } = useQuery({
    queryKey: ['reminders', selectedBaby?.id],
    queryFn: async () => {
      if (!selectedBaby) return null;
      const response = await api.get<{ reminders: Reminder[] }>(
        `/api/reminders?babyId=${selectedBaby.id}`
      );
      return response.data;
    },
    enabled: !!selectedBaby,
  });

  const getBabyPhotoUrl = () => {
    if (selectedBaby?.photoUrl) {
      return `${API_URL}${selectedBaby.photoUrl}`;
    }
    return null;
  };

  if (!selectedBaby) {
    return (
      <div className="pt-20 px-6">
        <div className="max-w-4xl mx-auto text-center py-12">
          <GlassCard>
            <div className="py-8">
              <div className="w-16 h-16 rounded-2xl bg-[#7B6CFF]/10 mx-auto mb-4 flex items-center justify-center">
                <BellRing className="w-8 h-8 text-[#7B6CFF]" />
              </div>
              <p className="text-text-secondary mb-6">No baby profile selected</p>
              <button
                onClick={() => navigate('/profiles')}
                className="glass-button"
              >
                Create or Select a Baby Profile
              </button>
            </div>
          </GlassCard>
        </div>
      </div>
    );
  }

  const todayStats = dashboardData?.todayStats;
  const avgStats = dashboardData?.avgStats;

  const featureCards = [
    { icon: UtensilsCrossed, label: 'Feeding', route: '/feeding', hint: 'Track feeding to see daily totals.', color: '#7B6CFF' },
    { icon: Droplet, label: 'Diaper', route: '/diaper', hint: 'Log diapers to watch hydration patterns.', color: '#A8D8FF' },
    { icon: Moon, label: 'Sleep', route: '/sleep', hint: 'Capture naps and night sleep gently.', color: '#3A2E91' },
    { icon: Activity, label: 'Cry Analyzer', route: '/cry-analyzer', hint: 'AI-guided cry insights.', color: '#FFBFA3' },
    { icon: Ruler, label: 'Growth', route: '/growth', hint: 'Track growth over time with clarity.', color: '#7CECC3' },
    { icon: Syringe, label: 'Vaccinations', route: '/vaccinations', hint: 'Stay ahead of due vaccines.', color: '#FFCCE5' },
    { icon: MessageCircle, label: 'Parent Guide', route: '/guide', hint: 'Gentle, AI-backed parenting notes.', color: '#EDE9FF' },
    { icon: BellRing, label: 'Reminders', route: '/reminders', hint: 'Set soft nudges so you can relax.', color: '#7B6CFF' },
    { icon: Sparkles, label: 'Milestones', route: '/milestones', hint: 'Track development from 0 months to 5 years.', color: '#CFC7FF' },
    { icon: FileText, label: 'Reports', route: '/reports', hint: 'View and manage medical reports.', color: '#9EFCD9' },
    { icon: Camera, label: 'Baby Moments', route: '/moments', hint: 'Capture and cherish precious memories.', color: '#FFCCE5' },
  ];
  

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const getStatus = (current: number, average?: number) => {
    if (!average || average === 0) return { label: 'On track', color: 'bg-[#7B6CFF]/10 text-[#7B6CFF]' };
    const ratio = current / average;
    if (ratio >= 1.1) return { label: 'Above usual', color: 'bg-[#7CECC3]/10 text-[#4DD9A5]' };
    if (ratio <= 0.9) return { label: 'Slightly low', color: 'bg-[#FFBFA3]/10 text-[#FF9A76]' };
    return { label: 'On track', color: 'bg-[#7B6CFF]/10 text-[#7B6CFF]' };
  };

  return (
    <div className="pt-20 px-6 pb-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="pt-4"
        >
          <h1 className="text-2xl font-semibold text-text-primary">Infantix Care+</h1>
          <p className="text-sm text-text-secondary">Smart care for every little moment</p>
        </motion.div>

        <GlassCard>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 p-1">
            <div className="flex items-center space-x-4">
              {getBabyPhotoUrl() ? (
                <img
                  src={getBabyPhotoUrl()!}
                  alt={selectedBaby.name}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-border"
                />
              ) : (
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-semibold text-white"
                  style={{ backgroundColor: selectedBaby.avatarColor || '#7B6CFF' }}
                >
                  {selectedBaby.name.charAt(0)}
                </div>
              )}
              <div>
                <h2 className="text-lg font-semibold text-text-primary">{selectedBaby.name}</h2>
                <p className="text-sm text-text-secondary">{selectedBaby.age || 'Loading...'}</p>
              </div>
            </div>

            {todayStats && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full md:w-auto">
                <div className="p-4 rounded-2xl bg-surface-light border border-border">
                  <p className="text-xs uppercase tracking-wide text-text-muted mb-1">Last Feeding</p>
                  <p className="text-base text-text-primary font-semibold">
                    {todayStats.feedingCount > 0
                      ? `${formatDuration(todayStats.feedingDuration)} today`
                      : 'No feeds yet'}
                  </p>
                  {avgStats && (
                    <span
                      className={`inline-flex mt-2 px-2.5 py-0.5 text-xs font-medium rounded-xl ${getStatus(
                        todayStats.feedingDuration,
                        avgStats.feedingDuration
                      ).color}`}
                    >
                      {getStatus(todayStats.feedingDuration, avgStats.feedingDuration).label}
                    </span>
                  )}
                </div>
                <div className="p-4 rounded-2xl bg-surface-light border border-border">
                  <p className="text-xs uppercase tracking-wide text-text-muted mb-1">Diapers Today</p>
                  <p className="text-base text-text-primary font-semibold">{todayStats.diaperCount} changes</p>
                  {avgStats && (
                    <span
                      className={`inline-flex mt-2 px-2.5 py-0.5 text-xs font-medium rounded-xl ${getStatus(
                        todayStats.diaperCount,
                        avgStats.diaperCount
                      ).color}`}
                    >
                      {getStatus(todayStats.diaperCount, avgStats.diaperCount).label}
                    </span>
                  )}
                </div>
                <div className="p-4 rounded-2xl bg-surface-light border border-border">
                  <p className="text-xs uppercase tracking-wide text-text-muted mb-1">Sleep Today</p>
                  <p className="text-base text-text-primary font-semibold">
                    {formatDuration(todayStats.sleepDuration)}
                  </p>
                  {avgStats && (
                    <span
                      className={`inline-flex mt-2 px-2.5 py-0.5 text-xs font-medium rounded-xl ${getStatus(
                        todayStats.sleepDuration,
                        avgStats.sleepDuration
                      ).color}`}
                    >
                      {getStatus(todayStats.sleepDuration, avgStats.sleepDuration).label}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </GlassCard>

        <div className="section-gap">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {featureCards.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.route}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                  className="relative group"
                >
                  <GlassCard
                    onClick={() => navigate(feature.route)}
                    className="h-full"
                  >
                    <div className="flex items-start space-x-3 p-1">
                      <div 
                        className="w-11 h-11 rounded-[14px] flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: `${feature.color}15` }}
                      >
                        <Icon className="w-5 h-5" style={{ color: feature.color }} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-text-primary">{feature.label}</h3>
                        <p className="text-xs text-text-muted mt-0.5">Tap to open</p>
                      </div>
                    </div>
                  </GlassCard>
                  <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    <span className="text-xs px-3 py-2 rounded-xl bg-surface border border-border text-text-secondary whitespace-nowrap shadow-lg">
                      {feature.hint}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {remindersData && remindersData.reminders.length > 0 && (
            <GlassCard>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-xl icon-container flex items-center justify-center">
                    <BellRing className="w-4 h-4 text-[#7B6CFF]" />
                  </div>
                  <h3 className="text-sm font-semibold text-text-primary">Recent Reminders</h3>
                </div>
                <button
                  onClick={() => navigate('/reminders')}
                  className="text-xs text-[#7B6CFF] hover:underline"
                >
                  View All
                </button>
              </div>
              <div className="space-y-2">
                {remindersData.reminders.slice(0, 5).map((reminder) => (
                  <div
                    key={reminder.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-surface-light border border-border"
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${reminder.isActive ? 'bg-[#7B6CFF]/20' : 'bg-border'}`}>
                        <BellRing className={`w-4 h-4 ${reminder.isActive ? 'text-[#7B6CFF]' : 'text-text-muted'}`} />
                      </div>
                      <div>
                        <p className="text-sm text-text-primary font-medium capitalize">{reminder.type}</p>
                        <p className="text-xs text-text-muted">
                          {reminder.config?.message || `${reminder.type} reminder`}
                        </p>
                      </div>
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-lg ${reminder.isActive ? 'bg-[#7CECC3]/10 text-[#4DD9A5]' : 'bg-border text-text-muted'}`}>
                      {reminder.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: 0.1 }}
              className="relative group"
            >
              <GlassCard
                onClick={() => navigate('/milestones')}
                className="h-full"
              >
                <div className="flex items-start space-x-3 p-1">
                  <div 
                    className="w-11 h-11 rounded-[14px] flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: '#7B6CFF15' }}
                  >
                    <BabyIcon className="w-5 h-5" style={{ color: '#7B6CFF' }} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-text-primary">Milestones</h3>
                    <p className="text-xs text-text-muted mt-0.5">Tap to open</p>
                  </div>
                </div>
              </GlassCard>
              <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <span className="text-xs px-3 py-2 rounded-xl bg-surface border border-border text-text-secondary whitespace-nowrap shadow-lg">
                  Track precious firsts and moments
                </span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: 0.15 }}
              className="relative group"
            >
              <GlassCard
                onClick={() => navigate('/reports')}
                className="h-full"
              >
                <div className="flex items-start space-x-3 p-1">
                  <div 
                    className="w-11 h-11 rounded-[14px] flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: '#7CECC315' }}
                  >
                    <FileText className="w-5 h-5" style={{ color: '#7CECC3' }} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-text-primary">Reports</h3>
                    <p className="text-xs text-text-muted mt-0.5">Tap to open</p>
                  </div>
                </div>
              </GlassCard>
              <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <span className="text-xs px-3 py-2 rounded-xl bg-surface border border-border text-text-secondary whitespace-nowrap shadow-lg">
                  Upload and manage medical reports
                </span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: 0.2 }}
              className="relative group"
            >
              <GlassCard
                onClick={() => navigate('/moments')}
                className="h-full"
              >
                <div className="flex items-start space-x-3 p-1">
                  <div 
                    className="w-11 h-11 rounded-[14px] flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: '#FFBFA315' }}
                  >
                    <Camera className="w-5 h-5" style={{ color: '#FFBFA3' }} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-text-primary">Baby Moments</h3>
                    <p className="text-xs text-text-muted mt-0.5">Tap to open</p>
                  </div>
                </div>
              </GlassCard>
              <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <span className="text-xs px-3 py-2 rounded-xl bg-surface border border-border text-text-secondary whitespace-nowrap shadow-lg">
                  Monthly memory album with photos
                </span>
              </div>
            </motion.div>
          </div>
      </div>
      <FloatingAssistant />
    </div>
  );
};

export default Home;