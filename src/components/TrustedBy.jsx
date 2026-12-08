"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import RichText from "./RichText";

gsap.registerPlugin(ScrollTrigger);

const FALLBACK_LABEL = "Trusted By";
const FALLBACK_TEXT =
  "Partnering with *e-commerce startups*, *design studios*, and *tech teams* globally, including ***Scrapi***, ***The Local Printer***, ***OMPC Solution***, ***Sree Yalaxmi***, and ***CyberspaceWorks***.";
const FALLBACK_BRANDS = [
  { logo: "/brands/scrapi.png", name: "Scrapi", w: 495, h: 200, size: 36 },
  { logo: "/brands/localprinter.webp", name: "The Local Printer", w: 534, h: 200, size: 36 },
  { logo: "/brands/ompc.webp", name: "OMPC Solution", w: 568, h: 200, size: 36 },
  { logo: "/brands/sreeyalaxmi.webp", name: "Sree Yalaxmi", w: 189, h: 200, size: 48 },
  { logo: "/brands/cyberspaceworks.png", name: "CyberspaceWorks", w: 314, h: 200, size: 42 },
];

export default function TrustedBy() {
  const ref = useRef(null);
  const [content, setContent] = useState({
    label: FALLBACK_LABEL,
    text: FALLBACK_TEXT,
    brands: FALLBACK_BRANDS,
  });

  useEffect(() => {
    fetch("/api/trusted")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.brands) && d.brands.length > 0) {
          setContent({
            label: d.label || FALLBACK_LABEL,
            text: d.text || FALLBACK_TEXT,
            brands: d.brands.map((b) => ({
              logo: b.logo || "",
              name: b.name || "",
              url: b.url || "",
              w: 400,
              h: 200,
              size: 40,
            })),
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ref.current,
          start: "top 85%",
          toggleActions: "play none none none",
          once: true,
        },
      });

      tl.from(".tb-label", { y: 14, opacity: 0, duration: 0.4, ease: "power3.out" })
        .from(".tb-text", { y: 20, opacity: 0, duration: 0.5, ease: "power3.out" }, 0.08)
        .from(".tb-row", { y: 24, opacity: 0, duration: 0.6, ease: "power3.out" }, 0.16);
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="relative w-full px-10 md:px-24 pt-8 pb-24 md:pb-32 overflow-hidden">
      <div className="relative z-10 max-w-3xl">
        <p className="tb-label text-[10px] md:text-xs text-[#ff6b1a] tracking-[0.3em] uppercase font-bold mb-6">
          {content.label}
        </p>

        <p className="tb-text text-sm md:text-[15px] text-white/45 font-light leading-[1.8]">
          <RichText text={content.text} />
        </p>
      </div>

      <div className="tb-marquee-wrap tb-row relative z-10 mt-12 md:mt-16 -mx-10 md:-mx-24">
        <div className="tb-marquee" style={{ "--tb-row": "68px" }}>
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className="tb-track"
              aria-hidden={copy === 1 ? "true" : undefined}
            >
              {content.brands.map((b, i) => {
                const img = (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={b.logo}
                    alt={copy === 0 ? b.name : ""}
                    width={b.w}
                    height={b.h}
                    className="tb-logo"
                    style={{ "--tb-h": `${b.size}px` }}
                    loading="lazy"
                    draggable={false}
                  />
                );
                const item = (
                  <div key={`${b.logo}-${i}`} className="tb-item">
                    {img}
                  </div>
                );
                return b.url ? (
                  <a
                    key={`${b.logo}-${i}`}
                    href={b.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tb-item"
                  >
                    {img}
                  </a>
                ) : (
                  item
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
