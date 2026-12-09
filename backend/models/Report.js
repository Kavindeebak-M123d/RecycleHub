import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema({
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  collection: { type: mongoose.Schema.Types.ObjectId, ref: 'Collection', default: null },
  listing: { type: mongoose.Schema.Types.ObjectId, ref: 'WasteListing', default: null },
  reason: { type: String, required: true, trim: true, maxlength: 1000 },
  status: { type: String, enum: ['open', 'reviewing', 'resolved', 'dismissed'], default: 'open', index: true }
}, { timestamps: true, suppressReservedKeysWarning: true });
export default mongoose.model('Report', reportSchema);
