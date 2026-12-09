import mongoose from 'mongoose';

export const CATEGORIES = ['Plastic', 'Paper', 'Metal', 'Glass', 'Electronic Waste', 'Cardboard', 'Textile Waste', 'Other'];
const wasteListingSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 4, maxlength: 100 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
  category: { type: String, required: true, enum: CATEGORIES, index: true },
  quantityKg: { type: Number, required: true, min: 0.1, max: 100000 },
  image: { type: String, default: '' },
  pickupAddress: { type: String, required: true, trim: true, maxlength: 300 },
  contact: { type: String, required: true, trim: true, maxlength: 100 },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  status: { type: String, enum: ['available', 'requested', 'accepted', 'picked_up', 'pending_confirmation', 'completed', 'cancelled'], default: 'available', index: true }
}, { timestamps: true });
wasteListingSchema.index({ title: 'text', description: 'text', pickupAddress: 'text' });
export default mongoose.model('WasteListing', wasteListingSchema);
