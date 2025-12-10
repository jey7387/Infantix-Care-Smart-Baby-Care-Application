import { Response } from 'express';
import multer from 'multer';
import prisma from '../config/database';
import { AuthRequest } from '../types';
import { analyzeCry } from '../services/cryAnalysisService';

const upload = multer({ storage: multer.memoryStorage() });

export const analyzeCryAudio = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    upload.single('audio')(req, res, async (err) => {
      if (err) {
        res.status(400).json({ error: 'File upload error' });
        return;
      }

      const { babyId } = req.body;
      if (!babyId) {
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

      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'Audio file is required' });
        return;
      }

      const result = await analyzeCry(file.buffer, babyId);

      // Store analysis
      const analysis = await prisma.cryAnalysis.create({
        data: {
          babyId,
          audioMetaJson: JSON.stringify({
            filename: file.originalname,
            size: file.size,
            mimetype: file.mimetype,
          }),
          resultType: result.category,
          confidence: result.confidence,
          recommendedAction: result.recommendedAction,
          rawResultJson: JSON.stringify(result),
        },
      });

      res.json({
        analysis: {
          id: analysis.id,
          category: result.category,
          confidence: result.confidence,
          recommendedAction: result.recommendedAction,
          createdAt: analysis.createdAt,
        },
      });
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to analyze cry' });
  }
};

