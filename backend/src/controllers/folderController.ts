import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../types';
import { z } from 'zod';

const createFolderSchema = z.object({
  babyId: z.string(),
  name: z.string().min(1),
});

const updateFolderSchema = z.object({
  name: z.string().min(1).optional(),
});

export const getFolders = async (req: AuthRequest, res: Response): Promise<void> => {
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

    const folders = await prisma.memoryFolder.findMany({
      where: { babyId },
      include: {
        _count: {
          select: { memories: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    res.json({ folders });
  } catch (error) {
    console.error('Error fetching folders:', error);
    res.status(500).json({ error: 'Failed to fetch folders' });
  }
};

export const createFolder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = createFolderSchema.parse(req.body);

    const baby = await prisma.baby.findFirst({
      where: { id: data.babyId, userId: req.userId! },
    });

    if (!baby) {
      res.status(404).json({ error: 'Baby not found' });
      return;
    }

    const folder = await prisma.memoryFolder.create({
      data: {
        babyId: data.babyId,
        name: data.name,
      },
    });

    res.status(201).json({ folder });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation error', details: error.errors });
      return;
    }
    console.error('Error creating folder:', error);
    res.status(500).json({ error: 'Failed to create folder' });
  }
};

export const updateFolder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const data = updateFolderSchema.parse(req.body);

    const folder = await prisma.memoryFolder.findFirst({
      where: { id },
      include: { baby: true },
    });

    if (!folder) {
      res.status(404).json({ error: 'Folder not found' });
      return;
    }

    if (folder.baby.userId !== req.userId!) {
      res.status(403).json({ error: 'Unauthorized' });
      return;
    }

    const updated = await prisma.memoryFolder.update({
      where: { id },
      data,
    });

    res.json({ folder: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation error', details: error.errors });
      return;
    }
    console.error('Error updating folder:', error);
    res.status(500).json({ error: 'Failed to update folder' });
  }
};

export const deleteFolder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const folder = await prisma.memoryFolder.findFirst({
      where: { id },
      include: { baby: true },
    });

    if (!folder) {
      res.status(404).json({ error: 'Folder not found' });
      return;
    }

    if (folder.baby.userId !== req.userId!) {
      res.status(403).json({ error: 'Unauthorized' });
      return;
    }

    // Move memories to null folder (unsorted)
    await prisma.memory.updateMany({
      where: { folderId: id },
      data: { folderId: null },
    });

    await prisma.memoryFolder.delete({ where: { id } });

    res.json({ message: 'Folder deleted successfully' });
  } catch (error) {
    console.error('Error deleting folder:', error);
    res.status(500).json({ error: 'Failed to delete folder' });
  }
};



