import mongoose from 'mongoose';

const InquirySchema = new mongoose.Schema(
  {
    name: { type: String, default: '' },
    email: { type: String, default: '' },
    message: { type: String, default: '' },
    read: { type: Boolean, default: false },
    ip: { type: String, default: '' },
    sentMail: { type: Boolean, default: false },
  },
  { timestamps: true }
);

InquirySchema.index({ createdAt: -1 });
InquirySchema.index({ read: 1 });

export default mongoose.models.Inquiry || mongoose.model('Inquiry', InquirySchema);
