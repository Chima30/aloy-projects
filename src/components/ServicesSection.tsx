"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { SERVICES, type ServiceItem } from "@/data/site";
import { EDITORIAL_EASE, Reveal } from "@/components/Reveal";

interface ServicesSectionProps {
  services?: ServiceItem[];
  sectionId?: string;
}

function isExternalOrMedia(src?: string) {
  if (!src) return false;
  return src.startsWith("/api/media/") || src.startsWith("http");
}

export function ServicesSection({
  services: incomingServices,
  sectionId = "services",
}: ServicesSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const serviceList =
    incomingServices && incomingServices.length > 0
      ? incomingServices
      : SERVICES;

  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section
      id={sectionId}
      data-nav-theme="dark"
      className="scroll-mt-20 bg-[#111111] py-16 text-white md:py-24"
      aria-labelledby={`${sectionId}-heading`}
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
        {/* Clean, Uncluttered Editorial Header */}
        <div className="flex flex-col justify-between gap-5 pb-10 md:flex-row md:items-end md:pb-14">
          <Reveal>
            <h2
              id={`${sectionId}-heading`}
              className="text-3xl leading-[1.08] font-semibold tracking-[0.04em] uppercase text-white sm:text-4xl lg:text-[2.65rem]"
            >
              OUR SERVICES
            </h2>
          </Reveal>

          <Reveal delay={0.08}>
            <p className="max-w-[44ch] text-sm leading-[1.65] text-white/60 sm:text-base">
              Focused architectural and interior services tailored to the scale,
              brief, and requirements of each space.
            </p>
          </Reveal>
        </div>

        {/* Sleek Dark Editorial Expandable Rows */}
        <div className="divide-y divide-white/12 border-t border-b border-white/12">
          {serviceList.map((service, idx) => {
            const isOpen = openIndex === idx;
            const num = service.number || String(idx + 1).padStart(2, "0");

            return (
              <article key={`${num}-${service.title}`} className="group">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="grid w-full grid-cols-12 items-center gap-4 py-6 text-left transition-colors duration-300 hover:bg-white/[0.025] sm:gap-6 md:py-8"
                >
                  {/* Row Number */}
                  <div className="col-span-2 sm:col-span-1">
                    <span className="text-sm font-medium tracking-[0.08em] text-white/75">
                      {num}
                    </span>
                  </div>

                  {/* Crisp Architectural Thumbnail */}
                  <div className="col-span-4 sm:col-span-3 md:col-span-2">
                    <div className="relative aspect-[16/10] w-full max-w-[140px] overflow-hidden rounded-sm bg-white/5">
                      <Image
                        src={service.image}
                        alt={service.imageAlt || service.title}
                        fill
                        unoptimized={isExternalOrMedia(service.image)}
                        sizes="160px"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                      />
                    </div>
                  </div>

                  {/* Service Title & Concise Subtitle */}
                  <div className="col-span-10 col-start-3 sm:col-span-6 sm:col-start-5 md:col-span-7 md:col-start-5">
                    <h3 className="text-lg leading-[1.2] font-medium tracking-[-0.01em] text-white sm:text-xl md:text-2xl">
                      {service.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 max-w-[52ch] text-sm leading-[1.6] text-white/55">
                      {service.description}
                    </p>
                  </div>

                  {/* Minimalist Circular + / - Control */}
                  <div className="col-span-2 col-start-11 row-start-1 flex justify-end sm:col-span-2 sm:row-start-auto md:col-span-1 md:col-start-12">
                    <span
                      aria-hidden="true"
                      className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 sm:h-11 sm:w-11 ${
                        isOpen
                          ? "border-white bg-white text-[#111111]"
                          : "border-white/15 bg-white/[0.06] text-white/85 group-hover:border-white/40 group-hover:bg-white/12"
                      }`}
                    >
                      {isOpen ? (
                        <Minus className="h-4 w-4" strokeWidth={1.5} />
                      ) : (
                        <Plus className="h-4 w-4" strokeWidth={1.5} />
                      )}
                    </span>
                  </div>
                </button>

                {/* Expanded Editorial Detail Drawer */}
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
                      <div className="grid grid-cols-1 items-center gap-8 pt-2 pb-10 md:grid-cols-12 md:pb-12">
                        <div className="md:col-span-5 md:col-start-2">
                          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-sm bg-white/5">
                            <Image
                              src={service.image}
                              alt={service.imageAlt || service.title}
                              fill
                              unoptimized={isExternalOrMedia(service.image)}
                              sizes="(max-width: 768px) 100vw, 40vw"
                              className="object-cover"
                            />
                          </div>
                        </div>

                        <div className="md:col-span-5 md:col-start-7">
                          <p className="text-base leading-[1.72] text-white/80">
                            {service.description}
                          </p>

                          {service.detailNote && (
                            <p className="mt-5 border-t border-white/12 pt-4 text-xs font-medium tracking-[0.18em] uppercase text-white/55">
                              {service.detailNote}
                            </p>
                          )}

                          <Link
                            href="/#contact"
                            className="mt-6 inline-flex items-center gap-2 border border-white/25 px-5 py-2.5 text-xs font-medium tracking-[0.18em] uppercase text-white transition-colors hover:border-white hover:bg-white hover:text-[#111111]"
                          >
                            <span>Enquire About This Service</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </div>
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
