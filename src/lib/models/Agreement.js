import mongoose from 'mongoose';

const AgreementSchema = new mongoose.Schema(
  {
    clientName: { type: String, required: true, trim: true },
    clientEmail: { type: String, default: '', trim: true },
    clientAddress: { type: String, default: '', trim: true },
    scopeDescription: { type: String, default: '' },
    features: [{ type: String }],
    totalCost: { type: Number, default: 0 },
    timeline: { type: String, default: '' },
    startDate: { type: Date, default: Date.now },
    flexibility: { type: String, default: '' },
    paymentTerms: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.models.Agreement || mongoose.model('Agreement', AgreementSchema);
