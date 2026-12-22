"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SITE } from "@/data/site";
import type { EditableSiteContent } from "@/lib/cms";
import { ImageReveal, Reveal, RollText } from "@/components/Reveal";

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

export function FounderSection({
  content,
  whatsappNumber,
}: FounderSectionProps) {
  const waNumber = whatsappNumber || SITE.whatsappNumber;
  const whatsappUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    SITE.whatsappMessage
  )}`;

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
  const portraitImage = content?.portraitImage || "/images/material-craft.jpg";
  const portraitAlt = content?.portraitAlt || `${name} — ${role}`;

  return (
    <section
      id="founder"
      className="scroll-mt-20 border-t border-[#E5E5E3] bg-white py-16 md:py-22 lg:py-24"
      aria-labelledby="founder-heading"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Editorial Founder Portrait Frame (replaceable in /admin) */}
          <div className="lg:col-span-5">
            <ImageReveal>
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F1F1EF]">
                <Image
                  src={portraitImage}
                  alt={portraitAlt}
                  fill
                  unoptimized={
                    portraitImage.startsWith("/api/media/") ||
                    portraitImage.startsWith("http")
                  }
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
            </ImageReveal>
            <div className="mt-3 flex items-center justify-between text-[0.7rem] tracking-[0.16em] uppercase text-[#777777]">
              <span>{name}</span>
              <span>{role}</span>
            </div>
          </div>

          {/* Founder Editorial Copy & Tactile Strip */}
          <div className="lg:col-span-7 lg:pl-4">
            <Reveal>
              <div className="mb-4 flex items-center gap-3">
                <span className="text-xs font-medium tracking-[0.2em] text-[#777777]">
                  03
                </span>
                <span className="h-px w-8 bg-[#E5E5E3]" aria-hidden="true" />
                <span className="text-xs font-semibold tracking-[0.24em] uppercase text-[#111111]">
                  FOUNDER
                </span>
              </div>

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

            <Reveal
              delay={0.18}
              className="mt-8 flex flex-wrap items-center gap-7"
            >
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="roll-trigger inline-flex items-center gap-2 bg-[#111111] px-6 py-3.5 text-xs font-medium tracking-[0.18em] uppercase text-white transition-colors hover:bg-[#202020]"
              >
                <RollText text="Book a Consultation" />
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              <Link
                href="/about"
                className="roll-trigger editorial-link text-xs font-medium tracking-[0.18em] uppercase text-[#111111]"
              >
                <RollText text="About Us" />
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
