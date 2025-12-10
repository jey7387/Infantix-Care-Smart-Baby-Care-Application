import { Router } from 'express';
import { getBabies, getBaby, createBaby, updateBaby, deleteBaby } from '../controllers/babyController';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.use(authenticate);

router.get('/', getBabies);
router.get('/:id', getBaby);
router.post('/', createBaby);
router.put('/:id', updateBaby);
router.delete('/:id', deleteBaby);

export default router;

