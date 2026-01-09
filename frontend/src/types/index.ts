export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Baby {
  id: string;
  userId: string;
  name: string;
  dob: string;
  gender?: string;
  avatarColor?: string;
  photoUrl?: string;
  age?: string;
  ageBreakdown?: {
    years: number;
    months: number;
    weeks: number;
    days: number;
    totalDays: number;
  };
  stats?: {
    avgFeedingDuration: number;
    avgDiapersPerDay: number;
    avgSleepPerDay: number;
  };
}

export interface FeedingSession {
  id: string;
  babyId: string;
  type: 'nursing' | 'bottle' | 'solids';
  startTime: string;
  endTime?: string;
  durationSeconds?: number;
  side?: 'left' | 'right' | 'both';
  quantity?: number;
  notes?: string;
  createdAt: string;
}

export interface DiaperLog {
  id: string;
  babyId: string;
  type: 'wet' | 'dirty' | 'mixed';
  timestamp: string;
  notes?: string;
  createdAt: string;
}

export interface SleepSession {
  id: string;
  babyId: string;
  startTime: string;
  endTime?: string;
  durationSeconds?: number;
  classification: 'nap' | 'night';
  notes?: string;
  createdAt: string;
}

export interface GrowthEntry {
  id: string;
  babyId: string;
  date: string;
  weightKg?: number;
  heightCm?: number;
  headCircumferenceCm?: number;
  notes?: string;
  createdAt: string;
}

export interface CryAnalysis {
  id: string;
  category: 'Hunger' | 'Sleepiness' | 'Discomfort' | 'Pain' | 'Colic';
  confidence: number;
  recommendedAction: string;
  createdAt: string;
}

export interface Vaccination {
  id: string;
  name: string;
  recommendedAgeWeeks: number;
  description?: string;
  status: 'pending' | 'upcoming' | 'completed' | 'overdue';
  scheduledDate?: string;
  completedDate?: string;
  babyVaccinationId?: string;
}

export interface Reminder {
  id: string;
  babyId: string;
  type: 'feeding' | 'sleep' | 'vaccination' | 'custom';
  config: {
    frequency?: string;
    time?: string;
    message?: string;
    date?: string;
    hours?: number;
  };
  isActive: boolean;
  nextRunAt?: string;
  baby?: {
    id: string;
    name: string;
  };
}

export interface DailyStats {
  date: string;
  feedingDuration: number;
  feedingCount: number;
  diaperCount: number;
  wetDiaperCount: number;
  sleepDuration: number;
  napCount: number;
  nightSleepDuration: number;
}

export interface DashboardData {
  todayStats: DailyStats | null;
  avgStats: DailyStats;
  dailyStats: DailyStats[];
  reminders: Reminder[];
}