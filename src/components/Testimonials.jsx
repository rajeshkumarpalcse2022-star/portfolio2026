"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import RichText from "./RichText";

gsap.registerPlugin(ScrollTrigger);

const STAR_DOTS = [
  "radial-gradient(1.5px 1.5px at 8% 18%, rgba(255,255,255,.55), transparent)",
  "radial-gradient(1.5px 1.5px at 18% 72%, rgba(255,255,255,.4), transparent)",
  "radial-gradient(2px 2px at 32% 40%, rgba(255,255,255,.5), transparent)",
  "radial-gradient(1.5px 1.5px at 45% 12%, rgba(255,255,255,.35), transparent)",
  "radial-gradient(1.5px 1.5px at 58% 82%, rgba(255,255,255,.45), transparent)",
  "radial-gradient(2px 2px at 67% 30%, rgba(255,255,255,.5), transparent)",
  "radial-gradient(1.5px 1.5px at 78% 64%, rgba(255,255,255,.4), transparent)",
  "radial-gradient(1.5px 1.5px at 88% 22%, rgba(255,255,255,.55), transparent)",
  "radial-gradient(2px 2px at 94% 78%, rgba(255,255,255,.4), transparent)",
  "radial-gradient(1.5px 1.5px at 25% 90%, rgba(255,255,255,.35), transparent)",
  "radial-gradient(1.5px 1.5px at 52% 55%, rgba(255,255,255,.3), transparent)",
  "radial-gradient(1.5px 1.5px at 72% 8%, rgba(255,255,255,.45), transparent)",
  "radial-gradient(1.5px 1.5px at 12% 48%, rgba(255,255,255,.3), transparent)",
  "radial-gradient(2px 2px at 40% 68%, rgba(255,255,255,.4), transparent)",
  "radial-gradient(1.5px 1.5px at 84% 46%, rgba(255,255,255,.35), transparent)",
].join(", ");

const FALLBACK = [
  {
    author: "Ananya Sharma",
    role: "E-commerce Director",
    rating: 5,
    content:
      "Rajesh built our *Next.js storefront* and *Shopify backend* integration. Page load times dropped by *60%*, and our checkout conversion rate rose by *18%* in the first month. Incredibly structured communication and velocity.",
  },
  {
    author: "Rohan Verma",
    role: "Creative Director",
    rating: 5,
    content:
      "An absolute expert in *custom Liquid development* and *motion animations*. The custom *WebGL components* he built for our brand launch were breathtaking. Rajesh understands typography and *premium aesthetic pacing*.",
  },
  {
    author: "Priya Nair",
    role: "Product Lead",
    rating: 5,
    content:
      "Rajesh collaborated with our team on a complex *headless Shopify* project. His knowledge of React, Next.js, *page-state rendering*, and *API synchronization* was impeccable. Highly recommended!",
  },
];

export default function Testimonials() {
  const ref = useRef(null);
  const [items, setItems] = useState(FALLBACK);

  useEffect(() => {
    fetch("/api/reviews")
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setItems(
            list.map((rv) => ({
              author: rv.author || "Client",
              role: rv.role || rv.company || "",
              rating: Math.min(5, Math.max(1, Number(rv.rating) || 5)),
              content: rv.content || "",
            }))
          );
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

      tl.from(".tm-label", { y: 14, opacity: 0, duration: 0.4, ease: "power3.out" })
        .from(".tm-heading", { y: 26, opacity: 0, duration: 0.6, ease: "power3.out" }, 0.08)
        .from(".tm-row", { y: 24, opacity: 0, duration: 0.6, ease: "power3.out" }, 0.2);
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={ref}
      id="testimonials-section"
      className="relative w-full px-10 md:px-20 pt-24 md:pt-32 pb-24 md:pb-32 overflow-hidden"
    >
      {/* star field */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{ backgroundImage: STAR_DOTS }}
      />
      {/* warm orange glow — top right, like hero */}
      <div
        className="pointer-events-none absolute top-[-25vh] right-[-18vw] w-[65vw] h-[65vw] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255,107,26,0.14), rgba(255,107,26,0.04) 45%, transparent 70%)",
        }}
      />

      {/* header */}
      <div className="relative z-10">
        <p className="tm-label text-[10px] md:text-xs text-[#ff6b1a] tracking-[0.5em] uppercase font-bold mb-6">
          What <span className="text-white/40">•</span> Clients Say
        </p>
        <h2
          className="tm-heading font-black tracking-tighter text-white leading-none flex items-center gap-3 md:gap-5"
          style={{ fontSize: "clamp(2.25rem, 5.5vw, 4.5rem)" }}
        >
          Testimonials
          <span
            className="inline-block rounded-full bg-white shrink-0"
            style={{ width: "0.3em", height: "0.3em" }}
            aria-hidden="true"
          />
        </h2>
      </div>

      {/* marquee of review cards */}
      <div className="tm-row relative z-10 mt-12 md:mt-16 -mx-10 md:-mx-20 tm-marquee-wrap">
        <div className="tm-marquee">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className="tm-track"
              aria-hidden={copy === 1 ? "true" : undefined}
            >
              {items.map((rv, i) => (
                <article
                  key={`${copy}-${i}`}
                  className="tm-card rounded-3xl border border-white/10 bg-black/45 backdrop-blur-sm p-8 md:p-10 flex flex-col"
                >
                  <div className="flex gap-1.5 mb-5" aria-label={`${rv.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span
                        key={n}
                        className={`text-base leading-none ${
                          n <= rv.rating ? "text-[#ff6b1a]" : "text-white/15"
                        }`}
                        aria-hidden="true"
                      >
                        &#9733;
                      </span>
                    ))}
                  </div>

                  <blockquote
                    className="text-[15px] leading-[1.75] text-white/60 flex-1"
                    style={{ fontFamily: '"Times New Roman", Times, serif' }}
                  >
                    <RichText text={rv.content} />
                  </blockquote>

                  <footer className="mt-7">
                    <p className="text-white text-sm font-semibold">{rv.author}</p>
                    {rv.role && (
                      <p className="text-white/35 text-[11px] uppercase tracking-[0.25em] mt-1.5">
                        {rv.role}
                      </p>
                    )}
                  </footer>
                </article>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
