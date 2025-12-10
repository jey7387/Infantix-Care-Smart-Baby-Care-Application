import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types';
import { calculateAge, formatAge } from '../utils/ageCalculator';
import { generateDummyData } from '../utils/dummyData';
import { z } from 'zod';

const createBabySchema = z.object({
  name: z.string().min(1),
  dob: z.string().transform((str) => new Date(str)),
  gender: z.string().optional(),
  avatarColor: z.string().optional(),
});

const updateBabySchema = z.object({
  name: z.string().min(1).optional(),
  dob: z.string().transform((str) => new Date(str)).optional(),
  gender: z.string().optional(),
  avatarColor: z.string().optional(),
});

export const getBabies = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const babies = await prisma.baby.findMany({
      where: { userId: req.userId! },
      orderBy: { createdAt: 'desc' },
    });

    const babiesWithAge = babies.map(baby => ({
      ...baby,
      age: formatAge(calculateAge(baby.dob)),
      ageBreakdown: calculateAge(baby.dob),
    }));

    res.json({ babies: babiesWithAge });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch babies' });
  }
};

export const getBaby = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const baby = await prisma.baby.findFirst({
      where: { id, userId: req.userId! },
    });

    if (!baby) {
      res.status(404).json({ error: 'Baby not found' });
      return;
    }

    const age = calculateAge(baby.dob);
    
    // Get basic stats
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);
    
    const [feedings, diapers, sleep] = await Promise.all([
      prisma.feedingSession.findMany({
        where: { babyId: id, startTime: { gte: last7Days } },
      }),
      prisma.diaperLog.findMany({
        where: { babyId: id, timestamp: { gte: last7Days } },
      }),
      prisma.sleepSession.findMany({
        where: { babyId: id, startTime: { gte: last7Days } },
      }),
    ]);

    const avgFeedingDuration = feedings.length > 0
      ? feedings.reduce((sum, f) => sum + (f.durationSeconds || 0), 0) / feedings.length
      : 0;
    const avgDiapersPerDay = diapers.length / 7;
    const avgSleepPerDay = sleep.length > 0
      ? sleep.reduce((sum, s) => sum + (s.durationSeconds || 0), 0) / 7
      : 0;

    res.json({
      baby: {
        ...baby,
        age: formatAge(age),
        ageBreakdown: age,
        stats: {
          avgFeedingDuration: Math.round(avgFeedingDuration),
          avgDiapersPerDay: Math.round(avgDiapersPerDay * 10) / 10,
          avgSleepPerDay: Math.round(avgSleepPerDay),
        },
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch baby' });
  }
};

export const createBaby = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = createBabySchema.parse(req.body);
    const baby = await prisma.baby.create({
      data: {
        ...data,
        userId: req.userId!,
      },
    });

    // Generate dummy data for new babies
    await generateDummyData(baby.id, 7);

    const age = calculateAge(baby.dob);
    res.status(201).json({
      baby: {
        ...baby,
        age: formatAge(age),
        ageBreakdown: age,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation error', details: error.errors });
      return;
    }
    res.status(500).json({ error: 'Failed to create baby' });
  }
};

export const updateBaby = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const data = updateBabySchema.parse(req.body);

    const baby = await prisma.baby.findFirst({
      where: { id, userId: req.userId! },
    });

    if (!baby) {
      res.status(404).json({ error: 'Baby not found' });
      return;
    }

    const updated = await prisma.baby.update({
      where: { id },
      data,
    });

    const age = calculateAge(updated.dob);
    res.json({
      baby: {
        ...updated,
        age: formatAge(age),
        ageBreakdown: age,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation error', details: error.errors });
      return;
    }
    res.status(500).json({ error: 'Failed to update baby' });
  }
};

export const deleteBaby = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const baby = await prisma.baby.findFirst({
      where: { id, userId: req.userId! },
    });

    if (!baby) {
      res.status(404).json({ error: 'Baby not found' });
      return;
    }

    await prisma.baby.delete({ where: { id } });
    res.json({ message: 'Baby deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete baby' });
  }
};

