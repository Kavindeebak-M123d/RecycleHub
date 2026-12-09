import { Router } from 'express';
import { listNotifications, readNotification } from '../controllers/notificationController.js';
import { protect } from '../middleware/auth.js';
const router = Router();
router.use(protect);
router.get('/', listNotifications);
router.patch('/:id/read', readNotification);
export default router;
