import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types';
import { getAIAssistantResponse } from '../services/aiAssistantService';
import { getTodayStats, getAverageStats } from '../services/analyticsService';
import { z } from 'zod';

const assistantMessageSchema = z.object({
  babyId: z.string().optional(),
  message: z.string().min(1),
  context: z.string().optional(),
});

export const assistant = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { babyId, message, context } = assistantMessageSchema.parse(req.body);

    if (babyId) {
      const baby = await prisma.baby.findFirst({
        where: { id: babyId, userId: req.userId! },
      });

      if (!baby) {
        res.status(404).json({ error: 'Baby not found' });
        return;
      }
    }

    const response = await getAIAssistantResponse(message, req.userId!, babyId);

    res.json(response);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation error', details: error.errors });
      return;
    }
    res.status(500).json({ error: 'Failed to get AI response' });
  }
};

export const getDashboardData = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { babyId } = req.query;

    if (!babyId || typeof babyId !== 'string') {
      res.status(400).json({ error: 'babyId is required' });
      return;
    }

    const baby = await prisma.baby.findFirst({
      where: { id: babyId, userId: req.userId! },
    });

    if (!baby) {
      res.status(404).json({ error: 'Baby not found' });
      return;
    }

    const [todayStats, avgStats] = await Promise.all([
      getTodayStats(babyId),
      getAverageStats(babyId, 7),
    ]);

    // Get last 7 days for charts
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - 7);
    const toDate = new Date();

    const { getDailyStats } = await import('../services/analyticsService');
    const dailyStats = await getDailyStats(babyId, fromDate, toDate);

    // Get upcoming reminders
    const reminders = await prisma.reminder.findMany({
      where: {
        babyId,
        isActive: true,
        nextRunAt: { gte: new Date() },
      },
      orderBy: { nextRunAt: 'asc' },
      take: 5,
    });

    res.json({
      todayStats,
      avgStats,
      dailyStats,
      reminders,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get dashboard data' });
  }
};

