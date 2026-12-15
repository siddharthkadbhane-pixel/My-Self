"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

export interface SyncAudioState {
  inVideo: boolean;
  videoTime: number;
  section: "video" | "pillars" | "projects" | "gallery" | "closing";
}

interface AmbientAudioProps {
  audioStateRef: React.MutableRefObject<SyncAudioState>;
}

/**
 * Click-free, lag-free forward-only video sound:
 * - Plays ONLY when inside the video and scrolling UP -> DOWN.
 * - Uses smooth Web Audio gain envelope instead of constant play()/pause() thrashing.
 * - Cleanly silences when stopped, scrolling UP, or outside the video section.
 */
export function AmbientAudio({ audioStateRef }: AmbientAudioProps) {
  const [playing, setPlaying] = useState(false);
  const [statusLabel, setStatusLabel] = useState("Sound Off");

  const ctxRef = useRef<AudioContext | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const gainRef = useRef<GainNode | null>(null);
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
    window.addEventListener("scroll", onScroll, { passive: true });

    let rafId = 0;
    let lastLabel = "";

    const loop = () => {
      if (
        playingRef.current &&
        ctxRef.current &&
        audioRef.current &&
        gainRef.current
      ) {
        const ctx = ctxRef.current;
        const now = ctx.currentTime;
        const st = audioStateRef.current;
        const el = audioRef.current;
        const movingDown =
          scrollDirRef.current === 1 &&
          performance.now() - lastDownAtRef.current < 320;

        if (st.inVideo && movingDown) {
          const dur = Number.isFinite(el.duration) ? el.duration : 10;
          const targetT = Math.max(0, Math.min(dur - 0.05, st.videoTime));

          // Wide drift threshold (> 1.1s) avoids jarring seeks while keeping audio tightly aligned
          if (Math.abs(el.currentTime - targetT) > 1.1) {
            try {
              el.currentTime = targetT;
            } catch {
              // ignore transient buffering seek
            }
          }

          if (el.paused) {
            el.play().catch(() => {});
          }
          gainRef.current.gain.setTargetAtTime(0.75, now, 0.12);

          if (lastLabel !== "Video Sync") {
            lastLabel = "Video Sync";
            setStatusLabel("Video Sync");
          }
        } else {
          // Fade gain smoothly to silence — only pause once fully silent (> 1s idle) to eliminate clicks!
          gainRef.current.gain.setTargetAtTime(0.0001, now, 0.14);
          if (!el.paused && performance.now() - lastDownAtRef.current > 1400) {
            el.pause();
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
      audioRef.current?.pause();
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
    const el = new Audio("/music/video-sync.mp3");
    el.preload = "auto";
    el.crossOrigin = "anonymous";

    const src = ctx.createMediaElementSource(el);
    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    src.connect(gain);
    gain.connect(ctx.destination);

    ctxRef.current = ctx;
    audioRef.current = el;
    gainRef.current = gain;
    readyRef.current = true;
  };

  const toggle = async () => {
    ensureGraph();
    const ctx = ctxRef.current;
    const el = audioRef.current;
    if (!ctx || !el) return;

    if (playing) {
      gainRef.current?.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.1);
      window.setTimeout(() => el.pause(), 220);
      setPlaying(false);
      return;
    }

    try {
      if (ctx.state === "suspended") await ctx.resume();
      el.play().catch(() => {});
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
