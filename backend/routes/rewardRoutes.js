import { Router } from 'express';
import { adminRewards, myRewards } from '../controllers/rewardController.js';
import { permit, protect } from '../middleware/auth.js';
const router = Router();
router.get('/admin', protect, permit('admin'), adminRewards);
router.get('/', protect, myRewards);
export default router;
