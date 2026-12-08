"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { FiArrowLeft, FiDownload, FiExternalLink, FiFileText } from "react-icons/fi";

export default function ResumeView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [frameReady, setFrameReady] = useState(false);

  useEffect(() => {
    fetch("/api/resume")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // PDF plugins don't always fire onLoad reliably — never trap the user on the spinner.
  useEffect(() => {
    const t = setTimeout(() => setFrameReady(true), 3000);
    return () => clearTimeout(t);
  }, []);

  const hasResume = !!data?.resume_url;

  return (
    <section className="relative min-h-dvh w-full px-5 md:px-10 pt-28 md:pt-36 pb-24 overflow-hidden">
      {/* ambient glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[70vw] h-[70vh] bg-[radial-gradient(ellipse_at_center,rgba(255,107,26,0.12),transparent_65%)] blur-2xl" />

      <div className="relative z-10 max-w-3xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-white/40 hover:text-white text-[10px] tracking-[0.4em] uppercase transition-colors duration-300 mb-8"
        >
          <FiArrowLeft size={12} />
          Back to home
        </Link>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <div>
            <p className="text-[10px] text-[#ff6b1a] tracking-[0.5em] uppercase mb-4 font-medium">
              Resume
            </p>
            <h1
              className="font-black tracking-tighter leading-[0.95] text-white"
              style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}
            >
              My <span className="ghost">Resume</span>
            </h1>
            {!loading && hasResume && data?.resume_filename && (
              <p className="mt-4 text-white/40 text-[10px] tracking-[0.3em] uppercase">
                {data.resume_filename}
              </p>
            )}
          </div>

          {hasResume && (
            <div className="flex flex-wrap gap-3">
              <a
                href="/api/resume/view?dl=1"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#ff6b1a] text-black text-xs font-bold uppercase tracking-widest rounded-full hover:bg-[#ff8c42] transition-colors duration-300"
              >
                <FiDownload size={14} />
                Download
              </a>
              <a
                href="/api/resume/view"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 border border-white/15 text-white/60 text-xs font-bold uppercase tracking-widest rounded-full hover:text-white hover:border-white/40 transition-colors duration-300"
              >
                <FiExternalLink size={14} />
                Open Full
              </a>
            </div>
          )}
        </div>

        {/* Body states */}
        {loading ? (
          <div className="rounded-[4px] border border-white/10 bg-white/[0.02] h-[60vh] md:h-[72vh] animate-pulse" />
        ) : !hasResume ? (
          <div className="border border-dashed border-white/10 rounded-2xl p-12 md:p-16 text-center bg-white/[0.02]">
            <FiFileText className="mx-auto text-white/20 mb-4" size={40} />
            <p className="text-white/50 text-sm mb-1">Resume coming soon</p>
            <p className="text-white/25 text-xs mb-6">It will appear here once uploaded.</p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 border border-[#ff6b1a]/30 text-[#ff6b1a] text-xs font-bold uppercase tracking-widest rounded-full hover:bg-[#ff6b1a] hover:text-black transition-colors duration-300"
            >
              Back to home
            </Link>
          </div>
        ) : (
          /* ── Framed resume ── */
          <div className="relative">
            {/* glow behind the frame */}
            <div className="pointer-events-none absolute -inset-8 bg-[radial-gradient(ellipse_at_center,rgba(255,107,26,0.14),transparent_70%)] blur-2xl" />

            <div className="relative rounded-[4px] p-3 md:p-4 bg-[linear-gradient(135deg,#3b2a14_0%,#16110a_45%,#241a0e_100%)] border border-[#ff6b1a]/25 shadow-[0_35px_90px_-25px_rgba(0,0,0,0.95)]">
              {/* inner bevel line */}
              <div className="pointer-events-none absolute inset-[6px] border border-[#ff6b1a]/15 rounded-[2px]" />

              {/* photo-frame corner ornaments */}
              <span className="pointer-events-none absolute left-[11px] top-[11px] w-6 h-6 border-l-2 border-t-2 border-[#ff6b1a]/70" />
              <span className="pointer-events-none absolute right-[11px] top-[11px] w-6 h-6 border-r-2 border-t-2 border-[#ff6b1a]/70" />
              <span className="pointer-events-none absolute left-[11px] bottom-[11px] w-6 h-6 border-l-2 border-b-2 border-[#ff6b1a]/70" />
              <span className="pointer-events-none absolute right-[11px] bottom-[11px] w-6 h-6 border-r-2 border-b-2 border-[#ff6b1a]/70" />

              {/* white mat + PDF */}
              <div className="bg-white p-2 md:p-2.5 rounded-[2px]">
                <div className="relative w-full h-[62vh] md:h-[72vh] bg-[#f5f5f5] overflow-hidden">
                  <iframe
                    src="/api/resume/view"
                    title="Resume"
                    className="absolute inset-0 w-full h-full border-0"
                    onLoad={() => setFrameReady(true)}
                  />
                  {!frameReady && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white">
                      <div className="w-8 h-8 border-2 border-[#ff6b1a] border-t-transparent rounded-full animate-spin" />
                      <p className="text-black/40 text-[10px] tracking-[0.3em] uppercase">
                        Loading resume…
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <p className="text-center text-white/25 text-[9px] tracking-[0.4em] uppercase mt-6">
              Scroll inside the frame to read · Use download button to save
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
