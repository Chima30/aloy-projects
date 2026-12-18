"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SITE } from "@/data/site";
import type { EditableSiteContent } from "@/lib/cms";
import { ImageReveal, Reveal, RollText } from "@/components/Reveal";

const STUDIO_PILLARS = [
  {
    index: "01",
    title: "Proportion & Daylight",
    body: "Before selecting a single finish, we study volume, sightlines, and the quiet path of natural light across every room.",
  },
  {
    index: "02",
    title: "Material Clarity",
    body: "Natural stone, timber joinery, raw linen, and matte plaster are detailed with architectural precision so spaces age gracefully.",
  },
  {
    index: "03",
    title: "Everyday Living",
    body: "Minimalism should feel calm and livable — composed around the rituals, comfort, and character of the people who inhabit it.",
  },
] as const;

export function StudioSection({
  content,
}: {
  content?: EditableSiteContent["studio"];
}) {
  const [storyExpanded, setStoryExpanded] = useState(false);

  const headlineLine1 = content?.headlineLine1 || "Beyond aesthetics.";
  const headlineLine2 = content?.headlineLine2 || "A way of experiencing space.";
  const introParagraph1 = content?.introParagraph1 || SITE.positioning;
  const introParagraph2 =
    content?.introParagraph2 ||
    "We approach every commission with architectural discipline and human sensitivity — studying how light enters a room, how surfaces invite touch, and how spatial proportion shapes the rhythm of daily life.";
  const philosophyQuote =
    content?.philosophyQuote ||
    "Good design is not simply about how a space looks. It is about how it feels, how it functions, and how it becomes part of the lives lived within it.";
  const studioImage = content?.studioImage || "/images/studio-threshold.jpg";
  const studioImageAlt =
    content?.studioImageAlt ||
    "Quiet arched plaster threshold with stone plinth and diagonal natural daylight";

  return (
    <section
      id="studio"
      className="border-t border-[#E5E5E3] bg-[#FAFAFA] py-20 md:py-32 lg:py-40"
      aria-labelledby="studio-heading"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 items-start gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Sticky Architectural Photograph */}
          <div className="lg:sticky lg:top-28 lg:col-span-6">
            <ImageReveal>
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F1F1EF]">
                <Image
                  src={studioImage}
                  alt={studioImageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  unoptimized={
                    studioImage.startsWith("/api/media/") ||
                    studioImage.startsWith("http")
                  }
                  className="object-cover"
                />
              </div>
            </ImageReveal>
            <div className="mt-3.5 flex items-center justify-between text-[0.6875rem] tracking-[0.18em] uppercase text-[#777777]">
              <span>Architectural Threshold</span>
              <span>ALOY PROJECTS</span>
            </div>
          </div>

          {/* Editorial Studio Narrative */}
          <div className="lg:col-span-6 lg:pl-8 lg:pt-4">
            <Reveal>
              <p className="eyebrow mb-4 flex items-center gap-2.5 text-[#777777]">
                <span
                  className="inline-block h-1.5 w-1.5 bg-[#111111]"
                  aria-hidden="true"
                />
                <span>The Studio</span>
              </p>
              <h2
                id="studio-heading"
                className="font-editorial text-4xl leading-[1.04] font-normal tracking-[-0.02em] text-[#111111] sm:text-5xl lg:text-[3.75rem]"
              >
                {headlineLine1}
                <br />
                <span className="italic">{headlineLine2}</span>
              </h2>
            </Reveal>

            <Reveal
              delay={0.08}
              className="mt-8 space-y-5 text-[0.9375rem] leading-[1.85] text-[#202020]"
            >
              <p>{introParagraph1}</p>
              <p className="text-[#777777]">{introParagraph2}</p>
            </Reveal>

            <Reveal delay={0.14} className="mt-8 flex flex-wrap items-center gap-8">
              <button
                type="button"
                onClick={() => setStoryExpanded((prev) => !prev)}
                aria-expanded={storyExpanded}
                className="roll-trigger editorial-link text-[0.72rem] font-medium tracking-[0.2em] uppercase text-[#111111]"
              >
                <RollText
                  text={storyExpanded ? "Hide Studio Philosophy" : "Read Our Story"}
                />
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <Link
                href="#services"
                className="roll-trigger editorial-link text-[0.72rem] font-medium tracking-[0.2em] uppercase text-[#777777] hover:text-[#111111]"
              >
                <RollText text="Our Services" />
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Reveal>

            <Reveal
              delay={0.16}
              className="mt-12 border-l border-[#111111] pl-6 md:pl-8"
            >
              <p className="eyebrow mb-3 text-[#777777]">Philosophy</p>
              <blockquote className="font-editorial text-2xl leading-[1.35] font-normal italic text-[#111111] md:text-[1.85rem]">
                &ldquo;{philosophyQuote}&rdquo;
              </blockquote>
            </Reveal>

            {storyExpanded && (
              <div className="mt-12 divide-y divide-[#E5E5E3] border-t border-b border-[#E5E5E3]">
                {STUDIO_PILLARS.map((pillar) => (
                  <div key={pillar.index} className="py-7">
                    <div className="flex items-baseline gap-5">
                      <span className="text-xs font-medium tracking-[0.18em] text-[#777777]">
                        {pillar.index}
                      </span>
                      <div>
                        <h3 className="font-editorial text-2xl font-normal text-[#111111]">
                          {pillar.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-[1.8] text-[#777777]">
                          {pillar.body}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
