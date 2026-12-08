import mongoose from 'mongoose';

const ClientProjectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    clientName: { type: String, default: '', trim: true },
    clientEmail: { type: String, default: '', trim: true },
    totalCost: { type: Number, default: 0 },
    status: { type: String, default: 'In Progress', enum: ['In Progress', 'On Hold', 'Completed'] },
    engineers: [{ type: String }],
    clientPayments: [
      {
        amount: { type: Number, required: true },
        paidAt: { type: Date, default: Date.now },
      },
    ],
    engineerPayments: [
      {
        engineer: { type: String, required: true },
        amount: { type: Number, required: true },
        paidAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.models.ClientProject ||
  mongoose.model('ClientProject', ClientProjectSchema);
