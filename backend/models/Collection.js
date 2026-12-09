import mongoose from 'mongoose';

const collectionSchema = new mongoose.Schema({
  listing: { type: mongoose.Schema.Types.ObjectId, ref: 'WasteListing', required: true, index: true },
  provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  collector: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  status: { type: String, enum: ['requested', 'accepted', 'rejected', 'picked_up', 'pending_confirmation', 'completed', 'cancelled', 'disputed'], default: 'requested', index: true },
  message: { type: String, trim: true, maxlength: 500, default: '' },
  disputeReason: { type: String, trim: true, maxlength: 1000, default: '' },
  completedAt: { type: Date, default: null }
}, { timestamps: true });
collectionSchema.index({ listing: 1, collector: 1 }, { unique: true });
export default mongoose.model('Collection', collectionSchema);
