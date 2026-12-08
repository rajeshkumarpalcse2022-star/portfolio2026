import mongoose from 'mongoose';
import { config } from 'dotenv';
config({ path: '.env.local' });

const BlockSchema = new mongoose.Schema({
  type: { type: String, default: 'text' },
  content: { type: String, default: '' },
  cloud: { type: Boolean, default: false },
  home: { type: Boolean, default: false },
  about: { type: Boolean, default: false },
}, { _id: true });

const AboutSchema = new mongoose.Schema({
  key: { type: String, default: 'main', unique: true },
  blocks: { type: [BlockSchema], default: [] },
}, { strict: false });

const About = mongoose.models.About || mongoose.model('About', AboutSchema);

await mongoose.connect(process.env.MONGODB_URI);
const doc = await About.findOne({ key: 'main' }).lean();
if (!doc) { console.log('No about doc'); process.exit(0); }

const hasCloud = doc.blocks?.some((b) => b.cloud || b.type === 'cloud');
if (hasCloud) {
  console.log('Cloud block already present');
} else {
  const idx = doc.blocks.findIndex((b, i) =>
    i > 0 && (b.type === 'sub' || b.sub) && String(b.content || b.sub || '').includes('Freelancing')
  );
  const insertAt = idx > 0 ? idx : 1;
  const cloudBlock = { type: 'cloud', content: '', cloud: true, home: true, about: false };
  const blocks = [...doc.blocks];
  blocks.splice(insertAt, 0, cloudBlock);
  await About.updateOne({ key: 'main' }, { $set: { blocks } });
  console.log('Inserted cloud block at index', insertAt);
}

const after = await About.findOne({ key: 'main' }).lean();
after.blocks.forEach((b, i) => console.log(i, b.type, 'cloud=' + !!b.cloud, 'home=' + b.home, String(b.content || '').slice(0, 40)));
await mongoose.disconnect();
