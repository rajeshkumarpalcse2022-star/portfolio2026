import mongoose from 'mongoose';

const ServiceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    text: { type: String, default: '' },
    focus: { type: String, default: '' },
    tags: { type: [String], default: [] },
    icon: { type: String, default: '' },
    features: { type: [String], default: [] },
    sort_order: { type: Number, default: 0 },
    visible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

ServiceSchema.index({ sort_order: 1 });

export default mongoose.models.Service || mongoose.model('Service', ServiceSchema);
