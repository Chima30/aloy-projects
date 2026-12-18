"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import { TRANSFORMATION_CHAPTERS } from "@/data/site";
import { EDITORIAL_EASE, Reveal } from "@/components/Reveal";

export function TransformationExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const progressWidth = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (prefersReducedMotion) return;
    if (latest < 0.34) {
      setActiveIndex(0);
    } else if (latest < 0.68) {
      setActiveIndex(1);
    } else {
      setActiveIndex(2);
    }
  });

  const currentChapter = TRANSFORMATION_CHAPTERS[activeIndex];

  return (
    <section
      data-nav-theme="dark"
      aria-labelledby="transformation-heading"
      className="bg-obsidian text-ivory"
    >
      {/* Desktop: Choreographed Sticky Architectural Exhibition */}
      <div
        ref={containerRef}
        className="relative hidden lg:block"
        style={{ height: prefersReducedMotion ? "auto" : "250vh" }}
      >
        <div
          className={`${
            prefersReducedMotion ? "py-28" : "sticky top-0 flex h-screen items-center"
          } overflow-hidden`}
        >
          <div className="mx-auto w-full max-w-[1440px] px-12 lg:px-16">
            <div className="mb-10 flex items-end justify-between border-b border-white/12 pb-6">
              <div>
                <p className="eyebrow mb-2 text-white/50">
                  The Art of Transformation
                </p>
                <h2
                  id="transformation-heading"
                  className="font-editorial text-4xl font-light tracking-[-0.02em] text-ivory xl:text-5xl"
                >
                  Experience the space in motion.
                </h2>
              </div>

              <div className="flex items-center gap-6">
                {TRANSFORMATION_CHAPTERS.map((chapter, idx) => (
                  <button
                    key={chapter.index}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`text-left text-[0.6875rem] tracking-[0.2em] uppercase transition-colors ${
                      activeIndex === idx
                        ? "text-ivory"
                        : "text-ivory/40 hover:text-ivory/75"
                    }`}
                  >
                    <span className="mr-2 text-white/50">{chapter.index}</span>
                    <span>{chapter.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-12 items-center gap-12">
              {/* Large cross-fading architectural stage */}
              <div className="relative col-span-8 aspect-[16/10] overflow-hidden bg-charcoal">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentChapter.index}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, scale: 1.05 }
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.99 }
                    }
                    transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={currentChapter.image}
                      alt={currentChapter.alt}
                      fill
                      sizes="65vw"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian/40 via-transparent to-transparent" />
                  </motion.div>
                </AnimatePresence>

                <div className="pointer-events-none absolute bottom-5 left-6 z-10 flex items-center gap-3 text-[0.6875rem] tracking-[0.22em] uppercase text-white/80">
                  <span className="text-white">{currentChapter.index}</span>
                  <span>/</span>
                  <span>03</span>
                </div>
              </div>

              {/* Layered editorial typography */}
              <div className="col-span-4 flex flex-col justify-between">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentChapter.index}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 18 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -12 }
                    }
                    transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
                  >
                    <p className="eyebrow mb-4 text-white/50">
                      {currentChapter.index} — {currentChapter.label}
                    </p>
                    <h3 className="font-editorial text-4xl leading-[1.08] font-light text-ivory">
                      {currentChapter.headline}
                    </h3>
                    <p className="mt-6 text-[0.9375rem] leading-[1.85] font-light text-ivory/75">
                      {currentChapter.description}
                    </p>
                  </motion.div>
                </AnimatePresence>

                {/* Scroll progress hairline */}
                <div className="mt-12">
                  <div className="h-px w-full bg-white/15">
                    <motion.div
                      style={
                        prefersReducedMotion
                          ? { width: `${((activeIndex + 1) / 3) * 100}%` }
                          : { width: progressWidth }
                      }
                      className="h-full bg-white"
                    />
                  </div>
                  <p className="mt-3 text-[0.65rem] tracking-[0.2em] uppercase text-ivory/45">
                    Scroll to move through the exhibition
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet: Lightweight Vertical Editorial Sequence */}
      <div className="px-6 py-24 md:px-12 lg:hidden">
        <Reveal>
          <p className="eyebrow mb-3 text-white/50">The Art of Transformation</p>
          <h2 className="font-editorial text-4xl leading-[1.06] font-light text-ivory sm:text-5xl">
            Experience the space
            <br />
            <span className="italic">in motion.</span>
          </h2>
        </Reveal>

        <div className="mt-14 space-y-16">
          {TRANSFORMATION_CHAPTERS.map((chapter) => (
            <Reveal key={chapter.index} className="space-y-5">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-charcoal">
                <Image
                  src={chapter.image}
                  alt={chapter.alt}
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
              </div>
              <p className="eyebrow text-white/50">
                {chapter.index} — {chapter.label}
              </p>
              <h3 className="font-editorial text-3xl leading-[1.12] font-light text-ivory">
                {chapter.headline}
              </h3>
              <p className="text-[0.9375rem] leading-[1.8] font-light text-ivory/75">
                {chapter.description}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
