import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types';
import { z } from 'zod';
import fs from 'fs';
import path from 'path';

const createMemorySchema = z.object({
  babyId: z.string(),
  photoUrl: z.string(),
  month: z.string(),
  caption: z.string().optional(),
  location: z.string().optional(),
  mood: z.string().optional(),
  notes: z.string().optional(),
  folderId: z.string().optional(),
  isFavorite: z.boolean().optional(),
});

export const getMemories = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { babyId } = req.query;
    
    if (!babyId || typeof babyId !== 'string') {
      res.status(400).json({ error: 'babyId is required' });
      return;
    }

    if (!req.userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const baby = await prisma.baby.findFirst({
      where: { id: babyId, userId: req.userId },
    });

    if (!baby) {
      res.status(404).json({ error: 'Baby not found' });
      return;
    }

    const memories = await prisma.memory.findMany({
      where: { babyId },
      include: { folder: true },
      orderBy: { createdAt: 'desc' },
    });

    // Group by month
    const groupedByMonth = memories.reduce((acc, memory) => {
      const monthKey = memory.month;
      if (!acc[monthKey]) {
        acc[monthKey] = [];
      }
      acc[monthKey].push(memory);
      return acc;
    }, {} as Record<string, typeof memories>);

    // Get folders (handle case where MemoryFolder might not exist yet)
    let folders = [];
    try {
      folders = await prisma.memoryFolder.findMany({
        where: { babyId },
        include: {
          _count: {
            select: { memories: true },
          },
        },
        orderBy: { name: 'asc' },
      });
    } catch (folderError) {
      console.error('Error fetching folders (table might not exist):', folderError);
      folders = [];
    }

    // Calculate statistics
    const totalPhotos = memories.length;
    const totalFolders = folders.length;
    const firstMemory = memories.length > 0 ? memories[memories.length - 1] : null;
    const latestMemory = memories.length > 0 ? memories[0] : null;

    res.json({
      memories,
      groupedByMonth,
      folders,
      statistics: {
        totalPhotos,
        totalFolders,
        firstMemoryDate: firstMemory?.createdAt || null,
        latestMemoryDate: latestMemory?.createdAt || null,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch memories' });
  }
};

export const createMemory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = createMemorySchema.parse(req.body);

    if (!req.userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const baby = await prisma.baby.findFirst({
      where: { id: data.babyId, userId: req.userId },
    });

    if (!baby) {
      res.status(404).json({ error: 'Baby not found' });
      return;
    }

    // Auto-create monthly folder if needed (optional - continue if it fails)
    let folderId = data.folderId || null;
    if (!folderId) {
      try {
        const monthName = new Date(data.month + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        const folderName = `${monthName} Memories`;
        
        // Check if MemoryFolder table exists by trying to query it
        let existingFolder = null;
        try {
          existingFolder = await prisma.memoryFolder.findFirst({
            where: {
              babyId: data.babyId,
              name: folderName,
            },
          });

          if (!existingFolder) {
            existingFolder = await prisma.memoryFolder.create({
              data: {
                babyId: data.babyId,
                name: folderName,
              },
            });
          }
          folderId = existingFolder.id;
        } catch (tableError: any) {
          // Table might not exist - that's okay, continue without folder
          if (tableError.code === 'P2021' || tableError.message?.includes('does not exist')) {
            console.log('MemoryFolder table does not exist yet - skipping folder creation');
            folderId = null;
          } else {
            throw tableError;
          }
        }
      } catch (folderError) {
        // If folder creation fails for any reason, continue without folder
        console.error('Error creating folder:', folderError);
        folderId = null;
      }
    }

    const memory = await prisma.memory.create({
      data: {
        babyId: data.babyId,
        photoUrl: data.photoUrl,
        month: data.month,
        caption: data.caption || null,
        location: data.location || null,
        mood: data.mood || null,
        notes: data.notes || null,
        folderId: folderId || null,
        isFavorite: data.isFavorite || false,
      },
      include: { folder: true },
    });

    res.status(201).json({ memory });
  } catch (error) {
    console.error('Error creating memory:', error);
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation error', details: error.errors });
      return;
    }
    res.status(500).json({ error: 'Failed to create memory', message: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateMemory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const data = z.object({
      caption: z.string().optional(),
      location: z.string().optional(),
      mood: z.string().optional(),
      notes: z.string().optional(),
      folderId: z.string().nullable().optional(),
      isFavorite: z.boolean().optional(),
    }).parse(req.body);

    const memory = await prisma.memory.findFirst({
      where: { id },
      include: { baby: true },
    });

    if (!memory) {
      res.status(404).json({ error: 'Memory not found' });
      return;
    }

    if (memory.baby.userId !== req.userId!) {
      res.status(403).json({ error: 'Unauthorized' });
      return;
    }

    const updated = await prisma.memory.update({
      where: { id },
      data,
      include: { folder: true },
    });

    res.json({ memory: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation error', details: error.errors });
      return;
    }
    console.error('Error updating memory:', error);
    res.status(500).json({ error: 'Failed to update memory' });
  }
};

export const deleteMemory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const memory = await prisma.memory.findFirst({
      where: { id },
      include: { baby: true },
    });

    if (!memory) {
      res.status(404).json({ error: 'Memory not found' });
      return;
    }

    if (memory.baby.userId !== req.userId!) {
      res.status(403).json({ error: 'Unauthorized' });
      return;
    }

    if (memory.photoUrl) {
      const filePath = path.join(__dirname, '../../uploads', memory.photoUrl.replace('/uploads/', ''));
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await prisma.memory.delete({ where: { id } });
    res.json({ message: 'Memory deleted successfully' });
  } catch (error) {
    console.error('Error deleting memory:', error);
    res.status(500).json({ error: 'Failed to delete memory' });
  }
};