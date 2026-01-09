import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { Response } from 'express';
import prisma from '../config/database';
import { authenticate } from '../middlewares/auth';
import { AuthRequest } from '../types';

const router = Router();

const uploadDir = path.join(__dirname, '../../uploads/baby-photos');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const milestonesDir = path.join(__dirname, '../../uploads/milestones');
if (!fs.existsSync(milestonesDir)) {
  fs.mkdirSync(milestonesDir, { recursive: true });
}

const reportsDir = path.join(__dirname, '../../uploads/reports');
if (!fs.existsSync(reportsDir)) {
  fs.mkdirSync(reportsDir, { recursive: true });
}

const memoriesDir = path.join(__dirname, '../../uploads/memories');
if (!fs.existsSync(memoriesDir)) {
  fs.mkdirSync(memoriesDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const milestoneStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, milestonesDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const reportStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, reportsDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const memoryStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, memoriesDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const imageFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPG, PNG, and WebP images are allowed'));
  }
};

const reportFileFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only images and PDF files are allowed'));
  }
};

const upload = multer({
  storage,
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const uploadMilestone = multer({
  storage: milestoneStorage,
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const uploadReport = multer({
  storage: reportStorage,
  fileFilter: reportFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});

const uploadMemory = multer({
  storage: memoryStorage,
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.use(authenticate);

router.post('/baby-photo/:babyId', upload.single('photo'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { babyId } = req.params;
    
    const baby = await prisma.baby.findFirst({
      where: { id: babyId, userId: req.userId! },
    });

    if (!baby) {
      res.status(404).json({ error: 'Baby not found' });
      return;
    }

    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    if (baby.photoUrl) {
      const oldPath = path.join(__dirname, '../..', baby.photoUrl);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    const photoUrl = `/uploads/baby-photos/${req.file.filename}`;
    
    await prisma.baby.update({
      where: { id: babyId },
      data: { photoUrl },
    });

    res.json({ photoUrl, message: 'Photo uploaded successfully' });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload photo' });
  }
});

router.delete('/baby-photo/:babyId', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { babyId } = req.params;
    
    const baby = await prisma.baby.findFirst({
      where: { id: babyId, userId: req.userId! },
    });

    if (!baby) {
      res.status(404).json({ error: 'Baby not found' });
      return;
    }

    if (baby.photoUrl) {
      const filePath = path.join(__dirname, '../..', baby.photoUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await prisma.baby.update({
      where: { id: babyId },
      data: { photoUrl: null },
    });

    res.json({ message: 'Photo removed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove photo' });
  }
});

router.post('/milestone-photo', uploadMilestone.single('photo'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    const photoUrl = `/uploads/milestones/${req.file.filename}`;
    res.json({ photoUrl, message: 'Milestone photo uploaded successfully' });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload milestone photo' });
  }
});

router.post('/report-file', uploadReport.single('file'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    const fileUrl = `/uploads/reports/${req.file.filename}`;
    const fileType = req.file.mimetype === 'application/pdf' ? 'pdf' : 'image';
    res.json({ fileUrl, fileType, message: 'Report file uploaded successfully' });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload report file' });
  }
});

router.post('/memory-photo', uploadMemory.single('photo'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    const photoUrl = `/uploads/memories/${req.file.filename}`;
    res.json({ photoUrl, message: 'Memory photo uploaded successfully' });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload memory photo' });
  }
});

// Generic upload endpoint for backward compatibility
router.post('/', uploadMemory.single('file'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    // File is already in memories directory by uploadMemory
    const url = `/uploads/memories/${req.file.filename}`;

    res.json({ url, message: 'File uploaded successfully' });
  } catch (error: any) {
    console.error('Upload error:', error);
    res.status(500).json({ 
      error: 'Failed to upload file',
      message: error?.message || 'Unknown error occurred'
    });
  }
});

export default router;