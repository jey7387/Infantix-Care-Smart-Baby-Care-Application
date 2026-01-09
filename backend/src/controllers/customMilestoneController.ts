import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types';
import { z } from 'zod';

const createMilestoneSchema = z.object({
  babyId: z.string(),
  title: z.string().min(1),
  date: z.string().transform((str) => new Date(str)),
  category: z.string().optional(),
  notes: z.string().optional(),
  photoUrl: z.string().optional(),
  ageGroup: z.string(), // e.g., "6-month", "2-years"
});

export const createCustomMilestone = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = createMilestoneSchema.parse(req.body);

    const baby = await prisma.baby.findFirst({
      where: { id: data.babyId, userId: req.userId! },
    });

    if (!baby) {
      res.status(404).json({ error: 'Baby not found' });
      return;
    }

    const milestone = await prisma.milestone.create({
      data: {
        babyId: data.babyId,
        title: data.title,
        date: data.date,
        category: data.category || null,
        notes: data.notes || null,
        photoUrl: data.photoUrl || null,
        ageGroup: data.ageGroup,
      },
    });

    res.status(201).json({ milestone });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation error', details: error.errors });
      return;
    }
    console.error('Error creating milestone:', error);
    res.status(500).json({ error: 'Failed to create milestone' });
  }
};

export const getCustomMilestones = async (req: AuthRequest, res: Response): Promise<void> => {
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

    const milestones = await prisma.milestone.findMany({
      where: { babyId },
      orderBy: { date: 'desc' },
    });

    res.json({ milestones });
  } catch (error) {
    console.error('Error fetching custom milestones:', error);
    res.status(500).json({ error: 'Failed to fetch milestones' });
  }
};

export const deleteCustomMilestone = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    if (!id) {
      res.status(400).json({ error: 'Milestone ID is required' });
      return;
    }

    const milestone = await prisma.milestone.findFirst({
      where: { id },
      include: { baby: true },
    });

    if (!milestone) {
      res.status(404).json({ error: 'Milestone not found' });
      return;
    }

    if (milestone.baby.userId !== req.userId) {
      res.status(403).json({ error: 'Unauthorized' });
      return;
    }

    await prisma.milestone.delete({
      where: { id },
    });

    res.json({ message: 'Milestone deleted successfully' });
  } catch (error) {
    console.error('Error deleting milestone:', error);
    res.status(500).json({ error: 'Failed to delete milestone' });
  }
};