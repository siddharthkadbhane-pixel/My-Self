"use client";

import { useCallback, useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Navbar } from "./Navbar";
import { CustomCursor } from "./CustomCursor";
import { AmbientAudio, SyncAudioState } from "./AmbientAudio";
import { VideoScrollHero } from "./VideoScrollHero";
import { SummitShowcase } from "./SummitShowcase";
import { ProjectsSection } from "./ProjectsSection";
import { Carousel3D } from "./Carousel3D";
import { ClosingSection } from "./ClosingSection";

gsap.registerPlugin(ScrollTrigger);

interface PortfolioExperienceProps {
  videoMap?: Record<number, string>;
}

export function PortfolioExperience({ videoMap = {} }: PortfolioExperienceProps) {
  const lenisRef = useRef<Lenis | null>(null);
  const audioStateRef = useRef<SyncAudioState>({
    inVideo: true,
    videoTime: 0,
    section: "video",
  });

  const handleVideoSync = useCallback((inVideo: boolean, videoTime: number) => {
    audioStateRef.current.inVideo = inVideo;
    audioStateRef.current.videoTime = videoTime;
    if (inVideo) {
      audioStateRef.current.section = "video";
    }
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Always start at the very top of the hero/video on page refresh
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);

    const lenis = new Lenis({
      duration: prefersReduced ? 0.35 : 0.95,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !prefersReduced,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.0,
      syncTouch: false,
    });

    lenisRef.current = lenis;
    lenis.scrollTo(0, { immediate: true });
    lenis.on("scroll", ScrollTrigger.update);

    // Pause/resume Lenis cleanly whenever a modal opens or closes
    const onModalLock = (e: Event) => {
      const locked = Boolean((e as CustomEvent<boolean>).detail);
      if (locked) {
        lenis.stop();
        document.body.style.overflow = "hidden";
      } else {
        document.body.style.overflow = "";
        lenis.start();
      }
    };
    window.addEventListener("modal-scroll-lock", onModalLock);

    const tickerCb = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tickerCb);
    gsap.ticker.lagSmoothing(0);

    // Track which section below the video is active so ambient audio adapts smoothly down -> up too
    const updateActiveSection = () => {
      const mid = window.innerHeight * 0.45;
      const closing = document.getElementById("closing");
      const gallery = document.getElementById("worlds-carousel");
      const projects = document.getElementById("projects");
      const pillars = document.getElementById("summit-showcase");

      if (closing && closing.getBoundingClientRect().top <= mid) {
        audioStateRef.current.inVideo = false;
        audioStateRef.current.section = "closing";
      } else if (gallery && gallery.getBoundingClientRect().top <= mid) {
        audioStateRef.current.inVideo = false;
        audioStateRef.current.section = "gallery";
      } else if (projects && projects.getBoundingClientRect().top <= mid) {
        audioStateRef.current.inVideo = false;
        audioStateRef.current.section = "projects";
      } else if (pillars && pillars.getBoundingClientRect().top <= mid) {
        audioStateRef.current.inVideo = false;
        audioStateRef.current.section = "pillars";
      } else {
        audioStateRef.current.inVideo = true;
        audioStateRef.current.section = "video";
      }
    };

    window.addEventListener("scroll", updateActiveSection, { passive: true });
    updateActiveSection();

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 350);

    return () => {
      window.removeEventListener("modal-scroll-lock", onModalLock);
      window.removeEventListener("scroll", updateActiveSection);
      window.clearTimeout(refreshTimer);
      gsap.ticker.remove(tickerCb);
      document.body.style.overflow = "";
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToTarget = (selector: string | number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(selector, { duration: 1.35 });
    } else if (typeof selector === "number") {
      window.scrollTo({ top: selector, behavior: "smooth" });
    } else {
      document.querySelector(selector)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <main className="relative min-h-screen w-full overflow-x-clip bg-[#050914]">
      <Navbar onNavigate={scrollToTarget} />
      <CustomCursor />
      <AmbientAudio audioStateRef={audioStateRef} />

      <VideoScrollHero
        onExplore={() => scrollToTarget(window.innerHeight * 1.15)}
        onJumpToWorlds={() => scrollToTarget("#worlds-carousel")}
        onConnect={() => scrollToTarget("#closing")}
        onVideoSync={handleVideoSync}
      />

      <SummitShowcase videoSrc={videoMap[8]} />

      <ProjectsSection />

      <Carousel3D />

      <ClosingSection
        videoSrc={videoMap[9]}
        onBackToTop={() => scrollToTarget(0)}
      />
    </main>
  );
}
