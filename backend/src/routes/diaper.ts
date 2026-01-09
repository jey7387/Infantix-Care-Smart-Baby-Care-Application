import { Router } from 'express';
import { getDiapers, createDiaper, deleteDiaper } from '../controllers/diaperController';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.use(authenticate);

router.get('/', getDiapers);
router.post('/', createDiaper);
router.delete('/:id', deleteDiaper);

export default router;