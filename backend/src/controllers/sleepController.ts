import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types';
import { z } from 'zod';

const createSleepSchema = z.object({
  babyId: z.string(),
  startTime: z.string().transform((str) => new Date(str)),
  endTime: z.string().transform((str) => new Date(str)).optional(),
  durationSeconds: z.number().optional(),
  classification: z.enum(['nap', 'night']),
  notes: z.string().optional(),
});

export const getSleepSessions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { babyId, from, to } = req.query;
    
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

    const where: any = { babyId };
    
    if (from || to) {
      where.startTime = {};
      if (from) where.startTime.gte = new Date(from as string);
      if (to) {
        const toDate = new Date(to as string);
        toDate.setHours(23, 59, 59, 999);
        where.startTime.lte = toDate;
      }
    }

    const sessions = await prisma.sleepSession.findMany({
      where,
      orderBy: { startTime: 'desc' },
    });

    res.json({ sessions });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sleep sessions' });
  }
};

export const createSleep = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = createSleepSchema.parse(req.body);

    const baby = await prisma.baby.findFirst({
      where: { id: data.babyId, userId: req.userId! },
    });

    if (!baby) {
      res.status(404).json({ error: 'Baby not found' });
      return;
    }

    // Calculate duration if endTime provided
    let durationSeconds = data.durationSeconds;
    if (data.endTime && !durationSeconds) {
      durationSeconds = Math.floor((data.endTime.getTime() - data.startTime.getTime()) / 1000);
    }

    // Auto-classify if not provided
    let classification = data.classification;
    if (!classification && data.startTime) {
      const hour = data.startTime.getHours();
      classification = (hour >= 19 || hour < 7) ? 'night' : 'nap';
    }

    const session = await prisma.sleepSession.create({
      data: {
        ...data,
        durationSeconds,
        classification,
      },
    });

    res.status(201).json({ session });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation error', details: error.errors });
      return;
    }
    res.status(500).json({ error: 'Failed to create sleep session' });
  }
};

export const deleteSleep = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const session = await prisma.sleepSession.findFirst({
      where: { id },
      include: { baby: true },
    });

    if (!session) {
      res.status(404).json({ error: 'Sleep session not found' });
      return;
    }

    if (session.baby.userId !== req.userId!) {
      res.status(403).json({ error: 'Unauthorized' });
      return;
    }

    await prisma.sleepSession.delete({ where: { id } });
    res.json({ message: 'Sleep session deleted successfully' });
  } catch (error) {
    console.error('Error deleting sleep session:', error);
    res.status(500).json({ error: 'Failed to delete sleep session' });
  }
};