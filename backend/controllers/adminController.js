import WasteListing from '../models/WasteListing.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const removeListing = asyncHandler(async (req, res) => {
  const listing = await WasteListing.findByIdAndDelete(req.params.id);
  if (!listing) throw new AppError('Listing not found', 404);
  res.json({ success: true, message: 'Listing removed' });
});
