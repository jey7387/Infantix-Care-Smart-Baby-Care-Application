import { Router } from 'express';
import { getSchedule, getBabyVaccinations, updateBabyVaccination } from '../controllers/vaccinationController';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.use(authenticate);

router.get('/schedule', getSchedule);
router.get('/baby/:babyId', getBabyVaccinations);
router.post('/baby/:babyId', updateBabyVaccination);

export default router;

