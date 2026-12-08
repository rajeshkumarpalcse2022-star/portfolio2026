import { Suspense } from "react";
import Navbar from "../../components/Navbar";
import ProjectsPage from "../../views/projects";

export const metadata = {
  title:       "Projects — Case Studies & Client Work by Rajesh",
  description: "Explore detailed case studies of Rajesh's freelance projects — website development, video editing, and design work with client testimonials and tech breakdowns.",
  keywords:    ["portfolio projects", "case studies", "freelance work", "client projects"],
  alternates:  { canonical: "https://sarang-space.site/projects" },
  openGraph: {
    title: "Projects — Rajesh | Case Studies & Client Work",
    description: "Detailed case studies of web development, video editing, and design projects by Rajesh.",
  },
};

export default function Page() {
  return (
    <main>
      <div className="grain-overlay" />
      <Navbar />
      <div className="relative z-10">
        <Suspense fallback={<div className="min-h-screen bg-[#060606]" />}>
          <ProjectsPage />
        </Suspense>
      </div>
    </main>
  );
}
