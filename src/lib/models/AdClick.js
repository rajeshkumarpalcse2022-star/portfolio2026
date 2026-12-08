import mongoose from 'mongoose';

const AdClickSchema = new mongoose.Schema(
  {
    label: { type: String, default: '' },
    url: { type: String, default: '' },
    page: { type: String, default: '' },
  },
  { timestamps: true }
);

AdClickSchema.index({ createdAt: -1 });

export default mongoose.models.AdClick || mongoose.model('AdClick', AdClickSchema);
