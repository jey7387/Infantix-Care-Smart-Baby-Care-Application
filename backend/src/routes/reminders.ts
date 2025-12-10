import { Router } from 'express';
import { getReminders, createReminder, updateReminder, deleteReminder } from '../controllers/reminderController';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.use(authenticate);

router.get('/', getReminders);
router.post('/', createReminder);
router.put('/:id', updateReminder);
router.delete('/:id', deleteReminder);

export default router;

