import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types';
import { z } from 'zod';

const createDiaperSchema = z.object({
  babyId: z.string(),
  type: z.enum(['wet', 'dirty', 'mixed']),
  timestamp: z.string().transform((str) => new Date(str)).optional(),
  notes: z.string().optional(),
});

export const getDiapers = async (req: AuthRequest, res: Response): Promise<void> => {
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
      where.timestamp = {};
      if (from) where.timestamp.gte = new Date(from as string);
      if (to) {
        const toDate = new Date(to as string);
        toDate.setHours(23, 59, 59, 999);
        where.timestamp.lte = toDate;
      }
    }

    const diapers = await prisma.diaperLog.findMany({
      where,
      orderBy: { timestamp: 'desc' },
    });

    res.json({ diapers });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch diapers' });
  }
};

export const createDiaper = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = createDiaperSchema.parse(req.body);

    const baby = await prisma.baby.findFirst({
      where: { id: data.babyId, userId: req.userId! },
    });

    if (!baby) {
      res.status(404).json({ error: 'Baby not found' });
      return;
    }

    const diaper = await prisma.diaperLog.create({
      data: {
        ...data,
        timestamp: data.timestamp || new Date(),
      },
    });

    res.status(201).json({ diaper });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation error', details: error.errors });
      return;
    }
    res.status(500).json({ error: 'Failed to create diaper log' });
  }
};

export const deleteDiaper = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const diaper = await prisma.diaperLog.findFirst({
      where: { id },
      include: { baby: true },
    });

    if (!diaper) {
      res.status(404).json({ error: 'Diaper log not found' });
      return;
    }

    if (diaper.baby.userId !== req.userId!) {
      res.status(403).json({ error: 'Unauthorized' });
      return;
    }

    await prisma.diaperLog.delete({ where: { id } });
    res.json({ message: 'Diaper log deleted successfully' });
  } catch (error) {
    console.error('Error deleting diaper log:', error);
    res.status(500).json({ error: 'Failed to delete diaper log' });
  }
};