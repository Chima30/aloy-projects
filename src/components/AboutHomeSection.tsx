"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SITE } from "@/data/site";
import type { EditableSiteContent } from "@/lib/cms";
import { ImageReveal, Reveal, RollText } from "@/components/Reveal";

const ABOUT_TENETS = [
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

export function AboutHomeSection({
  content,
}: {
  content?: EditableSiteContent["studio"];
}) {
  const headlineLine1 = content?.headlineLine1 || "Beyond aesthetics.";
  const headlineLine2 =
    content?.headlineLine2 || "A way of experiencing space.";
  const intro1 = content?.introParagraph1 || SITE.positioning;
  const intro2 =
    content?.introParagraph2 ||
    "We approach every commission with architectural discipline and human sensitivity — studying how light enters a room, how surfaces invite touch, and how spatial proportion shapes the rhythm of daily life.";
  const quote =
    content?.philosophyQuote ||
    "Good design is not simply about how a space looks. It is about how it feels, how it functions, and how it becomes part of the lives lived within it.";
  const imageSrc = content?.studioImage || "/images/studio-threshold.jpg";
  const imageAlt =
    content?.studioImageAlt ||
    "Quiet arched plaster threshold with stone plinth and natural sunlight";

  return (
    <section
      id="about"
      aria-labelledby="about-home-heading"
      className="scroll-mt-20 bg-white py-16 md:py-22 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Editorial Brand Introduction */}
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

              <h2
                id="about-home-heading"
                className="text-3xl leading-[1.08] font-semibold tracking-[0.04em] uppercase text-[#111111] sm:text-4xl lg:text-[2.65rem]"
              >
                ABOUT US
              </h2>

              <p className="font-editorial mt-6 max-w-[28ch] text-2xl leading-[1.28] font-normal text-[#111111] sm:text-[1.85rem]">
                {headlineLine1}{" "}
                <span className="italic">{headlineLine2}</span>
              </p>
            </Reveal>

            <Reveal
              delay={0.08}
              className="mt-6 max-w-[50ch] space-y-4 text-base leading-[1.68] text-[#3F3F3F]"
            >
              <p>{intro1}</p>
              <p>{intro2}</p>
            </Reveal>

            {quote && (
              <Reveal
                delay={0.14}
                className="mt-8 border-l border-[#111111] pl-5"
              >
                <blockquote className="font-editorial max-w-[42ch] text-xl leading-[1.42] font-normal italic text-[#111111]">
                  &ldquo;{quote}&rdquo;
                </blockquote>
              </Reveal>
            )}

            <Reveal delay={0.18} className="mt-8">
              <Link
                href="/about"
                className="roll-trigger editorial-link text-xs font-medium tracking-[0.18em] uppercase text-[#111111]"
              >
                <RollText text="Read Full Story" />
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>

          {/* Right Column: Integrated Architectural Photograph + Tenets Strip */}
          <div className="lg:col-span-7">
            <ImageReveal>
              <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#F1F1EF]">
                <Image
                  src={imageSrc}
                  alt={imageAlt}
                  fill
                  unoptimized={
                    imageSrc.startsWith("/api/media/") ||
                    imageSrc.startsWith("http")
                  }
                  sizes="(max-width: 1024px) 100vw, 56vw"
                  className="object-cover"
                />
              </div>
            </ImageReveal>

            <div className="mt-3 flex items-center justify-between text-[0.7rem] tracking-[0.16em] uppercase text-[#777777]">
              <span>Architecture · Material · Atmosphere</span>
              <span>ALOY PROJECTS</span>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 border-t border-[#E5E5E3] pt-7 sm:grid-cols-3">
              {ABOUT_TENETS.map((item) => (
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
  );
}
