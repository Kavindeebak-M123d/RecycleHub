import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ActivityLog from '../models/ActivityLog.js';
import AppError from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const cookieSecurityOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  path: '/'
});
const cookieOptions = () => ({ ...cookieSecurityOptions(), maxAge: 7 * 24 * 60 * 60 * 1000 });
function issueToken(user, res) {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
  res.cookie('token', token, cookieOptions());
  return token;
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) throw new AppError('Name, email and password are required');
  if (password.length < 8) throw new AppError('Password must be at least 8 characters');
  if (!['user', 'collector'].includes(role || 'user')) throw new AppError('Choose a valid account type');
  const user = await User.create({ name, email, password, role: role || 'user' });
  const token = issueToken(user, res);
  await ActivityLog.create({ actor: user._id, action: 'account_registered', entityType: 'user' });
  res.status(201).json({ success: true, user, token });
});

export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email || '').toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(req.body.password || '')) || !user.isActive) throw new AppError('Invalid email or password', 401);
  const token = issueToken(user, res);
  res.json({ success: true, user, token });
});

export const logout = (req, res) => {
  res.clearCookie('token', cookieSecurityOptions());
  res.json({ success: true, message: 'Signed out' });
};

export const me = asyncHandler(async (req, res) => res.json({ success: true, user: req.user }));
