// ─────────────────────────────────────────────
//  ABOUT SECTION — edit everything here
// ─────────────────────────────────────────────

import {
  SiReact, SiNextdotjs, SiJavascript, SiTailwindcss,
  SiFlutter, SiShopify, SiPython, SiCplusplus,
  SiDavinciresolve, SiFigma,
  SiHtml5, SiCss, SiTypescript, SiPhp, SiGo, SiRust, SiSwift, SiKotlin,
  SiGit, SiDocker, SiNodedotjs, SiExpress, SiMongodb, SiPostgresql, SiMysql, SiRedis,
  SiVercel, SiNetlify, SiPostman,
} from "react-icons/si";
import { FaJava } from "react-icons/fa";
import {
  TbCut, TbSql, TbPhoto,
  TbBrandAdobeAfterEffect, TbBrandAdobePremier,
  TbBrandAdobePhotoshop, TbBrandAdobeIllustrator,
} from "react-icons/tb";

export const SECTION = {
  label: "About Me",
};

export const HEADING = {
  line1: "Building digital",
  line2: "experiences.",
  line3: "Turning ideas into reality.",   // ghost (italic serif outline) style
};

// Inline markup (see src/components/RichText.jsx):
//   *text*   = italic serif highlight
//   **text** = bold sans-serif emphasis
//   ***text*** = bold italic serif
export const ABOUT = [
  {
    text:
      "I am a **Full Stack Developer and Creative Technologist** passionate about building *modern digital experiences* that combine technology, functionality, and thoughtful design. I enjoy transforming ideas into practical digital products, from interactive websites and mobile applications to powerful software solutions that solve *real-world problems*. My development approach focuses on creating experiences that are not only visually engaging but also scalable, responsive, and easy to use. I believe great digital products should combine clean architecture, intuitive interfaces, and meaningful functionality.",
  },

  // Homepage-only visual break: the interactive tech cloud
  { cloud: true, about: false },

  { sub: "My Freelancing Journey" },
  {
    text:
      "Alongside my development journey, I actively work as a **Freelance Developer**, collaborating on different projects and helping businesses turn their ideas into working digital solutions. So far, I have worked on ***15+ freelance projects***, gaining practical experience across different industries and business requirements. My freelance work includes building attractive business websites, e-commerce platforms, portfolio websites, mobile applications, and custom CRM software. I also develop business management solutions such as **Inventory Management Systems**, **Restaurant Management Systems**, and custom operational software designed to simplify everyday business processes.",
  },

  { sub: "Beyond Websites – Software & Automation", home: false },
  {
    home: false,
    text:
      "I am also interested in building smart business automation systems that reduce manual work and improve productivity. My work includes exploring and implementing *WhatsApp automation*, workflow automation, API integrations, and custom business automation solutions. I have also worked with **KeystoneJS**, along with modern full-stack technologies, to develop structured and scalable applications. I enjoy understanding business requirements and converting them into practical software solutions.",
  },

  { sub: "Exploring AI & Modern Technologies", home: false },
  {
    home: false,
    text:
      "Beyond traditional web development, I explore *Generative AI*, **Large Language Models (LLMs)**, **RAG systems**, and **Vector Databases** to build AI-powered applications. I am particularly interested in combining AI capabilities with web applications and business workflows to create smarter digital products.",
  },

  { sub: "Education & Technical Foundation", home: false },
  {
    home: false,
    text:
      "I completed my **Bachelor of Technology (B.Tech) in Computer Science and Engineering** from **Netaji Subhash Engineering College, Kolkata**, studying from **September 2022 to June 2026**. Before that, I completed my Higher Secondary Education from **Khalseuli High School, West Bengal, in 2022**.",
  },

  { sub: "What I Aim to Build", home: false },
  {
    home: false,
    text:
      "I believe technology should do more than just look good or function correctly. It should solve problems, simplify processes, and create *meaningful experiences*. My goal is to keep building innovative digital products that bring together ***development, automation, AI***, and **creative thinking**.",
  },
];

// Homepage About section hides blocks flagged `home: false`
export const ABOUT_HOME = ABOUT.filter((block) => block.home !== false);

// Dedicated /about page hides blocks flagged `about: false` (e.g. the tech cloud)
export const ABOUT_PAGE = ABOUT.filter((block) => block.about !== false);


export const RESUME_URL = "/resume.pdf";

export const TECH = [
  { name: "React",          icon: SiReact },
  { name: "Next.js",        icon: SiNextdotjs },
  { name: "JavaScript",     icon: SiJavascript },
  { name: "TypeScript",     icon: SiTypescript },
  { name: "HTML5",          icon: SiHtml5 },
  { name: "CSS3",           icon: SiCss },
  { name: "Tailwind CSS",   icon: SiTailwindcss },
  { name: "Node.js",        icon: SiNodedotjs },
  { name: "Express",        icon: SiExpress },
  { name: "Flutter",        icon: SiFlutter },
  { name: "Shopify Liquid", icon: SiShopify },
  { name: "Python",         icon: SiPython },
  { name: "Java",           icon: FaJava },
  { name: "C++",            icon: SiCplusplus },
  { name: "PHP",            icon: SiPhp },
  { name: "Go",             icon: SiGo },
  { name: "Rust",           icon: SiRust },
  { name: "Swift",          icon: SiSwift },
  { name: "Kotlin",         icon: SiKotlin },
  { name: "SQL",            icon: TbSql },
  { name: "MongoDB",        icon: SiMongodb },
  { name: "PostgreSQL",     icon: SiPostgresql },
  { name: "MySQL",          icon: SiMysql },
  { name: "Redis",          icon: SiRedis },
  { name: "Git",            icon: SiGit },
  { name: "Docker",         icon: SiDocker },
  { name: "Vercel",         icon: SiVercel },
  { name: "Netlify",        icon: SiNetlify },
  { name: "Postman",        icon: SiPostman },
];

export const CREATIVE = [
  { name: "After Effects",   icon: TbBrandAdobeAfterEffect },
  { name: "Premiere Pro",    icon: TbBrandAdobePremier },
  { name: "DaVinci Resolve", icon: SiDavinciresolve },
  { name: "CapCut",          icon: TbCut },
  { name: "Photoshop",       icon: TbBrandAdobePhotoshop },
  { name: "Lightroom",       icon: TbPhoto },
  { name: "Figma",           icon: SiFigma },
  { name: "Illustrator",     icon: TbBrandAdobeIllustrator },
];

// role supports RichText markup: **text** = highlighted company / keyword
export const EXPERIENCE = [
  { role: "Full Stack Developer Intern at **CyberspaceWorks**, Kolkata", period: "July 2026 – Present" },
  { role: "Freelance Developer", period: "2024 – Present" },
];
