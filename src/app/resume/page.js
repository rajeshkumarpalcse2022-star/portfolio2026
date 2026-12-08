import PageShell from "@/components/PageShell";
import ResumeView from "@/views/resume";

export const metadata = {
  title:       "Resume — Rajesh | Freelance Website Developer, Video Editor & Photo Editor",
  description: "View and download Rajesh's resume. Freelance website developer, video editor and photo editor from India available for hire worldwide.",
  keywords:    ["resume", "rajesh resume", "freelance developer resume", "video editor resume", "hire website developer"],
  alternates:  { canonical: "https://sarang-space.site/resume" },
  openGraph: {
    title: "Resume — Rajesh | Freelance Website Developer & Video Editor",
    description: "View and download Rajesh's resume — freelance website developer, video editor and photo editor from India.",
  },
};

export default function Page() {
  return (
    <PageShell>
      <style>{`.bottom-blur { display: none !important; }`}</style>
      <ResumeView />
    </PageShell>
  );
}
