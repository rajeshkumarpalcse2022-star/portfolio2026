/**
 * Seed script — migrates hardcoded content into MongoDB.
 * Run: node scripts/seed.mjs
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env.local') });

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error('MONGODB_URI not set in .env.local');
  process.exit(1);
}

// ── Inline schemas (lightweight, match src/lib/models) ──────────
const TrustedBy = mongoose.model('TrustedBy', new mongoose.Schema({
  key: { type: String, default: 'main', unique: true },
  label: String,
  text: String,
  brands: [{ name: String, logo: String, url: String, sort_order: Number }],
}, { timestamps: true }));

const About = mongoose.model('About', new mongoose.Schema({
  key: { type: String, default: 'main', unique: true },
  section: String,
  heading: { line1: String, line2: String, line3: String },
  blocks: [{ type: { type: String }, content: String, home: Boolean, about: Boolean }],
  resume_url: String,
  resume_filename: String,
  tech: [{ name: String, icon: String }],
  experience: [{ role: String, company: String, period: String, points: [String] }],
  education: [{ degree: String, school: String, period: String }],
}, { timestamps: true }));

const Service = mongoose.model('Service', new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  text: String,
  focus: String,
  tags: [String],
  icon: String,
  features: [String],
  sort_order: Number,
  visible: { type: Boolean, default: true },
}, { timestamps: true }));

const ContactContent = mongoose.model('ContactContent', new mongoose.Schema({
  key: { type: String, default: 'main', unique: true },
  label: String,
  heading: String,
  email: String,
  phone: String,
  whatsapp: String,
  countries: [{ name: String, code: String, flag: String }],
}, { timestamps: true }));

const Setting = mongoose.model('Setting', new mongoose.Schema({
  key: { type: String, unique: true },
  value: mongoose.Schema.Types.Mixed,
}, { timestamps: true }));

// ── Seed data from hardcoded files ──────────────────────────────
const TRUSTED = {
  key: 'main',
  label: 'Trusted By',
  text: 'Partnering with *e-commerce startups*, *design studios*, and *tech teams* globally, including ***Scrapi***, ***The Local Printer***, ***OMPC Solution***, ***Sree Yalaxmi***, and ***CyberspaceWorks***.',
  brands: [
    { name: 'Scrapi', logo: '/brands/scrapi.png', url: '', sort_order: 0 },
    { name: 'The Local Printer', logo: '/brands/localprinter.webp', url: '', sort_order: 1 },
    { name: 'OMPC Solution', logo: '/brands/ompc.webp', url: '', sort_order: 2 },
    { name: 'Sree Yalaxmi', logo: '/brands/sreeyalaxmi.webp', url: '', sort_order: 3 },
    { name: 'CyberspaceWorks', logo: '/brands/cyberspaceworks.png', url: '', sort_order: 4 },
  ],
};

const ABOUT = {
  key: 'main',
  section: 'About Me',
  heading: {
    line1: 'Building digital',
    line2: 'experiences.',
    line3: 'Turning ideas into reality.',
  },
  blocks: [
    { type: 'text', content: 'I am a **Full Stack Developer and Creative Technologist** passionate about building *modern digital experiences* that combine technology, functionality, and thoughtful design. I enjoy transforming ideas into practical digital products, from interactive websites and mobile applications to powerful software solutions that solve *real-world problems*. My development approach focuses on creating experiences that are not only visually engaging but also scalable, responsive, and easy to use. I believe great digital products should combine clean architecture, intuitive interfaces, and meaningful functionality.', home: true, about: true },
    { type: 'cloud', content: '', cloud: true, home: true, about: false },
    { type: 'sub', content: 'My Freelancing Journey', home: true, about: true },
    { type: 'text', content: 'Alongside my development journey, I actively work as a **Freelance Developer**, collaborating on different projects and helping businesses turn their ideas into working digital solutions. So far, I have worked on ***15+ freelance projects***, gaining practical experience across different industries and business requirements. My freelance work includes building attractive business websites, e-commerce platforms, portfolio websites, mobile applications, and custom CRM software. I also develop business management solutions such as **Inventory Management Systems**, **Restaurant Management Systems**, and custom operational software designed to simplify everyday business processes.', home: true, about: true },
    { type: 'sub', content: 'Beyond Websites – Software & Automation', home: false, about: true },
    { type: 'text', content: 'I am also interested in building smart business automation systems that reduce manual work and improve productivity. My work includes exploring and implementing *WhatsApp automation*, workflow automation, API integrations, and custom business automation solutions. I have also worked with **KeystoneJS**, along with modern full-stack technologies, to develop structured and scalable applications. I enjoy understanding business requirements and converting them into practical software solutions.', home: false, about: true },
    { type: 'sub', content: 'Exploring AI & Modern Technologies', home: false, about: true },
    { type: 'text', content: 'Beyond traditional web development, I explore *Generative AI*, **Large Language Models (LLMs)**, **RAG systems**, and **Vector Databases** to build AI-powered applications. I am particularly interested in combining AI capabilities with web applications and business workflows to create smarter digital products.', home: false, about: true },
    { type: 'sub', content: 'Education & Technical Foundation', home: false, about: true },
    { type: 'text', content: 'I completed my **Bachelor of Technology (B.Tech) in Computer Science and Engineering** from **Netaji Subhash Engineering College, Kolkata**, studying from **September 2022 to June 2026**. Before that, I completed my Higher Secondary Education from **Khalseuli High School, West Bengal, in 2022**.', home: false, about: true },
    { type: 'sub', content: 'What I Aim to Build', home: false, about: true },
    { type: 'text', content: 'I believe technology should do more than just look good or function correctly. It should solve problems, simplify processes, and create *meaningful experiences*. My goal is to keep building innovative digital products that bring together ***development, automation, AI***, and **creative thinking**.', home: false, about: true },
  ],
  resume_url: '/resume.pdf',
  resume_filename: 'resume.pdf',
  tech: [
    { name: 'React', icon: 'SiReact' },
    { name: 'Next.js', icon: 'SiNextdotjs' },
    { name: 'JavaScript', icon: 'SiJavascript' },
    { name: 'TypeScript', icon: 'SiTypescript' },
    { name: 'HTML5', icon: 'SiHtml5' },
    { name: 'CSS3', icon: 'SiCss' },
    { name: 'Tailwind CSS', icon: 'SiTailwindcss' },
    { name: 'Node.js', icon: 'SiNodedotjs' },
    { name: 'Express', icon: 'SiExpress' },
    { name: 'Flutter', icon: 'SiFlutter' },
    { name: 'Shopify Liquid', icon: 'SiShopify' },
    { name: 'Python', icon: 'SiPython' },
    { name: 'Java', icon: 'FaJava' },
    { name: 'C++', icon: 'SiCplusplus' },
    { name: 'PHP', icon: 'SiPhp' },
    { name: 'Go', icon: 'SiGo' },
    { name: 'Rust', icon: 'SiRust' },
    { name: 'Swift', icon: 'SiSwift' },
    { name: 'Kotlin', icon: 'SiKotlin' },
    { name: 'SQL', icon: 'TbSql' },
    { name: 'MongoDB', icon: 'SiMongodb' },
    { name: 'PostgreSQL', icon: 'SiPostgresql' },
    { name: 'MySQL', icon: 'SiMysql' },
    { name: 'Redis', icon: 'SiRedis' },
    { name: 'Git', icon: 'SiGit' },
    { name: 'Docker', icon: 'SiDocker' },
    { name: 'Vercel', icon: 'SiVercel' },
    { name: 'Netlify', icon: 'SiNetlify' },
    { name: 'Postman', icon: 'SiPostman' },
  ],
  experience: [
    { role: 'Full Stack Developer Intern at **CyberspaceWorks**, Kolkata', period: 'July 2026 – Present' },
    { role: 'Freelance Developer', period: '2024 – Present' },
  ],
  education: [
    { degree: 'B.Tech in Computer Science and Engineering', school: 'Netaji Subhash Engineering College, Kolkata', period: '2022 – 2026' },
    { degree: 'Higher Secondary Education', school: 'Khalseuli High School, West Bengal', period: '2022' },
  ],
};

const SERVICES = [
  {
    title: 'Shopify & Ecommerce',
    description: 'I build *fast* Shopify stores and ecommerce websites that are simple to use and ready to grow.',
    focus: 'Shopify setup, product pages, theme customization, store improvements',
    tags: ['Shopify', 'Ecommerce', 'Theme', 'Conversion'],
    sort_order: 0, visible: true,
  },
  {
    title: 'Next.js Websites',
    description: 'I create *modern* Next.js websites with strong performance, clean pages, and smooth interactions.',
    focus: 'Business sites, landing pages, CMS work, API integrations',
    tags: ['Next.js', 'React', 'Performance', 'SEO'],
    sort_order: 1, visible: true,
  },
  {
    title: 'UI/UX Design',
    description: 'I design *clear* interfaces that look good and help users move through your site without confusion.',
    focus: 'Wireframes, mockups, design systems, responsive layouts',
    tags: ['Figma', 'UI/UX', 'Design', 'Layout'],
    sort_order: 2, visible: true,
  },
  {
    title: 'Video & Design',
    description: 'I create *cinematic edits*, motion graphics, posters, and visual content that make brands stand out.',
    focus: 'Trailers, reels, motion graphics, thumbnails, social creatives',
    tags: ['Editing', 'Motion', 'Reels', 'Poster'],
    sort_order: 3, visible: true,
  },
];

const CONTACT = {
  key: 'main',
  label: 'Get In Touch',
  heading: "Let's build something cool.",
  email: '',
  phone: '',
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '',
  countries: [
    { code: '91',  name: 'India',         flag: '🇮🇳' },
    { code: '1',   name: 'US / Canada',   flag: '🇺🇸' },
    { code: '44',  name: 'UK',            flag: '🇬🇧' },
    { code: '971', name: 'UAE',           flag: '🇦🇪' },
    { code: '966', name: 'Saudi Arabia',  flag: '🇸🇦' },
    { code: '974', name: 'Qatar',         flag: '🇶🇦' },
    { code: '92',  name: 'Pakistan',      flag: '🇵🇰' },
    { code: '880', name: 'Bangladesh',    flag: '🇧🇩' },
    { code: '94',  name: 'Sri Lanka',     flag: '🇱🇰' },
    { code: '60',  name: 'Malaysia',      flag: '🇲🇾' },
    { code: '65',  name: 'Singapore',     flag: '🇸🇬' },
    { code: '61',  name: 'Australia',     flag: '🇦🇺' },
    { code: '49',  name: 'Germany',       flag: '🇩🇪' },
    { code: '33',  name: 'France',        flag: '🇫🇷' },
    { code: '39',  name: 'Italy',         flag: '🇮🇹' },
    { code: '34',  name: 'Spain',         flag: '🇪🇸' },
    { code: '55',  name: 'Brazil',        flag: '🇧🇷' },
    { code: '81',  name: 'Japan',         flag: '🇯🇵' },
    { code: '82',  name: 'South Korea',   flag: '🇰🇷' },
    { code: '86',  name: 'China',         flag: '🇨🇳' },
    { code: '7',   name: 'Russia',        flag: '🇷🇺' },
  ],
};

async function seed() {
  console.log('Connecting to MongoDB…');
  await mongoose.connect(MONGODB_URI);
  console.log('Connected.\n');

  // TrustedBy
  await TrustedBy.findOneAndUpdate({ key: 'main' }, { $set: TRUSTED }, { upsert: true });
  console.log('✓ TrustedBy seeded');

  // About
  await About.findOneAndUpdate({ key: 'main' }, { $set: ABOUT }, { upsert: true });
  console.log('✓ About seeded');

  // Services (clear + reinsert for clean sort)
  await Service.deleteMany({});
  await Service.insertMany(SERVICES);
  console.log(`✓ Services seeded (${SERVICES.length})`);

  // Contact content
  await ContactContent.findOneAndUpdate({ key: 'main' }, { $set: CONTACT }, { upsert: true });
  console.log('✓ Contact content seeded');

  // Settings defaults
  await Setting.findOneAndUpdate(
    { key: 'coming_soon' },
    { $set: { key: 'coming_soon', value: false } },
    { upsert: true }
  );
  console.log('✓ Settings defaults seeded');

  console.log('\n🎉 Seed complete!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
