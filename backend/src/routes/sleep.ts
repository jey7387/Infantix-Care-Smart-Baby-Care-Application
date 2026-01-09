import { Router } from 'express';
import { getSleepSessions, createSleep, deleteSleep } from '../controllers/sleepController';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.use(authenticate);

router.get('/', getSleepSessions);
router.post('/', createSleep);
router.delete('/:id', deleteSleep);

export default router;