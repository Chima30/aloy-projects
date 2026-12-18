"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SITE } from "@/data/site";
import { EDITORIAL_EASE } from "@/components/Reveal";

export function OpeningCurtain() {
  const prefersReducedMotion = useReducedMotion();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = setTimeout(() => setDismissed(true), 820);
    return () => clearTimeout(timer);
  }, [prefersReducedMotion]);

  const showCurtain = !prefersReducedMotion && !dismissed;

  return (
    <AnimatePresence>
      {showCurtain && (
        <motion.div
          aria-hidden="true"
          initial={{ y: "0%" }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white px-6 text-[#111111]"
        >
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
            className="text-sm font-semibold tracking-[0.32em] uppercase text-[#111111]"
          >
            {SITE.name}
          </motion.p>

          <div className="mt-5 h-px w-32 overflow-hidden bg-[#E5E5E3]">
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: "0%" }}
              transition={{ duration: 0.72, ease: EDITORIAL_EASE }}
              className="h-full w-full bg-[#111111]"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
