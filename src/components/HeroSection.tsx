"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { SITE } from "@/data/site";
import type { EditableSiteContent } from "@/lib/cms";
import { EDITORIAL_EASE, RollText } from "@/components/Reveal";

interface HeroSectionProps {
  content?: EditableSiteContent["hero"];
  whatsappNumber?: string;
}

export function HeroSection({ content, whatsappNumber }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const heroImage = content?.heroImage || "/images/project-atrium.jpg";
  const heroImageAlt =
    content?.heroImageAlt ||
    "Architectural interior living and dining space with natural stone, warm timber, and refined light";

  const waNumber = whatsappNumber || SITE.whatsappNumber;
  const whatsappUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    SITE.whatsappMessage
  )}`;

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0.15]);

  return (
    <section
      id="home"
      ref={heroRef}
      data-nav-theme="dark"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#111111] px-6 py-8 text-white md:px-12 md:py-10"
    >
      {/* Full-Bleed Architectural Background Photograph */}
      <motion.div
        style={prefersReducedMotion ? undefined : { scale: bgScale, y: bgY }}
        initial={
          prefersReducedMotion
            ? false
            : { scale: 1.07, opacity: 0.55, filter: "blur(8px)" }
        }
        animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
        transition={{ duration: 1.35, ease: EDITORIAL_EASE }}
        className="absolute inset-0 will-change-transform"
      >
        <Image
          src={heroImage}
          alt={heroImageAlt}
          fill
          priority
          sizes="100vw"
          quality={94}
          unoptimized={
            heroImage.startsWith("/api/media/") || heroImage.startsWith("http")
          }
          className="object-cover object-center"
        />
        {/* Clean dark atmospheric scrim so centered white logo, headline, and CTA stay razor-sharp */}
        <div className="absolute inset-0 bg-black/48" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/15 to-black/55" />
      </motion.div>

      {/* Top-Center: ALOY PROJECTS Monogram Logo */}
      <motion.div
        style={prefersReducedMotion ? undefined : { opacity: contentOpacity }}
        initial={prefersReducedMotion ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.85, delay: 0.1, ease: EDITORIAL_EASE }}
        className="relative z-10 flex justify-start pt-0.5 sm:justify-center sm:pt-1"
      >
        <Link
          href="/"
          aria-label="ALOY PROJECTS — Home"
          className="inline-flex items-center gap-3 transition-opacity hover:opacity-80"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/aloy-logo.png"
            alt="ALOY PROJECTS logo"
            className="h-8 w-auto object-contain sm:h-9"
          />
          <span className="flex flex-col text-left leading-[1.15]">
            <span className="text-[0.7rem] font-semibold tracking-[0.28em] uppercase text-white">
              ALOY
            </span>
            <span className="text-[0.65rem] font-normal tracking-[0.26em] uppercase text-white/80">
              PROJECTS
            </span>
          </span>
        </Link>
      </motion.div>

      {/* Dead-Center: Commanding Architectural Headline */}
      <motion.div
        style={prefersReducedMotion ? undefined : { opacity: contentOpacity }}
        className="relative z-10 mx-auto my-auto flex max-w-4xl flex-col items-center py-12 text-center"
      >
        <motion.h1
          initial={
            prefersReducedMotion
              ? false
              : { opacity: 0, y: 18, filter: "blur(10px)" }
          }
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.0, delay: 0.22, ease: EDITORIAL_EASE }}
          className="text-[clamp(2.25rem,5.4vw,4.75rem)] leading-[1.06] font-semibold tracking-[-0.02em] uppercase text-white"
        >
          INTERIOR DESIGN
          <br />
          AND ARCHITECTURE
        </motion.h1>
      </motion.div>

      {/* Bottom-Center: Book a Consultation → Direct to WhatsApp */}
      <motion.div
        style={prefersReducedMotion ? undefined : { opacity: contentOpacity }}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.85, delay: 0.38, ease: EDITORIAL_EASE }}
        className="relative z-10 flex justify-center pb-6 md:pb-8"
      >
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="roll-trigger group inline-flex flex-col items-center gap-2.5 text-base font-medium tracking-[0.02em] text-white transition-opacity hover:opacity-85 sm:text-lg"
        >
          <RollText text="Book a Consultation" />
          <span className="block h-[2px] w-48 bg-white transition-all duration-500 ease-out group-hover:w-56" />
        </a>
      </motion.div>
    </section>
  );
}
