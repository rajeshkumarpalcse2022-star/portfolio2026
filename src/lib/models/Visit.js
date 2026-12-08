import mongoose from 'mongoose';

const VisitSchema = new mongoose.Schema(
  {
    page: { type: String, default: '' },
    referrer: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    ip: { type: String, default: '' },
    country: { type: String, default: '' },
    city: { type: String, default: '' },
    source: { type: String, default: '' },
  },
  { timestamps: true }
);

VisitSchema.index({ createdAt: -1 });
VisitSchema.index({ page: 1, createdAt: -1 });

export default mongoose.models.Visit || mongoose.model('Visit', VisitSchema);
