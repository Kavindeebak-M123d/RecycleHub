import Report from '../models/Report.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createReport = asyncHandler(async (req, res) => {
  if (!req.body.reason || req.body.reason.trim().length < 5) throw new AppError('Please provide a reason of at least 5 characters');
  const report = await Report.create({ reporter: req.user._id, collection: req.body.collection || null, listing: req.body.listing || null, reason: req.body.reason.trim() });
  res.status(201).json({ success: true, report });
});
export const listReports = asyncHandler(async (req, res) => {
  const reports = await Report.find().populate('reporter', 'name email').populate('collection').sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, reports });
});
export const updateReport = asyncHandler(async (req, res) => {
  if (!['reviewing', 'resolved', 'dismissed'].includes(req.body.status)) throw new AppError('Invalid report status');
  const report = await Report.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!report) throw new AppError('Report not found', 404);
  res.json({ success: true, report });
});
