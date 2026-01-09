import { Router } from 'express';
import { getFeedings, createFeeding, deleteFeeding } from '../controllers/feedingController';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.use(authenticate);

router.get('/', getFeedings);
router.post('/', createFeeding);
router.delete('/:id', deleteFeeding);

export default router;