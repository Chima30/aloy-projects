"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { SERVICES, type ServiceItem } from "@/data/site";
import { EDITORIAL_EASE, Reveal, RollText } from "@/components/Reveal";

interface ServicesSectionProps {
  services?: ServiceItem[];
  sectionId?: string;
  chapterNumber?: string;
}

/**
 * Each service receives a distinct architectural framing & typographic indent
 * so no two entries feel repetitive, while staying 100% driven by CMS data.
 */
const SERVICE_STAGES = [
  {
    aspectDesktop: "aspect-[16/11]",
    aspectMobile: "aspect-[16/10]",
    stageAlign: "lg:w-full",
    indent: "lg:pl-0",
    captionTag: "Architectural Statement",
  },
  {
    aspectDesktop: "aspect-[3/4]",
    aspectMobile: "aspect-[4/5]",
    stageAlign: "lg:w-[82%] lg:ml-auto",
    indent: "lg:pl-8",
    captionTag: "Spatial Proportion",
  },
  {
    aspectDesktop: "aspect-[4/4.3]",
    aspectMobile: "aspect-[4/4.2]",
    stageAlign: "lg:w-[88%]",
    indent: "lg:pl-3",
    captionTag: "Material Study",
  },
  {
    aspectDesktop: "aspect-[16/10]",
    aspectMobile: "aspect-[16/10]",
    stageAlign: "lg:w-full",
    indent: "lg:pl-10",
    captionTag: "Spatial Realisation",
  },
] as const;

function isExternalOrMedia(src?: string) {
  if (!src) return false;
  return src.startsWith("/api/media/") || src.startsWith("http");
}

export function ServicesSection({
  services: incomingServices,
  sectionId = "services",
  chapterNumber = "04",
}: ServicesSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const serviceList =
    incomingServices && incomingServices.length > 0
      ? incomingServices
      : SERVICES;

  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = activeIndex < serviceList.length ? activeIndex : 0;
  const activeService = serviceList[safeIndex];
  const activeStage = SERVICE_STAGES[safeIndex % SERVICE_STAGES.length];

  return (
    <section
      id={sectionId}
      className="scroll-mt-20 border-t border-[#E5E5E3] bg-white py-16 md:py-22 lg:py-26"
      aria-labelledby={`${sectionId}-heading`}
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
        {/* Refined Editorial Chapter Header */}
        <div className="grid grid-cols-1 items-end gap-6 pb-10 lg:grid-cols-12 lg:pb-14">
          <Reveal className="lg:col-span-7">
            <div className="mb-4 flex items-center gap-3">
              <span className="text-xs font-medium tracking-[0.2em] text-[#777777]">
                {chapterNumber}
              </span>
              <span className="h-px w-8 bg-[#E5E5E3]" aria-hidden="true" />
              <span className="text-xs font-medium tracking-[0.2em] uppercase text-[#777777]">
                Spatial Services Index
              </span>
            </div>
            <h2
              id={`${sectionId}-heading`}
              className="text-3xl leading-[1.08] font-semibold tracking-[0.04em] uppercase text-[#111111] sm:text-4xl lg:text-[2.65rem]"
            >
              OUR SERVICES
            </h2>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-5">
            <p className="max-w-[42ch] text-base leading-[1.68] text-[#3F3F3F] lg:ml-auto">
              Select a discipline to explore how ALOY PROJECTS approaches
              architecture, materiality, and finished living spaces.
            </p>
          </Reveal>
        </div>

        {/* =============================================================== */}
        {/* DESKTOP: ASYMMETRICAL TYPOGRAPHIC INDEX + DYNAMIC PHOTO STAGE   */}
        {/* =============================================================== */}
        <div className="hidden grid-cols-12 items-start gap-12 border-t border-[#E5E5E3] pt-12 lg:grid xl:gap-16">
          {/* Left 6 Columns: Staggered Editorial Typographic Index */}
          <div
            className="col-span-6 space-y-2"
            role="tablist"
            aria-label="ALOY PROJECTS Services"
          >
            {serviceList.map((service, idx) => {
              const isActive = idx === safeIndex;
              const stage = SERVICE_STAGES[idx % SERVICE_STAGES.length];

              return (
                <div
                  key={`${service.number}-${service.title}`}
                  className={`${stage.indent} py-4 transition-all duration-500`}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onFocus={() => setActiveIndex(idx)}
                    onClick={() => setActiveIndex(idx)}
                    className="group flex w-full items-baseline gap-4 text-left focus:outline-none"
                  >
                    <span
                      className={`text-[0.7rem] font-medium tracking-[0.22em] transition-colors duration-300 ${
                        isActive
                          ? "text-[#111111]"
                          : "text-[#9A9A98] group-hover:text-[#525252]"
                      }`}
                    >
                      {service.number}
                    </span>

                    <span className="flex-1">
                      <span
                        className={`font-editorial block text-4xl leading-[1.1] font-normal transition-all duration-500 xl:text-[3.15rem] ${
                          isActive
                            ? "translate-x-1 text-[#111111]"
                            : "text-[#A3A3A0] group-hover:translate-x-1 group-hover:text-[#202020]"
                        }`}
                      >
                        {service.title}
                      </span>
                    </span>

                    <ArrowUpRight
                      aria-hidden="true"
                      className={`h-4 w-4 shrink-0 transition-all duration-300 ${
                        isActive
                          ? "translate-x-0.5 -translate-y-0.5 text-[#111111] opacity-100"
                          : "text-[#777777] opacity-0 group-hover:opacity-60"
                      }`}
                    />
                  </button>

                  {/* Understated hairline + inline editorial description for active service */}
                  <AnimatePresence initial={false}>
                    {isActive && (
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
                        transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
                        className="overflow-hidden"
                      >
                        <div className="pt-4 pb-3 pl-9">
                          <span
                            className="mb-4 block h-px w-12 bg-[#111111]"
                            aria-hidden="true"
                          />
                          <p className="max-w-[44ch] text-base leading-[1.68] text-[#3F3F3F]">
                            {service.description}
                          </p>
                          {service.detailNote && (
                            <p className="mt-4 text-[0.72rem] font-medium tracking-[0.18em] uppercase text-[#525252]">
                              {service.detailNote}
                            </p>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}

            {/* Subtle Closing Enquiry Link */}
            <div className="pt-8">
              <Link
                href="/#contact"
                className="roll-trigger editorial-link text-xs font-medium tracking-[0.2em] uppercase text-[#111111]"
              >
                <RollText text="Discuss Your Project" />
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right 6 Columns: Sticky Dynamic Architectural Photography Stage */}
          <div className="sticky top-28 col-span-6">
            <div
              className={`transition-all duration-700 ease-out ${activeStage.stageAlign}`}
            >
              <AnimatePresence mode="wait">
                <motion.figure
                  key={`${activeService.number}-${activeService.image}`}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 14, clipPath: "inset(4% 0% 0% 0%)" }
                  }
                  animate={{
                    opacity: 1,
                    y: 0,
                    clipPath: "inset(0% 0% 0% 0%)",
                  }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -10 }
                  }
                  transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
                >
                  <div
                    className={`relative ${activeStage.aspectDesktop} w-full overflow-hidden bg-[#F1F1EF]`}
                  >
                    <Image
                      src={activeService.image}
                      alt={activeService.imageAlt || activeService.title}
                      fill
                      unoptimized={isExternalOrMedia(activeService.image)}
                      sizes="48vw"
                      className="object-cover"
                    />
                  </div>

                  <figcaption className="mt-4 flex items-center justify-between gap-4 border-t border-[#E5E5E3] pt-3.5 text-[0.7rem] tracking-[0.18em] uppercase text-[#525252]">
                    <span>
                      {activeService.number} / 0{serviceList.length} —{" "}
                      {activeStage.captionTag}
                    </span>
                    <Link
                      href="/#contact"
                      className="inline-flex items-center gap-1.5 font-medium text-[#111111] transition-opacity hover:opacity-65"
                    >
                      <span>Enquire</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </figcaption>
                </motion.figure>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* =============================================================== */}
        {/* MOBILE / TABLET: DELIBERATE TAP-TO-EXPLORE EDITORIAL INDEX      */}
        {/* =============================================================== */}
        <div className="border-t border-[#E5E5E3] lg:hidden">
          {serviceList.map((service, idx) => {
            const isOpen = idx === safeIndex;
            const stage = SERVICE_STAGES[idx % SERVICE_STAGES.length];

            return (
              <article
                key={`${service.number}-${service.title}`}
                className="border-b border-[#E5E5E3] py-6"
              >
                <button
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-baseline justify-between gap-4 text-left"
                >
                  <div className="flex items-baseline gap-3.5">
                    <span
                      className={`text-[0.7rem] font-medium tracking-[0.2em] ${
                        isOpen ? "text-[#111111]" : "text-[#8A8A87]"
                      }`}
                    >
                      {service.number}
                    </span>
                    <h3
                      className={`font-editorial text-3xl leading-[1.12] font-normal transition-colors ${
                        isOpen ? "text-[#111111]" : "text-[#6E6E6B]"
                      }`}
                    >
                      {service.title}
                    </h3>
                  </div>

                  <span
                    className={`text-[0.68rem] font-medium tracking-[0.18em] uppercase ${
                      isOpen ? "text-[#111111]" : "text-[#777777]"
                    }`}
                  >
                    {isOpen ? "Active" : "View"}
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
                      transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="pt-5">
                        <div
                          className={`relative ${stage.aspectMobile} w-full overflow-hidden bg-[#F1F1EF]`}
                        >
                          <Image
                            src={service.image}
                            alt={service.imageAlt || service.title}
                            fill
                            unoptimized={isExternalOrMedia(service.image)}
                            sizes="100vw"
                            className="object-cover"
                          />
                        </div>

                        <p className="mt-5 max-w-[46ch] text-base leading-[1.68] text-[#3F3F3F]">
                          {service.description}
                        </p>

                        {service.detailNote && (
                          <p className="mt-3.5 text-[0.7rem] font-medium tracking-[0.18em] uppercase text-[#525252]">
                            {service.detailNote}
                          </p>
                        )}

                        <Link
                          href="/#contact"
                          className="editorial-link mt-5 inline-flex text-xs font-medium tracking-[0.18em] uppercase text-[#111111]"
                        >
                          <span>Enquire About This Service</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
