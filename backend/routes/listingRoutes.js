import { Router } from 'express';
import { createListing, deleteListing, getListing, getMyListing, listListings, myListings, updateListing, adminListings } from '../controllers/listingController.js';
import { permit, protect } from '../middleware/auth.js';
import { imageUpload } from '../middleware/upload.js';

const router = Router();
router.get('/', listListings);
router.get('/mine', protect, myListings);
router.get('/mine/:id', protect, permit('user'), getMyListing);
router.get('/admin/all', protect, permit('admin'), adminListings);
router.get('/:id', getListing);
router.post('/', protect, permit('user'), imageUpload, createListing);
router.patch('/:id', protect, permit('user'), imageUpload, updateListing);
router.delete('/:id', protect, deleteListing);
export default router;
