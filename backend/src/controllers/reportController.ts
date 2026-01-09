import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types';
import { z } from 'zod';
import fs from 'fs';
import path from 'path';

const createReportSchema = z.object({
  babyId: z.string(),
  title: z.string().optional(),
  date: z.string().transform((str) => new Date(str)),
  fileUrl: z.string(),
  fileType: z.enum(['pdf', 'image']),
  reportType: z.string().optional(),
  notes: z.string().optional(),
});

const updateReportSchema = z.object({
  title: z.string().optional(),
  date: z.string().transform((str) => new Date(str)).optional(),
  fileUrl: z.string().optional(),
  fileType: z.enum(['pdf', 'image']).optional(),
  reportType: z.string().optional(),
  notes: z.string().optional(),
});

export const getReports = async (req: AuthRequest, res: Response): Promise<void> => {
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

    const reports = await prisma.report.findMany({
      where: { babyId },
      orderBy: { date: 'desc' },
    });

    res.json({ reports });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
};

export const createReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = createReportSchema.parse(req.body);

    const baby = await prisma.baby.findFirst({
      where: { id: data.babyId, userId: req.userId! },
    });

    if (!baby) {
      res.status(404).json({ error: 'Baby not found' });
      return;
    }

    const report = await prisma.report.create({
      data: {
        babyId: data.babyId,
        title: data.title,
        date: data.date,
        fileUrl: data.fileUrl,
        fileType: data.fileType,
        reportType: data.reportType,
        notes: data.notes,
      },
    });

    res.status(201).json({ report });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation error', details: error.errors });
      return;
    }
    res.status(500).json({ error: 'Failed to create report' });
  }
};

export const updateReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const data = updateReportSchema.parse(req.body);

    const report = await prisma.report.findFirst({
      where: { id },
      include: { baby: true },
    });

    if (!report) {
      res.status(404).json({ error: 'Report not found' });
      return;
    }

    if (report.baby.userId !== req.userId!) {
      res.status(403).json({ error: 'Unauthorized' });
      return;
    }

    const updated = await prisma.report.update({
      where: { id },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.date && { date: data.date }),
        ...(data.fileUrl && { fileUrl: data.fileUrl }),
        ...(data.fileType && { fileType: data.fileType }),
        ...(data.reportType !== undefined && { reportType: data.reportType }),
        ...(data.notes !== undefined && { notes: data.notes }),
      },
    });

    res.json({ report: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation error', details: error.errors });
      return;
    }
    console.error('Error updating report:', error);
    res.status(500).json({ error: 'Failed to update report' });
  }
};

export const deleteReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const report = await prisma.report.findFirst({
      where: { id },
      include: { baby: true },
    });

    if (!report) {
      res.status(404).json({ error: 'Report not found' });
      return;
    }

    if (report.baby.userId !== req.userId!) {
      res.status(403).json({ error: 'Unauthorized' });
      return;
    }

    if (report.fileUrl) {
      const filePath = path.join(__dirname, '../../uploads', report.fileUrl.replace('/uploads/', ''));
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await prisma.report.delete({ where: { id } });
    res.json({ message: 'Report deleted successfully' });
  } catch (error) {
    console.error('Error deleting report:', error);
    res.status(500).json({ error: 'Failed to delete report' });
  }
};