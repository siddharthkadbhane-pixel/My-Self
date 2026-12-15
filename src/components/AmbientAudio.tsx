"use client";

import { useEffect, useRef } from "react";

export interface SyncAudioState {
  inVideo: boolean;
  videoTime: number;
  section: "video" | "pillars" | "projects" | "gallery" | "closing";
}

interface AmbientAudioProps {
  audioStateRef: React.MutableRefObject<SyncAudioState>;
}

// Gentle calm soundscape warmth profiles for sections below the video
const SECTION_EQ: Record<
  Exclude<SyncAudioState["section"], "video">,
  { cutoff: number; volume: number }
> = {
  pillars: { cutoff: 2600, volume: 0.16 },
  projects: { cutoff: 2200, volume: 0.14 },
  gallery: { cutoff: 1650, volume: 0.15 },
  closing: { cutoff: 1350, volume: 0.13 },
};

/**
 * Headless (no corner capsule!) default-ON audio controller:
 * - Unlocks cleanly on first user interaction (browser autoplay policy).
 * - Inside video (scrolling UP -> DOWN): plays video-sync.mp3 smoothly in sync.
 * - Stopped / reverse / EOF: fades video audio cleanly to silence.
 * - Below video (Pillars, Projects, Gallery, Closing): fades in a gentle, low-volume
 *   nature atmosphere (ambient.mp3) tailored to each section's mood.
 */
export function AmbientAudio({ audioStateRef }: AmbientAudioProps) {
  const ctxRef = useRef<AudioContext | null>(null);
  const syncElRef = useRef<HTMLAudioElement | null>(null);
  const syncGainRef = useRef<GainNode | null>(null);
  const ambElRef = useRef<HTMLAudioElement | null>(null);
  const ambFilterRef = useRef<BiquadFilterNode | null>(null);
  const ambGainRef = useRef<GainNode | null>(null);

  const unlockedRef = useRef(false);
  const syncAudibleRef = useRef(false);
  const ambSectionRef = useRef<string>("none");
  const lastScrollYRef = useRef(0);
  const lastDownAtRef = useRef(0);
  const scrollDirRef = useRef<1 | -1>(1);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const unlock = async () => {
      if (unlockedRef.current) return;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const syncEl = new Audio("/music/video-sync.mp3");
      syncEl.preload = "auto";
      syncEl.crossOrigin = "anonymous";
      const syncSrc = ctx.createMediaElementSource(syncEl);
      const syncGain = ctx.createGain();
      syncGain.gain.value = 0.0001;
      syncSrc.connect(syncGain);
      syncGain.connect(ctx.destination);

      const ambEl = new Audio("/music/ambient.mp3");
      ambEl.loop = true;
      ambEl.preload = "auto";
      ambEl.crossOrigin = "anonymous";
      const ambSrc = ctx.createMediaElementSource(ambEl);
      const ambFilter = ctx.createBiquadFilter();
      ambFilter.type = "lowpass";
      ambFilter.frequency.value = 2200;
      ambFilter.Q.value = 0.4;
      const ambGain = ctx.createGain();
      ambGain.gain.value = 0.0001;
      ambSrc.connect(ambFilter);
      ambFilter.connect(ambGain);
      ambGain.connect(ctx.destination);

      ctxRef.current = ctx;
      syncElRef.current = syncEl;
      syncGainRef.current = syncGain;
      ambElRef.current = ambEl;
      ambFilterRef.current = ambFilter;
      ambGainRef.current = ambGain;
      unlockedRef.current = true;

      if (ctx.state === "suspended") {
        await ctx.resume().catch(() => {});
      }
    };

    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastScrollYRef.current;
      if (Math.abs(dy) > 0.8) {
        if (dy > 0) {
          scrollDirRef.current = 1;
          lastDownAtRef.current = performance.now();
        } else {
          scrollDirRef.current = -1;
        }
        lastScrollYRef.current = y;
      }
    };

    const events = ["pointerdown", "keydown", "touchstart", "wheel"] as const;
    events.forEach((ev) =>
      window.addEventListener(ev, unlock, { passive: true, once: true })
    );
    window.addEventListener("scroll", onScroll, { passive: true });

    let rafId = 0;
    let lastSeekAt = 0;

    const loop = () => {
      if (
        unlockedRef.current &&
        ctxRef.current &&
        syncElRef.current &&
        syncGainRef.current &&
        ambElRef.current &&
        ambFilterRef.current &&
        ambGainRef.current
      ) {
        const ctx = ctxRef.current;
        if (ctx.state === "running") {
          const now = ctx.currentTime;
          const st = audioStateRef.current;
          const syncEl = syncElRef.current;
          const ambEl = ambElRef.current;
          const dur = Number.isFinite(syncEl.duration) ? syncEl.duration : 9.9;
          const nearEnd = st.videoTime >= dur - 0.35;
          const movingDown =
            scrollDirRef.current === 1 &&
            performance.now() - lastDownAtRef.current < 340;

          const shouldPlaySync = st.inVideo && movingDown && !nearEnd;

          // Video sync channel (state-change-only linear ramp = zero zipper noise)
          if (shouldPlaySync !== syncAudibleRef.current) {
            syncAudibleRef.current = shouldPlaySync;
            const g = syncGainRef.current.gain;
            g.cancelScheduledValues(now);
            g.setValueAtTime(g.value, now);

            if (shouldPlaySync) {
              const targetT = Math.max(0, Math.min(dur - 0.4, st.videoTime));
              if (
                Math.abs(syncEl.currentTime - targetT) > 0.7 &&
                performance.now() - lastSeekAt > 600
              ) {
                try {
                  syncEl.currentTime = targetT;
                  lastSeekAt = performance.now();
                } catch {
                  // ignore buffering seek
                }
              }
              if (syncEl.paused) syncEl.play().catch(() => {});
              g.linearRampToValueAtTime(0.62, now + 0.14);
            } else {
              g.linearRampToValueAtTime(0.0001, now + 0.22);
            }
          }

          if (
            !shouldPlaySync &&
            !syncEl.paused &&
            syncGainRef.current.gain.value <= 0.002 &&
            performance.now() - lastDownAtRef.current > 900
          ) {
            syncEl.pause();
          }

          // Below-video calm nature channel (gentle, distinct warmth per section)
          const targetAmbKey =
            st.inVideo || st.section === "video" ? "none" : st.section;
          if (targetAmbKey !== ambSectionRef.current) {
            ambSectionRef.current = targetAmbKey;
            const ag = ambGainRef.current.gain;
            ag.cancelScheduledValues(now);
            ag.setValueAtTime(ag.value, now);

            if (targetAmbKey === "none") {
              ag.linearRampToValueAtTime(0.0001, now + 0.45);
            } else {
              const prof =
                SECTION_EQ[
                  targetAmbKey as Exclude<SyncAudioState["section"], "video">
                ] ?? SECTION_EQ.pillars;
              const af = ambFilterRef.current.frequency;
              af.cancelScheduledValues(now);
              af.setValueAtTime(af.value, now);
              af.linearRampToValueAtTime(prof.cutoff, now + 0.9);
              if (ambEl.paused) ambEl.play().catch(() => {});
              ag.linearRampToValueAtTime(prof.volume, now + 0.8);
            }
          }

          if (
            targetAmbKey === "none" &&
            !ambEl.paused &&
            ambGainRef.current.gain.value <= 0.002
          ) {
            ambEl.pause();
          }
        }
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, unlock));
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
      syncElRef.current?.pause();
      ambElRef.current?.pause();
      if (ctxRef.current) ctxRef.current.close().catch(() => {});
    };
  }, [audioStateRef]);

  return null;
}
