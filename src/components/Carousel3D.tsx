"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { CAROUSEL_STAGES, StoryStage } from "@/data/stages";

export function Carousel3D() {
  const [active, setActive] = useState(2);
  const [selected, setSelected] = useState<StoryStage | null>(null);
  const [flippingIdx, setFlippingIdx] = useState<number | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const dragStartX = useRef<number | null>(null);
  const lastDragStepX = useRef<number>(0);
  const flipTimerRef = useRef<number | null>(null);
  const wheelAccumRef = useRef<number>(0);
  const total = CAROUSEL_STAGES.length;

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  const openWithFlip = (idx: number, stage: StoryStage) => {
    if (flippingIdx !== null) return;
    setFlippingIdx(idx);
    flipTimerRef.current = window.setTimeout(() => {
      setSelected(stage);
      setFlippingIdx(null);
    }, 360);
  };

  const prev = () => setActive((i) => (i - 1 + total) % total);
  const next = () => setActive((i) => (i + 1) % total);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("modal-scroll-lock", { detail: Boolean(selected) })
    );
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
      if (selected) return;
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartX.current = e.clientX;
    lastDragStepX.current = e.clientX;
  };

  const handlePointerUp = () => {
    dragStartX.current = null;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({ x: nx, y: ny });

    // Live multi-card scrubbing while dragging horizontally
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

  // Fast, fluid multi-card horizontal wheel/trackpad scrolling
  const handleWheel = (e: React.WheelEvent) => {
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
      className="bg-dot-grid relative flex min-h-screen w-full flex-col justify-center overflow-hidden pb-24"
    >
      {/* Subtle ambient iridescent glow behind centered card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[55vh] w-[55vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-violet-500/20 via-pink-400/15 to-sky-400/20 blur-[110px]"
      />

      {/* Header cleanly well below fixed navbar with crisp spacing */}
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
          <span className="text-iridescent italic font-normal">its own sky.</span>
        </h2>

        <p className="font-mono-label mx-auto mt-4 text-[10px] uppercase tracking-[0.22em] text-white/55">
          Drag • Arrows • Scroll Controlled
        </p>
      </div>

      {/* 3D Carousel Track */}
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        data-cursor="Drag"
        className="relative z-10 mx-auto mt-6 flex h-[380px] w-full max-w-7xl select-none items-center justify-center sm:h-[400px]"
        style={{ perspective: "1400px" }}
      >
        {CAROUSEL_STAGES.map((stage, idx) => {
          const offset = getOffset(idx);
          const abs = Math.abs(offset);
          if (abs > 3) return null;

          const isCenter = offset === 0;
          const isFlipping = flippingIdx === idx;
          const translateX = offset * 212;
          const translateY = Math.abs(offset) * 10 + (isCenter ? -6 : 0);
          const translateZ = isFlipping ? 120 : isCenter ? 72 : -abs * 145;
          const rotateY = isFlipping
            ? 180
            : offset * -22 + tilt.x * (isCenter ? 7 : 2.5);
          const rotateX = isFlipping ? 0 : -tilt.y * (isCenter ? 5 : 2);
          const scale = isFlipping ? 1.1 : isCenter ? 1.03 : Math.max(0.68, 1 - abs * 0.14);
          const opacity = isCenter ? 1 : Math.max(0.2, 1 - abs * 0.34);
          const blur = isCenter ? 0 : abs * 2.4;

          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => {
                if (isCenter) openWithFlip(idx, stage);
                else setActive(idx);
              }}
              data-cursor={isCenter ? "Open" : "Focus"}
              aria-label={
                isCenter
                  ? `Open ${stage.title} details`
                  : `Focus ${stage.title}`
              }
              className="group absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[1.75rem] p-2 text-left transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
              style={{
                width: "clamp(205px, 18vw, 250px)",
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
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[1.35rem]">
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

                <span className="font-mono-label absolute left-3 top-3 rounded-full border border-white/30 bg-black/30 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.16em] text-white backdrop-blur-md">
                  {String(idx + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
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
          data-cursor="Prev"
          aria-label="Previous card"
          className="liquid-glass-pill flex h-11 w-11 items-center justify-center rounded-full text-white hover:scale-105"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="liquid-glass-pill flex items-center gap-2 rounded-full px-5 py-2.5">
          <span className="font-mono-label text-xs font-medium tracking-[0.18em] text-white">
            {String(active + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
        </div>

        <button
          type="button"
          onClick={next}
          data-cursor="Next"
          aria-label="Next card"
          className="liquid-glass-pill flex h-11 w-11 items-center justify-center rounded-full text-white hover:scale-105"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Glassmorphic modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          data-lenis-prevent
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050914]/75 p-4 backdrop-blur-xl sm:p-8"
        >
          <div
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-flip-expand modal-scroll-dark liquid-glass-panel relative grid max-h-[88vh] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-[2rem] p-4 sm:p-6 md:grid-cols-12 md:gap-8"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              data-cursor="Close"
              aria-label="Close modal"
              className="liquid-glass-pill absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full text-white hover:scale-105"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="md:col-span-6">
              <div className="overflow-hidden rounded-[1.5rem] border border-white/25">
                <img
                  src={selected.image}
                  alt={selected.alt}
                  className="max-h-[70vh] w-full object-cover object-[50%_22%]"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-col justify-center md:col-span-6 md:mt-0">
              <span className="text-[11px] font-medium tracking-wide text-violet-200/90">
                {selected.subtitle}
              </span>
              <h3 className="font-serif-display mt-2 text-3xl font-medium leading-tight text-white sm:text-4xl">
                {selected.title}
              </h3>
              <p className="mt-1.5 text-xs uppercase tracking-[0.18em] text-white/65">
                {selected.subtitle}
              </p>

              <p className="mt-5 text-[15px] leading-relaxed text-white/88">
                {selected.fullStory}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {selected.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/25 bg-white/[0.08] px-3.5 py-1.5 text-xs font-medium text-white/90"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
