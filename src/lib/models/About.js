import mongoose from 'mongoose';

const BlockSchema = new mongoose.Schema(
  {
    type: { type: String, default: 'text' },
    content: { type: String, default: '' },
    cloud: { type: Boolean, default: false },
    home: { type: Boolean, default: false },
    about: { type: Boolean, default: false },
  },
  { _id: true }
);

const TechSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    icon: { type: String, default: '' },
  },
  { _id: true }
);

const ExperienceSchema = new mongoose.Schema(
  {
    role: { type: String, default: '' },
    company: { type: String, default: '' },
    period: { type: String, default: '' },
    points: { type: [String], default: [] },
  },
  { _id: true }
);

const EducationSchema = new mongoose.Schema(
  {
    degree: { type: String, default: '' },
    school: { type: String, default: '' },
    period: { type: String, default: '' },
  },
  { _id: true }
);

const AboutSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    section: { type: String, default: 'About' },
    heading: {
      type: {
        line1: { type: String, default: '' },
        line2: { type: String, default: '' },
        line3: { type: String, default: '' },
      },
      default: () => ({}),
    },
    blocks: { type: [BlockSchema], default: [] },
    resume_url: { type: String, default: '' },
    resume_filename: { type: String, default: '' },
    tech: { type: [TechSchema], default: [] },
    experience: { type: [ExperienceSchema], default: [] },
    education: { type: [EducationSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.models.About || mongoose.model('About', AboutSchema);
