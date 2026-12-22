"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SITE } from "@/data/site";
import { ImageReveal, Reveal, RollText } from "@/components/Reveal";

export function FounderSection({
  whatsappNumber,
}: {
  whatsappNumber?: string;
}) {
  const waNumber = whatsappNumber || SITE.whatsappNumber;
  const whatsappUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    SITE.whatsappMessage
  )}`;

  return (
    <section
      id="founder"
      className="scroll-mt-20 border-t border-[#E5E5E3] bg-white py-14 md:py-20 lg:py-24"
      aria-labelledby="founder-heading"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Editorial Founder Portrait / Studio Frame */}
          <div className="lg:col-span-5">
            <ImageReveal>
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F1F1EF]">
                <Image
                  src="/images/studio-threshold.jpg"
                  alt="ALOY PROJECTS — Architectural vision and studio leadership"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
            </ImageReveal>
          </div>

          {/* About the Founder Editorial Copy */}
          <div className="lg:col-span-7 lg:pl-6">
            <Reveal>
              <p className="eyebrow mb-4 flex items-center gap-2.5 text-[#525252]">
                <span
                  className="inline-block h-1.5 w-1.5 bg-[#111111]"
                  aria-hidden="true"
                />
                <span>About the Founder</span>
              </p>

              <h2
                id="founder-heading"
                className="font-editorial text-4xl leading-[1.06] font-normal tracking-[-0.02em] text-[#111111] sm:text-5xl lg:text-[3.5rem]"
              >
                Leading with quiet clarity,{" "}
                <span className="italic">craft, and spatial vision.</span>
              </h2>
            </Reveal>

            <Reveal
              delay={0.08}
              className="mt-7 space-y-5 text-base leading-[1.68] text-[#3F3F3F]"
            >
              <p>
                Founded on the conviction that exceptional interiors begin with
                architectural honesty, ALOY PROJECTS is led with a hands-on
                commitment to proportion, tactile materiality, and calm everyday
                living.
              </p>
              <p>
                From the earliest spatial sketches to the final placement of
                stone, timber, and light, every commission receives personal
                creative direction — ensuring each environment reflects the
                character and rhythm of the people who inhabit it.
              </p>
            </Reveal>

            <Reveal
              delay={0.14}
              className="mt-8 border-l border-[#111111] pl-6"
            >
              <p className="font-editorial text-2xl leading-[1.38] font-normal italic text-[#111111]">
                &ldquo;A truly timeless space never shouts — it welcomes you in
                through light, proportion, and honest material.&rdquo;
              </p>
              <p className="eyebrow mt-3 text-[#525252]">
                Founder &amp; Creative Director · ALOY PROJECTS
              </p>
            </Reveal>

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
                href="/studio"
                className="roll-trigger editorial-link text-xs font-medium tracking-[0.18em] uppercase text-[#111111]"
              >
                <RollText text="Read Our Story" />
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
