"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { SITE } from "@/data/site";
import type { EditableSiteContent } from "@/lib/cms";
import { EDITORIAL_EASE, RollText } from "@/components/Reveal";

interface HeroSectionProps {
  content?: EditableSiteContent["hero"];
}

export function HeroSection({ content }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const statement = content?.statement || SITE.statement;
  const headlineLine1 = content?.headlineLine1 || "Interiors shaped by";
  const headlineLine2 = content?.headlineLine2 || "space, light and detail.";
  const supportingText =
    content?.supportingText ||
    "We create thoughtful environments where architecture, material and everyday living come together.";
  const heroImage = content?.heroImage || "/images/hero-living.jpg";
  const heroImageAlt =
    content?.heroImageAlt ||
    "Contemporary architectural living space with natural daylight and refined furniture";

  // Subtle upward editorial headline glide as you begin scrolling
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const headerY = useTransform(heroScroll, [0, 0.55], [0, -28]);
  const headerOpacity = useTransform(heroScroll, [0, 0.5], [1, 0.35]);

  // Architectural scroll-expanding aperture (widens cleanly toward full-bleed)
  const { scrollYProgress: stageScroll } = useScroll({
    target: stageRef,
    offset: ["start end", "end start"],
  });
  const apertureClip = useTransform(
    stageScroll,
    [0.18, 0.52],
    ["inset(0% 3.5% 0% 3.5%)", "inset(0% 0% 0% 0%)"]
  );
  const photoScale = useTransform(stageScroll, [0.1, 0.85], [1.055, 1]);
  const photoY = useTransform(stageScroll, [0.1, 0.85], ["-2.5%", "4.5%"]);

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative scroll-mt-20 bg-white pt-24 text-[#111111] md:pt-28 lg:pt-32"
    >
      {/* Pure White Architectural Editorial Header */}
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : { y: headerY, opacity: headerOpacity }
        }
        className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16"
      >
        <div className="grid grid-cols-1 items-end gap-8 pb-8 md:pb-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: EDITORIAL_EASE }}
              className="eyebrow mb-4 flex items-center gap-2.5 text-[#525252]"
            >
              <span
                className="inline-block h-1.5 w-1.5 bg-[#111111]"
                aria-hidden="true"
              />
              <span>{statement}</span>
            </motion.p>

            <h1 className="font-editorial text-[clamp(3.25rem,7.2vw,6.6rem)] leading-[0.96] font-normal tracking-[-0.025em] text-[#111111]">
              <span className="block overflow-hidden pb-1">
                <motion.span
                  className="block"
                  initial={
                    prefersReducedMotion ? false : { y: "100%", opacity: 0 }
                  }
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: 0.9,
                    delay: 0.14,
                    ease: EDITORIAL_EASE,
                  }}
                >
                  {headlineLine1}
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-2">
                <motion.span
                  className="block italic font-normal text-[#202020]"
                  initial={
                    prefersReducedMotion ? false : { y: "100%", opacity: 0 }
                  }
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: 0.9,
                    delay: 0.24,
                    ease: EDITORIAL_EASE,
                  }}
                >
                  {headlineLine2}
                </motion.span>
              </span>
            </h1>
          </div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.32, ease: EDITORIAL_EASE }}
            className="flex flex-col gap-7 lg:col-span-4 lg:pb-3"
          >
            <p className="max-w-md text-base leading-[1.68] font-normal text-[#3F3F3F]">
              {supportingText}
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <Link
                href="#projects"
                className="roll-trigger inline-flex items-center justify-center gap-2 bg-[#111111] px-6 py-3.5 text-[0.7rem] font-medium tracking-[0.2em] uppercase text-white transition-colors duration-300 hover:bg-[#202020]"
              >
                <RollText text="Explore Projects" />
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="#contact"
                className="roll-trigger editorial-link text-[0.72rem] font-medium tracking-[0.18em] uppercase text-[#111111]"
              >
                <RollText text="Start a Project" />
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll-Expanding Architectural Photograph Stage (Widens to Full-Bleed on Scroll) */}
      <div ref={stageRef} className="w-full pb-10 md:pb-14">
        <motion.div
          style={prefersReducedMotion ? undefined : { clipPath: apertureClip }}
          initial={
            prefersReducedMotion
              ? false
              : { opacity: 0.55, clipPath: "inset(4% 4% 0% 4%)" }
          }
          animate={{ opacity: 1, clipPath: "inset(0% 3.5% 0% 3.5%)" }}
          transition={{ duration: 1.05, delay: 0.16, ease: EDITORIAL_EASE }}
          className="relative h-[58svh] min-h-[400px] w-full overflow-hidden bg-[#F1F1EF] sm:h-[70svh] lg:h-[80svh]"
        >
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { scale: photoScale, y: photoY }
            }
            className="absolute -inset-y-[5%] inset-x-0 will-change-transform"
          >
            <Image
              src={heroImage}
              alt={heroImageAlt}
              fill
              priority
              sizes="100vw"
              quality={94}
              unoptimized={
                heroImage.startsWith("/api/media/") ||
                heroImage.startsWith("http")
              }
              className="object-cover object-center"
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
