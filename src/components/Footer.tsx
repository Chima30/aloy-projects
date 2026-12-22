"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { NAV_LINKS, SITE } from "@/data/site";
import { EDITORIAL_EASE, Reveal, RollText } from "@/components/Reveal";

const KINETIC_VERBS = ["compose", "shape", "craft", "design"] as const;

export function Footer() {
  const [verbIndex, setVerbIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;
    const interval = setInterval(() => {
      setVerbIndex((prev) => (prev + 1) % KINETIC_VERBS.length);
    }, 2800);
    return () => clearInterval(interval);
  }, [prefersReducedMotion]);

  return (
    <footer
      data-nav-theme="dark"
      className="overflow-hidden border-t border-white/12 bg-obsidian text-ivory"
    >
      <div className="mx-auto max-w-[1440px] px-6 pt-16 pb-10 md:px-12 md:pt-24 lg:px-16">
        {/* Kinetic editorial closing statement */}
        <div className="mb-16 border-b border-white/10 pb-14 md:mb-20">
          <p className="eyebrow mb-4 text-white/45">{SITE.statement}</p>
          <p className="font-editorial text-3xl leading-[1.2] font-normal text-white/95 sm:text-4xl lg:text-5xl">
            Let&apos;s{" "}
            <span className="relative inline-flex min-w-[5.2ch] justify-center italic text-white/60">
              <AnimatePresence mode="wait">
                <motion.span
                  key={KINETIC_VERBS[verbIndex]}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 10, filter: "blur(8px)" }
                  }
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -10, filter: "blur(8px)" }
                  }
                  transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
                  className="inline-block"
                >
                  {KINETIC_VERBS[verbIndex]}
                </motion.span>
              </AnimatePresence>
            </span>{" "}
            an extraordinary space together.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-3 text-sm font-medium tracking-[0.28em] uppercase text-ivory"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/aloy-logo.jpg"
                alt="ALOY PROJECTS logo"
                className="h-9 w-9 object-contain mix-blend-screen"
              />
              <span>{SITE.name}</span>
            </Link>
            <p className="font-editorial mt-4 text-2xl font-light italic text-ivory/80">
              &ldquo;{SITE.tagline}&rdquo;
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="eyebrow mb-4 text-stone">Navigation</p>
            <ul className="space-y-2.5">
              {NAV_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="roll-trigger inline-block text-sm font-light text-ivory/75 transition-colors hover:text-ivory"
                  >
                    <RollText text={item.label} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="eyebrow mb-4 text-stone">Connect</p>
            <ul className="space-y-3">
              <li>
                <a
                  href={SITE.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="roll-trigger inline-flex items-center gap-1.5 text-sm font-light text-ivory/75 transition-colors hover:text-ivory"
                >
                  <RollText text="Instagram" />
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={SITE.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="roll-trigger inline-flex items-center gap-1.5 text-sm font-light text-ivory/75 transition-colors hover:text-ivory"
                >
                  <RollText text="WhatsApp" />
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Monumental edge-to-edge architectural wordmark */}
        <Reveal delay={0.08} y={30} duration={1.1} className="mt-16 md:mt-20">
          <p
            aria-hidden="true"
            className="font-editorial select-none text-center text-[clamp(3.2rem,11.6vw,11.8rem)] leading-[0.88] font-light tracking-[0.04em] text-ivory/[0.11] uppercase"
          >
            {SITE.name}
          </p>
        </Reveal>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs font-light text-ivory/45 sm:flex-row sm:items-center">
          <p>&copy; {SITE.name}. All rights reserved.</p>
          <p className="tracking-[0.16em] uppercase">
            Interior Architecture &amp; Design
          </p>
        </div>
      </div>
    </footer>
  );
}
