import { Router } from 'express';
import { analyzeCryAudio } from '../controllers/cryController';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.use(authenticate);

router.post('/analyze', analyzeCryAudio);

export default router;

