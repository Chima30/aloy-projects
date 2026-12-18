"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { EDITORIAL_EASE } from "@/components/Reveal";

/**
 * Transition 01 — Hero → The Spatial Journal
 * Crisp black architectural hairline drawn across pure white space.
 */
export function HeroToJournalBridge() {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "end 35%"],
  });

  const lineScale = useTransform(scrollYProgress, [0, 1], [0.06, 1]);

  return (
    <div ref={ref} aria-hidden="true" className="bg-white pt-4 pb-2">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
        <div className="h-px w-full overflow-hidden bg-[#E5E5E3]">
          <motion.div
            style={prefersReducedMotion ? undefined : { scaleX: lineScale }}
            className="h-full w-full origin-left bg-[#111111]"
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Transition 02 — The Spatial Journal → The Studio
 * Calm architectural pause on pure white transitioning cleanly into soft white #FAFAFA.
 */
export function JournalToStudioBridge() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div aria-hidden="true" className="border-t border-[#E5E5E3] bg-white py-14 md:py-20">
      <div className="mx-auto max-w-3xl px-6 text-center">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
          className="space-y-4"
        >
          <span className="mx-auto block h-8 w-px bg-[#111111]/30" />
          <p className="font-editorial text-2xl leading-[1.35] font-normal italic text-[#202020] sm:text-3xl">
            &ldquo;Architecture is quietest when every proportion belongs.&rdquo;
          </p>
        </motion.div>
      </div>
    </div>
  );
}
