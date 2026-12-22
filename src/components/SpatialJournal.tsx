"use client";

import { useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS, type ProjectEntry } from "@/data/projects";
import type { CmsProject } from "@/lib/cms";
import {
  EDITORIAL_EASE,
  ImageReveal,
  ParallaxImage,
  Reveal,
  RollText,
} from "@/components/Reveal";

type DisplayProject = ProjectEntry | CmsProject;

function ProjectMeta({ project }: { project: DisplayProject }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tracking-[0.16em] uppercase text-[#525252]">
      <span className="font-medium text-[#111111]">{project.number}</span>
      <span aria-hidden="true" className="text-[#E5E5E3]">
        /
      </span>
      <span>{project.category}</span>
      {project.location && (
        <>
          <span aria-hidden="true" className="text-[#E5E5E3]">
            /
          </span>
          <span>{project.location}</span>
        </>
      )}
      {project.year && (
        <>
          <span aria-hidden="true" className="text-[#E5E5E3]">
            /
          </span>
          <span>{project.year}</span>
        </>
      )}
      {project.isPlaceholder && (
        <>
          <span aria-hidden="true" className="text-[#E5E5E3]">
            ·
          </span>
          <span className="normal-case tracking-normal text-[#777777]">
            Demonstration Study
          </span>
        </>
      )}
    </div>
  );
}

function EditorialPhotoFrame({
  project,
  aspectClass,
  sizes,
}: {
  project: DisplayProject;
  aspectClass: string;
  sizes: string;
}) {
  const frameRef = useRef<HTMLAnchorElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 320, damping: 28, mass: 0.4 });
  const smoothY = useSpring(mouseY, { stiffness: 320, damping: 28, mass: 0.4 });

  function handleMouseMove(e: MouseEvent<HTMLAnchorElement>) {
    if (prefersReducedMotion || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  return (
    <Link
      ref={frameRef}
      href={`/projects/${project.slug}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={handleMouseMove}
      className="group/photo relative block overflow-hidden bg-[#F1F1EF] lg:cursor-none"
    >
      <div className={`relative ${aspectClass} w-full overflow-hidden`}>
        <ParallaxImage
          src={project.heroImage || "/images/hero-living.jpg"}
          alt={project.heroAlt || project.title}
          sizes={sizes}
          className="transition-transform duration-700 ease-out group-hover/photo:scale-[1.03]"
        />

        {/* Desktop-only minimal architectural gallery pointer badge */}
        {!prefersReducedMotion && (
          <motion.span
            aria-hidden="true"
            style={{ x: smoothX, y: smoothY }}
            animate={{
              opacity: hovered ? 1 : 0,
              scale: hovered ? 1 : 0.85,
            }}
            transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
            className="pointer-events-none absolute top-0 left-0 z-20 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 bg-[#111111] px-4 py-2 text-[0.65rem] font-medium tracking-[0.2em] uppercase text-white lg:inline-flex"
          >
            <span>View</span>
            <ArrowUpRight className="h-3 w-3" />
          </motion.span>
        )}
      </div>
    </Link>
  );
}

function ViewProjectLink({ slug }: { slug: string }) {
  return (
    <Link
      href={`/projects/${slug}`}
      className="roll-trigger editorial-link group mt-6 text-[0.7rem] font-medium tracking-[0.2em] uppercase text-[#111111]"
    >
      <RollText text="View Project" />
      <ArrowUpRight
        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        aria-hidden="true"
      />
    </Link>
  );
}

/** 01 — Full-width panorama with restrained scale settle */
function PanoramaEntry({ project }: { project: DisplayProject }) {
  const ref = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });
  const frameScale = useTransform(scrollYProgress, [0, 1], [0.975, 1]);

  return (
    <article ref={ref}>
      <motion.div
        style={prefersReducedMotion ? undefined : { scale: frameScale }}
        className="will-change-transform"
      >
        <ImageReveal>
          <EditorialPhotoFrame
            project={project}
            aspectClass="aspect-[16/10] md:aspect-[16/9]"
            sizes="(max-width: 1440px) 100vw, 1344px"
          />
        </ImageReveal>
      </motion.div>

      <Reveal className="mt-7 grid grid-cols-1 gap-6 border-t border-[#E5E5E3] pt-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ProjectMeta project={project} />
          <h3 className="font-editorial mt-2.5 text-3xl leading-[1.08] font-normal tracking-[-0.015em] text-[#111111] md:text-5xl">
            <Link
              href={`/projects/${project.slug}`}
              className="transition-opacity hover:opacity-70"
            >
              {project.title}
            </Link>
          </h3>
        </div>
        <div className="flex flex-col justify-between lg:col-span-5 lg:col-start-8">
          <p className="text-base leading-[1.68] text-[#3F3F3F]">
            {project.excerpt}
          </p>
          <div>
            <ViewProjectLink slug={project.slug} />
          </div>
        </div>
      </Reveal>
    </article>
  );
}

/** 02 — Asymmetric portrait split-screen with subtle typography counter-glide */
function SplitEntry({ project }: { project: DisplayProject }) {
  const ref = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const textCounterY = useTransform(scrollYProgress, [0, 1], [22, -18]);

  return (
    <article
      ref={ref}
      className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16"
    >
      <div className="lg:col-span-7">
        <ImageReveal>
          <EditorialPhotoFrame
            project={project}
            aspectClass="aspect-[3/4]"
            sizes="(max-width: 1024px) 100vw, 56vw"
          />
        </ImageReveal>
      </div>

      <motion.div
        style={prefersReducedMotion ? undefined : { y: textCounterY }}
        className="lg:col-span-5"
      >
        <Reveal delay={0.08}>
          <ProjectMeta project={project} />
          <h3 className="font-editorial mt-3 text-3xl leading-[1.08] font-normal tracking-[-0.015em] text-[#111111] md:text-5xl">
            <Link
              href={`/projects/${project.slug}`}
              className="transition-opacity hover:opacity-70"
            >
              {project.title}
            </Link>
          </h3>
          {project.subtitle && (
            <p className="font-editorial mt-2 text-xl italic text-[#525252]">
              {project.subtitle}
            </p>
          )}
          <p className="mt-4 max-w-md text-base leading-[1.68] text-[#3F3F3F]">
            {project.excerpt}
          </p>

          {project.materialNotes.length > 0 && (
            <div className="mt-6 border-t border-[#E5E5E3] pt-4">
              <p className="eyebrow mb-2 text-[#525252]">Materials</p>
              <p className="text-sm leading-relaxed text-[#202020]">
                {project.materialNotes.slice(0, 3).join(" · ")}
              </p>
            </div>
          )}

          <ViewProjectLink slug={project.slug} />
        </Reveal>
      </motion.div>
    </article>
  );
}

/** 03 — Oversized right-offset frame with horizontal architectural reveal */
function OffsetEntry({ project }: { project: DisplayProject }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <article className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12 lg:gap-12">
      <Reveal className="order-2 lg:order-1 lg:col-span-4 lg:pb-3">
        <ProjectMeta project={project} />
        <h3 className="font-editorial mt-3 text-3xl leading-[1.08] font-normal tracking-[-0.015em] text-[#111111] md:text-4xl lg:text-[2.75rem]">
          <Link
            href={`/projects/${project.slug}`}
            className="transition-opacity hover:opacity-70"
          >
            {project.title}
          </Link>
        </h3>
        <p className="mt-4 text-base leading-[1.68] text-[#3F3F3F]">
          {project.excerpt}
        </p>
        <ViewProjectLink slug={project.slug} />
      </Reveal>

      <div className="order-1 lg:order-2 lg:col-span-8">
        <motion.div
          initial={
            prefersReducedMotion
              ? false
              : { opacity: 0.45, clipPath: "inset(0% 0% 0% 8%)" }
          }
          whileInView={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 1.05, ease: EDITORIAL_EASE }}
        >
          <EditorialPhotoFrame
            project={project}
            aspectClass="aspect-[16/10]"
            sizes="(max-width: 1024px) 100vw, 64vw"
          />
        </motion.div>
      </div>
    </article>
  );
}

/** 04 — Exhibition diptych with independent floating detail photograph */
function DiptychEntry({ project }: { project: DisplayProject }) {
  const ref = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const detailFloatY = useTransform(scrollYProgress, [0, 1], [28, -20]);

  return (
    <article
      ref={ref}
      className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12"
    >
      <div className="lg:col-span-8">
        <ImageReveal>
          <EditorialPhotoFrame
            project={project}
            aspectClass="aspect-[4/3]"
            sizes="(max-width: 1024px) 100vw, 64vw"
          />
        </ImageReveal>
      </div>

      <div className="flex flex-col justify-between gap-8 lg:col-span-4">
        {project.secondaryImage && (
          <motion.div
            style={prefersReducedMotion ? undefined : { y: detailFloatY }}
            className="hidden will-change-transform lg:block"
          >
            <ImageReveal delay={0.1}>
              <Link
                href={`/projects/${project.slug}`}
                className="group/sub block overflow-hidden bg-[#F1F1EF]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <Image
                    src={project.secondaryImage}
                    alt={project.secondaryAlt || project.title}
                    fill
                    unoptimized={
                      project.secondaryImage.startsWith("/api/media/") ||
                      project.secondaryImage.startsWith("http")
                    }
                    sizes="30vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover/sub:scale-[1.03]"
                  />
                </div>
              </Link>
            </ImageReveal>
          </motion.div>
        )}

        <Reveal
          delay={0.08}
          className="border-t border-[#E5E5E3] pt-6 lg:border-t-0 lg:pt-2"
        >
          <ProjectMeta project={project} />
          <h3 className="font-editorial mt-2.5 text-3xl leading-[1.08] font-normal tracking-[-0.015em] text-[#111111] md:text-4xl">
            <Link
              href={`/projects/${project.slug}`}
              className="transition-opacity hover:opacity-70"
            >
              {project.title}
            </Link>
          </h3>
          <p className="mt-4 text-base leading-[1.68] text-[#3F3F3F]">
            {project.excerpt}
          </p>
          <ViewProjectLink slug={project.slug} />
        </Reveal>
      </div>
    </article>
  );
}

function JournalEntry({ project }: { project: DisplayProject }) {
  switch (project.layoutVariant) {
    case "panorama":
      return <PanoramaEntry project={project} />;
    case "split":
      return <SplitEntry project={project} />;
    case "offset":
      return <OffsetEntry project={project} />;
    case "diptych":
      return <DiptychEntry project={project} />;
  }
}

export function SpatialJournal({
  projects: incomingProjects,
  showViewAllLink = true,
}: {
  projects?: DisplayProject[];
  showViewAllLink?: boolean;
}) {
  const allProjects: DisplayProject[] =
    incomingProjects && incomingProjects.length > 0
      ? incomingProjects
      : PROJECTS;

  const categories = Array.from(new Set(allProjects.map((p) => p.category)));
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const visibleProjects =
    selectedCategory === "All"
      ? allProjects
      : allProjects.filter((p) => p.category === selectedCategory);

  const hasPlaceholders = allProjects.some((p) => p.isPlaceholder);

  return (
    <section
      id="projects"
      className="scroll-mt-20 border-t border-[#E5E5E3] bg-[#FAFAFA] py-14 md:py-20 lg:py-24"
      aria-labelledby="spatial-journal-heading"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
        {/* Sharp Editorial Header */}
        <div className="grid grid-cols-1 items-end gap-6 border-b border-[#E5E5E3] pb-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <div className="mb-4 flex items-center gap-3">
              <span className="text-xs font-medium tracking-[0.2em] text-[#777777]">
                02
              </span>
              <span className="h-px w-8 bg-[#E5E5E3]" aria-hidden="true" />
              <span className="text-xs font-medium tracking-[0.2em] uppercase text-[#777777]">
                Selected Works
              </span>
            </div>
            <h2
              id="spatial-journal-heading"
              className="text-3xl leading-[1.08] font-semibold tracking-[0.04em] uppercase text-[#111111] sm:text-4xl lg:text-[2.65rem]"
            >
              OUR PROJECTS
            </h2>
            <p className="font-editorial mt-3 text-xl font-normal italic text-[#525252] sm:text-2xl">
              Curated interiors shaped by proportion and light.
            </p>
          </Reveal>

          <Reveal
            delay={0.08}
            className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end lg:text-right"
          >
            <p className="max-w-md text-base leading-[1.68] text-[#3F3F3F]">
              Each project is composed as an individual architectural study —
              balancing structure, material honesty, and daily calm.
            </p>
            {showViewAllLink && (
              <Link
                href="/projects"
                className="roll-trigger editorial-link text-xs font-medium tracking-[0.18em] uppercase text-[#111111]"
              >
                <RollText text="View All Projects" />
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </Reveal>
        </div>

        {/* Category Filter */}
        <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            <button
              type="button"
              onClick={() => setSelectedCategory("All")}
              className={`pb-1 text-xs font-medium tracking-[0.16em] uppercase transition-colors ${
                selectedCategory === "All"
                  ? "border-b border-[#111111] text-[#111111]"
                  : "text-[#525252] hover:text-[#111111]"
              }`}
            >
              All ({allProjects.length})
            </button>
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`pb-1 text-xs font-medium tracking-[0.16em] uppercase transition-colors ${
                  selectedCategory === category
                    ? "border-b border-[#111111] text-[#111111]"
                    : "text-[#525252] hover:text-[#111111]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {hasPlaceholders && (
            <p className="text-xs text-[#525252]">
              Demonstration studies shown until real studio photography is
              published.
            </p>
          )}
        </div>

        {/* Asymmetric Architectural Exhibition */}
        <div className="mt-10 space-y-14 md:mt-12 md:space-y-18 lg:space-y-22">
          {visibleProjects.map((project) => (
            <JournalEntry key={project.slug} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
