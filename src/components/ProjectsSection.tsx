"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, CheckCircle2, X } from "lucide-react";
import { PROJECTS, ProjectItem } from "@/data/projects";

gsap.registerPlugin(ScrollTrigger);

export function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState<ProjectItem | null>(null);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("modal-scroll-lock", { detail: Boolean(selected) })
    );
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [selected]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.set(".project-reveal", { y: 36, opacity: 0 });
      ScrollTrigger.batch(".project-reveal", {
        start: "top 86%",
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.12,
            ease: "power3.out",
            clearProps: "transform",
          });
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-[#f4f6fb] pb-28 pt-8 text-[#0c1222] sm:pb-36 sm:pt-12"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-10%] top-12 h-[44vh] w-[44vw] rounded-full bg-pink-200/35 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 left-[-10%] h-[44vh] w-[44vw] rounded-full bg-violet-200/40 blur-[110px]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-10 lg:px-14">
        <div className="project-reveal mb-12 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full border border-slate-900/10 bg-white/80 px-4 py-1.5 text-[11px] font-medium tracking-wide text-slate-600 shadow-sm backdrop-blur-md">
              Selected Projects
            </span>
            <h2
              className="font-serif-display mt-4 font-medium leading-[1.0] tracking-tight text-[#0b1120]"
              style={{ fontSize: "clamp(2.3rem, 5vw, 4.2rem)" }}
            >
              Things I&rsquo;ve been{" "}
              <span className="text-iridescent-deep italic font-normal">
                building lately.
              </span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-relaxed text-slate-600">
            Click any project to explore its capabilities and architecture, or
            use the arrow to launch it directly.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {PROJECTS.map((project) => {
            const hasLive = project.liveUrl !== "#";
            return (
              <article
                key={project.id}
                onClick={() => setSelected(project)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(project);
                  }
                }}
                className="project-reveal bento-sheen group relative flex cursor-pointer flex-col overflow-hidden rounded-[1.85rem] border border-white bg-white/85 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.13)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_64px_-20px_rgba(99,102,241,0.22)]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={project.image}
                    alt={project.alt}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent"
                  />
                  <span className="absolute right-3 top-3 rounded-full border border-white/40 bg-black/35 px-3 py-1 text-[10px] font-medium text-white backdrop-blur-md">
                    {project.status}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="font-serif-display text-2xl font-medium tracking-tight text-slate-900">
                      {project.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-violet-700/90">
                      {project.tagline}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {project.shortDescription}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-slate-900/[0.08] bg-slate-100/90 px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`Open ${project.name}`}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-900/12 bg-slate-900 text-white transition-transform duration-300 hover:scale-110"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Full Project Details Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.name}
          data-lenis-prevent
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-[105] flex items-center justify-center bg-[#050914]/70 p-4 backdrop-blur-xl sm:p-8"
        >
          <div
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-pop modal-scroll relative max-h-[88vh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-[2rem] border border-white/80 bg-white/95 p-6 text-slate-900 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close project details"
              className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-slate-900/10 bg-slate-100 text-slate-700 transition-colors hover:bg-slate-200"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-5 overflow-hidden rounded-2xl border border-slate-900/10">
              <img
                src={selected.image}
                alt={selected.alt}
                className="aspect-[16/9] w-full object-cover"
              />
            </div>

            <span className="inline-flex rounded-full bg-violet-100 px-3 py-1 text-[11px] font-medium text-violet-800">
              {selected.tagline}
            </span>
            <h3 className="font-serif-display mt-3 text-3xl font-medium tracking-tight text-slate-950 sm:text-4xl">
              {selected.name}
            </h3>

            {selected.meta && (
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {selected.meta.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-slate-900/[0.08] bg-slate-50 px-3.5 py-2.5"
                  >
                    <p className="font-mono-label text-[10px] uppercase tracking-[0.14em] text-slate-500">
                      {m.label}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <p className="mt-5 text-[15px] leading-relaxed text-slate-700">
              {selected.fullDescription}
            </p>

            <h4 className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              Key Capabilities &amp; Features
            </h4>
            <ul className="mt-3 space-y-2">
              {selected.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-900/10 pt-5">
              <div className="flex flex-wrap gap-1.5">
                {selected.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <span className="rounded-full border border-slate-900/10 bg-slate-100 px-4 py-2 text-xs font-medium text-slate-600">
                {selected.liveUrl !== "#" ? (
                  <a
                    href={selected.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-slate-900"
                  >
                    Visit Project <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  selected.status
                )}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
