import User from '../models/User.js';
import Collection from '../models/Collection.js';
import WasteListing from '../models/WasteListing.js';
import Report from '../models/Report.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function totalRecoveredKg() {
  const [result] = await Collection.aggregate([
    { $match: { status: 'completed' } },
    { $lookup: { from: WasteListing.collection.name, localField: 'listing', foreignField: '_id', as: 'listing' } },
    { $unwind: '$listing' },
    { $group: { _id: null, value: { $sum: '$listing.quantityKg' } } }
  ]);
  return result?.value || 0;
}

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, address } = req.body;
  if (name !== undefined) req.user.name = name;
  if (phone !== undefined) req.user.phone = phone;
  if (address !== undefined) req.user.address = address;
  await req.user.save();
  res.json({ success: true, user: req.user });
});

export const dashboard = asyncHandler(async (req, res) => {
  const query = req.user.role === 'collector' ? { collector: req.user._id } : { provider: req.user._id };
  const [collections, listings, recent] = await Promise.all([
    Collection.countDocuments({ ...query, status: { $nin: ['completed', 'rejected', 'cancelled'] } }),
    WasteListing.countDocuments({ owner: req.user._id, status: { $nin: ['completed', 'cancelled'] } }),
    Collection.find(query).sort({ updatedAt: -1 }).limit(5).populate('listing', 'title category quantityKg').populate('collector provider', 'name')
  ]);
  res.json({ success: true, stats: { points: req.user.points, recycledKg: req.user.recycledKg, activeCollections: collections, activeListings: listings }, recent });
});

export const impactOverview = asyncHandler(async (req, res) => {
  const [members, completedCollections, recycledKg] = await Promise.all([
    User.countDocuments({ role: { $in: ['user', 'collector'] }, isActive: true }),
    Collection.countDocuments({ status: 'completed' }),
    totalRecoveredKg()
  ]);
  res.json({ success: true, impact: { members, completedCollections, recycledKg } });
});

export const adminUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const [users, total] = await Promise.all([
    User.find({ role: { $ne: 'admin' } }).select('-password').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments({ role: { $ne: 'admin' } })
  ]);
  res.json({ success: true, users, page, pages: Math.ceil(total / limit), total });
});

export const toggleUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role === 'admin') throw new AppError('User not found', 404);
  user.isActive = !user.isActive;
  await user.save();
  res.json({ success: true, user });
});

export const adminOverview = asyncHandler(async (req, res) => {
  const [users, collectors, listings, collections, completed, reports, recycledKg, totalPoints] = await Promise.all([
    User.countDocuments({ role: 'user' }), User.countDocuments({ role: 'collector' }),
    WasteListing.countDocuments(), Collection.countDocuments(), Collection.countDocuments({ status: 'completed' }),
    Report.countDocuments({ status: 'open' }),
    totalRecoveredKg(),
    User.aggregate([{ $group: { _id: null, value: { $sum: '$points' } } }])
  ]);
  res.json({ success: true, stats: { users, collectors, listings, collections, completed, openReports: reports, recycledKg, pointsIssued: totalPoints[0]?.value || 0 } });
});
