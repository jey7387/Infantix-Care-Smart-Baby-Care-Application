import { Router } from 'express';
import { askQuestion } from '../controllers/guideController';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.use(authenticate);

router.post('/ask', askQuestion);

export default router;

