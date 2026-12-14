"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Compass, Code2, Palette, Headphones, Camera } from "lucide-react";
import { SUMMIT_STAGE, BONUS_CAMERA_STAGE } from "@/data/stages";
import { SmartSceneMedia } from "./SmartSceneMedia";

gsap.registerPlugin(ScrollTrigger);

const PILLARS = [
  {
    icon: Compass,
    title: "Nature & Exploration",
    desc: "Mountain ridges, coastal tracks, wildflower meadows, and open skies that reset focus and fuel curiosity.",
    tags: ["Mountains", "Trails", "Horizons"],
  },
  {
    icon: Code2,
    title: "Engineering & Web Craft",
    desc: "Building fast, fluid Next.js interfaces, interactive motion systems, and intelligent software with clean architecture.",
    tags: ["Next.js", "TypeScript", "GSAP"],
  },
  {
    icon: Palette,
    title: "Design & Visual Storytelling",
    desc: "Shaping atmosphere, typography, lighting, and scroll choreography so digital products feel alive and intentional.",
    tags: ["UI/UX", "Motion", "Composition"],
  },
  {
    icon: Headphones,
    title: "Music & Culture",
    desc: "Soundtracks for late-night builds, cinema framing, anime aesthetics, and the calm rhythm of deep creative work.",
    tags: ["Soundtracks", "Anime Art", "Focus"],
  },
];

interface SummitShowcaseProps {
  videoSrc?: string;
}

export function SummitShowcase({ videoSrc }: SummitShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.set(".summit-reveal", { y: 40, opacity: 0 });
      ScrollTrigger.batch(".summit-reveal", {
        start: "top 86%",
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.1,
            ease: "power3.out",
            clearProps: "transform",
          });
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="summit-showcase"
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden bg-[#f4f6fb] py-24 text-[#0c1222] sm:py-32"
    >
      {/* Subtle pastel iridescent radial washes (matching Tidalia's light Composer section) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-[48vh] w-[48vw] rounded-full bg-violet-200/50 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-10 h-[46vh] w-[46vw] rounded-full bg-sky-200/55 blur-[110px]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-10 lg:px-14">
        {/* Centered luminous light-surface editorial headline */}
        <div className="summit-reveal mx-auto mb-14 max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-900/10 bg-white/80 px-4 py-1.5 text-[11px] font-medium tracking-wide text-slate-600 shadow-sm backdrop-blur-md">
            What shapes my work
          </span>
          <h2
            className="font-serif-display mt-5 font-medium leading-[1.0] tracking-tight text-[#0b1120]"
            style={{ fontSize: "clamp(2.5rem, 5.6vw, 4.8rem)" }}
          >
            Built across code, design, and{" "}
            <span className="text-iridescent-deep italic font-normal">
              open skies.
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600">
            {SUMMIT_STAGE.shortDescription}
          </p>
        </div>

        {/* Elevated white/glassmorphic Bento Grid */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Summit Artwork Feature Card */}
          <div className="summit-reveal bento-sheen group relative overflow-hidden rounded-[2rem] border border-white bg-white/80 p-2.5 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.14)] backdrop-blur-xl lg:col-span-5">
            <div className="relative h-full min-h-[420px] w-full overflow-hidden rounded-[1.5rem]">
              <SmartSceneMedia
                imageSrc={SUMMIT_STAGE.image}
                videoSrc={videoSrc}
                alt={SUMMIT_STAGE.alt}
                objectPosition="50% 28%"
                kenBurns="breathe"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#050914]/78 via-transparent to-transparent"
              />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <span className="font-mono-label text-[10px] uppercase tracking-[0.2em] text-sky-200">
                  {SUMMIT_STAGE.subtitle}
                </span>
                <p className="mt-1.5 text-sm leading-relaxed text-white/90">
                  {SUMMIT_STAGE.fullStory}
                </p>
              </div>
            </div>
          </div>

          {/* 2×2 Pillars + Bonus Camera Field Note */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="summit-reveal bento-sheen group relative flex flex-col justify-between overflow-hidden rounded-[1.75rem] border border-slate-900/[0.07] bg-white/85 p-6 shadow-[0_18px_45px_-20px_rgba(15,23,42,0.12)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_56px_-18px_rgba(99,102,241,0.2)]"
                >
                  <div>
                    <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 via-pink-50 to-sky-100 text-slate-800 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {pillar.desc}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {pillar.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-slate-900/[0.08] bg-slate-100/90 px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Bonus Field Note (vintage camera in yellow meadow) */}
            <div className="summit-reveal bento-sheen group relative grid overflow-hidden rounded-[1.75rem] border border-slate-900/[0.07] bg-white/85 shadow-[0_18px_45px_-20px_rgba(15,23,42,0.12)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 sm:col-span-2 sm:grid-cols-12">
              <div className="flex flex-col justify-center p-6 sm:col-span-7">
                <div className="mb-2.5 inline-flex w-fit items-center gap-2 rounded-full bg-amber-100/90 px-3 py-1 text-amber-800">
                  <Camera className="h-3.5 w-3.5" />
                  <span className="text-[10.5px] font-medium uppercase tracking-[0.14em]">
                    Field Note · Visual Eye
                  </span>
                </div>
                <h3 className="font-serif-display text-2xl font-medium text-slate-900">
                  {BONUS_CAMERA_STAGE.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {BONUS_CAMERA_STAGE.shortDescription}
                </p>
              </div>
              <div className="relative h-52 overflow-hidden sm:col-span-5 sm:h-auto">
                <img
                  src={BONUS_CAMERA_STAGE.image}
                  alt={BONUS_CAMERA_STAGE.alt}
                  className="h-full w-full object-cover object-[50%_26%] transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
