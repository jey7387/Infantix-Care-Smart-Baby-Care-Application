import prisma from '../config/database';
import { calculateAge, formatAge } from '../utils/ageCalculator';

export interface AIAssistantResponse {
  message: string;
  suggestions?: string[];
  navigation?: {
    route: string;
    label: string;
  };
}

export async function getAIAssistantResponse(
  message: string,
  userId: string,
  babyId?: string
): Promise<AIAssistantResponse> {
  const lowerMessage = message.toLowerCase();

  // If AI key is configured, use real AI (placeholder for future)
  if (process.env.OPENAI_API_KEY) {
    // TODO: Integrate with OpenAI API
    // For now, fall through to rule-based
  }

  // Rule-based responses
  if (lowerMessage.includes('feeding') || lowerMessage.includes('feed')) {
    if (babyId) {
      const baby = await prisma.baby.findUnique({ where: { id: babyId } });
      if (baby) {
        const age = calculateAge(baby.dob);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const todayFeeds = await prisma.feedingSession.findMany({
          where: {
            babyId,
            startTime: { gte: today },
          },
        });
        
        const totalDuration = todayFeeds.reduce((sum, f) => sum + (f.durationSeconds || 0), 0);
        const avgDuration = totalDuration / (todayFeeds.length || 1);
        
        return {
          message: `Today your baby has had ${todayFeeds.length} feeding sessions, totaling ${Math.floor(totalDuration / 60)} minutes. Average session duration is ${Math.floor(avgDuration / 60)} minutes. For babies around ${formatAge(age)}, frequent feeding is normal.`,
          suggestions: ['View Feeding Tracker', 'Check Dashboard'],
          navigation: { route: '/feeding', label: 'Open Feeding Tracker' },
        };
      }
    }
    return {
      message: 'I can help you track feeding patterns. Would you like to log a feeding session or view your feeding history?',
      suggestions: ['Log Feeding', 'View Dashboard'],
    };
  }

  if (lowerMessage.includes('sleep') || lowerMessage.includes('nap')) {
    if (babyId) {
      const baby = await prisma.baby.findUnique({ where: { id: babyId } });
      if (baby) {
        const age = calculateAge(baby.dob);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const todaySleep = await prisma.sleepSession.findMany({
          where: {
            babyId,
            startTime: { gte: today },
          },
        });
        
        const totalSleep = todaySleep.reduce((sum, s) => sum + (s.durationSeconds || 0), 0);
        const hours = Math.floor(totalSleep / 3600);
        const minutes = Math.floor((totalSleep % 3600) / 60);
        
        return {
          message: `Today your baby has slept for ${hours}h ${minutes}m across ${todaySleep.length} sessions. For babies around ${formatAge(age)}, sleep patterns can vary. Consistent bedtime routines often help.`,
          suggestions: ['View Sleep Tracker', 'Set Sleep Reminder'],
          navigation: { route: '/sleep', label: 'Open Sleep Tracker' },
        };
      }
    }
    return {
      message: 'I can help you track sleep patterns. Would you like to start a sleep session or view sleep history?',
      suggestions: ['Start Sleep Session', 'View Dashboard'],
    };
  }

  if (lowerMessage.includes('diaper') || lowerMessage.includes('diaper')) {
    if (babyId) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const todayDiapers = await prisma.diaperLog.findMany({
        where: {
          babyId,
          timestamp: { gte: today },
        },
      });
      
      const wetCount = todayDiapers.filter(d => d.type === 'wet' || d.type === 'mixed').length;
      
      return {
        message: `Today you've logged ${todayDiapers.length} diaper changes, with ${wetCount} wet diapers. Consistent wet diapers indicate good hydration.`,
        suggestions: ['Log Diaper', 'View Dashboard'],
        navigation: { route: '/diaper', label: 'Open Diaper Tracker' },
      };
    }
    return {
      message: 'I can help you track diaper changes. Regular wet diapers are a good sign of hydration.',
      suggestions: ['Log Diaper', 'View Dashboard'],
    };
  }

  if (lowerMessage.includes('dashboard') || lowerMessage.includes('stats') || lowerMessage.includes('analytics')) {
    return {
      message: 'The Dashboard shows comprehensive analytics including feeding patterns, sleep trends, and diaper activity. You can compare today\'s data with your averages.',
      navigation: { route: '/dashboard', label: 'Open Dashboard' },
    };
  }

  if (lowerMessage.includes('help') || lowerMessage.includes('what can you do')) {
    return {
      message: 'I can help you understand your baby\'s patterns, explain analytics, answer questions about feeding and sleep, and guide you through the app. Try asking about feeding, sleep, or diapers!',
      suggestions: ['Ask about feeding', 'Ask about sleep', 'View Dashboard'],
    };
  }

  // Default response
  return {
    message: 'I\'m here to help you understand your baby\'s patterns and guide you through Infantix Care+. You can ask me about feeding, sleep, diapers, or analytics. How can I assist you?',
    suggestions: ['View Dashboard', 'Log Feeding', 'Start Sleep Session'],
  };
}

