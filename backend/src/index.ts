import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'path';
import authRoutes from './routes/auth';
import babyRoutes from './routes/babies';
import feedingRoutes from './routes/feeding';
import diaperRoutes from './routes/diaper';
import sleepRoutes from './routes/sleep';
import growthRoutes from './routes/growth';
import cryRoutes from './routes/cry';
import vaccinationRoutes from './routes/vaccinations';
import reminderRoutes from './routes/reminders';
import guideRoutes from './routes/guide';
import aiRoutes from './routes/ai';
import uploadRoutes from './routes/upload';
import milestoneRoutes from './routes/milestones';
import reportRoutes from './routes/reports';
import memoryRoutes from './routes/memories';
import folderRoutes from './routes/folders';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false,
}));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/', (req, res) => {
  res.send('Infantix Care+ API running');
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/babies', babyRoutes);
app.use('/api/feeding', feedingRoutes);
app.use('/api/diapers', diaperRoutes);
app.use('/api/sleep', sleepRoutes);
app.use('/api/growth', growthRoutes);
app.use('/api/cry', cryRoutes);
app.use('/api/vaccinations', vaccinationRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/guide', guideRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/milestones', milestoneRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/memories', memoryRoutes);
app.use('/api/folders', folderRoutes);

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});