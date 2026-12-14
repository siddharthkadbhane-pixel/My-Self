"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { STORY_CHAPTERS } from "@/data/stages";
import { ParticleCanvas } from "./ParticleCanvas";
import { SmartSceneMedia } from "./SmartSceneMedia";

gsap.registerPlugin(ScrollTrigger);

interface StorySequenceProps {
  videoMap?: Record<number, string>;
}

export function StorySequence({ videoMap = {} }: StorySequenceProps) {
  const containerRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const total = STORY_CHAPTERS.length;

    const ctx = gsap.context(() => {
      const scenes = gsap.utils.toArray<HTMLElement>(".story-scene");

      scenes.forEach((scene, i) => {
        const media = scene.querySelector(".story-media");
        const masks = scene.querySelectorAll(".story-mask");
        const meta = scene.querySelector(".story-meta");

        if (i === 0) {
          gsap.set(scene, { autoAlpha: 1, zIndex: total - i });
          gsap.set(media, { scale: 1, xPercent: 0, yPercent: 0 });
          gsap.set(masks, { y: 0, opacity: 1, clipPath: "inset(0% 0% 0% 0%)" });
          if (meta) gsap.set(meta, { x: 0, opacity: 1 });
        } else {
          gsap.set(scene, { autoAlpha: 0, zIndex: total - i });
          gsap.set(media, {
            scale: 1.15,
            xPercent: i % 2 === 0 ? -1.5 : 1.5,
            yPercent: 1,
          });
          gsap.set(masks, {
            y: 42,
            opacity: 0,
            clipPath: "inset(100% 0% 0% 0%)",
          });
          if (meta) gsap.set(meta, { x: 24, opacity: 0 });
        }
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: `+=${total * 105}%`,
          pin: true,
          scrub: 1.15,
          anticipatePin: 1,
          onUpdate: (self) => {
            const idx = Math.min(total - 1, Math.floor(self.progress * total));
            setActiveIndex(idx);
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleY(${Math.max(
                0.04,
                self.progress
              )})`;
            }
          },
        },
      });

      scenes.forEach((scene, i) => {
        const media = scene.querySelector(".story-media");
        const masks = scene.querySelectorAll(".story-mask");
        const meta = scene.querySelector(".story-meta");
        const panDir = i % 2 === 0 ? 1.8 : -1.8;

        if (i > 0) {
          tl.to(
            scene,
            { autoAlpha: 1, duration: 0.45, ease: "power2.inOut" },
            i - 0.35
          );
          tl.fromTo(
            media,
            { scale: 1.15, xPercent: -panDir, yPercent: 1.2 },
            {
              scale: 1.0,
              xPercent: 0,
              yPercent: 0,
              duration: 0.55,
              ease: "power2.out",
            },
            i - 0.35
          );
          tl.fromTo(
            masks,
            { y: 42, opacity: 0, clipPath: "inset(100% 0% 0% 0%)" },
            {
              y: 0,
              opacity: 1,
              clipPath: "inset(0% 0% 0% 0%)",
              stagger: 0.08,
              duration: 0.4,
              ease: "power3.out",
            },
            i - 0.05
          );
          if (meta) {
            tl.fromTo(
              meta,
              { x: 24, opacity: 0 },
              { x: 0, opacity: 1, duration: 0.4, ease: "power3.out" },
              i
            );
          }
        }

        // Continuous forward camera fly-through zoom
        tl.to(
          media,
          {
            scale: 1.26,
            xPercent: panDir,
            yPercent: -1.3,
            duration: 0.9,
            ease: "none",
          },
          i + 0.1
        );

        if (i < total - 1) {
          tl.to(
            masks,
            {
              y: -30,
              opacity: 0,
              clipPath: "inset(0% 0% 100% 0%)",
              stagger: 0.04,
              duration: 0.25,
              ease: "power2.in",
            },
            i + 0.62
          );
          if (meta) {
            tl.to(
              meta,
              { x: 20, opacity: 0, duration: 0.25, ease: "power2.in" },
              i + 0.62
            );
          }
          tl.to(
            scene,
            { autoAlpha: 0, duration: 0.38, ease: "power2.inOut" },
            i + 0.72
          );
        }
      });

      // Tidalia signature exit: scale full-bleed viewport smoothly into a rounded framed card
      if (frameRef.current) {
        tl.to(
          frameRef.current,
          {
            scale: 0.9,
            borderRadius: "32px",
            duration: 0.55,
            ease: "power2.inOut",
          },
          total - 0.35
        );
      }
    }, container);

    return () => ctx.revert();
  }, []);

  const jumpToChapter = (index: number) => {
    const container = containerRef.current;
    if (!container) return;
    const total = STORY_CHAPTERS.length;
    const st = ScrollTrigger.getAll().find((s) => s.trigger === container);
    if (st) {
      const progress = (index + 0.22) / total;
      const targetY = st.start + (st.end - st.start) * progress;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  return (
    <section
      id="story-sequence"
      ref={containerRef}
      className="relative h-screen min-h-[640px] w-full overflow-hidden bg-[#050914]"
    >
      {/* Rounded-card exit wrapper (scales down at end of sequence just like Tidalia) */}
      <div
        ref={frameRef}
        className="relative h-full w-full overflow-hidden will-change-transform"
        style={{ borderRadius: "0px" }}
      >
        <ParticleCanvas variant="motes" count={30} className="z-30 opacity-80" />

        {STORY_CHAPTERS.map((chapter, idx) => {
          const sceneNum = idx + 2;
          return (
            <div
              key={chapter.id}
              className="story-scene absolute inset-0 h-full w-full overflow-hidden"
            >
              <div className="story-media h-full w-full will-change-transform">
                <SmartSceneMedia
                  imageSrc={chapter.image}
                  videoSrc={videoMap[sceneNum]}
                  alt={chapter.alt}
                  objectPosition="50% 22%"
                  kenBurns={idx % 2 === 0 ? "drift-left" : "drift-right"}
                />
              </div>

              <div
                aria-hidden="true"
                className="animate-ambient-drift pointer-events-none absolute right-[10%] top-[18%] h-[42vh] w-[42vw] rounded-full blur-3xl mix-blend-screen"
                style={{ background: chapter.accentGlow }}
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050914]/82 via-[#050914]/16 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050914]/52 via-transparent to-transparent"
              />

              {/* Left bottom narrative */}
              <div className="absolute bottom-10 left-6 right-6 z-20 max-w-lg sm:bottom-12 sm:left-10 md:bottom-14 md:left-14 md:right-auto">
                <div className="story-mask mb-3 inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/[0.08] px-3.5 py-1 backdrop-blur-xl">
                  <span className="font-mono-label text-[10px] font-medium uppercase tracking-[0.22em] text-white/95">
                    0{sceneNum} — {chapter.subtitle}
                  </span>
                </div>

                <h2
                  className="story-mask font-serif-display font-medium leading-[0.98] tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]"
                  style={{ fontSize: "clamp(2.4rem, 5vw, 4.4rem)" }}
                >
                  {chapter.title}
                </h2>

                <div className="story-mask animate-card-sway mt-4 rounded-2xl border border-white/25 bg-white/[0.08] p-4 shadow-[0_8px_32px_rgba(0,0,0,0.3)] backdrop-blur-2xl sm:p-5">
                  <p className="text-[14px] leading-relaxed text-white/92 text-shadow-soft sm:text-[15.5px]">
                    {chapter.shortDescription}
                  </p>
                </div>
              </div>

              {/* Right-aligned Tidalia-style glassmorphic metadata pills (MOOD / TEXTURE / TEMPO) */}
              {chapter.meta && (
                <div className="story-meta absolute bottom-14 right-16 z-20 hidden flex-col items-end gap-2.5 md:flex lg:right-20">
                  <div className="liquid-glass-pill flex items-center gap-3 rounded-full px-4 py-2">
                    <span className="font-mono-label text-[10px] uppercase tracking-[0.2em] text-white/60">
                      Mood
                    </span>
                    <span className="text-xs font-medium text-white">
                      {chapter.meta.mood}
                    </span>
                  </div>
                  <div className="liquid-glass-pill flex items-center gap-3 rounded-full px-4 py-2">
                    <span className="font-mono-label text-[10px] uppercase tracking-[0.2em] text-white/60">
                      Texture
                    </span>
                    <span className="text-xs font-medium text-white">
                      {chapter.meta.texture}
                    </span>
                  </div>
                  <div className="liquid-glass-pill flex items-center gap-3 rounded-full px-4 py-2">
                    <span className="font-mono-label text-[10px] uppercase tracking-[0.2em] text-white/60">
                      Tempo
                    </span>
                    <span className="font-mono-label text-xs font-medium text-sky-200">
                      {chapter.meta.tempo}
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Vertical scroll progress indicator */}
        <div
          aria-label="Story chapter progress"
          className="liquid-glass-pill absolute right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-3 rounded-full px-2.5 py-4 md:flex lg:right-6"
        >
          <span className="font-mono-label text-[10px] font-medium tracking-[0.14em] text-white">
            {String(activeIndex + 1).padStart(2, "0")}
          </span>

          <div className="relative flex flex-col items-center gap-2 py-1">
            <div className="pointer-events-none absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 overflow-hidden rounded-full bg-white/20">
              <div
                ref={progressBarRef}
                className="h-full w-full origin-top rounded-full bg-gradient-to-b from-violet-300 via-pink-300 to-sky-300"
                style={{ transform: "scaleY(0.05)" }}
              />
            </div>

            {STORY_CHAPTERS.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => jumpToChapter(idx)}
                data-cursor="View"
                aria-label={`Jump to chapter ${idx + 1}: ${ch.title}`}
                className={`relative z-10 rounded-full transition-all duration-300 ${
                  idx === activeIndex
                    ? "h-3 w-3 bg-white shadow-[0_0_12px_rgba(255,255,255,0.95)]"
                    : "h-2 w-2 bg-white/40 hover:bg-white/80"
                }`}
              />
            ))}
          </div>

          <span className="font-mono-label text-[10px] tracking-[0.14em] text-white/65">
            06
          </span>
        </div>
      </div>
    </section>
  );
}
