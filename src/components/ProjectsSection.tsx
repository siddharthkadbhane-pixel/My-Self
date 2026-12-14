"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS } from "@/data/projects";

gsap.registerPlugin(ScrollTrigger);

export function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);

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
      {/* Subtle pastel washes continuing seamlessly from SummitShowcase */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-10%] top-12 h-[44vh] w-[44vw] rounded-full bg-pink-200/35 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[-10%] bottom-10 h-[44vh] w-[44vw] rounded-full bg-violet-200/40 blur-[110px]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-10 lg:px-14">
        {/* Clean editorial heading */}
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
            A few personal ideas turned into real web products. Live links will
            be updated here soon.
          </p>
        </div>

        {/* 3-card asymmetric-feeling widescreen project showcase */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {PROJECTS.map((project) => {
            const hasLive = project.liveUrl !== "#";
            return (
              <article
                key={project.id}
                className="project-reveal bento-sheen group relative flex flex-col overflow-hidden rounded-[1.85rem] border border-white bg-white/85 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.13)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_64px_-20px_rgba(99,102,241,0.22)]"
              >
                {/* Crisp 16:9 Nano Banana artwork */}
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
                  <span className="absolute right-3 top-3 rounded-full border border-white/40 bg-black/30 px-3 py-1 text-[10px] font-medium text-white backdrop-blur-md">
                    {hasLive ? "Live" : project.status}
                  </span>
                </div>

                {/* Clean card body */}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="font-serif-display text-2xl font-medium tracking-tight text-slate-900">
                      {project.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-violet-700/85">
                      {project.tagline}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {project.description}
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
                      onClick={(e) => {
                        if (!hasLive) e.preventDefault();
                      }}
                      aria-disabled={!hasLive}
                      title={hasLive ? `Open ${project.name}` : "Link coming soon"}
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                        hasLive
                          ? "border-slate-900/15 bg-slate-900 text-white hover:scale-105"
                          : "cursor-default border-slate-900/10 bg-slate-100 text-slate-400"
                      }`}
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
    </section>
  );
}
