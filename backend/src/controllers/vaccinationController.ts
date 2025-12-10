import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types';
import { calculateAge } from '../utils/ageCalculator';

export const getSchedule = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const schedule = await prisma.vaccinationSchedule.findMany({
      orderBy: { recommendedAgeWeeks: 'asc' },
    });

    res.json({ schedule });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch vaccination schedule' });
  }
};

export const getBabyVaccinations = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { babyId } = req.params;

    const baby = await prisma.baby.findFirst({
      where: { id: babyId, userId: req.userId! },
    });

    if (!baby) {
      res.status(404).json({ error: 'Baby not found' });
      return;
    }

    const age = calculateAge(baby.dob);
    const ageWeeks = Math.floor(age.totalDays / 7);

    // Get all schedule items
    const schedule = await prisma.vaccinationSchedule.findMany({
      orderBy: { recommendedAgeWeeks: 'asc' },
    });

    // Get existing baby vaccinations
    const existing = await prisma.babyVaccination.findMany({
      where: { babyId },
      include: { vaccinationSchedule: true },
    });

    const existingMap = new Map(existing.map(v => [v.vaccinationScheduleId, v]));

    // Build response with status
    const vaccinations = schedule.map(vacc => {
      const existing = existingMap.get(vacc.id);
      const isDue = ageWeeks >= vacc.recommendedAgeWeeks;
      const isOverdue = isDue && !existing;
      const isUpcoming = !isDue && !existing && ageWeeks >= vacc.recommendedAgeWeeks - 4;

      let status = 'pending';
      if (existing) {
        status = existing.status;
      } else if (isOverdue) {
        status = 'overdue';
      } else if (isUpcoming) {
        status = 'upcoming';
      }

      return {
        ...vacc,
        status,
        scheduledDate: existing?.scheduledDate,
        completedDate: existing?.completedDate,
        babyVaccinationId: existing?.id,
      };
    });

    res.json({ vaccinations });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch vaccinations' });
  }
};

export const updateBabyVaccination = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { babyId } = req.params;
    const { vaccinationScheduleId, status, scheduledDate, completedDate } = req.body;

    const baby = await prisma.baby.findFirst({
      where: { id: babyId, userId: req.userId! },
    });

    if (!baby) {
      res.status(404).json({ error: 'Baby not found' });
      return;
    }

    const existing = await prisma.babyVaccination.findFirst({
      where: { babyId, vaccinationScheduleId },
    });

    let vaccination;
    if (existing) {
      vaccination = await prisma.babyVaccination.update({
        where: { id: existing.id },
        data: {
          status,
          scheduledDate: scheduledDate ? new Date(scheduledDate) : undefined,
          completedDate: completedDate ? new Date(completedDate) : undefined,
        },
        include: { vaccinationSchedule: true },
      });
    } else {
      vaccination = await prisma.babyVaccination.create({
        data: {
          babyId,
          vaccinationScheduleId,
          status,
          scheduledDate: scheduledDate ? new Date(scheduledDate) : undefined,
          completedDate: completedDate ? new Date(completedDate) : undefined,
        },
        include: { vaccinationSchedule: true },
      });
    }

    res.json({ vaccination });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update vaccination' });
  }
};

