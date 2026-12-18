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

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "end start"],
  });

  const photoScale = useTransform(scrollYProgress, [0.1, 0.85], [1.045, 1]);
  const photoY = useTransform(scrollYProgress, [0.1, 0.85], ["-2%", "4%"]);

  return (
    <section
      id="home"
      className="relative bg-white pt-28 text-[#111111] md:pt-36 lg:pt-40"
    >
      {/* Pure White Architectural Editorial Header */}
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 items-end gap-8 pb-10 md:pb-14 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: EDITORIAL_EASE }}
              className="eyebrow mb-5 flex items-center gap-2.5 text-[#777777]"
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
            <p className="max-w-md text-[0.9375rem] leading-[1.8] font-normal text-[#777777]">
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

        {/* Clean Architectural Photograph — Zero Heavy Overlays or Gradients */}
        <div ref={stageRef} className="pb-16 md:pb-24">
          <motion.div
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0.5, clipPath: "inset(4% 0% 0% 0%)" }
            }
            animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
            transition={{ duration: 1.05, delay: 0.16, ease: EDITORIAL_EASE }}
            className="relative aspect-[16/10] w-full overflow-hidden bg-[#F1F1EF] sm:aspect-[16/9]"
          >
            <motion.div
              style={
                prefersReducedMotion
                  ? undefined
                  : { scale: photoScale, y: photoY }
              }
              className="absolute -inset-y-[4%] inset-x-0 will-change-transform"
            >
              <Image
                src={heroImage}
                alt={heroImageAlt}
                fill
                priority
                sizes="(max-width: 1440px) 100vw, 1344px"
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
      </div>
    </section>
  );
}
