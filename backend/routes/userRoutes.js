import { Router } from 'express';
import { adminOverview, adminUsers, dashboard, impactOverview, toggleUser, updateProfile } from '../controllers/userController.js';
import { permit, protect } from '../middleware/auth.js';

const router = Router();
router.get('/impact', impactOverview);
router.use(protect);
router.get('/dashboard', dashboard);
router.patch('/profile', updateProfile);
router.get('/admin/overview', permit('admin'), adminOverview);
router.get('/admin/users', permit('admin'), adminUsers);
router.patch('/admin/users/:id/toggle', permit('admin'), toggleUser);
export default router;
