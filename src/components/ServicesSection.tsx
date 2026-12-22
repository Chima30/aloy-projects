"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SERVICES, type ServiceItem } from "@/data/site";
import { ImageReveal, Reveal, RollText } from "@/components/Reveal";

export function ServicesSection({
  services: incomingServices,
}: {
  services?: ServiceItem[];
}) {
  const serviceList =
    incomingServices && incomingServices.length > 0
      ? incomingServices
      : SERVICES;

  return (
    <section
      id="services"
      className="scroll-mt-20 border-t border-[#E5E5E3] bg-[#FAFAFA] py-16 md:py-22 lg:py-24"
      aria-labelledby="services-heading"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
        {/* Editorial Chapter Header */}
        <div className="grid grid-cols-1 items-end gap-6 border-b border-[#E5E5E3] pb-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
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
              id="services-heading"
              className="text-3xl leading-[1.08] font-semibold tracking-[0.04em] uppercase text-[#111111] sm:text-4xl lg:text-[2.65rem]"
            >
              OUR SERVICES
            </h2>
            <p className="font-editorial mt-3 text-xl font-normal italic text-[#525252] sm:text-2xl">
              Disciplined execution, detail by detail.
            </p>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-5">
            <p className="max-w-[44ch] text-base leading-[1.68] text-[#3F3F3F] lg:ml-auto">
              Focused architectural and interior services tailored to the scale,
              brief, and requirements of each residential or commercial project.
            </p>
          </Reveal>
        </div>

        {/* Asymmetrical Editorial Services Compositions */}
        <div className="mt-12 space-y-16 md:mt-16 md:space-y-24">
          {serviceList.map((service, idx) => {
            const pattern = idx % 4;
            const isUnoptimized =
              service.image.startsWith("/api/media/") ||
              service.image.startsWith("http");

            // Pattern 0: Wide architectural landscape left (7 cols) + copy right (5 cols)
            // Pattern 1: Copy left (5 cols) + tall architectural portrait offset right (6 cols)
            // Pattern 2: Editorial portrait left (5 cols) + structured copy right (6 cols)
            // Pattern 3: Copy left (5 cols) + wide landscape right (7 cols)
            const imageFirst = pattern === 0 || pattern === 2;
            const imageCols =
              pattern === 0 || pattern === 3
                ? "lg:col-span-7"
                : pattern === 1
                  ? "lg:col-span-6 lg:col-start-7"
                  : "lg:col-span-5";
            const copyCols =
              pattern === 0 || pattern === 3
                ? "lg:col-span-5"
                : pattern === 1
                  ? "lg:col-span-5"
                  : "lg:col-span-6 lg:col-start-7";
            const aspectClass =
              pattern === 1
                ? "aspect-[4/4.6]"
                : pattern === 2
                  ? "aspect-[4/4.2]"
                  : "aspect-[16/10]";

            const imageBlock = (
              <div className={`${imageCols} ${imageFirst ? "order-1" : "order-1 lg:order-2"}`}>
                <ImageReveal>
                  <div
                    className={`group/img relative ${aspectClass} w-full overflow-hidden bg-[#F1F1EF]`}
                  >
                    <Image
                      src={service.image}
                      alt={service.imageAlt || service.title}
                      fill
                      unoptimized={isUnoptimized}
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover/img:scale-[1.03]"
                    />
                  </div>
                </ImageReveal>
              </div>
            );

            const copyBlock = (
              <Reveal
                delay={0.08}
                className={`${copyCols} ${imageFirst ? "order-2 lg:pl-6" : "order-2 lg:order-1 lg:pr-6"}`}
              >
                <div className="flex items-center gap-3 text-xs font-medium tracking-[0.2em] uppercase text-[#777777]">
                  <span className="text-[#111111]">{service.number}</span>
                  <span className="h-px w-8 bg-[#E5E5E3]" aria-hidden="true" />
                  <span>Service</span>
                </div>

                <h3 className="font-editorial mt-4 text-3xl leading-[1.12] font-normal text-[#111111] sm:text-4xl lg:text-[2.65rem]">
                  {service.title}
                </h3>

                <p className="mt-4 max-w-[46ch] text-base leading-[1.68] text-[#3F3F3F]">
                  {service.description}
                </p>

                {service.detailNote && (
                  <p className="mt-6 border-t border-[#E5E5E3] pt-4 text-xs font-medium tracking-[0.16em] uppercase text-[#525252]">
                    {service.detailNote}
                  </p>
                )}

                <div className="mt-6">
                  <Link
                    href="/#contact"
                    className="roll-trigger editorial-link text-xs font-medium tracking-[0.18em] uppercase text-[#111111]"
                  >
                    <RollText text="Enquire About This Service" />
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </Reveal>
            );

            return (
              <article
                key={`${service.number}-${service.title}`}
                className={`grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12 ${
                  idx > 0 ? "border-t border-[#E5E5E3] pt-14 md:pt-18" : ""
                }`}
              >
                {imageFirst ? (
                  <>
                    {imageBlock}
                    {copyBlock}
                  </>
                ) : (
                  <>
                    {copyBlock}
                    {imageBlock}
                  </>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
