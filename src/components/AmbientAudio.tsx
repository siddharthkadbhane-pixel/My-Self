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

/**
 * Clean Video-Only Forward Sync Audio:
 * - Inside the video while scrolling UP -> DOWN: plays the original video audio smoothly in sync.
 * - When scrolling stops, scrolls UP (reverse), OR leaves the video section: fades to silence cleanly.
 *   No mismatched looped video audio playing awkwardly under other sections!
 */
export function AmbientAudio({ audioStateRef }: AmbientAudioProps) {
  const [playing, setPlaying] = useState(false);
  const [statusLabel, setStatusLabel] = useState("Sound Off");

  const ctxRef = useRef<AudioContext | null>(null);
  const syncAudioRef = useRef<HTMLAudioElement | null>(null);
  const syncGainRef = useRef<GainNode | null>(null);
  const readyRef = useRef(false);
  const playingRef = useRef(false);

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
          scrollDirRef.current = 1;
          lastDownAtRef.current = performance.now();
        } else {
          scrollDirRef.current = -1;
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
        syncGainRef.current
      ) {
        const ctx = ctxRef.current;
        const now = ctx.currentTime;
        const st = audioStateRef.current;
        const syncEl = syncAudioRef.current;
        const movingDown =
          scrollDirRef.current === 1 &&
          performance.now() - lastDownAtRef.current < 240;

        if (st.inVideo && movingDown) {
          const dur = Number.isFinite(syncEl.duration) ? syncEl.duration : 10;
          const targetT = Math.max(0, Math.min(dur - 0.05, st.videoTime));

          // Smooth continuous playback — only resync if drift exceeds 0.6s
          if (Math.abs(syncEl.currentTime - targetT) > 0.6) {
            try {
              syncEl.currentTime = targetT;
            } catch {
              // ignore transient buffering seek
            }
          }

          if (syncEl.paused) {
            syncEl.play().catch(() => {});
          }
          syncGainRef.current.gain.setTargetAtTime(0.75, now, 0.08);

          if (lastLabel !== "Video Sync") {
            lastLabel = "Video Sync";
            setStatusLabel("Video Sync");
          }
        } else {
          // Stopped, scrolling UP, OR outside the video -> silence cleanly!
          syncGainRef.current.gain.setTargetAtTime(0.0001, now, 0.1);
          if (!syncEl.paused && syncGainRef.current.gain.value < 0.015) {
            syncEl.pause();
          }

          const nextLabel = !st.inVideo
            ? "Quiet"
            : scrollDirRef.current === -1
              ? "Muted (Up)"
              : "Paused";
          if (nextLabel !== lastLabel) {
            lastLabel = nextLabel;
            setStatusLabel(nextLabel);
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

    ctxRef.current = ctx;
    syncAudioRef.current = syncEl;
    syncGainRef.current = syncGain;
    readyRef.current = true;
  };

  const toggle = async () => {
    ensureGraph();
    const ctx = ctxRef.current;
    if (!ctx) return;

    if (playing) {
      const now = ctx.currentTime;
      syncGainRef.current?.gain.setTargetAtTime(0.0001, now, 0.1);
      window.setTimeout(() => {
        syncAudioRef.current?.pause();
      }, 220);
      setPlaying(false);
      return;
    }

    try {
      if (ctx.state === "suspended") await ctx.resume();
      syncAudioRef.current
        ?.play()
        .then(() => {
          if (
            !audioStateRef.current.inVideo ||
            performance.now() - lastDownAtRef.current >= 240
          ) {
            syncAudioRef.current?.pause();
          }
        })
        .catch(() => {});
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  const isAudible = playing && statusLabel === "Video Sync";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={playing ? "Mute video sound" : "Enable video sound"}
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
