import { Router } from 'express';
import { getMemories, createMemory, updateMemory, deleteMemory } from '../controllers/memoryController';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.use(authenticate);

router.get('/', getMemories);
router.post('/', createMemory);
router.patch('/:id', updateMemory);
router.delete('/:id', deleteMemory);

export default router;
