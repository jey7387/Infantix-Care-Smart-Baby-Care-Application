import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types';
import { z } from 'zod';

const createReminderSchema = z.object({
  babyId: z.string(),
  type: z.enum(['feeding', 'sleep', 'vaccination', 'custom']),
  config: z.object({
    frequency: z.string().optional(),
    time: z.string().optional(),
    message: z.string().optional(),
    date: z.string().optional(),
    hours: z.number().optional(),
  }),
  isActive: z.boolean().optional(),
});

const parseReminderConfig = (reminder: any) => {
  let config = {};
  try {
    config = reminder.configJson ? JSON.parse(reminder.configJson) : {};
  } catch (e) {
    config = {};
  }
  return {
    ...reminder,
    config,
    configJson: undefined,
  };
};

export const getReminders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { babyId } = req.query;
    
    const where: any = {};
    if (babyId && typeof babyId === 'string') {
      const baby = await prisma.baby.findFirst({
        where: { id: babyId, userId: req.userId! },
      });
      if (!baby) {
        res.status(404).json({ error: 'Baby not found' });
        return;
      }
      where.babyId = babyId;
    } else {
      const babies = await prisma.baby.findMany({
        where: { userId: req.userId! },
        select: { id: true },
      });
      where.babyId = { in: babies.map(b => b.id) };
    }

    const reminders = await prisma.reminder.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        baby: {
          select: { id: true, name: true },
        },
      },
    });

    const parsedReminders = reminders.map(parseReminderConfig);
    res.json({ reminders: parsedReminders });
  } catch (error) {
    console.error('Error fetching reminders:', error);
    res.status(500).json({ error: 'Failed to fetch reminders' });
  }
};

export const createReminder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = createReminderSchema.parse(req.body);

    const baby = await prisma.baby.findFirst({
      where: { id: data.babyId, userId: req.userId! },
    });

    if (!baby) {
      res.status(404).json({ error: 'Baby not found' });
      return;
    }

    let nextRunAt: Date | null = null;
    if (data.config.date) {
      nextRunAt = new Date(data.config.date);
    } else if (data.config.time) {
      const [hours, minutes] = data.config.time.split(':').map(Number);
      nextRunAt = new Date();
      nextRunAt.setHours(hours, minutes, 0, 0);
      if (nextRunAt < new Date()) {
        nextRunAt.setDate(nextRunAt.getDate() + 1);
      }
    } else if (data.config.hours) {
      nextRunAt = new Date();
      nextRunAt.setHours(nextRunAt.getHours() + data.config.hours);
    }

    const reminder = await prisma.reminder.create({
      data: {
        babyId: data.babyId,
        type: data.type,
        configJson: JSON.stringify(data.config),
        isActive: data.isActive ?? true,
        nextRunAt,
      },
      include: {
        baby: {
          select: { id: true, name: true },
        },
      },
    });

    res.status(201).json({ reminder: parseReminderConfig(reminder) });
  } catch (error) {
    console.error('Error creating reminder:', error);
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation error', details: error.errors });
      return;
    }
    res.status(500).json({ error: 'Failed to create reminder' });
  }
};

export const updateReminder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { config, isActive, nextRunAt } = req.body;

    const reminder = await prisma.reminder.findFirst({
      where: { id },
      include: { baby: true },
    });

    if (!reminder) {
      res.status(404).json({ error: 'Reminder not found' });
      return;
    }

    if (reminder.baby.userId !== req.userId!) {
      res.status(403).json({ error: 'Unauthorized' });
      return;
    }

    const updated = await prisma.reminder.update({
      where: { id },
      data: {
        configJson: config ? JSON.stringify(config) : undefined,
        isActive,
        nextRunAt: nextRunAt ? new Date(nextRunAt) : undefined,
      },
      include: {
        baby: {
          select: { id: true, name: true },
        },
      },
    });

    res.json({ reminder: parseReminderConfig(updated) });
  } catch (error) {
    console.error('Error updating reminder:', error);
    res.status(500).json({ error: 'Failed to update reminder' });
  }
};

export const deleteReminder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const reminder = await prisma.reminder.findFirst({
      where: { id },
      include: { baby: true },
    });

    if (!reminder) {
      res.status(404).json({ error: 'Reminder not found' });
      return;
    }

    if (reminder.baby.userId !== req.userId!) {
      res.status(403).json({ error: 'Unauthorized' });
      return;
    }

    await prisma.reminder.delete({ where: { id } });
    res.json({ message: 'Reminder deleted successfully' });
  } catch (error) {
    console.error('Error deleting reminder:', error);
    res.status(500).json({ error: 'Failed to delete reminder' });
  }
};