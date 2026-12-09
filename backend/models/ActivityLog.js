import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  action: { type: String, required: true, maxlength: 120 },
  entityType: { type: String, required: true, maxlength: 80 },
  entityId: { type: mongoose.Schema.Types.ObjectId, default: null },
  details: { type: String, maxlength: 500, default: '' }
}, { timestamps: true });
export default mongoose.model('ActivityLog', activityLogSchema);
