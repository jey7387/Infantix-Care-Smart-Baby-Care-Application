import { Router } from 'express';
import { getMilestones, toggleMilestone } from '../controllers/milestoneController';
import { createCustomMilestone, getCustomMilestones, deleteCustomMilestone } from '../controllers/customMilestoneController';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.use(authenticate);

router.get('/', getMilestones);
router.post('/check', toggleMilestone);
router.get('/custom', getCustomMilestones);
router.post('/custom', createCustomMilestone);
router.delete('/custom/:id', deleteCustomMilestone);

export default router;