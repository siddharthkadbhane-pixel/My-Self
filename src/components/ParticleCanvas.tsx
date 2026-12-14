"use client";

import { useEffect, useRef } from "react";

interface ParticleCanvasProps {
  variant?: "hero" | "sakura" | "motes";
  count?: number;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  rot: number;
  rotSpeed: number;
  wobble: number;
  wobbleSpeed: number;
  opacity: number;
  kind: "petal" | "mote";
  color: string;
}

const PETAL_COLORS = {
  hero: [
    "rgba(255, 224, 236, 0.85)",
    "rgba(255, 244, 214, 0.82)",
    "rgba(255, 255, 255, 0.78)",
    "rgba(252, 198, 222, 0.76)",
  ],
  sakura: [
    "rgba(255, 206, 224, 0.88)",
    "rgba(255, 230, 238, 0.85)",
    "rgba(255, 186, 212, 0.76)",
    "rgba(255, 255, 255, 0.72)",
  ],
  motes: ["rgba(255, 248, 214, 0.75)", "rgba(219, 242, 255, 0.7)"],
};

export function ParticleCanvas({
  variant = "hero",
  count = 42,
  className = "",
}: ParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const mouse = { x: -1000, y: -1000, vx: 0 };
    let lastMouseX = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const createParticle = (initial = false): Particle => {
      const isMote =
        variant === "motes" || (variant === "hero" && Math.random() > 0.52);
      const palette = PETAL_COLORS[variant];
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : -20 - Math.random() * 40,
        size: isMote ? 1.5 + Math.random() * 3.2 : 4.5 + Math.random() * 6.5,
        speedX: isMote
          ? (Math.random() - 0.35) * 0.45
          : 0.45 + Math.random() * 0.9,
        speedY: isMote
          ? -0.25 + Math.random() * 0.55
          : 0.42 + Math.random() * 0.85,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.032,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.012 + Math.random() * 0.022,
        opacity: isMote ? 0.35 + Math.random() * 0.5 : 0.5 + Math.random() * 0.4,
        kind: isMote ? "mote" : "petal",
        color: palette[Math.floor(Math.random() * palette.length)],
      };
    };

    resize();
    const particles: Particle[] = Array.from({ length: count }, () =>
      createParticle(true)
    );

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      mouse.vx = Math.max(-6, Math.min(6, (nx - lastMouseX) * 0.08));
      lastMouseX = nx;
      mouse.x = nx;
      mouse.y = ny;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const drawPetal = (p: Particle) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, 0.55 + Math.abs(Math.sin(p.wobble)) * 0.35);
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.bezierCurveTo(
        p.size * 0.85,
        -p.size * 0.55,
        p.size * 0.72,
        p.size * 0.85,
        0,
        p.size
      );
      ctx.bezierCurveTo(
        -p.size * 0.72,
        p.size * 0.85,
        -p.size * 0.85,
        -p.size * 0.55,
        0,
        -p.size
      );
      ctx.fill();
      ctx.restore();
    };

    const drawMote = (p: Particle) => {
      ctx.save();
      const pulse = 0.72 + Math.sin(p.wobble) * 0.28;
      ctx.globalAlpha = p.opacity * pulse;
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.4);
      grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      grad.addColorStop(0.45, p.color);
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      mouse.vx *= 0.94;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.wobble += p.wobbleSpeed;
        p.rot += p.rotSpeed;

        // Subtle wind breeze when cursor passes near
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const distSq = dx * dx + dy * dy;
        let pushX = 0;
        let pushY = 0;
        if (distSq < 18000 && distSq > 1) {
          const force = (1 - distSq / 18000) * 0.8;
          pushX = (dx / Math.sqrt(distSq)) * force + mouse.vx * 0.16;
          pushY = (dy / Math.sqrt(distSq)) * force * 0.5;
        }

        p.x += p.speedX + Math.sin(p.wobble) * (p.kind === "petal" ? 0.55 : 0.2) + pushX;
        p.y += p.speedY + pushY;

        if (p.y > height + 30 || p.x > width + 40) {
          particles[i] = createParticle(false);
          particles[i].x = Math.random() * width;
          particles[i].y = -20;
        } else if (p.x < -40) {
          p.x = width + 20;
        } else if (p.y < -40 && p.kind === "mote") {
          p.y = height + 20;
        }

        if (p.kind === "petal") {
          drawPetal(p);
        } else {
          drawMote(p);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [variant, count]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
