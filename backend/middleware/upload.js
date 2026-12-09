import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import AppError from '../utils/AppError.js';

const allowed = new Set(['image/jpeg', 'image/png', 'image/webp']);
const storage = multer.diskStorage({
  destination: path.resolve('uploads'),
  filename: (req, file, callback) => callback(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`)
});
export const imageUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => callback(allowed.has(file.mimetype) ? null : new AppError('Only JPG, PNG and WebP images are allowed', 400), allowed.has(file.mimetype))
}).single('image');
