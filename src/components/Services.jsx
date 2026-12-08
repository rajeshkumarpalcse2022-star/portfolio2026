"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import RichText from "./RichText";

gsap.registerPlugin(ScrollTrigger);

const FALLBACK_LABEL = "What I Do";
const FALLBACK_HEADING = "Services.";
const FALLBACK_SERVICES = [
  {
    title: "Shopify & Ecommerce",
    text: "I build *fast* Shopify stores and ecommerce websites that are simple to use and ready to grow.",
    focus: "Shopify setup, product pages, theme customization, store improvements",
    tags: ["Shopify", "Ecommerce", "Theme", "Conversion"],
  },
  {
    title: "Next.js Websites",
    text: "I create *modern* Next.js websites with strong performance, clean pages, and smooth interactions.",
    focus: "Business sites, landing pages, CMS work, API integrations",
    tags: ["Next.js", "React", "Performance", "SEO"],
  },
  {
    title: "UI/UX Design",
    text: "I design *clear* interfaces that look good and help users move through your site without confusion.",
    focus: "Wireframes, mockups, design systems, responsive layouts",
    tags: ["Figma", "UI/UX", "Design", "Layout"],
  },
  {
    title: "Video & Design",
    text: "I create *cinematic edits*, motion graphics, posters, and visual content that make brands stand out.",
    focus: "Trailers, reels, motion graphics, thumbnails, social creatives",
    tags: ["Editing", "Motion", "Reels", "Poster"],
  },
];

function Copy({ service }) {
  return (
    <div className="svc-copy max-w-2xl">
      <p className="text-sm md:text-[15px] text-white/50 font-light leading-[1.75]">
        <RichText text={service.text || service.description || ""} />
      </p>

      {(service.focus || service.features?.[0]) && (
        <p className="mt-4 flex items-start gap-3 text-[12px] md:text-[13px] text-white/40 leading-relaxed">
          <span aria-hidden="true" className="mt-[9px] h-px w-4 shrink-0 bg-[#ff6b1a]" />
          <span>
            <span className="text-white/55 font-medium">Focus:</span> {service.focus || service.features?.[0]}
          </span>
        </p>
      )}

      {service.tags?.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {service.tags.map((t) => (
            <span
              key={t}
              className="border border-white/12 rounded-md px-3 py-1.5 text-[9px] md:text-[10px] tracking-[0.18em] uppercase text-white/40 transition-colors duration-300 hover:border-white/30 hover:text-white/70"
            >
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Services() {
  const ref = useRef(null);
  const [services, setServices] = useState(FALLBACK_SERVICES);

  useEffect(() => {
    fetch("/api/services")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d) && d.length > 0) {
          setServices(d.map((s) => ({
            title: s.title,
            text: s.text || s.description || "",
            focus: s.focus || s.features?.[0] || "",
            tags: Array.isArray(s.tags) ? s.tags : [],
          })));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ref.current,
          start: "top 80%",
          toggleActions: "play none none none",
          once: true,
        },
      });

      tl.from(".svc-label", { y: 14, opacity: 0, duration: 0.4, ease: "power3.out" })
        .from(".svc-h", { y: 40, opacity: 0, duration: 0.6, ease: "power4.out" }, 0.06)
        .from(".svc-rule", { scaleX: 0, transformOrigin: "left center", duration: 0.7, ease: "power3.out" }, 0.14)
        .from(".svc-row", { y: 30, opacity: 0, stagger: 0.1, duration: 0.5, ease: "power3.out" }, 0.2);

      const rows = gsap.utils.toArray(".svc-row");
      const updateActive = () => {
        const mid = window.innerHeight / 2;
        let best = null;
        let bestDist = Infinity;
        rows.forEach((row) => {
          const box = row.getBoundingClientRect();
          const dist = Math.abs(box.top + box.height / 2 - mid);
          if (dist < bestDist) {
            bestDist = dist;
            best = row;
          }
        });
        const on = bestDist < window.innerHeight * 0.55;
        rows.forEach((row) => row.classList.toggle("svc-active", on && row === best));
      };

      ScrollTrigger.create({ start: 0, end: "max", onUpdate: updateActive, onRefresh: updateActive });
      updateActive();

      setTimeout(() => ScrollTrigger.refresh(), 300);
    }, ref);
    return () => ctx.revert();
  }, [services]);

  return (
    <section
      ref={ref}
      id="services-section"
      className="relative w-full px-10 md:px-24 pt-24 pb-24 md:pt-32 md:pb-32 overflow-hidden"
    >
      <p className="svc-label text-[10px] md:text-xs text-[#ff6b1a] tracking-[0.5em] uppercase mb-6 font-medium">
        {FALLBACK_LABEL}
      </p>

      <h2
        className="svc-h font-black tracking-tighter leading-none text-white"
        style={{ fontSize: "clamp(3rem, 9vw, 7.5rem)" }}
      >
        {FALLBACK_HEADING}
      </h2>

      <div className="svc-rule border-t border-white/12 mt-10 md:mt-14" />

      <div className="mt-2 md:mt-4">
        {services.map((s, i) => {
          const flip = i % 2 === 1;
          const num = String(i + 1).padStart(2, "0");

          const title = (
            <div
              className={`svc-title-wrap flex items-end gap-4 md:gap-6 ${
                flip ? "order-first md:order-none md:justify-end text-right" : ""
              }`}
            >
              {flip ? null : <span className="svc-num">{num}</span>}
              <h3
                className="svc-title font-black uppercase tracking-tight leading-[0.95]"
                style={{ fontSize: "clamp(1.6rem, 4.2vw, 3.25rem)" }}
              >
                {s.title}
              </h3>
              {flip ? <span className="svc-num">{num}</span> : null}
            </div>
          );

          const copy = (
            <div className={flip ? "" : "md:pl-0"}>
              <Copy service={s} />
            </div>
          );

          return (
            <div
              key={s.title + i}
              className="svc-row group grid md:grid-cols-2 gap-6 md:gap-14 items-center py-10 md:py-14 border-b border-white/10"
            >
              {flip ? (
                <>
                  {copy}
                  {title}
                </>
              ) : (
                <>
                  {title}
                  {copy}
                </>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
