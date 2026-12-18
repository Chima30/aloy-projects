"use client";

import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useRef, type ReactNode } from "react";

export const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
  blur?: boolean;
}

/**
 * Optical focus-rack reveal: elements glide gently upward while coming into razor focus.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
  duration = 0.9,
  blur = true,
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{
        opacity: 0,
        y,
        filter: blur ? "blur(10px)" : "blur(0px)",
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
      }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}

interface ImageRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Architectural aperture reveal: crisp clip-path curtain opening combined with subtle lens settle.
 */
export function ImageReveal({
  children,
  className,
  delay = 0,
}: ImageRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{
        opacity: 0.4,
        clipPath: "inset(8% 0% 0% 0%)",
        scale: 1.04,
        filter: "blur(6px)",
      }}
      whileInView={{
        opacity: 1,
        clipPath: "inset(0% 0% 0% 0%)",
        scale: 1,
        filter: "blur(0px)",
      }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 1.1, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}

interface ParallaxImageProps {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}

/**
 * Silky GPU-composited internal scroll parallax inside an overflow-hidden frame.
 */
export function ParallaxImage({
  src,
  alt,
  sizes,
  className = "",
  priority = false,
}: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  return (
    <div ref={ref} className="relative h-full w-full overflow-hidden">
      <motion.div
        style={prefersReducedMotion ? undefined : { y }}
        className="absolute -inset-y-[8%] inset-x-0 will-change-transform"
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          unoptimized={src.startsWith("/api/media/") || src.startsWith("http")}
          className={`object-cover ${className}`}
        />
      </motion.div>
    </div>
  );
}

/**
 * Dual-layer kinetic text roll used inside buttons and editorial links.
 */
export function RollText({ text }: { text: string }) {
  return (
    <span className="roll-text">
      <span>{text}</span>
      <span aria-hidden="true">{text}</span>
    </span>
  );
}

/**
 * Subtle hairline architectural scroll progress indicator pinned to the top viewport edge.
 */
export function ScrollProgressLine() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  if (prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[80] h-[2px] origin-left bg-bronze/85"
    />
  );
}
