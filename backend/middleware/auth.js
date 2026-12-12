import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const protect = asyncHandler(async (req, res, next) => {
  const bearerToken = req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  const token = bearerToken || req.cookies?.token;
  if (!token) throw new AppError('Authentication required', 401);
  let payload;
  try { payload = jwt.verify(token, process.env.JWT_SECRET); }
  catch { throw new AppError('Session expired. Please sign in again.', 401); }
  const user = await User.findById(payload.id);
  if (!user || !user.isActive) throw new AppError('Account is unavailable', 401);
  req.user = user;
  next();
});

export const permit = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return next(new AppError('You are not authorized to perform this action', 403));
  next();
};
