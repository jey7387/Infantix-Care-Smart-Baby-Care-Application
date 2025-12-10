import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types';
import { z } from 'zod';

const createGrowthSchema = z.object({
  babyId: z.string(),
  date: z.string().transform((str) => new Date(str)).optional(),
  weightKg: z.number().optional(),
  heightCm: z.number().optional(),
  headCircumferenceCm: z.number().optional(),
  notes: z.string().optional(),
});

export const getGrowthEntries = async (req: AuthRequest, res: Response): Promise<void> => {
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
      where.date = {};
      if (from) where.date.gte = new Date(from as string);
      if (to) {
        const toDate = new Date(to as string);
        toDate.setHours(23, 59, 59, 999);
        where.date.lte = toDate;
      }
    }

    const entries = await prisma.growthEntry.findMany({
      where,
      orderBy: { date: 'desc' },
    });

    res.json({ entries });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch growth entries' });
  }
};

export const createGrowth = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = createGrowthSchema.parse(req.body);

    const baby = await prisma.baby.findFirst({
      where: { id: data.babyId, userId: req.userId! },
    });

    if (!baby) {
      res.status(404).json({ error: 'Baby not found' });
      return;
    }

    const entry = await prisma.growthEntry.create({
      data: {
        ...data,
        date: data.date || new Date(),
      },
    });

    res.status(201).json({ entry });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation error', details: error.errors });
      return;
    }
    res.status(500).json({ error: 'Failed to create growth entry' });
  }
};

