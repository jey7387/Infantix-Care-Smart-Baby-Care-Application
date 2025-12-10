import prisma from '../config/database';

export interface DailyStats {
  date: string;
  feedingDuration: number; // seconds
  feedingCount: number;
  diaperCount: number;
  wetDiaperCount: number;
  sleepDuration: number; // seconds
  napCount: number;
  nightSleepDuration: number; // seconds
}

export async function getDailyStats(
  babyId: string,
  fromDate: Date,
  toDate: Date
): Promise<DailyStats[]> {
  const stats: DailyStats[] = [];
  const current = new Date(fromDate);
  
  while (current <= toDate) {
    const dayStart = new Date(current);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(current);
    dayEnd.setHours(23, 59, 59, 999);
    
    const [feedings, diapers, sleepSessions] = await Promise.all([
      prisma.feedingSession.findMany({
        where: {
          babyId,
          startTime: { gte: dayStart, lte: dayEnd },
        },
      }),
      prisma.diaperLog.findMany({
        where: {
          babyId,
          timestamp: { gte: dayStart, lte: dayEnd },
        },
      }),
      prisma.sleepSession.findMany({
        where: {
          babyId,
          startTime: { gte: dayStart, lte: dayEnd },
        },
      }),
    ]);
    
    const feedingDuration = feedings.reduce((sum, f) => sum + (f.durationSeconds || 0), 0);
    const wetDiaperCount = diapers.filter(d => d.type === 'wet' || d.type === 'mixed').length;
    const totalSleep = sleepSessions.reduce((sum, s) => sum + (s.durationSeconds || 0), 0);
    const naps = sleepSessions.filter(s => s.classification === 'nap');
    const nightSleep = sleepSessions.filter(s => s.classification === 'night');
    const nightSleepDuration = nightSleep.reduce((sum, s) => sum + (s.durationSeconds || 0), 0);
    
    stats.push({
      date: current.toISOString().split('T')[0],
      feedingDuration,
      feedingCount: feedings.length,
      diaperCount: diapers.length,
      wetDiaperCount,
      sleepDuration: totalSleep,
      napCount: naps.length,
      nightSleepDuration,
    });
    
    current.setDate(current.getDate() + 1);
  }
  
  return stats;
}

export async function getTodayStats(babyId: string): Promise<DailyStats | null> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  const stats = await getDailyStats(babyId, today, today);
  return stats[0] || null;
}

export async function getAverageStats(babyId: string, days: number = 7): Promise<DailyStats> {
  const toDate = new Date();
  const fromDate = new Date();
  fromDate.setDate(fromDate.getDate() - days);
  
  const stats = await getDailyStats(babyId, fromDate, toDate);
  
  if (stats.length === 0) {
    return {
      date: new Date().toISOString().split('T')[0],
      feedingDuration: 0,
      feedingCount: 0,
      diaperCount: 0,
      wetDiaperCount: 0,
      sleepDuration: 0,
      napCount: 0,
      nightSleepDuration: 0,
    };
  }
  
  const totals = stats.reduce(
    (acc, stat) => ({
      feedingDuration: acc.feedingDuration + stat.feedingDuration,
      feedingCount: acc.feedingCount + stat.feedingCount,
      diaperCount: acc.diaperCount + stat.diaperCount,
      wetDiaperCount: acc.wetDiaperCount + stat.wetDiaperCount,
      sleepDuration: acc.sleepDuration + stat.sleepDuration,
      napCount: acc.napCount + stat.napCount,
      nightSleepDuration: acc.nightSleepDuration + stat.nightSleepDuration,
    }),
    {
      feedingDuration: 0,
      feedingCount: 0,
      diaperCount: 0,
      wetDiaperCount: 0,
      sleepDuration: 0,
      napCount: 0,
      nightSleepDuration: 0,
    }
  );
  
  const count = stats.length;
  return {
    date: new Date().toISOString().split('T')[0],
    feedingDuration: Math.round(totals.feedingDuration / count),
    feedingCount: Math.round(totals.feedingCount / count),
    diaperCount: Math.round(totals.diaperCount / count),
    wetDiaperCount: Math.round(totals.wetDiaperCount / count),
    sleepDuration: Math.round(totals.sleepDuration / count),
    napCount: Math.round(totals.napCount / count),
    nightSleepDuration: Math.round(totals.nightSleepDuration / count),
  };
}

