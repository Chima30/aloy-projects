"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { SERVICES, type ServiceItem } from "@/data/site";
import { EDITORIAL_EASE, Reveal } from "@/components/Reveal";

export function ServicesSection({
  services: incomingServices,
}: {
  services?: ServiceItem[];
}) {
  const prefersReducedMotion = useReducedMotion();
  const serviceList =
    incomingServices && incomingServices.length > 0
      ? incomingServices
      : SERVICES;

  return (
    <section
      id="services"
      className="border-t border-[#E5E5E3] bg-white py-20 md:py-32 lg:py-40"
      aria-labelledby="services-heading"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 items-end gap-8 border-b border-[#E5E5E3] pb-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow mb-4 flex items-center gap-2.5 text-[#777777]">
              <span
                className="inline-block h-1.5 w-1.5 bg-[#111111]"
                aria-hidden="true"
              />
              <span>Services</span>
            </p>
            <h2
              id="services-heading"
              className="font-editorial text-4xl leading-[1.04] font-normal tracking-[-0.02em] text-[#111111] sm:text-5xl lg:text-6xl"
            >
              Disciplined execution,{" "}
              <span className="italic">detail by detail.</span>
            </h2>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-5">
            <p className="max-w-md text-[0.9375rem] leading-[1.8] text-[#777777] lg:ml-auto">
              Focused architectural and interior services tailored to the scale,
              brief, and requirements of each project.
            </p>
          </Reveal>
        </div>

        {/* Precise Numbered Editorial Rows with Animated Black Top Hairline */}
        <div className="divide-y divide-[#E5E5E3] border-b border-[#E5E5E3]">
          {serviceList.map((service, idx) => (
            <Reveal key={service.number} delay={idx * 0.05}>
              <article className="group relative grid grid-cols-1 items-center gap-8 py-10 transition-colors duration-300 hover:bg-[#FAFAFA] md:grid-cols-12 md:px-4 md:py-12">
                {/* Animated 1px architectural hairline draw on hover */}
                {!prefersReducedMotion && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-[#111111] transition-transform duration-600 ease-out group-hover:scale-x-100"
                  />
                )}

                {/* Number */}
                <div className="md:col-span-2">
                  <span className="text-xs font-medium tracking-[0.22em] text-[#777777] transition-colors group-hover:text-[#111111]">
                    {service.number} —
                  </span>
                </div>

                {/* Title, description & scope */}
                <div className="md:col-span-6">
                  <h3 className="font-editorial text-3xl leading-[1.1] font-normal text-[#111111] transition-transform duration-500 ease-out group-hover:translate-x-1 md:text-4xl">
                    {service.title}
                  </h3>
                  <p className="mt-3 max-w-xl text-[0.9375rem] leading-[1.8] text-[#777777]">
                    {service.description}
                  </p>
                  {service.detailNote && (
                    <p className="mt-4 text-[0.6875rem] tracking-[0.18em] uppercase text-[#777777]">
                      {service.detailNote}
                    </p>
                  )}
                </div>

                {/* Sharp Architectural Thumbnail */}
                <div className="md:col-span-4">
                  <motion.div
                    initial={
                      prefersReducedMotion
                        ? false
                        : { clipPath: "inset(0% 0% 0% 6%)", opacity: 0.7 }
                    }
                    whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.85,
                      delay: idx * 0.06,
                      ease: EDITORIAL_EASE,
                    }}
                    className="relative aspect-[16/10] w-full overflow-hidden bg-[#F1F1EF]"
                  >
                    <Image
                      src={service.image}
                      alt={service.imageAlt}
                      fill
                      unoptimized={
                        service.image.startsWith("/api/media/") ||
                        service.image.startsWith("http")
                      }
                      sizes="(max-width: 768px) 100vw, 30vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </motion.div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
