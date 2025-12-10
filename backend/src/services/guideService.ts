import prisma from '../config/database';
import { calculateAge, formatAge } from '../utils/ageCalculator';

export interface GuideResponse {
  answer: string;
  articles?: Array<{
    title: string;
    source: string;
    url: string;
  }>;
}

export async function getGuideAnswer(
  question: string,
  babyId: string
): Promise<GuideResponse> {
  const lowerQuestion = question.toLowerCase();
  const baby = await prisma.baby.findUnique({ where: { id: babyId } });
  
  if (!baby) {
    return {
      answer: 'I need information about your baby to provide personalized guidance. Please ensure you have a baby profile set up.',
    };
  }

  const age = calculateAge(baby.dob);

  // If AI key is configured, use real AI (placeholder for future)
  if (process.env.OPENAI_API_KEY) {
    // TODO: Integrate with OpenAI API
    // For now, fall through to rule-based
  }

  // Rule-based responses with data integration
  if (lowerQuestion.includes('feeding') && (lowerQuestion.includes('enough') || lowerQuestion.includes('sufficient'))) {
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);
    
    const recentFeeds = await prisma.feedingSession.findMany({
      where: {
        babyId,
        startTime: { gte: last7Days },
      },
    });
    
    const feedsPerDay = recentFeeds.length / 7;
    const avgDuration = recentFeeds.reduce((sum, f) => sum + (f.durationSeconds || 0), 0) / (recentFeeds.length || 1);
    
    let answer = `Based on your logs, your baby feeds about ${Math.round(feedsPerDay)} times per day, with an average session duration of ${Math.floor(avgDuration / 60)} minutes. `;
    
    if (age.totalDays < 90) {
      answer += `For babies around ${formatAge(age)}, frequent feeding (8-12 times per day) is normal. Always follow your baby's hunger cues.`;
    } else if (age.totalDays < 180) {
      answer += `For babies around ${formatAge(age)}, feeding 6-8 times per day is typical. Watch for signs of satisfaction after feeds.`;
    } else {
      answer += `For babies around ${formatAge(age)}, feeding patterns vary as solids are introduced. Continue to offer breastmilk or formula as the primary nutrition source.`;
    }
    
    return {
      answer,
      articles: [
        {
          title: 'Feeding Your Baby: Signs of Hunger and Fullness',
          source: 'HealthyChildren.org',
          url: 'https://www.healthychildren.org/English/ages-stages/baby/feeding-nutrition/Pages/Feeding-Your-Baby-Signs-of-Hunger-and-Fullness.aspx',
        },
      ],
    };
  }

  if (lowerQuestion.includes('sleep') && (lowerQuestion.includes('wake') || lowerQuestion.includes('night'))) {
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);
    
    const recentSleep = await prisma.sleepSession.findMany({
      where: {
        babyId,
        startTime: { gte: last7Days },
        classification: 'night',
      },
    });
    
    let answer = `Night waking is common for babies. `;
    
    if (age.totalDays < 90) {
      answer += `For babies around ${formatAge(age)}, waking every 2-4 hours is normal as they need frequent feeds.`;
    } else if (age.totalDays < 180) {
      answer += `For babies around ${formatAge(age)}, some may sleep longer stretches, while others still wake. Consistent bedtime routines can help.`;
    } else {
      answer += `For babies around ${formatAge(age)}, many sleep through the night, but some still wake. Teething, growth spurts, or developmental milestones can affect sleep.`;
    }
    
    return {
      answer,
      articles: [
        {
          title: 'Sleep and Your Baby',
          source: 'HealthyChildren.org',
          url: 'https://www.healthychildren.org/English/ages-stages/baby/sleep/Pages/default.aspx',
        },
      ],
    };
  }

  if (lowerQuestion.includes('diaper') && (lowerQuestion.includes('normal') || lowerQuestion.includes('many'))) {
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);
    
    const recentDiapers = await prisma.diaperLog.findMany({
      where: {
        babyId,
        timestamp: { gte: last7Days },
      },
    });
    
    const diapersPerDay = recentDiapers.length / 7;
    const wetCount = recentDiapers.filter(d => d.type === 'wet' || d.type === 'mixed').length;
    
    let answer = `Based on your logs, your baby averages ${Math.round(diapersPerDay)} diaper changes per day, with ${Math.round(wetCount / 7)} wet diapers daily. `;
    
    if (age.totalDays < 30) {
      answer += `For newborns, 6-8 wet diapers per day is typical.`;
    } else {
      answer += `For babies around ${formatAge(age)}, 4-6 wet diapers per day is normal. Consistent wet diapers indicate good hydration.`;
    }
    
    return {
      answer,
      articles: [
        {
          title: 'Diaper Contents: What to Expect',
          source: 'HealthyChildren.org',
          url: 'https://www.healthychildren.org/English/ages-stages/baby/diapers-clothing/Pages/Diaper-Contents.aspx',
        },
      ],
    };
  }

  // Default response
  return {
    answer: `I understand you're asking about "${question}". For babies around ${formatAge(age)}, every baby is unique. I recommend consulting your pediatrician for specific concerns. You can also check the Dashboard for patterns in your baby's feeding, sleep, and diaper logs.`,
    articles: [
      {
        title: 'Caring for Your Baby',
        source: 'HealthyChildren.org',
        url: 'https://www.healthychildren.org/English/ages-stages/baby/Pages/default.aspx',
      },
    ],
  };
}

