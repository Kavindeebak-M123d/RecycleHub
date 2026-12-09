import mongoose from 'mongoose';

const rewardTransactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  collection: { type: mongoose.Schema.Types.ObjectId, ref: 'Collection', required: true },
  points: { type: Number, required: true, min: 1 },
  recycledKg: { type: Number, required: true, min: 0.1 },
  description: { type: String, required: true }
}, { timestamps: true, suppressReservedKeysWarning: true });
rewardTransactionSchema.index({ collection: 1, user: 1 }, { unique: true });
export default mongoose.model('RewardTransaction', rewardTransactionSchema);
