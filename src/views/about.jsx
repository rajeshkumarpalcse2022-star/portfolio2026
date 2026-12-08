"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import ProfileCard from "@/components/ProfileCard";
import RichText from "@/components/RichText";
import { SECTION, HEADING, ABOUT_PAGE, RESUME_URL, TECH, CREATIVE, EXPERIENCE } from "@/app/about/content";
import { getIcon } from "@/lib/iconMap";

export default function AboutPage() {
  const ref = useRef(null);
  const router = useRouter();
  const [about, setAbout] = useState(null);

  useEffect(() => {
    fetch("/api/about")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && d.blocks?.length) setAbout(d); })
      .catch(() => {});
  }, []);

  const blocks = about?.blocks?.length
    ? about.blocks
        .filter((b) => b.about !== false)
        .map((b) =>
          b.type === "sub" || b.sub
            ? { sub: b.content || b.sub }
            : b.cloud
            ? { cloud: true }
            : { text: b.content || b.text || "" }
        )
    : ABOUT_PAGE;

  const heading = about?.heading?.line1 ? about.heading : HEADING;
  const resumeUrl = about?.resume_url || RESUME_URL;
  const techList = about?.tech?.length
    ? about.tech.map((t) => ({ name: t.name, icon: getIcon(t.icon) || (() => null) }))
    : TECH;
  const expList = about?.experience?.length
    ? about.experience.map((e) => ({ role: e.role, period: e.period }))
    : EXPERIENCE;

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".ap-label", { y: 20, opacity: 0, duration: 0.5, delay: 0.3 });
      gsap.from(".ap-h", { y: 55, opacity: 0, duration: 0.8, ease: "power4.out", delay: 0.5 });
      gsap.from(".ap-sub", { y: 18, opacity: 0, stagger: 0.05, duration: 0.5, delay: 0.65 });
      gsap.from(".ap-bio", { y: 25, opacity: 0, duration: 0.6, delay: 0.7 });
      gsap.from(".ap-skill", { x: -10, opacity: 0, stagger: 0.04, duration: 0.4, delay: 0.9 });
      gsap.from(".ap-img", { scale: 1.04, opacity: 0, duration: 1.4, ease: "power3.out", delay: 0.1 });
      gsap.from(".ap-card", { scale: 0.95, opacity: 0, duration: 1.2, ease: "power4.out", delay: 0.2 });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="relative w-full min-h-dvh overflow-y-auto">

      {/* Background image */}
      <div className="ap-img absolute inset-0 z-0 opacity-20">
        <Image
          src="/photo/about me.webp"
          alt="Rajesh"
          fill
          className="object-cover object-center filter blur-md"
          priority
        />
        {/* Mobile: heavy bottom dark overlay so text is readable */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/80 to-[#080808]/30 md:hidden" />
        {/* Desktop: side gradient */}
        <div className="hidden md:block absolute inset-0 bg-gradient-to-l from-[#080808] via-[#080808]/90 to-transparent" />
        <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/60" />
      </div>

      {/* ── MOBILE LAYOUT ── */}
      <div className="flex flex-col px-5 pt-28 pb-10 relative z-10 md:hidden min-h-dvh">
        <p className="ap-label text-[10px] text-[#ff6b1a] tracking-[0.5em] uppercase mb-4 font-medium">
          {about?.section || SECTION.label}
        </p>
        <h1 className="ap-h font-black text-3xl tracking-tighter leading-[0.95] mb-6 break-words">
          <span className="block text-white">{heading.line1}</span>
          <span className="block text-white">{heading.line2}</span>
          <span className="block ghost text-[0.6em] leading-[1.3] mt-2">{heading.line3}</span>
        </h1>

        <div className="ap-card flex justify-center my-6">
          <ProfileCard
            name="Rajesh"
            title="Creative Developer & Designer"
            handle="rajesh"
            avatarUrl="/photo/Rajesh.png"
            miniAvatarUrl="/photo/Rajesh.png"
            showUserInfo={true}
            enableTilt={false}
            enableMobileTilt={false}
            onContactClick={() => router.push("/contact")}
          />
        </div>

        {blocks.map((block, i) =>
          block.sub ? (
            <h2
              key={`sub-${i}`}
              className="ap-sub text-white font-black text-xl tracking-tight leading-tight mt-7 mb-2 break-words"
            >
              {block.sub}
            </h2>
          ) : (
            <p
              key={`p-${i}`}
              className={`ap-bio break-words leading-relaxed ${
                i === 0
                  ? "text-[14px] text-white/70 font-normal mb-4"
                  : "text-[13px] text-white/45 font-light mb-3"
              }`}
            >
              <RichText text={block.text} />
            </p>
          )
        )}

        <a
          href={resumeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ap-bio self-start inline-flex items-center gap-2 px-5 py-2.5 border border-[#ff6b1a]/30 text-[#ff6b1a] text-[10px] font-bold uppercase tracking-widest rounded-full hover:bg-[#ff6b1a] hover:text-black transition-colors duration-300 mb-7"
        >
          View Resume
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
        </a>

        {/* Skills horizontal scroll */}
        <div className="space-y-4">
          <div>
            <p className="ap-bio text-[9px] tracking-[0.4em] uppercase mb-3 text-white/45">Tech I Work With</p>
            <div className="flex gap-1.5 overflow-x-auto pb-2 -mx-5 px-5 scrollbar-none">
              {techList.map((s) => (
                <span key={s.name} className="ap-skill flex-shrink-0 px-3 py-1 flex items-center gap-1 bg-white/95 rounded-full text-[8px] text-black tracking-wider uppercase font-medium">
                  <s.icon className="w-2.5 h-2.5" />{s.name}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="ap-bio text-[9px] tracking-[0.4em] uppercase mb-3 text-white/45">Creative Tools</p>
            <div className="flex gap-1.5 overflow-x-auto pb-2 -mx-5 px-5 scrollbar-none">
              {CREATIVE.map((s) => (
                <span key={s.name} className="ap-skill flex-shrink-0 px-3 py-1 flex items-center gap-1 bg-white/10 rounded-full text-[8px] text-white tracking-wider uppercase">
                  <s.icon className="w-2.5 h-2.5 text-[#ff6b1a]" />{s.name}
                </span>
              ))}
            </div>
          </div>
          <div className="pt-2">
            <p className="ap-bio text-[9px] tracking-[0.4em] uppercase mb-3 text-white/45">Experience</p>
            <div className="space-y-2">
              {expList.map((s, i) => (
                <div key={i} className="ap-skill border-l border-[#ff6b1a]/30 pl-3 py-0.5">
                  <h4 className="text-[10px] text-white font-medium tracking-wide uppercase"><RichText text={s.role} /></h4>
                  <p className="text-[8px] text-white/45 uppercase tracking-widest">{s.period}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── DESKTOP LAYOUT ── */}
      <div className="hidden md:flex flex-col max-w-[1250px] mx-auto px-14 lg:px-16 pt-[12vh] pb-24 relative z-10 gap-16">
        
        {/* Top: Card and Bio Grid */}
        <div className="grid grid-cols-[1fr_1.1fr] gap-16 items-start">
          {/* Left: Interactive Studio Card (Sticky) */}
          <div className="ap-card flex justify-center items-start sticky top-[15vh]">
            <ProfileCard
              name="Rajesh"
              title="Creative Developer & Designer"
              handle="rajesh"
              avatarUrl="/photo/Rajesh.png"
              miniAvatarUrl="/photo/Rajesh.png"
              showUserInfo={true}
              enableTilt={true}
              enableMobileTilt={false}
              onContactClick={() => router.push("/contact")}
            />
          </div>

          {/* Right: Text Info */}
          <div className="flex flex-col items-start text-left">
            <p className="ap-label text-[10px] text-[#ff6b1a] tracking-[0.5em] uppercase mb-4 font-medium">
              {about?.section || SECTION.label}
            </p>
            <h1 className="ap-h font-black tracking-tighter leading-[0.92] mb-8 break-words" style={{ fontSize: "clamp(1.9rem, 3.6vw, 3.4rem)" }}>
              <span className="block text-white">{heading.line1}</span>
              <span className="block text-white">{heading.line2}</span>
              <span className="block ghost text-[0.6em] leading-[1.3] mt-2">{heading.line3}</span>
            </h1>
            <div className="mb-8 pr-4">
        {blocks.map((block, i) =>
                block.sub ? (
                  <h2
                    key={`sub-${i}`}
                    className="ap-sub text-white font-black tracking-tight text-xl lg:text-2xl leading-tight mt-9 mb-3 break-words"
                  >
                    {block.sub}
                  </h2>
                ) : (
                  <p
                    key={`p-${i}`}
                    className={`break-words ${
                      i === 0
                        ? "text-[15px] text-white/70 font-normal leading-[1.75] mb-5"
                        : "text-sm text-white/45 font-light leading-relaxed mb-4"
                    }`}
                  >
                    <RichText text={block.text} />
                  </p>
                )
              )}
            </div>
            <a href={resumeUrl} target="_blank" rel="noopener noreferrer"
              className="ap-bio inline-flex items-center gap-2 px-6 py-3 border border-[#ff6b1a]/30 text-[#ff6b1a] text-[10px] font-bold uppercase tracking-widest rounded-full hover:bg-[#ff6b1a] hover:text-black transition-colors duration-300"
            >
              View Resume
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
            </a>
          </div>
        </div>

        {/* Bottom: Skills & Experience Grid */}
        <div className="grid grid-cols-3 gap-12 pt-12 border-t border-white/10">
          <div>
            <p className="text-[10px] tracking-[0.4em] uppercase mb-4 text-[#ff6b1a]/80 font-medium">Tech I Work With</p>
            <div className="flex gap-2 flex-wrap">
              {techList.map((s) => (
                <span key={s.name} className="ap-skill px-3 py-1 flex items-center gap-1.5 bg-white/90 rounded-full text-[9px] text-black tracking-wider uppercase font-medium">
                  <s.icon className="w-2.5 h-2.5" />{s.name}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[10px] tracking-[0.4em] uppercase mb-4 text-[#ff6b1a]/80 font-medium">Creative Tools</p>
            <div className="flex gap-2 flex-wrap">
              {CREATIVE.map((s) => (
                <span key={s.name} className="ap-skill px-3 py-1 flex items-center gap-1.5 bg-white/10 rounded-full text-[9px] text-white tracking-wider uppercase font-medium border border-white/10">
                  <s.icon className="w-2.5 h-2.5 text-[#ff6b1a]" />{s.name}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[10px] tracking-[0.4em] uppercase mb-4 text-[#ff6b1a]/80 font-medium">Experience</p>
            <div className="flex flex-col gap-3">
              {expList.map((exp, i) => (
                <div key={i} className="ap-skill border-l-2 border-[#ff6b1a]/30 pl-4 py-1">
                  <p className="text-white/80 text-[12px] font-semibold tracking-wide uppercase"><RichText text={exp.role} /></p>
                  <p className="text-white/40 text-[9px] tracking-widest uppercase mt-0.5">{exp.period}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

    </section>
  );
}