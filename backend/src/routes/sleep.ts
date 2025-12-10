import { Router } from 'express';
import { getSleepSessions, createSleep } from '../controllers/sleepController';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.use(authenticate);

router.get('/', getSleepSessions);
router.post('/', createSleep);

export default router;

