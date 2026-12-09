import mongoose from 'mongoose';
import { CATEGORIES } from './WasteListing.js';

const categorySchema = new mongoose.Schema({
  name: { type: String, enum: CATEGORIES, unique: true, required: true },
  pointsPerKg: { type: Number, default: 10, min: 1 },
  active: { type: Boolean, default: true }
}, { timestamps: true });
export default mongoose.model('Category', categorySchema);
