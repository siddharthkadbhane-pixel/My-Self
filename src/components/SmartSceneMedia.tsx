"use client";

import { useEffect, useRef } from "react";

interface SmartSceneMediaProps {
  imageSrc: string;
  videoSrc?: string;
  alt: string;
  className?: string;
  mediaClassName?: string;
  objectPosition?: string;
  /** Optional continuous breathing/Ken Burns variant */
  kenBurns?: "breathe" | "drift-left" | "drift-right" | "none";
  /** Optional base scale (e.g. 1.16 for Stage 09 to crop borders cleanly) */
  baseScale?: number;
  transformOrigin?: string;
}

/**
 * Smart Media Loader:
 * - Plays looping muted HD video when `/public/videos/[n].mp4|.webm` exists.
 * - Falls back seamlessly to `/public/images/...` with GPU-composited continuous
 *   Ken Burns breathing zoom/pan so every scene always feels alive.
 */
export function SmartSceneMedia({
  imageSrc,
  videoSrc,
  alt,
  className = "",
  mediaClassName = "",
  objectPosition = "50% 22%",
  kenBurns = "breathe",
  baseScale = 1,
  transformOrigin = "center center",
}: SmartSceneMediaProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !videoSrc) return;
    v.play().catch(() => {
      // Autoplay gracefully ignored if browser blocks it
    });
  }, [videoSrc]);

  const animClass =
    kenBurns === "breathe"
      ? "animate-scene-breathe"
      : kenBurns === "drift-left"
        ? "animate-ken-burns-left"
        : kenBurns === "drift-right"
          ? "animate-ken-burns-right"
          : "";

  return (
    <div
      className={`h-full w-full overflow-hidden ${className}`}
      style={{
        transform: baseScale !== 1 ? `scale(${baseScale})` : undefined,
        transformOrigin,
      }}
    >
      {videoSrc ? (
        <video
          ref={videoRef}
          src={videoSrc}
          poster={imageSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={alt}
          className={`h-full w-full object-cover will-change-transform ${animClass} ${mediaClassName}`}
          style={{ objectPosition }}
        />
      ) : (
        <img
          src={imageSrc}
          alt={alt}
          className={`h-full w-full object-cover will-change-transform ${animClass} ${mediaClassName}`}
          style={{ objectPosition }}
        />
      )}
    </div>
  );
}
