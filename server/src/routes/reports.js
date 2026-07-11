import { Router } from 'express';
import { mostBorrowed, activeMembers, booksByCategory, lostDamaged } from '../controllers/reportController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.get('/most-borrowed', mostBorrowed);
router.get('/active-members', activeMembers);
router.get('/books-by-category', booksByCategory);
router.get('/lost-damaged', lostDamaged);

export default router;
