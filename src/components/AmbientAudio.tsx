"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

export interface SyncAudioState {
  /** True while user is inside the pinned scroll-scrubbed video stage */
  inVideo: boolean;
  /** Exact current time (seconds) of the scrubbed video */
  videoTime: number;
  /** Which section below the video is active */
  section: "video" | "pillars" | "projects" | "gallery" | "closing";
}

interface AmbientAudioProps {
  audioStateRef: React.MutableRefObject<SyncAudioState>;
}

const SECTION_PROFILES: Record<
  SyncAudioState["section"],
  { label: string; cutoff: number; volume: number }
> = {
  video: { label: "Video Sync", cutoff: 9000, volume: 0.72 },
  pillars: { label: "Open Air", cutoff: 4200, volume: 0.4 },
  projects: { label: "Calm Studio", cutoff: 3400, volume: 0.36 },
  gallery: { label: "Twilight Air", cutoff: 2100, volume: 0.34 },
  closing: { label: "Quiet Breeze", cutoff: 1600, volume: 0.3 },
};

export function AmbientAudio({ audioStateRef }: AmbientAudioProps) {
  const [playing, setPlaying] = useState(false);
  const [statusLabel, setStatusLabel] = useState("Sound Off");

  const ctxRef = useRef<AudioContext | null>(null);
  const syncAudioRef = useRef<HTMLAudioElement | null>(null);
  const syncGainRef = useRef<GainNode | null>(null);
  const ambAudioRef = useRef<HTMLAudioElement | null>(null);
  const ambFilterRef = useRef<BiquadFilterNode | null>(null);
  const ambGainRef = useRef<GainNode | null>(null);
  const readyRef = useRef(false);
  const playingRef = useRef(false);

  // Track scroll direction & activity cleanly
  const lastScrollYRef = useRef(0);
  const lastDownAtRef = useRef(0);
  const scrollDirRef = useRef<1 | -1>(1);

  useEffect(() => {
    playingRef.current = playing;
    if (!playing) setStatusLabel("Sound Off");
  }, [playing]);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastScrollYRef.current;
      if (Math.abs(dy) > 0.5) {
        if (dy > 0) {
          scrollDirRef.current = 1; // scrolling UP -> DOWN (forward)
          lastDownAtRef.current = performance.now();
        } else {
          scrollDirRef.current = -1; // scrolling DOWN -> UP (reverse: silence video audio)
        }
        lastScrollYRef.current = y;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let rafId = 0;
    let lastLabel = "";

    const loop = () => {
      if (
        playingRef.current &&
        ctxRef.current &&
        syncAudioRef.current &&
        syncGainRef.current &&
        ambAudioRef.current &&
        ambGainRef.current &&
        ambFilterRef.current
      ) {
        const ctx = ctxRef.current;
        const now = ctx.currentTime;
        const st = audioStateRef.current;
        const movingDown =
          scrollDirRef.current === 1 &&
          performance.now() - lastDownAtRef.current < 260;
        const syncEl = syncAudioRef.current;
        const ambEl = ambAudioRef.current;

        if (st.inVideo) {
          // Inside video: mute separate background loop
          ambGainRef.current.gain.setTargetAtTime(0.0001, now, 0.22);

          if (movingDown) {
            // ONLY play smoothly when scrolling UP -> DOWN
            const dur = Number.isFinite(syncEl.duration) ? syncEl.duration : 10;
            const targetT = Math.max(0, Math.min(dur - 0.05, st.videoTime));

            // Only re-seek if drift is noticeable (> 0.55s) so audio never stutters into frames!
            if (Math.abs(syncEl.currentTime - targetT) > 0.55) {
              try {
                syncEl.currentTime = targetT;
              } catch {
                // ignore transient buffering seek
              }
            }

            if (syncEl.paused) {
              syncEl.play().catch(() => {});
            }
            syncGainRef.current.gain.setTargetAtTime(
              SECTION_PROFILES.video.volume,
              now,
              0.09
            );

            if (lastLabel !== "Video Sync") {
              lastLabel = "Video Sync";
              setStatusLabel("Video Sync");
            }
          } else {
            // Stopped OR scrolling DOWN -> UP: smoothly fade out and pause (no reverse glitches)
            syncGainRef.current.gain.setTargetAtTime(0.0001, now, 0.12);
            if (!syncEl.paused && syncGainRef.current.gain.value < 0.015) {
              syncEl.pause();
            }

            const nextLabel =
              scrollDirRef.current === -1 ? "Muted (Up)" : "Paused";
            if (nextLabel !== lastLabel) {
              lastLabel = nextLabel;
              setStatusLabel(nextLabel);
            }
          }
        } else {
          // Below video: mute video-sync track, play peaceful separate nature loop
          syncGainRef.current.gain.setTargetAtTime(0.0001, now, 0.16);
          if (!syncEl.paused) syncEl.pause();

          const prof = SECTION_PROFILES[st.section] || SECTION_PROFILES.pillars;
          if (ambEl.paused) {
            ambEl.play().catch(() => {});
          }
          ambFilterRef.current.frequency.setTargetAtTime(prof.cutoff, now, 0.65);
          ambGainRef.current.gain.setTargetAtTime(prof.volume, now, 0.45);

          if (prof.label !== lastLabel) {
            lastLabel = prof.label;
            setStatusLabel(prof.label);
          }
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
      syncAudioRef.current?.pause();
      ambAudioRef.current?.pause();
      if (ctxRef.current) ctxRef.current.close().catch(() => {});
    };
  }, [audioStateRef]);

  const ensureGraph = () => {
    if (readyRef.current) return;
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
    ambFilter.frequency.value = 3400;
    ambFilter.Q.value = 0.5;
    const ambGain = ctx.createGain();
    ambGain.gain.value = 0.0001;
    ambSrc.connect(ambFilter);
    ambFilter.connect(ambGain);
    ambGain.connect(ctx.destination);

    ctxRef.current = ctx;
    syncAudioRef.current = syncEl;
    syncGainRef.current = syncGain;
    ambAudioRef.current = ambEl;
    ambFilterRef.current = ambFilter;
    ambGainRef.current = ambGain;
    readyRef.current = true;
  };

  const toggle = async () => {
    ensureGraph();
    const ctx = ctxRef.current;
    if (!ctx) return;

    if (playing) {
      const now = ctx.currentTime;
      syncGainRef.current?.gain.setTargetAtTime(0.0001, now, 0.12);
      ambGainRef.current?.gain.setTargetAtTime(0.0001, now, 0.18);
      window.setTimeout(() => {
        syncAudioRef.current?.pause();
        ambAudioRef.current?.pause();
      }, 240);
      setPlaying(false);
      return;
    }

    try {
      if (ctx.state === "suspended") await ctx.resume();
      const st = audioStateRef.current;
      if (!st.inVideo) {
        await ambAudioRef.current?.play();
      } else {
        syncAudioRef.current
          ?.play()
          .then(() => {
            if (performance.now() - lastDownAtRef.current >= 260) {
              syncAudioRef.current?.pause();
            }
          })
          .catch(() => {});
      }
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  const isAudible =
    playing && statusLabel !== "Paused" && statusLabel !== "Muted (Up)";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={playing ? "Mute sound" : "Enable sound"}
      className="liquid-glass-pill fixed bottom-4 right-4 z-[90] flex items-center gap-2.5 rounded-full px-3.5 py-2 text-white/95 sm:bottom-6 sm:right-6 sm:px-4 sm:py-2.5"
    >
      <span className="flex h-3 items-end gap-[2.5px]" aria-hidden="true">
        {[0, 0.22, 0.44, 0.14].map((delay, i) => (
          <span
            key={i}
            className={`w-[2px] rounded-full bg-white transition-all duration-300 ${
              isAudible ? "eq-bar h-full opacity-95" : "h-1.5 opacity-45"
            }`}
            style={{ animationDelay: `${delay}s` }}
          />
        ))}
      </span>

      <span className="font-mono-label text-[10px] font-medium uppercase tracking-[0.14em] text-shadow-soft sm:text-[11px]">
        {statusLabel}
      </span>

      {playing ? (
        <Volume2 className="h-3.5 w-3.5 opacity-90" />
      ) : (
        <VolumeX className="h-3.5 w-3.5 opacity-70" />
      )}
    </button>
  );
}
