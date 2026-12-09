import { Router } from 'express';
import { createReport, listReports, updateReport } from '../controllers/reportController.js';
import { permit, protect } from '../middleware/auth.js';
const router = Router();
router.use(protect);
router.post('/', createReport);
router.get('/', permit('admin'), listReports);
router.patch('/:id', permit('admin'), updateReport);
export default router;
