import { Router } from 'express';
import { getAll, getHistory, create, returnBook, remove } from '../controllers/loanController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.get('/', getAll);
router.get('/history', getHistory);
router.post('/', create);
router.put('/:id/return', returnBook);
router.delete('/:id', remove);

export default router;
