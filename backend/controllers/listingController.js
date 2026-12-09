import WasteListing from '../models/WasteListing.js';
import Collection from '../models/Collection.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { CATEGORIES } from '../models/WasteListing.js';

export const listListings = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(40, Math.max(1, Number(req.query.limit) || 12));
  const filter = { status: 'available' };
  if (req.query.category && CATEGORIES.includes(req.query.category)) filter.category = req.query.category;
  if (req.query.search) filter.$text = { $search: String(req.query.search).slice(0, 100) };
  const sort = req.query.sort === 'oldest' ? { createdAt: 1 } : req.query.sort === 'quantity' ? { quantityKg: -1 } : { createdAt: -1 };
  const [listings, total] = await Promise.all([
    WasteListing.find(filter).populate('owner', 'name').sort(sort).skip((page - 1) * limit).limit(limit),
    WasteListing.countDocuments(filter)
  ]);
  res.json({ success: true, listings, page, pages: Math.ceil(total / limit), total, categories: CATEGORIES });
});

export const getListing = asyncHandler(async (req, res) => {
  const listing = await WasteListing.findById(req.params.id).populate('owner', 'name');
  if (!listing) throw new AppError('Listing not found', 404);
  const publicListing = listing.toObject();
  delete publicListing.contact;
  res.json({ success: true, listing: publicListing });
});

export const myListings = asyncHandler(async (req, res) => {
  const listings = await WasteListing.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, listings });
});

export const getMyListing = asyncHandler(async (req, res) => {
  const listing = await WasteListing.findOne({ _id: req.params.id, owner: req.user._id });
  if (!listing) throw new AppError('Listing not found', 404);
  res.json({ success: true, listing });
});

export const createListing = asyncHandler(async (req, res) => {
  const listing = await WasteListing.create({ ...req.body, image: req.file ? `/uploads/${req.file.filename}` : '', owner: req.user._id });
  res.status(201).json({ success: true, listing });
});

export const updateListing = asyncHandler(async (req, res) => {
  const listing = await WasteListing.findById(req.params.id);
  if (!listing) throw new AppError('Listing not found', 404);
  if (listing.owner.toString() !== req.user.id && req.user.role !== 'admin') throw new AppError('You cannot edit this listing', 403);
  if (!['available', 'requested'].includes(listing.status)) throw new AppError('This listing can no longer be edited', 409);
  const fields = ['title', 'description', 'category', 'quantityKg', 'pickupAddress', 'contact'];
  fields.forEach((field) => { if (req.body[field] !== undefined) listing[field] = req.body[field]; });
  if (req.file) listing.image = `/uploads/${req.file.filename}`;
  await listing.save();
  res.json({ success: true, listing });
});

export const deleteListing = asyncHandler(async (req, res) => {
  const listing = await WasteListing.findById(req.params.id);
  if (!listing) throw new AppError('Listing not found', 404);
  if (listing.owner.toString() !== req.user.id && req.user.role !== 'admin') throw new AppError('You cannot delete this listing', 403);
  if (await Collection.exists({ listing: listing._id, status: { $in: ['accepted', 'picked_up', 'pending_confirmation', 'completed'] } })) {
    throw new AppError('A listing with an active or completed collection cannot be deleted', 409);
  }
  await Collection.deleteMany({ listing: listing._id, status: { $in: ['requested', 'rejected', 'cancelled'] } });
  await listing.deleteOne();
  res.json({ success: true, message: 'Listing deleted' });
});

export const adminListings = asyncHandler(async (req, res) => {
  const listings = await WasteListing.find().populate('owner', 'name email').sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, listings });
});
