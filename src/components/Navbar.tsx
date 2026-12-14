"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

interface NavbarProps {
  onNavigate: (target: string | number) => void;
}

const NAV_ITEMS = [
  { label: "Home", target: 0 },
  { label: "Story", target: "story" },
  { label: "Pillars", target: "#summit-showcase" },
  { label: "Projects", target: "#projects" },
  { label: "Gallery", target: "#worlds-carousel" },
  { label: "Contact", target: "#closing" },
];

export function Navbar({ onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLightBg, setIsLightBg] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const summit = document.getElementById("summit-showcase");
      const projects = document.getElementById("projects");
      const overSummit =
        summit &&
        summit.getBoundingClientRect().top < 72 &&
        summit.getBoundingClientRect().bottom > 72;
      const overProjects =
        projects &&
        projects.getBoundingClientRect().top < 72 &&
        projects.getBoundingClientRect().bottom > 72;
      setIsLightBg(Boolean(overSummit || overProjects));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleClick = (target: string | number) => {
    setMobileOpen(false);
    if (target === "story") {
      onNavigate(window.innerHeight * 1.15);
    } else {
      onNavigate(target);
    }
  };

  return (
    <>
      <header className="pointer-events-none fixed left-0 right-0 top-0 z-[95] flex items-center justify-between px-5 pt-4 sm:px-8 sm:pt-5">
        {/* Subtle brand mark */}
        <button
          type="button"
          onClick={() => handleClick(0)}
          className={`pointer-events-auto rounded-full border px-4 py-2 text-sm font-medium tracking-tight backdrop-blur-xl transition-all duration-300 ${
            isLightBg
              ? "border-slate-900/10 bg-white/80 text-slate-900 shadow-sm"
              : "border-white/20 bg-black/25 text-white shadow-lg"
          }`}
        >
          Siddharth
        </button>

        {/* Desktop floating glass navigation pill */}
        <nav
          aria-label="Primary navigation"
          className={`pointer-events-auto hidden items-center gap-1 rounded-full border p-1.5 backdrop-blur-xl transition-all duration-300 md:flex ${
            isLightBg
              ? "border-slate-900/10 bg-white/80 shadow-md"
              : scrolled
                ? "border-white/25 bg-[#050914]/55 shadow-xl"
                : "border-white/18 bg-white/[0.06]"
          }`}
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleClick(item.target)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium tracking-wide transition-colors duration-200 ${
                isLightBg
                  ? "text-slate-700 hover:bg-slate-900/[0.07] hover:text-slate-950"
                  : "text-white/85 hover:bg-white/15 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right spacer on desktop / Hamburger menu on mobile */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleClick("#closing")}
            className={`hidden rounded-full border px-4 py-2 text-xs font-medium backdrop-blur-xl transition-all duration-300 md:inline-flex ${
              isLightBg
                ? "border-slate-900/15 bg-slate-900 text-white hover:bg-slate-800"
                : "border-white/30 bg-white/15 text-white hover:bg-white/25"
            }`}
          >
            Say Hello
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className={`flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-xl transition-all md:hidden ${
              isLightBg
                ? "border-slate-900/15 bg-white/85 text-slate-900 shadow-sm"
                : "border-white/25 bg-[#050914]/55 text-white shadow-lg"
            }`}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile slide-down glass menu */}
      <div
        className={`fixed inset-x-4 top-20 z-[94] overflow-hidden rounded-3xl border border-white/25 bg-[#071022]/90 p-3 shadow-2xl backdrop-blur-2xl transition-all duration-300 md:hidden ${
          mobileOpen
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-3 opacity-0"
        }`}
      >
        <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleClick(item.target)}
              className="w-full rounded-2xl px-4 py-3 text-left text-sm font-medium text-white/90 transition-colors hover:bg-white/12 hover:text-white"
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </>
  );
}
