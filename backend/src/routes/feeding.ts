import { Router } from 'express';
import { getFeedings, createFeeding } from '../controllers/feedingController';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.use(authenticate);

router.get('/', getFeedings);
router.post('/', createFeeding);

export default router;

