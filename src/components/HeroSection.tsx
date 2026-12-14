"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown } from "lucide-react";
import { HERO_STAGE } from "@/data/stages";
import { ParticleCanvas } from "./ParticleCanvas";
import { SmartSceneMedia } from "./SmartSceneMedia";

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  videoSrc?: string;
  onExplore?: () => void;
}

export function HeroSection({ videoSrc, onExplore }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const nightLayerRef = useRef<HTMLDivElement>(null);
  const dayMaskRef = useRef<HTMLDivElement>(null);
  const glowRingRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-reveal", {
        y: 36,
        opacity: 0,
        duration: 1.1,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform",
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: 0.85,
        },
      });

      if (nightLayerRef.current) {
        tl.to(nightLayerRef.current, { scale: 1.22, yPercent: 4, ease: "none" }, 0);
      }
      if (dayMaskRef.current) {
        tl.to(dayMaskRef.current, { scale: 1.22, yPercent: 4, ease: "none" }, 0);
      }
      if (contentRef.current) {
        tl.to(contentRef.current, { yPercent: -24, opacity: 0, ease: "none" }, 0);
      }
    }, section);

    // Tidalia signature: lerp-smoothed 260px cursor-following Moonlight → Daylight spotlight mask
    const pos = { x: window.innerWidth * 0.52, y: window.innerHeight * 0.36 };
    const target = { x: pos.x, y: pos.y };
    let rafId = 0;

    const handlePointer = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
    };

    const tick = () => {
      pos.x += (target.x - pos.x) * 0.11;
      pos.y += (target.y - pos.y) * 0.11;

      if (dayMaskRef.current) {
        const mask = `radial-gradient(260px circle at ${pos.x}px ${pos.y}px, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 45%, rgba(0,0,0,0) 76%)`;
        dayMaskRef.current.style.webkitMaskImage = mask;
        dayMaskRef.current.style.maskImage = mask;
      }
      if (glowRingRef.current) {
        glowRingRef.current.style.background = `radial-gradient(300px circle at ${pos.x}px ${pos.y}px, rgba(255,255,255,0.14) 0%, rgba(196,181,253,0.12) 48%, rgba(255,255,255,0) 74%)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", handlePointer, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointer);
      ctx.revert();
    };
  }, []);

  const handleScrollDown = () => {
    if (onExplore) onExplore();
    else {
      document
        .getElementById("story-sequence")
        ?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative h-screen min-h-[640px] w-full overflow-hidden bg-[#050914]"
    >
      {/* BASE LAYER: Moonlit nocturnal blue graded version of Scene 1 */}
      <div
        ref={nightLayerRef}
        className="absolute inset-[-2%] will-change-transform"
      >
        <SmartSceneMedia
          imageSrc={HERO_STAGE.image}
          videoSrc={videoSrc}
          alt={HERO_STAGE.alt}
          objectPosition="50% 22%"
          kenBurns="breathe"
          mediaClassName="brightness-[0.52] contrast-[1.12] saturate-[0.88] hue-rotate-[-8deg]"
        />
      </div>

      {/* REVEAL LAYER: Vibrant sunlit daylight version revealed inside 260px cursor spotlight */}
      <div
        ref={dayMaskRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-[-2%] will-change-transform"
        style={{
          WebkitMaskImage:
            "radial-gradient(260px circle at 52% 36%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 45%, rgba(0,0,0,0) 76%)",
          maskImage:
            "radial-gradient(260px circle at 52% 36%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 45%, rgba(0,0,0,0) 76%)",
        }}
      >
        <img
          src={HERO_STAGE.image}
          alt=""
          className="animate-scene-breathe h-full w-full object-cover object-[50%_22%] brightness-[1.14] contrast-[1.06] saturate-[1.22]"
        />
      </div>

      {/* Soft iridescent spotlight halo */}
      <div
        ref={glowRingRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] mix-blend-screen"
      />

      {/* Soft editorial vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[6] bg-gradient-to-t from-[#050914]/82 via-[#050914]/14 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[6] bg-gradient-to-r from-[#050914]/56 via-transparent to-transparent"
      />

      {/* Drifting petals & light motes */}
      <ParticleCanvas variant="hero" count={42} className="z-10" />

      {/* Lower-left editorial serif + italic iridescent gradient typography */}
      <div
        ref={contentRef}
        className="absolute bottom-10 left-6 right-6 z-20 max-w-xl sm:bottom-12 sm:left-10 md:bottom-14 md:left-14 md:right-auto"
      >
        <div className="hero-reveal mb-4 inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/[0.08] px-4 py-1.5 backdrop-blur-xl">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-violet-300 shadow-[0_0_10px_rgba(196,181,253,0.95)]" />
          <span className="font-mono-label text-[10px] uppercase tracking-[0.22em] text-white/90 sm:text-[11px]">
            01 — {HERO_STAGE.subtitle}
          </span>
        </div>

        <h1
          className="hero-reveal font-serif-display font-medium leading-[0.92] tracking-tight text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.45)]"
          style={{ fontSize: "clamp(3.3rem, 7.8vw, 6.6rem)" }}
        >
          Siddharth
          <span className="text-iridescent mt-1 block text-[0.52em] font-normal italic tracking-normal">
            where code meets open skies.
          </span>
        </h1>

        <p className="hero-reveal mt-4 max-w-md text-[15px] leading-relaxed text-white/86 text-shadow-soft sm:text-[16px]">
          {HERO_STAGE.shortDescription} Move your cursor to unveil the daylight
          world beneath the night sky.
        </p>

        <div className="hero-reveal mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleScrollDown}
            data-cursor="Explore"
            className="group inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#050914] shadow-[0_12px_36px_rgba(255,255,255,0.22)] transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_42px_rgba(196,181,253,0.38)]"
          >
            <span>Scroll to Explore</span>
            <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
          </button>

          <span className="liquid-glass-pill font-mono-label inline-flex items-center rounded-full px-4 py-3 text-[10px] uppercase tracking-[0.18em] text-white/85">
            Move Cursor · Daylight Reveal
          </span>
        </div>
      </div>
    </section>
  );
}
