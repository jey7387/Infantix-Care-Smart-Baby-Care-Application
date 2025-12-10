import { Router } from 'express';
import { assistant, getDashboardData } from '../controllers/aiController';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.use(authenticate);

router.post('/assistant', assistant);
router.get('/dashboard', getDashboardData);

export default router;

