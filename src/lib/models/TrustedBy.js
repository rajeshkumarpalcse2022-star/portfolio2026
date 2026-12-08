import mongoose from 'mongoose';

const BrandSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    logo: { type: String, default: '' },
    url: { type: String, default: '' },
    sort_order: { type: Number, default: 0 },
  },
  { _id: true }
);

const TrustedBySchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    label: { type: String, default: 'Trusted by' },
    text: { type: String, default: '' },
    brands: { type: [BrandSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.models.TrustedBy || mongoose.model('TrustedBy', TrustedBySchema);
