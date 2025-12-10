import prisma from '../config/database';

export async function generateDummyData(babyId: string, days: number = 7): Promise<void> {
  const now = new Date();
  
  // Generate feeding sessions
  for (let i = 0; i < days; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    
    // 6-8 feeding sessions per day
    const sessionCount = 6 + Math.floor(Math.random() * 3);
    const types = ['nursing', 'bottle', 'solids'];
    
    for (let j = 0; j < sessionCount; j++) {
      const hour = 6 + Math.floor(Math.random() * 16); // 6 AM to 10 PM
      const minute = Math.floor(Math.random() * 60);
      const startTime = new Date(date);
      startTime.setHours(hour, minute, 0, 0);
      
      const durationMinutes = 10 + Math.floor(Math.random() * 30); // 10-40 minutes
      const endTime = new Date(startTime);
      endTime.setMinutes(endTime.getMinutes() + durationMinutes);
      
      await prisma.feedingSession.create({
        data: {
          babyId,
          type: types[Math.floor(Math.random() * types.length)] as any,
          startTime,
          endTime,
          durationSeconds: durationMinutes * 60,
        },
      });
    }
    
    // Generate diaper logs (8-12 per day)
    const diaperCount = 8 + Math.floor(Math.random() * 5);
    const diaperTypes = ['wet', 'dirty', 'mixed'];
    
    for (let j = 0; j < diaperCount; j++) {
      const hour = Math.floor(Math.random() * 24);
      const minute = Math.floor(Math.random() * 60);
      const timestamp = new Date(date);
      timestamp.setHours(hour, minute, 0, 0);
      
      await prisma.diaperLog.create({
        data: {
          babyId,
          type: diaperTypes[Math.floor(Math.random() * diaperTypes.length)] as any,
          timestamp,
        },
      });
    }
    
    // Generate sleep sessions
    // Night sleep: 8-10 hours starting around 8-10 PM
    const nightStartHour = 20 + Math.floor(Math.random() * 3); // 8-10 PM
    const nightStart = new Date(date);
    nightStart.setHours(nightStartHour, 0, 0, 0);
    const nightDuration = 8 + Math.floor(Math.random() * 3); // 8-10 hours
    const nightEnd = new Date(nightStart);
    nightEnd.setHours(nightEnd.getHours() + nightDuration);
    
    await prisma.sleepSession.create({
      data: {
        babyId,
        startTime: nightStart,
        endTime: nightEnd,
        durationSeconds: nightDuration * 3600,
        classification: 'night',
      },
    });
    
    // 2-4 naps per day
    const napCount = 2 + Math.floor(Math.random() * 3);
    for (let j = 0; j < napCount; j++) {
      const napHour = 9 + Math.floor(Math.random() * 10); // 9 AM to 7 PM
      const napStart = new Date(date);
      napStart.setHours(napHour, 0, 0, 0);
      const napDuration = 0.5 + Math.random() * 2; // 0.5-2.5 hours
      const napEnd = new Date(napStart);
      napEnd.setHours(napEnd.getHours() + napDuration);
      
      await prisma.sleepSession.create({
        data: {
          babyId,
          startTime: napStart,
          endTime: napEnd,
          durationSeconds: Math.floor(napDuration * 3600),
          classification: 'nap',
        },
      });
    }
  }
}

