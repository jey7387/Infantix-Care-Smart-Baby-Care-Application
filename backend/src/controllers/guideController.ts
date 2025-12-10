import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types';
import { getGuideAnswer } from '../services/guideService';
import { z } from 'zod';

const askQuestionSchema = z.object({
  babyId: z.string(),
  question: z.string().min(1),
});

export const askQuestion = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { babyId, question } = askQuestionSchema.parse(req.body);

    const baby = await prisma.baby.findFirst({
      where: { id: babyId, userId: req.userId! },
    });

    if (!baby) {
      res.status(404).json({ error: 'Baby not found' });
      return;
    }

    const response = await getGuideAnswer(question, babyId);

    res.json(response);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation error', details: error.errors });
      return;
    }
    res.status(500).json({ error: 'Failed to get guide answer' });
  }
};

