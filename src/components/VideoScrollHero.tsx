"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowUpRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface VideoScrollHeroProps {
  onExplore?: () => void;
  onJumpToWorlds?: () => void;
  onConnect?: () => void;
  onSceneChange?: (sceneIndex: number) => void;
  onVideoSync?: (inVideo: boolean, videoTime: number) => void;
}

interface StoryBeat {
  id: string;
  headline: string;
  description: string;
  start: number;
  end: number;
  details?: { k: string; v: string }[];
  cta?: boolean;
}

// Human, first-person story beats describing Siddharth — zero robotic numbered labels
const STORY_BEATS: StoryBeat[] = [
  {
    id: "intro-meadow",
    headline: "Curiosity starts with looking up.",
    description:
      "I'm Siddharth — a computer engineer who loves mixing logic with creativity. Most of my best ideas don't start at a desk; they start when I step outside, notice the sky, and wonder how to build something just as alive.",
    start: 0.0,
    end: 0.17,
  },
  {
    id: "stairs-roots",
    headline: "Showing up, one step at a time.",
    description:
      "Computer engineering taught me patience and structure. Whether it's untangling a tough bug or learning a new stack from scratch, I believe real progress comes from quiet daily consistency rather than shortcuts.",
    start: 0.17,
    end: 0.34,
    details: [
      { k: "Mindset", v: "Consistent" },
      { k: "Rooted In", v: "Computer Eng." },
    ],
  },
  {
    id: "cafe-craft",
    headline: "Turning blank pages into interfaces.",
    description:
      "Before I write code, I care about how something feels. Over iced coffee and a sketchbook, I obsess over spacing, rhythm, and small details so software feels warm, human, and effortless to use.",
    start: 0.34,
    end: 0.52,
    details: [
      { k: "Loves", v: "UI & Motion" },
      { k: "Fuel", v: "Iced Coffee" },
    ],
  },
  {
    id: "park-focus",
    headline: "Finding clarity in deep focus.",
    description:
      "Headphones on, distractions off. Good music shapes the pace of my work — slowing down rushed decisions and giving every interaction and transition its own natural breathing room.",
    start: 0.52,
    end: 0.68,
    details: [
      { k: "Flow", v: "Headphones On" },
      { k: "Energy", v: "Calm & Clear" },
    ],
  },
  {
    id: "coast-tracks",
    headline: "Always moving toward new horizons.",
    description:
      "I love open roads, coastal breezes, and projects that push me slightly past what I already know. Every new city, trail, and challenge widens how I think about design and engineering.",
    start: 0.68,
    end: 0.84,
  },
  {
    id: "summit-ready",
    headline: "Ready to build something memorable.",
    description:
      "From clean architecture to expressive scroll storytelling, I build digital experiences people actually remember. If you have an idea worth bringing to life, let's talk.",
    start: 0.84,
    end: 1.0,
    cta: true,
  },
];

export function VideoScrollHero({
  onExplore,
  onJumpToWorlds,
  onConnect,
  onSceneChange,
  onVideoSync,
}: VideoScrollHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const heroOverlayRef = useRef<HTMLDivElement>(null);
  const revealMaskRef = useRef<HTMLDivElement>(null);
  const progRailRef = useRef<HTMLDivElement>(null);
  const bgTransitionRef = useRef<HTMLDivElement>(null);

  const [cursorInside, setCursorInside] = useState(false);
  const [activeBeat, setActiveBeat] = useState(-1);
  const [videoReady, setVideoReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const targetTimeRef = useRef(0);
  const displayTimeRef = useRef(0);
  const durationRef = useRef(10);
  const lastSceneRef = useRef(-1);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    setReducedMotion(prefersReduced);
    if (prefersReduced) return;

    const section = sectionRef.current;
    const frame = frameRef.current;
    const video = videoRef.current;
    const heroOverlay = heroOverlayRef.current;
    const bgTransition = bgTransitionRef.current;
    if (!section || !frame || !video) return;

    const onLoadedMeta = () => {
      if (video.duration && isFinite(video.duration)) {
        durationRef.current = video.duration;
      }
      video.pause();
      video.currentTime = 0;
      setVideoReady(true);
      ScrollTrigger.refresh();
    };

    if (video.readyState >= 1) onLoadedMeta();
    else video.addEventListener("loadedmetadata", onLoadedMeta);

    // Lag-free single-RAF lerp seek loop (never queues overlapping seeks while video is decoding)
    let scrubRaf = 0;
    const updateVideoFrame = () => {
      const diff = targetTimeRef.current - displayTimeRef.current;
      if (Math.abs(diff) > 0.015) {
        displayTimeRef.current += diff * 0.16;
        if (
          !video.seeking &&
          video.readyState >= 2 &&
          Math.abs(video.currentTime - displayTimeRef.current) > 0.028
        ) {
          try {
            video.currentTime = Math.max(
              0,
              Math.min(durationRef.current - 0.02, displayTimeRef.current)
            );
          } catch {
            // ignore transient buffering seek
          }
        }
      }
      scrubRaf = requestAnimationFrame(updateVideoFrame);
    };
    scrubRaf = requestAnimationFrame(updateVideoFrame);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "+=520%",
        pin: true,
        scrub: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = self.progress;

          // Circular portal expansion (0% → 12%)
          const introP = Math.min(1, p / 0.12);
          const easedIntro = 1 - Math.pow(1 - introP, 3);
          const radius = easedIntro * 145;
          frame.style.clipPath = `circle(${radius}% at 50% ${62 - easedIntro * 12}%)`;

          if (heroOverlay) {
            heroOverlay.style.opacity = String(Math.max(0, 1 - introP * 1.45));
            heroOverlay.style.transform = `translate3d(0, ${-introP * 42}px, 0)`;
            heroOverlay.style.pointerEvents = introP > 0.65 ? "none" : "auto";
          }

          // Linear video scrub (12% → 88%)
          const videoP = Math.max(0, Math.min(1, (p - 0.12) / 0.76));
          targetTimeRef.current = videoP * durationRef.current;
          onVideoSync?.(p < 0.96, targetTimeRef.current);

          if (progRailRef.current) {
            progRailRef.current.style.transform = `scaleY(${Math.max(0.02, videoP)})`;
          }

          // Track active story beat and update soundscape smoothly
          let nextBeat = -1;
          if (p >= 0.1 && p <= 0.91) {
            nextBeat = STORY_BEATS.findIndex(
              (b) => videoP >= b.start && videoP <= b.end
            );
          }
          if (nextBeat !== lastSceneRef.current) {
            lastSceneRef.current = nextBeat;
            setActiveBeat(nextBeat);
            onSceneChange?.(nextBeat + 1); // 0 = hero night sky, 1..6 = story beats
          }

          // Rounded-card exit transition into light #f4f6fb section (88% → 100%)
          const exitP = Math.max(0, Math.min(1, (p - 0.88) / 0.12));
          const easedExit = exitP * exitP * (3 - 2 * exitP);
          const scale = 1 - easedExit * 0.2;
          const rounded = easedExit * 28;
          frame.style.transform = `translate3d(0, ${-easedExit * 24}px, 0) scale(${scale})`;
          frame.style.borderRadius = `${rounded}px`;
          frame.style.boxShadow =
            easedExit > 0.01
              ? `0 30px 70px -18px rgba(15, 23, 42, ${easedExit * 0.26})`
              : "none";

          if (bgTransition) {
            bgTransition.style.opacity = String(easedExit);
          }
        },
      });
    }, section);

    gsap.from(".intro-stagger", {
      y: 26,
      opacity: 0,
      duration: 0.95,
      stagger: 0.1,
      ease: "power3.out",
      clearProps: "transform",
    });

    return () => {
      cancelAnimationFrame(scrubRaf);
      video.removeEventListener("loadedmetadata", onLoadedMeta);
      ctx.revert();
    };
  }, [onSceneChange, onVideoSync]);

  // Soft 260px spotlight reveal on opening hero (desktop only)
  useEffect(() => {
    if (reducedMotion || window.innerWidth < 768) return;
    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const target = { x: pos.x, y: pos.y };
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
    };

    const tick = () => {
      pos.x += (target.x - pos.x) * 0.12;
      pos.y += (target.y - pos.y) * 0.12;
      if (revealMaskRef.current) {
        const mask = `radial-gradient(260px circle at ${pos.x}px ${pos.y}px, rgba(0,0,0,1) 0%, rgba(0,0,0,0.75) 48%, rgba(0,0,0,0) 76%)`;
        revealMaskRef.current.style.webkitMaskImage = mask;
        revealMaskRef.current.style.maskImage = mask;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [reducedMotion]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      onPointerEnter={() => setCursorInside(true)}
      onPointerLeave={() => setCursorInside(false)}
      className="relative h-screen min-h-[600px] w-full overflow-hidden bg-[#050914]"
    >
      {/* Seamless background transition to light section */}
      <div
        ref={bgTransitionRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-[#f4f6fb] opacity-0"
      />

      {/* Soft ambient glow behind opening hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[56%] z-[2] h-[42vh] w-[42vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-violet-500/16 via-pink-400/10 to-sky-400/16 blur-[100px]"
      />

      {/* Cursor-following daylight spotlight preview on opening hero */}
      {!reducedMotion && (
        <div
          ref={revealMaskRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[3] hidden transition-opacity duration-300 md:block ${
            cursorInside && activeBeat === -1 ? "opacity-100" : "opacity-0"
          }`}
          style={{
            WebkitMaskImage:
              "radial-gradient(260px circle at 50% 50%, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 76%)",
            maskImage:
              "radial-gradient(260px circle at 50% 50%, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 76%)",
          }}
        >
          <img
            src="/images/story-poster.jpg"
            alt=""
            className="h-full w-full object-cover object-center brightness-[1.06] contrast-[1.03] saturate-[1.15]"
          />
        </div>
      )}

      {/* Pinned scroll-scrubbed video stage */}
      <div
        ref={frameRef}
        className="absolute inset-0 z-[10] h-full w-full overflow-hidden will-change-transform"
        style={{
          clipPath: reducedMotion
            ? "circle(150% at 50% 50%)"
            : "circle(0% at 50% 62%)",
        }}
      >
        <video
          ref={videoRef}
          src="/videos/story.mp4"
          poster="/images/story-poster.jpg"
          muted
          playsInline
          preload="auto"
          className="h-full w-full object-cover object-center"
        />

        {!videoReady && (
          <img
            src="/images/story-poster.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          />
        )}

        {/* Restrained bottom gradient for crisp text readability without darkening the anime sky */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050914]/76 via-[#050914]/15 to-transparent"
        />

        {/* Synchronized personal story descriptions (NO numbered chapter prefixes!) */}
        {STORY_BEATS.map((beat, idx) => {
          const isActive = idx === activeBeat;
          return (
            <div
              key={beat.id}
              aria-hidden={!isActive}
              className={`pointer-events-none absolute inset-0 z-20 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isActive
                  ? "translate-y-0 opacity-100"
                  : "translate-y-4 opacity-0"
              }`}
            >
              {/* Bottom-left warm personal storytelling card */}
              <div className="absolute bottom-14 left-5 right-5 max-w-lg sm:bottom-12 sm:left-10 md:bottom-12 md:left-12 md:right-auto">
                <div className="rounded-2xl border border-white/25 bg-[#050914]/38 p-5 shadow-xl backdrop-blur-md sm:p-6">
                  <h2
                    className="font-serif-display font-medium leading-[1.04] tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.4)]"
                    style={{ fontSize: "clamp(1.65rem, 3.3vw, 2.75rem)" }}
                  >
                    {beat.headline}
                  </h2>

                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-white/90 sm:text-[15px]">
                    {beat.description}
                  </p>

                  {beat.cta && (
                    <div className="pointer-events-auto mt-5 flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={onConnect}
                        className="group inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#050914] shadow-lg transition-transform duration-200 hover:-translate-y-0.5"
                      >
                        <span>Let&rsquo;s Connect</span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </button>
                      <button
                        type="button"
                        onClick={onJumpToWorlds}
                        className="liquid-glass-pill rounded-full px-5 py-2.5 text-xs font-medium text-white"
                      >
                        Explore Gallery
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Clean right-side subtle personal tags (desktop only) */}
              {beat.details && (
                <div className="absolute bottom-12 right-14 hidden flex-col items-end gap-2 md:flex">
                  {beat.details.map((d) => (
                    <div
                      key={d.k}
                      className="flex items-center gap-2.5 rounded-full border border-white/25 bg-[#050914]/35 px-4 py-1.5 backdrop-blur-md"
                    >
                      <span className="font-mono-label text-[10px] uppercase tracking-[0.16em] text-white/65">
                        {d.k}
                      </span>
                      <span className="text-xs font-medium text-white">
                        {d.v}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {/* Minimal right-edge progress rail */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute right-5 top-1/2 z-30 hidden h-28 w-[2px] -translate-y-1/2 overflow-hidden rounded-full bg-white/25 transition-opacity duration-500 md:block ${
            activeBeat >= 0 ? "opacity-100" : "opacity-0"
          }`}
        >
          <div
            ref={progRailRef}
            className="h-full w-full origin-top rounded-full bg-white"
            style={{ transform: "scaleY(0.02)" }}
          />
        </div>
      </div>

      {/* Opening Hero Overlay */}
      <div
        ref={heroOverlayRef}
        className="relative z-20 flex h-full w-full flex-col items-center justify-center px-6 pt-12 text-center will-change-transform"
      >
        <div className="intro-stagger mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-4 py-1.5 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-violet-300" />
          <span className="text-[11px] font-medium tracking-wide text-white/85">
            Computer Engineer · Developer · Explorer
          </span>
        </div>

        <h1
          className="intro-stagger font-serif-display font-medium leading-[0.9] tracking-tight text-white"
          style={{ fontSize: "clamp(3.6rem, 11vw, 8.8rem)" }}
        >
          Siddharth
        </h1>

        <p className="intro-stagger text-iridescent font-serif-display mt-2 text-2xl italic sm:text-3xl md:text-4xl">
          building things that feel alive.
        </p>

        <p className="intro-stagger mt-5 max-w-md text-sm leading-relaxed text-white/75 sm:text-[15.5px]">
          I enjoy turning thoughtful ideas into fast, expressive web
          experiences — inspired equally by clean engineering and open skies.
        </p>

        <button
          type="button"
          onClick={onExplore}
          className="intro-stagger liquid-glass-pill group mt-9 inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white"
        >
          <span>Scroll to Explore</span>
          <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
        </button>
      </div>
    </section>
  );
}
