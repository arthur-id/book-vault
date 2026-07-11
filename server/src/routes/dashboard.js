import { Router } from 'express';
import { getStats, getChart } from '../controllers/dashboardController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.get('/stats', getStats);
router.get('/chart', getChart);

export default router;
