import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types';
import { z } from 'zod';

const createFeedingSchema = z.object({
  babyId: z.string(),
  type: z.enum(['nursing', 'bottle', 'solids']),
  startTime: z.string().transform((str) => new Date(str)),
  endTime: z.string().transform((str) => new Date(str)).optional(),
  durationSeconds: z.number().optional(),
  side: z.enum(['left', 'right', 'both']).optional(),
  quantity: z.number().optional(),
  notes: z.string().optional(),
});

export const getFeedings = async (req: AuthRequest, res: Response): Promise<void> => {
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
    
    if (from) {
      const fromDate = new Date(from as string);
      fromDate.setHours(0, 0, 0, 0);
      where.startTime = { gte: fromDate };
      
      if (!to) {
        const toDate = new Date(from as string);
        toDate.setHours(23, 59, 59, 999);
        where.startTime.lte = toDate;
      }
    }
    
    if (to) {
      const toDate = new Date(to as string);
      toDate.setHours(23, 59, 59, 999);
      where.startTime = { ...where.startTime, lte: toDate };
    }

    const feedings = await prisma.feedingSession.findMany({
      where,
      orderBy: { startTime: 'desc' },
    });

    res.json({ feedings });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch feedings' });
  }
};

export const createFeeding = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = createFeedingSchema.parse(req.body);

    const baby = await prisma.baby.findFirst({
      where: { id: data.babyId, userId: req.userId! },
    });

    if (!baby) {
      res.status(404).json({ error: 'Baby not found' });
      return;
    }

    let durationSeconds = data.durationSeconds;
    if (data.endTime && !durationSeconds) {
      durationSeconds = Math.floor((data.endTime.getTime() - data.startTime.getTime()) / 1000);
    }

    const feeding = await prisma.feedingSession.create({
      data: {
        babyId: data.babyId,
        type: data.type,
        startTime: data.startTime,
        endTime: data.endTime,
        durationSeconds,
        side: data.side,
        quantity: data.quantity,
        notes: data.notes,
      },
    });

    res.status(201).json({ feeding });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation error', details: error.errors });
      return;
    }
    res.status(500).json({ error: 'Failed to create feeding' });
  }
};

export const deleteFeeding = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const feeding = await prisma.feedingSession.findFirst({
      where: { id },
      include: { baby: true },
    });

    if (!feeding) {
      res.status(404).json({ error: 'Feeding not found' });
      return;
    }

    if (feeding.baby.userId !== req.userId!) {
      res.status(403).json({ error: 'Unauthorized' });
      return;
    }

    await prisma.feedingSession.delete({ where: { id } });
    res.json({ message: 'Feeding deleted successfully' });
  } catch (error) {
    console.error('Error deleting feeding:', error);
    res.status(500).json({ error: 'Failed to delete feeding' });
  }
};