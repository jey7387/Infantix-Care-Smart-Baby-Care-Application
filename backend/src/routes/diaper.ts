import { Router } from 'express';
import { getDiapers, createDiaper } from '../controllers/diaperController';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.use(authenticate);

router.get('/', getDiapers);
router.post('/', createDiaper);

export default router;

