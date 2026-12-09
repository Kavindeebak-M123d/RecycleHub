import { Router } from 'express';
import { listCollections, requestCollection, updateCollection } from '../controllers/collectionController.js';
import { permit, protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.get('/', listCollections);
router.post('/request/:listingId', permit('collector'), requestCollection);
router.patch('/:id', updateCollection);
export default router;
