import RewardTransaction from '../models/RewardTransaction.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const myRewards = asyncHandler(async (req, res) => {
  const transactions = await RewardTransaction.find({ user: req.user._id }).populate({ path: 'collection', populate: { path: 'listing', select: 'title category' } }).sort({ createdAt: -1 });
  res.json({ success: true, points: req.user.points, recycledKg: req.user.recycledKg, transactions });
});

export const adminRewards = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
  const [transactions, total] = await Promise.all([
    RewardTransaction.find().populate('user', 'name email role').populate({ path: 'collection', populate: { path: 'listing', select: 'title category' } }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    RewardTransaction.countDocuments()
  ]);
  res.json({ success: true, transactions, page, pages: Math.ceil(total / limit), total });
});
