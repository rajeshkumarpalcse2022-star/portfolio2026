"use client";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { FiX } from "react-icons/fi";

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

const labelCls = "block text-[10px] tracking-[0.25em] uppercase font-bold text-white/45 mb-2";
const inputCls =
  "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white text-sm placeholder-white/25 focus:outline-none focus:border-[#ff6b1a]/60 transition-colors";

export default function ReviewPopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const closeModal = () => {
    setOpen(false);
    setStatus("idle");
    setError("");
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        setStatus("idle");
        setError("");
      }
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const submit = async (e) => {
    e.preventDefault();
    setStatus("loading");
    setError("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author: name.trim(), content: content.trim(), rating }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to submit review");
      setStatus("success");
      setTimeout(() => {
        closeModal();
        setName("");
        setContent("");
        setRating(5);
      }, 3000);
    } catch (err) {
      setStatus("error");
      setError(err.message || "Network error — try again.");
    }
  };

  if (pathname?.startsWith("/admin")) return null;

  const shown = hover || rating;

  return (
    <>
      {/* floating review button */}
      <div className="fixed bottom-5 right-5 z-50 review-pill">
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2.5 bg-black/70 backdrop-blur-md border border-white/15 rounded-full pl-4 pr-5 py-2.5 text-white text-sm font-medium hover:border-[#ff6b1a]/60 hover:text-white transition-all duration-300 shadow-2xl"
        >
          <span className="relative flex items-center justify-center w-4 h-4">
            <span className="review-signal absolute inset-0 rounded-full bg-[#ffb800]/50" aria-hidden="true" />
            <span className="relative text-[#ffb800] text-base leading-none">&#9733;</span>
          </span>
          Review
        </button>
      </div>

      {/* full-screen hero-style review overlay */}
      {open && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto animate-[fadeIn_0.35s_ease]"
          style={{ background: "#080808" }}
        >
          {/* star field */}
          <div
            className="pointer-events-none fixed inset-0 opacity-70"
            style={{ backgroundImage: STAR_DOTS }}
          />
          {/* warm orange glow — top right, like hero */}
          <div
            className="pointer-events-none fixed top-[-30vh] right-[-20vw] w-[70vw] h-[70vw] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(255,107,26,0.16), rgba(255,107,26,0.05) 45%, transparent 70%)",
            }}
          />

          {/* close */}
          <button
            onClick={closeModal}
            aria-label="Close"
            className="fixed top-6 right-6 z-10 text-white/40 hover:text-white transition-colors"
          >
            <FiX size={26} />
          </button>

          <div className="relative z-10 min-h-screen flex flex-col justify-center px-10 md:px-24 py-28">
            <div className="flex flex-col lg:flex-row lg:items-center gap-14 lg:gap-20 max-w-6xl">
              {/* LEFT — hero-style heading */}
              <div className="flex-1 min-w-0">
                <p className="text-[10px] md:text-xs text-[#ff6b1a] tracking-[0.2em] uppercase font-bold mb-6">
                  Client Feedback
                </p>
                <h1
                  className="font-black tracking-tighter leading-[0.75] mb-8"
                  style={{ fontSize: "clamp(3rem, 10vw, 8rem)" }}
                >
                  <span
                    className="ghost block"
                    style={{ WebkitTextStroke: "1.5px rgba(255,255,255,0.45)" }}
                  >
                    Leave a
                  </span>
                  <span className="block text-white -mt-1 md:-mt-3">review.</span>
                </h1>
                <p className="text-white/40 text-sm md:text-base leading-relaxed max-w-md">
                  Quick feedback on working with Rajesh — takes less than a minute and
                  helps me a lot.
                </p>
              </div>

              {/* RIGHT — form, hero right-column style */}
              <div className="w-full lg:w-[420px] shrink-0">
                {status === "success" ? (
                  <div className="border border-white/10 rounded-2xl p-8 bg-white/5">
                    <p className="text-[#ff6b1a] text-[10px] tracking-[0.25em] uppercase font-bold mb-3">
                      Thank you
                    </p>
                    <p className="text-white text-2xl font-black tracking-tight mb-2">
                      Review submitted!
                    </p>
                    <p className="text-white/40 text-sm leading-relaxed">
                      It will appear on the site once approved.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={submit} className="space-y-5">
                    <div className="flex items-center justify-between pb-1">
                      <span className="text-[10px] tracking-[0.25em] uppercase font-bold text-white/45">
                        Rating
                      </span>
                      <div className="flex gap-2" onMouseLeave={() => setHover(0)}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            aria-label={`${n} star${n > 1 ? "s" : ""}`}
                            onMouseEnter={() => setHover(n)}
                            onClick={() => setRating(n)}
                            className={`text-2xl leading-none transition-all duration-150 ${
                              n <= shown
                                ? "text-[#ffb800] scale-110"
                                : "text-white/20 hover:text-[#ffb800]/50"
                            }`}
                          >
                            &#9733;
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className={labelCls} htmlFor="rv-name">
                        Name *
                      </label>
                      <input
                        id="rv-name"
                        required
                        maxLength={100}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className={inputCls}
                      />
                    </div>

                    <div>
                      <label className={labelCls} htmlFor="rv-content">
                        Review *
                      </label>
                      <textarea
                        id="rv-content"
                        required
                        maxLength={1000}
                        rows={4}
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Write your review here..."
                        className={`${inputCls} resize-none`}
                      />
                    </div>

                    {status === "error" && <p className="text-red-400 text-xs">{error}</p>}

                    <button
                      type="submit"
                      disabled={status === "loading"}
                      className="w-full bg-[#ff6b1a] text-black font-bold py-4 rounded-full text-xs uppercase tracking-[0.2em] hover:bg-[#ff8c42] transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {status === "loading" ? "Submitting…" : "Submit review"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
