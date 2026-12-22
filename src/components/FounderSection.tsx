"use client";

import Image from "next/image";
import type { EditableSiteContent } from "@/lib/cms";
import { ImageReveal, Reveal } from "@/components/Reveal";
import { AloyLogo } from "@/components/AloyLogo";

interface FounderSectionProps {
  content?: EditableSiteContent["founder"];
  whatsappNumber?: string;
}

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

export function FounderSection({ content }: FounderSectionProps) {
  const name = content?.name || "Hope";
  const role = content?.role || "Founder, ALOY PROJECTS";
  const intro1 =
    content?.introParagraph1 ||
    "Hope leads ALOY PROJECTS with an architectural eye for proportion, tactile honesty, and calm spatial flow — guiding each interior from initial spatial study through final styling.";
  const intro2 =
    content?.introParagraph2 ||
    "Her approach centres on listening closely to how clients live, gather, and move through their environments, translating those rhythms into refined, enduring spaces rather than fleeting trends.";
  const quote =
    content?.philosophyQuote ||
    "A truly timeless space never shouts — it welcomes you in through light, proportion, and honest material.";

  const rawPortrait = content?.portraitImage?.trim() || "";
  const hasCustomPortrait =
    Boolean(rawPortrait) && rawPortrait !== "/images/material-craft.jpg";
  const portraitAlt = content?.portraitAlt || `${name} — ${role}`;

  return (
    <section
      id="founder"
      className="scroll-mt-20 border-t border-[#E5E5E3] bg-white py-16 md:py-22 lg:py-24"
      aria-labelledby="founder-heading"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Founder Portrait Frame — shows ALOY PROJECTS logo until Hope uploads her real portrait in /admin */}
          <div className="lg:col-span-5">
            <ImageReveal>
              {hasCustomPortrait ? (
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F1F1EF]">
                  <Image
                    src={rawPortrait}
                    alt={portraitAlt}
                    fill
                    unoptimized={
                      rawPortrait.startsWith("/api/media/") ||
                      rawPortrait.startsWith("http")
                    }
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="relative flex aspect-[3/4] w-full flex-col items-center justify-center overflow-hidden bg-[#111111] px-8 text-white">
                  <AloyLogo markHeight={64} showWordmark={false} />
                  <p className="mt-7 text-xs font-medium tracking-[0.28em] uppercase text-white/85">
                    ALOY PROJECTS
                  </p>
                  <p className="mt-2 text-[0.7rem] tracking-[0.2em] uppercase text-white/45">
                    {name} · Founder
                  </p>
                </div>
              )}
            </ImageReveal>
            <div className="mt-3 flex items-center justify-between text-[0.7rem] tracking-[0.16em] uppercase text-[#777777]">
              <span>{name}</span>
              <span>{role}</span>
            </div>
          </div>

          {/* Founder Editorial Copy & Tactile Strip */}
          <div className="lg:col-span-7 lg:pl-4">
            <Reveal>
              <p className="mb-3 text-xs font-semibold tracking-[0.24em] uppercase text-[#777777]">
                FOUNDER
              </p>

              <h2
                id="founder-heading"
                className="text-3xl leading-[1.08] font-semibold tracking-[0.02em] uppercase text-[#111111] sm:text-4xl lg:text-[2.75rem]"
              >
                {name}
              </h2>
              <p className="mt-1.5 text-lg text-[#525252]">{role}</p>
            </Reveal>

            {/* 3-Frame Tactile Study Strip */}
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
                    className="object-cover grayscale-[18%] transition-transform duration-700 hover:scale-[1.04]"
                  />
                </div>
              ))}
            </div>

            <Reveal
              delay={0.08}
              className="mt-8 max-w-[54ch] space-y-4 text-base leading-[1.68] text-[#3F3F3F]"
            >
              <p>{intro1}</p>
              <p>{intro2}</p>
            </Reveal>

            {quote && (
              <Reveal
                delay={0.14}
                className="mt-7 border-l border-[#111111] pl-5"
              >
                <p className="font-editorial max-w-[46ch] text-2xl leading-[1.38] font-normal italic text-[#111111]">
                  &ldquo;{quote}&rdquo;
                </p>
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
