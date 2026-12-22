"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, Minus, Plus } from "lucide-react";
import type { CmsProject, EditableSiteContent } from "@/lib/cms";
import { SITE } from "@/data/site";
import { EDITORIAL_EASE, ImageReveal, Reveal, RollText } from "@/components/Reveal";

interface AboutPageViewProps {
  siteContent: EditableSiteContent;
  projects: CmsProject[];
}

const TENETS = [
  {
    num: "01",
    label: "Proportion",
    text: "Sightlines, volume, and natural daylight calibrated before decoration.",
  },
  {
    num: "02",
    label: "Materiality",
    text: "Honest stone, timber, plaster, and textiles chosen to age with quiet depth.",
  },
  {
    num: "03",
    label: "Living",
    text: "Spaces resolved around daily comfort, privacy, and how people truly move.",
  },
] as const;

const FOUNDER_DETAIL_STRIP = [
  {
    src: "/images/material-stone.jpg",
    alt: "Honed natural stone and architectural surface detail",
  },
  {
    src: "/images/material-wood.jpg",
    alt: "Warm natural timber joinery and grain study",
  },
  {
    src: "/images/material-lighting.jpg",
    alt: "Sculptural architectural wall light in alabaster and bronze",
  },
] as const;

function isExternalOrMedia(src?: string) {
  if (!src) return false;
  return src.startsWith("/api/media/") || src.startsWith("http");
}

export function AboutPageView({ siteContent, projects }: AboutPageViewProps) {
  const { studio, founder, services, contact } = siteContent;
  const [openService, setOpenService] = useState<number>(0);
  const prefersReducedMotion = useReducedMotion();

  const waNumber = contact.whatsappNumber || SITE.whatsappNumber;
  const whatsappUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    SITE.whatsappMessage
  )}`;

  const featuredProjects = projects.slice(0, 4);
  const leadProject = featuredProjects[0];
  const diptychLeft = featuredProjects[1];
  const diptychRight = featuredProjects[2];
  const closingProject = featuredProjects[3];

  const aboutImage = studio.studioImage || "/images/studio-threshold.jpg";
  const founderPortrait = founder.portraitImage || "/images/material-craft.jpg";

  return (
    <main className="bg-white pt-20 text-[#111111]">
      {/* Top Editorial Breadcrumb & Chapter Index */}
      <div className="border-b border-[#E5E5E3]">
        <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-4 px-6 py-4 md:px-12 lg:px-16">
          <Link
            href="/"
            className="editorial-link text-[0.7rem] font-medium tracking-[0.2em] uppercase text-[#525252] hover:text-[#111111]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>

          <nav
            aria-label="Page chapters"
            className="hidden items-center gap-7 text-[0.7rem] font-medium tracking-[0.18em] uppercase text-[#525252] md:flex"
          >
            <a href="#about-us" className="transition-colors hover:text-[#111111]">
              01 About Us
            </a>
            <a href="#our-projects" className="transition-colors hover:text-[#111111]">
              02 Our Projects
            </a>
            <a href="#founder" className="transition-colors hover:text-[#111111]">
              03 Founder
            </a>
            <a href="#our-services" className="transition-colors hover:text-[#111111]">
              04 Our Services
            </a>
          </nav>
        </div>
      </div>

      {/* ================================================================= */}
      {/* CHAPTER 01 — ABOUT US                                             */}
      {/* ================================================================= */}
      <section
        id="about-us"
        aria-labelledby="about-us-heading"
        className="scroll-mt-24 py-14 md:py-20"
      >
        <div className="mx-auto max-w-[1380px] px-6 md:px-12 lg:px-16">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left Column: Structured Editorial Introduction */}
            <div className="lg:col-span-5">
              <Reveal>
                <div className="mb-5 flex items-center gap-3">
                  <span className="text-xs font-medium tracking-[0.2em] text-[#777777]">
                    01
                  </span>
                  <span className="h-px w-8 bg-[#E5E5E3]" aria-hidden="true" />
                  <span className="text-xs font-medium tracking-[0.2em] uppercase text-[#777777]">
                    ALOY PROJECTS
                  </span>
                </div>

                <h1
                  id="about-us-heading"
                  className="text-3xl leading-[1.08] font-semibold tracking-[0.04em] uppercase text-[#111111] sm:text-4xl lg:text-[2.65rem]"
                >
                  ABOUT US
                </h1>

                <p className="font-editorial mt-6 max-w-[30ch] text-2xl leading-[1.3] font-normal text-[#111111] sm:text-[1.75rem]">
                  {studio.headlineLine1}{" "}
                  <span className="italic">{studio.headlineLine2}</span>
                </p>
              </Reveal>

              <Reveal
                delay={0.08}
                className="mt-6 max-w-[52ch] space-y-4 text-base leading-[1.68] text-[#3F3F3F]"
              >
                <p>{studio.introParagraph1}</p>
                <p>{studio.introParagraph2}</p>
              </Reveal>

              {studio.philosophyQuote && (
                <Reveal
                  delay={0.14}
                  className="mt-8 border-l border-[#111111] pl-5"
                >
                  <blockquote className="font-editorial max-w-[42ch] text-xl leading-[1.42] font-normal italic text-[#111111]">
                    &ldquo;{studio.philosophyQuote}&rdquo;
                  </blockquote>
                </Reveal>
              )}
            </div>

            {/* Right Column: Integrated Architectural Photograph + Tenets Strip */}
            <div className="lg:col-span-7">
              <ImageReveal>
                <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#F1F1EF]">
                  <Image
                    src={aboutImage}
                    alt={
                      studio.studioImageAlt ||
                      "ALOY PROJECTS architectural interior space"
                    }
                    fill
                    priority
                    unoptimized={isExternalOrMedia(aboutImage)}
                    sizes="(max-width: 1024px) 100vw, 56vw"
                    className="object-cover"
                  />
                </div>
              </ImageReveal>

              <div className="mt-3 flex items-center justify-between text-[0.7rem] tracking-[0.16em] uppercase text-[#777777]">
                <span>Architecture · Material · Atmosphere</span>
                <span>01 / 04</span>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 border-t border-[#E5E5E3] pt-7 sm:grid-cols-3">
                {TENETS.map((item) => (
                  <div key={item.num}>
                    <p className="text-[0.7rem] font-medium tracking-[0.18em] uppercase text-[#777777]">
                      {item.num} — {item.label}
                    </p>
                    <p className="mt-2 text-sm leading-[1.6] text-[#3F3F3F]">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* CHAPTER 02 — OUR PROJECTS                                         */}
      {/* ================================================================= */}
      <section
        id="our-projects"
        aria-labelledby="our-projects-heading"
        className="scroll-mt-24 border-t border-[#E5E5E3] bg-[#FAFAFA] py-14 md:py-20"
      >
        <div className="mx-auto max-w-[1380px] px-6 md:px-12 lg:px-16">
          {/* Chapter Header */}
          <div className="flex flex-col justify-between gap-6 border-b border-[#E5E5E3] pb-8 md:flex-row md:items-end">
            <div>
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
                id="our-projects-heading"
                className="text-3xl leading-[1.08] font-semibold tracking-[0.04em] uppercase text-[#111111] sm:text-4xl"
              >
                OUR PROJECTS
              </h2>
            </div>

            <div className="flex flex-col items-start gap-3 md:items-end">
              <p className="max-w-[40ch] text-sm leading-[1.65] text-[#3F3F3F] md:text-right">
                Curated residential, commercial, and hospitality environments shaped
                through proportion, light, and material restraint.
              </p>
              <Link
                href="/projects"
                className="roll-trigger editorial-link text-xs font-medium tracking-[0.18em] uppercase text-[#111111]"
              >
                <RollText text="View All Projects" />
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Curated Asymmetrical Editorial Portfolio */}
          {featuredProjects.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-base text-[#525252]">
                Published projects added in the studio dashboard will appear here
                automatically.
              </p>
            </div>
          ) : (
            <div className="mt-10 space-y-14 md:mt-12 md:space-y-16">
              {/* Row 1: Wide Feature Composition */}
              {leadProject && (
                <article className="group grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                  <Link
                    href={`/projects/${leadProject.slug}`}
                    className="block overflow-hidden bg-[#F1F1EF] lg:col-span-8"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden">
                      <Image
                        src={leadProject.heroImage}
                        alt={leadProject.heroAlt || leadProject.title}
                        fill
                        unoptimized={isExternalOrMedia(leadProject.heroImage)}
                        sizes="(max-width: 1024px) 100vw, 64vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                  </Link>

                  <div className="lg:col-span-4">
                    <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#777777]">
                      {leadProject.category}
                      {leadProject.location ? ` · ${leadProject.location}` : ""}
                      {leadProject.year ? ` · ${leadProject.year}` : ""}
                    </p>
                    <h3 className="font-editorial mt-3 text-3xl leading-[1.15] font-normal text-[#111111] sm:text-4xl">
                      <Link
                        href={`/projects/${leadProject.slug}`}
                        className="transition-opacity hover:opacity-70"
                      >
                        {leadProject.title}
                      </Link>
                    </h3>
                    <p className="mt-4 max-w-[42ch] text-base leading-[1.65] text-[#3F3F3F]">
                      {leadProject.excerpt}
                    </p>
                    <Link
                      href={`/projects/${leadProject.slug}`}
                      className="editorial-link mt-6 inline-flex text-xs font-medium tracking-[0.18em] uppercase text-[#111111]"
                    >
                      <span>Explore Project</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              )}

              {/* Row 2: Asymmetrical Portrait + Landscape Diptych */}
              {(diptychLeft || diptychRight) && (
                <div className="grid grid-cols-1 items-start gap-10 border-t border-[#E5E5E3] pt-12 lg:grid-cols-12 lg:gap-12">
                  {diptychLeft && (
                    <article className="group lg:col-span-5">
                      <Link
                        href={`/projects/${diptychLeft.slug}`}
                        className="block overflow-hidden bg-[#F1F1EF]"
                      >
                        <div className="relative aspect-[4/5] w-full overflow-hidden">
                          <Image
                            src={diptychLeft.heroImage}
                            alt={diptychLeft.heroAlt || diptychLeft.title}
                            fill
                            unoptimized={isExternalOrMedia(diptychLeft.heroImage)}
                            sizes="(max-width: 1024px) 100vw, 40vw"
                            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                          />
                        </div>
                      </Link>

                      <div className="mt-5">
                        <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#777777]">
                          {diptychLeft.category}
                          {diptychLeft.location ? ` · ${diptychLeft.location}` : ""}
                        </p>
                        <h3 className="font-editorial mt-2 text-2xl leading-[1.2] font-normal text-[#111111] sm:text-3xl">
                          <Link
                            href={`/projects/${diptychLeft.slug}`}
                            className="transition-opacity hover:opacity-70"
                          >
                            {diptychLeft.title}
                          </Link>
                        </h3>
                        <p className="mt-2.5 max-w-[44ch] text-sm leading-[1.65] text-[#3F3F3F]">
                          {diptychLeft.excerpt}
                        </p>
                        <Link
                          href={`/projects/${diptychLeft.slug}`}
                          className="editorial-link mt-4 inline-flex text-xs font-medium tracking-[0.18em] uppercase text-[#111111]"
                        >
                          <span>Explore Project</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  )}

                  {diptychRight && (
                    <article className="group lg:col-span-7 lg:mt-12">
                      <Link
                        href={`/projects/${diptychRight.slug}`}
                        className="block overflow-hidden bg-[#F1F1EF]"
                      >
                        <div className="relative aspect-[16/11] w-full overflow-hidden">
                          <Image
                            src={diptychRight.heroImage}
                            alt={diptychRight.heroAlt || diptychRight.title}
                            fill
                            unoptimized={isExternalOrMedia(diptychRight.heroImage)}
                            sizes="(max-width: 1024px) 100vw, 56vw"
                            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                          />
                        </div>
                      </Link>

                      <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#777777]">
                            {diptychRight.category}
                            {diptychRight.location
                              ? ` · ${diptychRight.location}`
                              : ""}
                          </p>
                          <h3 className="font-editorial mt-2 text-2xl leading-[1.2] font-normal text-[#111111] sm:text-3xl">
                            <Link
                              href={`/projects/${diptychRight.slug}`}
                              className="transition-opacity hover:opacity-70"
                            >
                              {diptychRight.title}
                            </Link>
                          </h3>
                          <p className="mt-2.5 max-w-[48ch] text-sm leading-[1.65] text-[#3F3F3F]">
                            {diptychRight.excerpt}
                          </p>
                        </div>

                        <Link
                          href={`/projects/${diptychRight.slug}`}
                          className="editorial-link shrink-0 text-xs font-medium tracking-[0.18em] uppercase text-[#111111]"
                        >
                          <span>Explore Project</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  )}
                </div>
              )}

              {/* Row 3: Optional Fourth Project Band */}
              {closingProject && (
                <article className="group grid grid-cols-1 items-center gap-8 border-t border-[#E5E5E3] pt-12 lg:grid-cols-12 lg:gap-12">
                  <div className="order-2 lg:order-1 lg:col-span-5">
                    <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#777777]">
                      {closingProject.category}
                      {closingProject.location ? ` · ${closingProject.location}` : ""}
                    </p>
                    <h3 className="font-editorial mt-3 text-3xl leading-[1.15] font-normal text-[#111111]">
                      <Link
                        href={`/projects/${closingProject.slug}`}
                        className="transition-opacity hover:opacity-70"
                      >
                        {closingProject.title}
                      </Link>
                    </h3>
                    <p className="mt-3.5 max-w-[44ch] text-base leading-[1.65] text-[#3F3F3F]">
                      {closingProject.excerpt}
                    </p>
                    <Link
                      href={`/projects/${closingProject.slug}`}
                      className="editorial-link mt-5 inline-flex text-xs font-medium tracking-[0.18em] uppercase text-[#111111]"
                    >
                      <span>Explore Project</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>

                  <Link
                    href={`/projects/${closingProject.slug}`}
                    className="order-1 block overflow-hidden bg-[#F1F1EF] lg:order-2 lg:col-span-7"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden">
                      <Image
                        src={closingProject.heroImage}
                        alt={closingProject.heroAlt || closingProject.title}
                        fill
                        unoptimized={isExternalOrMedia(closingProject.heroImage)}
                        sizes="(max-width: 1024px) 100vw, 56vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                  </Link>
                </article>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ================================================================= */}
      {/* CHAPTER 03 — FOUNDER: HOPE                                        */}
      {/* ================================================================= */}
      <section
        id="founder"
        aria-labelledby="founder-chapter-heading"
        className="scroll-mt-24 border-t border-[#E5E5E3] bg-white py-14 md:py-20"
      >
        <div className="mx-auto max-w-[1380px] px-6 md:px-12 lg:px-16">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Prominent Editorial Founder Portrait (replaceable in /admin) */}
            <div className="lg:col-span-5">
              <ImageReveal>
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F1F1EF]">
                  <Image
                    src={founderPortrait}
                    alt={
                      founder.portraitAlt ||
                      `${founder.name} — ${founder.role}`
                    }
                    fill
                    unoptimized={isExternalOrMedia(founderPortrait)}
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover object-center"
                  />
                </div>
              </ImageReveal>
              <div className="mt-3 flex items-center justify-between text-[0.7rem] tracking-[0.16em] uppercase text-[#777777]">
                <span>{founder.name}</span>
                <span>{founder.role}</span>
              </div>
            </div>

            {/* Right Column: FOUNDER Heading, Hope Designation, Tactile Triptych, Bio */}
            <div className="lg:col-span-7 lg:pl-4">
              <Reveal>
                <div className="mb-4 flex items-center gap-3">
                  <span className="text-xs font-medium tracking-[0.2em] text-[#777777]">
                    03
                  </span>
                  <span className="h-px w-8 bg-[#E5E5E3]" aria-hidden="true" />
                  <h2
                    id="founder-chapter-heading"
                    className="text-xs font-semibold tracking-[0.24em] uppercase text-[#111111]"
                  >
                    FOUNDER
                  </h2>
                </div>

                <p className="text-3xl leading-[1.1] font-semibold tracking-[0.02em] text-[#111111] sm:text-4xl lg:text-[2.75rem]">
                  {founder.name}
                </p>
                <p className="mt-1.5 text-lg font-normal text-[#525252] sm:text-xl">
                  {founder.role}
                </p>
              </Reveal>

              {/* Editorial 3-Frame Tactile Study Strip */}
              <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-4">
                {FOUNDER_DETAIL_STRIP.map((frame) => (
                  <div
                    key={frame.src}
                    className="relative aspect-[4/5] overflow-hidden bg-[#F1F1EF]"
                  >
                    <Image
                      src={frame.src}
                      alt={frame.alt}
                      fill
                      sizes="(max-width: 1024px) 30vw, 18vw"
                      className="object-cover grayscale-[20%] transition-transform duration-700 hover:scale-[1.04]"
                    />
                  </div>
                ))}
              </div>

              {/* Personal Introduction & Philosophy */}
              <Reveal
                delay={0.08}
                className="mt-8 max-w-[56ch] space-y-4 text-base leading-[1.68] text-[#3F3F3F]"
              >
                <p>{founder.introParagraph1}</p>
                <p>{founder.introParagraph2}</p>
              </Reveal>

              {founder.philosophyQuote && (
                <Reveal
                  delay={0.14}
                  className="mt-7 border-l border-[#111111] pl-5"
                >
                  <blockquote className="font-editorial max-w-[46ch] text-2xl leading-[1.38] font-normal italic text-[#111111]">
                    &ldquo;{founder.philosophyQuote}&rdquo;
                  </blockquote>
                </Reveal>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-6">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="roll-trigger inline-flex items-center gap-2 bg-[#111111] px-6 py-3.5 text-xs font-medium tracking-[0.18em] uppercase text-white transition-colors hover:bg-[#202020]"
                >
                  <RollText text="Book a Consultation" />
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* CHAPTER 04 — OUR SERVICES                                         */}
      {/* ================================================================= */}
      <section
        id="our-services"
        aria-labelledby="our-services-heading"
        className="scroll-mt-24 border-t border-[#E5E5E3] bg-[#FAFAFA] py-14 md:py-20"
      >
        <div className="mx-auto max-w-[1380px] px-6 md:px-12 lg:px-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Left Sticky Summary Column */}
            <div className="lg:col-span-4">
              <div className="mb-4 flex items-center gap-3">
                <span className="text-xs font-medium tracking-[0.2em] text-[#777777]">
                  04
                </span>
                <span className="h-px w-8 bg-[#E5E5E3]" aria-hidden="true" />
                <span className="text-xs font-medium tracking-[0.2em] uppercase text-[#777777]">
                  Disciplines
                </span>
              </div>

              <h2
                id="our-services-heading"
                className="text-3xl leading-[1.08] font-semibold tracking-[0.04em] uppercase text-[#111111] sm:text-4xl"
              >
                OUR SERVICES
              </h2>

              <p className="mt-5 max-w-[38ch] text-base leading-[1.68] text-[#3F3F3F]">
                Structured design capabilities spanning concept, spatial planning,
                material curation, and execution.
              </p>

              <div className="mt-8 flex flex-col items-start gap-3.5">
                <Link
                  href="/#contact"
                  className="roll-trigger editorial-link text-xs font-medium tracking-[0.18em] uppercase text-[#111111]"
                >
                  <RollText text="Enquire About a Project" />
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link text-xs font-medium tracking-[0.18em] uppercase text-[#525252] hover:text-[#111111]"
                >
                  <span>Direct WhatsApp Consultation</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Right Compact Numbered Editorial Accordion */}
            <div className="lg:col-span-8">
              <div className="divide-y divide-[#E5E5E3] border-t border-b border-[#E5E5E3]">
                {services.map((service, idx) => {
                  const isOpen = openService === idx;
                  return (
                    <div key={`${service.number}-${service.title}`} className="py-5">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenService(isOpen ? -1 : idx)
                        }
                        aria-expanded={isOpen}
                        className="group flex w-full items-center justify-between gap-4 text-left"
                      >
                        <div className="flex items-baseline gap-5 sm:gap-7">
                          <span className="text-xs font-medium tracking-[0.2em] text-[#777777]">
                            {service.number}
                          </span>
                          <span className="text-lg font-medium tracking-[-0.01em] text-[#111111] transition-opacity group-hover:opacity-70 sm:text-xl">
                            {service.title}
                          </span>
                        </div>

                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#E5E5E3] text-[#111111] transition-colors group-hover:border-[#111111]"
                          aria-hidden="true"
                        >
                          {isOpen ? (
                            <Minus className="h-3.5 w-3.5" />
                          ) : (
                            <Plus className="h-3.5 w-3.5" />
                          )}
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={
                              prefersReducedMotion
                                ? { opacity: 1 }
                                : { height: 0, opacity: 0 }
                            }
                            animate={{ height: "auto", opacity: 1 }}
                            exit={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : { height: 0, opacity: 0 }
                            }
                            transition={{
                              duration: 0.35,
                              ease: EDITORIAL_EASE,
                            }}
                            className="overflow-hidden"
                          >
                            <div className="grid grid-cols-1 items-center gap-6 pt-5 pl-0 sm:grid-cols-12 sm:pl-12">
                              <p className="max-w-[52ch] text-base leading-[1.68] text-[#3F3F3F] sm:col-span-8">
                                {service.description}
                              </p>
                              {service.image && (
                                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F1F1EF] sm:col-span-4">
                                  <Image
                                    src={service.image}
                                    alt={service.imageAlt || service.title}
                                    fill
                                    unoptimized={isExternalOrMedia(service.image)}
                                    sizes="(max-width: 640px) 100vw, 22vw"
                                    className="object-cover"
                                  />
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>

              {/* Compact Closing Enquiry Strip */}
              <div className="mt-10 flex flex-col items-start justify-between gap-5 bg-[#111111] px-7 py-8 text-white sm:flex-row sm:items-center sm:px-9">
                <div>
                  <p className="text-[0.7rem] font-medium tracking-[0.2em] uppercase text-white/55">
                    Start a Conversation
                  </p>
                  <p className="font-editorial mt-1.5 text-2xl font-normal text-white sm:text-3xl">
                    Have a space in mind?
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-white px-5 py-3 text-xs font-medium tracking-[0.18em] uppercase text-[#111111] transition-colors hover:bg-[#F1F1EF]"
                  >
                    <span>Book a Consultation</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <Link
                    href="/#contact"
                    className="inline-flex items-center border border-white/30 px-5 py-3 text-xs font-medium tracking-[0.18em] uppercase text-white transition-colors hover:border-white"
                  >
                    Contact Form
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
