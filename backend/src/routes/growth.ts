import { Router } from 'express';
import { getGrowthEntries, createGrowth } from '../controllers/growthController';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.use(authenticate);

router.get('/', getGrowthEntries);
router.post('/', createGrowth);

export default router;

