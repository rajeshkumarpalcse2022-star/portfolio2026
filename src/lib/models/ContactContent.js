import mongoose from 'mongoose';

const CountrySchema = new mongoose.Schema(
  {
    name: { type: String, default: '' },
    code: { type: String, default: '' },
    dial: { type: String, default: '' },
    flag: { type: String, default: '' },
  },
  { _id: true }
);

const ContactContentSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    label: { type: String, default: 'Get in touch' },
    heading: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    whatsapp: { type: String, default: '' },
    countries: { type: [CountrySchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.models.ContactContent ||
  mongoose.model('ContactContent', ContactContentSchema);
