import connectDB from "@/lib/mongodb";
import Work from "@/lib/models/Work";

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "https://sarang-space.site";

export default async function sitemap() {
  const staticPages = [
    { url: BASE,                       lastModified: new Date(), changeFrequency: "weekly",  priority: 1.0  },
    { url: `${BASE}/projects`,         lastModified: new Date(), changeFrequency: "weekly",  priority: 0.9  },
    { url: `${BASE}/about`,            lastModified: new Date(), changeFrequency: "monthly", priority: 0.8  },
    { url: `${BASE}/contact`,          lastModified: new Date(), changeFrequency: "yearly",  priority: 0.75 },
  ];

  let projectPages = [];

  try {
    await connectDB();
    const projects = await Work.find({ visible: true })
      .select("updatedAt")
      .sort({ createdAt: -1 })
      .lean();

    projectPages = projects.map((p) => ({
      url: `${BASE}/project/${p._id}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    }));
  } catch {
    // DB unreachable — serve static pages only
  }

  return [...staticPages, ...projectPages];
}
