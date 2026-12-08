import mongoose from 'mongoose';

const WorkSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: { type: String, default: 'Website', enum: ['Website', 'Designs', 'Photos', 'Videos'] },
    tech: { type: String, default: '' },
    client: { type: String, default: '' },
    month: { type: String, default: '' },
    year: { type: String, default: '' },
    services: { type: String, default: '' },
    image_url: { type: String, default: '' },
    mobile_image_url: { type: String, default: '' },
    mainimageurl: { type: String, default: '' },
    logo_full_view_url: { type: String, default: '' },
    desktop_view_url: { type: String, default: '' },
    phone_view_url: { type: String, default: '' },
    link: { type: String, default: '' },
    sort_order: { type: Number, default: 0 },
    visible: { type: Boolean, default: true },
    gallery: { type: [String], default: [] },
    review: { type: String, default: '' },
  },
  { timestamps: true }
);

WorkSchema.index({ sort_order: 1, createdAt: -1 });
WorkSchema.index({ visible: 1, category: 1 });

export default mongoose.models.Work || mongoose.model('Work', WorkSchema);
