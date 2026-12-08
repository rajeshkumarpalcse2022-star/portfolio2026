import mongoose from 'mongoose';

const LeadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    source: { type: String, default: '' },
    notes: { type: String, default: '' },
    status: { type: String, default: 'New', enum: ['New', 'Contacted', 'Won', 'Lost'] },
  },
  { timestamps: true }
);

export default mongoose.models.Lead || mongoose.model('Lead', LeadSchema);
