"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { EDITORIAL_EASE } from "@/components/Reveal";

/**
 * Seamless pure-white entrance transition when stepping into any project case study.
 */
export default function ProjectCaseStudyTemplate({
  children,
}: {
  children: ReactNode;
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <>{children}</>;
  }

  return (
    <>
      {/* Brief architectural top hairline sweep on route entry */}
      <motion.div
        aria-hidden="true"
        initial={{ scaleX: 0, opacity: 1 }}
        animate={{ scaleX: 1, opacity: 0 }}
        transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
        className="fixed inset-x-0 top-0 z-[95] h-[2px] origin-left bg-[#111111]"
      />
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
      >
        {children}
      </motion.div>
    </>
  );
}
