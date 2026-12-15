"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { CAROUSEL_STAGES, StoryStage } from "@/data/stages";

export function Carousel3D() {
  const [active, setActive] = useState(2);
  const [selected, setSelected] = useState<StoryStage | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [vw, setVw] = useState(1280);
  const dragStartX = useRef<number | null>(null);
  const lastDragStepX = useRef<number>(0);
  const wheelAccumRef = useRef<number>(0);
  const total = CAROUSEL_STAGES.length;

  useEffect(() => {
    const syncVw = () => setVw(window.innerWidth);
    syncVw();
    window.addEventListener("resize", syncVw);
    return () => window.removeEventListener("resize", syncVw);
  }, []);

  const isMobile = vw < 640;
  const isTablet = vw >= 640 && vw < 1024;
  const cardStepX = isMobile ? 148 : isTablet ? 182 : 212;
  const maxVisibleOffset = isMobile ? 1 : isTablet ? 2 : 3;

  const isExpanded = selected !== null;

  const prev = () => {
    setSelected(null);
    setActive((i) => (i - 1 + total) % total);
  };
  const next = () => {
    setSelected(null);
    setActive((i) => (i + 1) % total);
  };

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("modal-scroll-lock", { detail: isExpanded })
    );
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
      if (isExpanded) return;
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isExpanded]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (isExpanded) return;
    dragStartX.current = e.clientX;
    lastDragStepX.current = e.clientX;
  };

  const handlePointerUp = () => {
    dragStartX.current = null;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isExpanded) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({ x: nx, y: ny });

    if (dragStartX.current !== null) {
      const dx = e.clientX - lastDragStepX.current;
      const stepPx = 95;
      if (Math.abs(dx) >= stepPx) {
        const steps = Math.trunc(dx / stepPx);
        lastDragStepX.current += steps * stepPx;
        setActive((i) => (i - steps + total * 10) % total);
      }
    }
  };

  const handlePointerLeave = () => {
    dragStartX.current = null;
    setTilt({ x: 0, y: 0 });
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (isExpanded) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
      const delta = Math.abs(e.deltaX) > 0 ? e.deltaX : e.deltaY;
      wheelAccumRef.current += delta;
      const threshold = 52;
      if (Math.abs(wheelAccumRef.current) >= threshold) {
        const steps = Math.trunc(wheelAccumRef.current / threshold);
        wheelAccumRef.current -= steps * threshold;
        setActive((i) => (i + steps + total * 10) % total);
      }
    }
  };

  const getOffset = (idx: number) => {
    let diff = idx - active;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  return (
    <section
      id="worlds-carousel"
      onWheel={handleWheel}
      className="bg-dot-grid relative flex min-h-screen w-full flex-col justify-center overflow-hidden pb-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[55vh] w-[55vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-violet-500/20 via-pink-400/15 to-sky-400/20 blur-[110px]"
      />

      {/* Header cleanly below navbar */}
      <div className="relative z-20 mx-auto max-w-4xl px-6 pb-4 pt-24 text-center sm:pt-28">
        <div className="liquid-glass-pill mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-violet-300" />
          <span className="text-[11px] font-medium tracking-wide text-white/90">
            Moments &amp; Inspiration
          </span>
        </div>

        <h2
          className="font-serif-display font-medium leading-[1.0] tracking-tight text-white"
          style={{ fontSize: "clamp(2.4rem, 5.4vw, 4.6rem)" }}
        >
          Every chapter has{" "}
          <span className="text-iridescent italic font-normal">
            its own sky.
          </span>
        </h2>

        <p className="font-mono-label mx-auto mt-3 text-[10px] uppercase tracking-[0.22em] text-white/55">
          Drag • Horizontal Scroll • Click Card
        </p>
      </div>

      {/* 3D Carousel Track */}
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative z-10 mx-auto mt-6 flex h-[340px] w-full max-w-7xl select-none items-center justify-center sm:h-[400px] md:h-[420px]"
        style={{ perspective: "1500px" }}
      >
        {CAROUSEL_STAGES.map((stage, idx) => {
          const offset = getOffset(idx);
          const abs = Math.abs(offset);
          if (abs > maxVisibleOffset) return null;

          const isCenter = offset === 0;
          const translateX = offset * cardStepX;
          const translateY = Math.abs(offset) * 10 + (isCenter ? -6 : 0);
          const translateZ = isCenter ? 72 : -abs * 145;
          const rotateY = offset * -22 + tilt.x * (isCenter ? 6 : 2.5);
          const rotateX = -tilt.y * (isCenter ? 4 : 2);
          const scale = isCenter ? 1.03 : Math.max(0.68, 1 - abs * 0.14);
          const opacity = isExpanded
            ? 0.2
            : isCenter
              ? 1
              : Math.max(0.22, 1 - abs * 0.32);
          const blur = isExpanded ? 3 : isCenter ? 0 : abs * 2;

          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => {
                if (isCenter) setSelected(stage);
                else setActive(idx);
              }}
              aria-label={
                isCenter
                  ? `Open ${stage.title} story`
                  : `Focus ${stage.title}`
              }
              className="group absolute left-1/2 top-1/2 overflow-hidden rounded-[1.75rem] p-2 text-left transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
              style={{
                width: isMobile
                  ? "min(62vw, 220px)"
                  : "clamp(195px, 19vw, 250px)",
                aspectRatio: "3 / 4",
                transform: `translate3d(calc(-50% + ${translateX}px), calc(-50% + ${translateY}px), ${translateZ}px) rotateY(${rotateY}deg) rotateX(${rotateX}deg) scale(${scale})`,
                opacity,
                zIndex: 20 - abs * 4,
                filter: blur ? `blur(${blur}px)` : "none",
                background: isCenter
                  ? "linear-gradient(145deg, rgba(255,255,255,0.18), rgba(255,255,255,0.06))"
                  : "rgba(255,255,255,0.04)",
                border: isCenter
                  ? "1px solid rgba(255,255,255,0.58)"
                  : "1px solid rgba(255,255,255,0.18)",
                boxShadow: isCenter
                  ? "inset 0 1px 2px rgba(255,255,255,0.7), 0 28px 64px -16px rgba(0,0,0,0.75), 0 0 42px rgba(196,181,253,0.18)"
                  : "0 18px 40px -14px rgba(0,0,0,0.55)",
                backdropFilter: "blur(20px)",
              }}
            >
              <div className="relative h-full w-full overflow-hidden rounded-[1.35rem]">
                <img
                  src={stage.image}
                  alt={stage.alt}
                  draggable={false}
                  className="h-full w-full object-cover object-[50%_22%] transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#050914]/90 via-transparent to-transparent"
                />
                <span className="font-mono-label absolute left-3 top-3 rounded-full border border-white/30 bg-black/35 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.16em] text-white backdrop-blur-md">
                  {String(idx + 1).padStart(2, "0")} /{" "}
                  {String(total).padStart(2, "0")}
                </span>
                <div className="absolute bottom-3.5 left-3.5 right-3.5">
                  <p className="font-mono-label text-[9.5px] uppercase tracking-[0.18em] text-violet-200/90">
                    {stage.subtitle}
                  </p>
                  <h3 className="font-serif-display mt-0.5 text-xl font-medium leading-tight text-white">
                    {stage.title}
                  </h3>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Controls */}
      <div className="relative z-20 mt-6 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={prev}
          aria-label="Previous card"
          className="liquid-glass-pill flex h-11 w-11 items-center justify-center rounded-full text-white hover:scale-105"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="liquid-glass-pill flex items-center gap-2 rounded-full px-5 py-2.5">
          <span className="font-mono-label text-xs font-medium tracking-[0.18em] text-white">
            {String(active + 1).padStart(2, "0")} /{" "}
            {String(total).padStart(2, "0")}
          </span>
        </div>

        <button
          type="button"
          onClick={next}
          aria-label="Next card"
          className="liquid-glass-pill flex h-11 w-11 items-center justify-center rounded-full text-white hover:scale-105"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Rendered OUTSIDE perspective container so it ALWAYS opens dead-center on laptop display! */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          data-lenis-prevent
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#050914]/60 p-4 backdrop-blur-md sm:p-8"
        >
          <div
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-flip-expand modal-scroll-dark relative grid max-h-[84vh] w-full max-w-[780px] grid-cols-1 gap-5 overflow-y-auto overscroll-contain rounded-[2rem] border border-white/40 bg-white/[0.1] p-5 text-left sm:grid-cols-12 sm:p-6"
            style={{
              backdropFilter: "blur(30px) saturate(165%)",
              WebkitBackdropFilter: "blur(30px) saturate(165%)",
              boxShadow:
                "inset 0 1px 2px rgba(255,255,255,0.68), inset 0 -1px 1px rgba(255,255,255,0.12), 0 36px 96px rgba(0,0,0,0.62)",
            }}
          >
            {/* Left: Crisp artwork */}
            <div className="relative overflow-hidden rounded-[1.4rem] border border-white/30 sm:col-span-5">
              <img
                src={selected.image}
                alt={selected.alt}
                draggable={false}
                className="h-52 w-full object-cover object-[50%_22%] sm:h-full sm:min-h-[340px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-white/20"
              />
            </div>

            {/* Right: Description & tags on transparent Liquid Glass */}
            <div className="flex flex-col justify-between sm:col-span-7">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="rounded-full border border-white/30 bg-white/[0.14] px-3 py-1 text-[10.5px] font-medium tracking-wide text-white/95">
                    {selected.subtitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label="Close card"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/35 bg-white/15 text-white transition-colors hover:bg-white/25"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <h3 className="font-serif-display mt-4 text-3xl font-medium leading-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)] sm:text-4xl">
                  {selected.title}
                </h3>

                <p className="mt-3.5 text-[15px] leading-relaxed text-white/92 text-shadow-soft">
                  {selected.fullStory}
                </p>
              </div>

              <div className="mt-6 border-t border-white/20 pt-4">
                <div className="flex flex-wrap gap-2">
                  {selected.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/28 bg-white/[0.14] px-3 py-1 text-[11px] font-medium text-white/95"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <p className="mt-3 text-[11px] text-white/60">
                  Click × or outside to close
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
