"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUp, ArrowUpRight, Mail } from "lucide-react";
import { CLOSING_STAGE } from "@/data/stages";
import { ParticleCanvas } from "./ParticleCanvas";
import { SmartSceneMedia } from "./SmartSceneMedia";

gsap.registerPlugin(ScrollTrigger);

interface ClosingSectionProps {
  videoSrc?: string;
  onBackToTop?: () => void;
}

export function ClosingSection({ videoSrc, onBackToTop }: ClosingSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const draggingRef = useRef(false);
  const lastPtrRef = useRef({ x: 0, y: 0 });
  const [rot, setRot] = useState({ x: 2, y: -6 });

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.from(".closing-reveal", {
        y: 34,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 75%",
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  const handleDragStart = (e: React.PointerEvent) => {
    draggingRef.current = true;
    lastPtrRef.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleDragMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastPtrRef.current.x;
    const dy = e.clientY - lastPtrRef.current.y;
    lastPtrRef.current = { x: e.clientX, y: e.clientY };
    setRot((prev) => ({
      x: Math.max(-24, Math.min(24, prev.x - dy * 0.25)),
      y: Math.max(-32, Math.min(32, prev.y + dx * 0.3)),
    }));
  };

  const handleDragEnd = () => {
    draggingRef.current = false;
  };

  const scrollToTop = () => {
    if (onBackToTop) onBackToTop();
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <section
      id="closing"
      ref={sectionRef}
      className="bg-dot-grid relative flex min-h-[100svh] w-full items-center overflow-hidden pb-20 pt-24 sm:py-24"
    >
      {/* Subtle ambient iridescent glow */}
      <div
        aria-hidden="true"
        className="animate-ambient-drift pointer-events-none absolute right-[8%] top-[18%] h-[50vh] w-[42vw] rounded-full bg-gradient-to-tr from-violet-500/20 via-pink-400/18 to-sky-400/22 blur-[110px]"
      />

      {/* Drifting sakura petals */}
      <ParticleCanvas variant="sakura" count={32} className="z-10 opacity-85" />

      {/* Two-column layout on laptop/desktop (lg+), spacious centered stack on mobile & tablet */}
      <div className="relative z-20 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-6 sm:px-10 lg:grid-cols-12 lg:gap-16 lg:px-14">
        {/* Left Column: Serif + Gradient Finale Headline & CTAs */}
        <div className="text-center lg:col-span-7 lg:text-left">
          <div className="closing-reveal mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.06] px-4 py-1.5 backdrop-blur-xl">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-pink-300" />
            <span className="text-[11px] font-medium tracking-wide text-white/90">
              Until the next horizon
            </span>
          </div>

          <h2
            className="closing-reveal font-serif-display font-medium leading-[0.98] tracking-tight text-white"
            style={{ fontSize: "clamp(2.5rem, 6vw, 5.2rem)" }}
          >
            Your next world is{" "}
            <span className="text-iridescent italic font-normal">
              waiting to be built.
            </span>
          </h2>

          <p className="closing-reveal mx-auto mt-5 max-w-lg text-[15px] leading-relaxed text-white/75 sm:text-[16px] lg:mx-0">
            {CLOSING_STAGE.shortDescription} {CLOSING_STAGE.fullStory}
          </p>

          {/* Dual Primary CTAs */}
          <div className="closing-reveal mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <a
              href="mailto:hello@siddharth.dev"
              data-cursor="Open"
              className="group inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#050914] shadow-[0_12px_36px_rgba(255,255,255,0.2)] transition-transform duration-300 hover:-translate-y-0.5"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Let&rsquo;s Connect</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>

            <button
              type="button"
              onClick={scrollToTop}
              data-cursor="Top"
              className="liquid-glass-pill group inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:-translate-y-0.5"
            >
              <span>Back to Top</span>
              <ArrowUp className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
            </button>
          </div>

          {/* Secondary social pills */}
          <div className="closing-reveal mt-5 flex flex-wrap items-center justify-center gap-2.5 lg:justify-start">
            <a
              href="https://github.com/siddharthkadbhane-pixel"
              target="_blank"
              rel="noreferrer"
              data-cursor="Open"
              className="liquid-glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-white/85"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
              </svg>
              <span>GitHub</span>
            </a>

            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              data-cursor="Open"
              className="liquid-glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-white/85"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37Z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
              <span>Instagram</span>
            </a>
          </div>

          <p className="closing-reveal font-mono-label mt-10 text-[10px] uppercase tracking-[0.22em] text-white/40">
            Crafted with Next.js · Tailwind · GSAP · Lenis — Siddharth
          </p>
        </div>

        {/* Right Column: Interactive Stage 09 Card */}
        <div
          className="closing-reveal flex flex-col items-center lg:col-span-5"
          style={{ perspective: "1200px" }}
        >
          <div
            onPointerDown={handleDragStart}
            onPointerMove={handleDragMove}
            onPointerUp={handleDragEnd}
            onPointerCancel={handleDragEnd}
            data-cursor="Drag"
            className="animate-card-sway relative w-full max-w-[320px] cursor-grab overflow-hidden rounded-[2rem] border border-white/30 bg-white/[0.06] p-2.5 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.75),0_0_50px_rgba(196,181,253,0.16)] backdrop-blur-2xl active:cursor-grabbing sm:max-w-[340px]"
            style={{
              transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
              transition: draggingRef.current
                ? "none"
                : "transform 0.35s cubic-bezier(0.22,1,0.36,1)",
              transformStyle: "preserve-3d",
            }}
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[1.5rem]">
              <SmartSceneMedia
                imageSrc={CLOSING_STAGE.image}
                videoSrc={videoSrc}
                alt={CLOSING_STAGE.alt}
                objectPosition="50% 18%"
                baseScale={1.16}
                transformOrigin="50% 20%"
                kenBurns="breathe"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#050914]/35 via-transparent to-white/15"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
