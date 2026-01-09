import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types';
import { milestoneData } from '../data/milestones';
import { calculateAge } from '../utils/ageCalculator';

export const getMilestones = async (req: AuthRequest, res: Response): Promise<void> => {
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

    // Get completed milestones
    const completedMilestones = await prisma.developmentMilestoneProgress.findMany({
      where: { babyId },
    });

    const completedMap = new Map(
      completedMilestones.map((m) => [m.milestoneId, { completed: m.completed, completedAt: m.completedAt }])
    );

    // Get custom milestones
    const customMilestones = await prisma.milestone.findMany({
      where: { babyId },
      orderBy: { date: 'desc' },
    });

    // Calculate baby's age
    const age = calculateAge(baby.dob);
    const ageInMonths = Math.floor(age.totalDays / 30);

    // Determine current age group
    let currentAgeGroup = '';
    if (ageInMonths < 1) {
      currentAgeGroup = '0-1-month';
    } else if (ageInMonths <= 12) {
      currentAgeGroup = `${ageInMonths}-month`;
    } else if (ageInMonths <= 15) {
      currentAgeGroup = '12-15-months';
    } else if (ageInMonths <= 18) {
      currentAgeGroup = '15-18-months';
    } else if (ageInMonths <= 21) {
      currentAgeGroup = '18-21-months';
    } else if (ageInMonths <= 24) {
      currentAgeGroup = '21-24-months';
    } else if (ageInMonths <= 30) {
      currentAgeGroup = '2-years';
    } else if (ageInMonths <= 36) {
      currentAgeGroup = ageInMonths <= 33 ? '2.5-years' : '3-years';
    } else if (ageInMonths <= 42) {
      currentAgeGroup = ageInMonths <= 39 ? '3.5-years' : '4-years';
    } else if (ageInMonths <= 54) {
      currentAgeGroup = ageInMonths <= 48 ? '4.5-years' : '5-years';
    } else {
      currentAgeGroup = '5-years';
    }

    // Enrich milestone data with completion status and custom milestones
    const enrichedMilestones = milestoneData.map((ageGroup) => {
      const ageGroupMonths = parseAgeGroupToMonths(ageGroup.ageGroup);
      const isPast = ageGroupMonths < ageInMonths;
      const isCurrent = ageGroup.ageGroup === currentAgeGroup;
      const isUpcoming = ageGroupMonths > ageInMonths && !isPast;

      // Predefined milestones
      const milestones = ageGroup.milestones.map((milestone) => {
        const completion = completedMap.get(milestone.id);
        return {
          ...milestone,
          completed: completion?.completed || false,
          completedAt: completion?.completedAt || null,
          status: isPast ? 'past' : isCurrent ? 'current' : 'upcoming',
          isCustom: false,
        };
      });

      // Add custom milestones for this age group
      const customForThisGroup = customMilestones
        .filter((cm) => cm.ageGroup === ageGroup.ageGroup)
        .map((cm) => ({
          id: cm.id,
          title: cm.title,
          description: cm.notes || '',
          category: (cm.category || 'Custom') as 'Motor' | 'Cognitive' | 'Social' | 'Communication' | 'Health',
          completed: false,
          completedAt: null,
          status: isPast ? 'past' : isCurrent ? 'current' : 'upcoming',
          isCustom: true,
        }));

      const allMilestones = [...milestones, ...customForThisGroup];

      const completedCount = allMilestones.filter((m) => m.completed).length;
      const totalCount = allMilestones.length;

      return {
        ...ageGroup,
        milestones: allMilestones,
        progress: {
          completed: completedCount,
          total: totalCount,
          percentage: totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0,
        },
        isCurrent,
        isPast,
        isUpcoming,
      };
    });

    res.json({
      milestones: enrichedMilestones,
      currentAgeGroup,
      babyAge: {
        months: ageInMonths,
        years: age.years,
        display: formatAgeDisplay(age),
      },
    });
  } catch (error) {
    console.error('Error fetching milestones:', error);
    res.status(500).json({ error: 'Failed to fetch milestones' });
  }
};

export const toggleMilestone = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { babyId, milestoneId, completed, ageGroup } = req.body;

    if (!babyId || !milestoneId) {
      res.status(400).json({ error: 'babyId and milestoneId are required' });
      return;
    }

    const baby = await prisma.baby.findFirst({
      where: { id: babyId, userId: req.userId! },
    });

    if (!baby) {
      res.status(404).json({ error: 'Baby not found' });
      return;
    }

    const milestoneProgress = await prisma.developmentMilestoneProgress.upsert({
      where: {
        babyId_milestoneId: {
          babyId,
          milestoneId,
        },
      },
      update: {
        completed: completed === true,
        completedAt: completed === true ? new Date() : null,
      },
      create: {
        babyId,
        milestoneId,
        ageGroup: ageGroup || 'unknown',
        completed: completed === true,
        completedAt: completed === true ? new Date() : null,
      },
    });

    res.json({ milestone: milestoneProgress });
  } catch (error) {
    console.error('Error toggling milestone:', error);
    res.status(500).json({ error: 'Failed to update milestone' });
  }
};

// Helper functions
function isAgeGroupPast(ageGroup: string, currentMonths: number): boolean {
  const ageGroupMonths = parseAgeGroupToMonths(ageGroup);
  return ageGroupMonths < currentMonths;
}

function parseAgeGroupToMonths(ageGroup: string): number {
  if (ageGroup === '0-1-month') return 0.5;
  if (ageGroup.endsWith('-month')) {
    const months = parseInt(ageGroup.replace('-month', ''));
    return months;
  }
  if (ageGroup === '12-15-months') return 13.5;
  if (ageGroup === '15-18-months') return 16.5;
  if (ageGroup === '18-21-months') return 19.5;
  if (ageGroup === '21-24-months') return 22.5;
  if (ageGroup === '2-years') return 24;
  if (ageGroup === '2.5-years') return 30;
  if (ageGroup === '3-years') return 36;
  if (ageGroup === '3.5-years') return 42;
  if (ageGroup === '4-years') return 48;
  if (ageGroup === '4.5-years') return 54;
  if (ageGroup === '5-years') return 60;
  return 0;
}

function formatAgeDisplay(age: { years: number; months: number; weeks: number; days: number; totalDays: number }): string {
  if (age.totalDays < 30) {
    return `${age.totalDays} ${age.totalDays === 1 ? 'day' : 'days'} old`;
  } else if (age.totalDays < 365) {
    const months = Math.floor(age.totalDays / 30);
    return `${months} ${months === 1 ? 'month' : 'months'} old`;
  } else {
    return `${age.years} ${age.years === 1 ? 'year' : 'years'} ${age.months > 0 ? `${age.months} months` : ''}`.trim();
  }
}