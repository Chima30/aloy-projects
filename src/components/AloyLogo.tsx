import React from "react";

interface AloyLogoProps {
  /** Height of the AP monogram mark in px (default 34) */
  markHeight?: number;
  /** Show stacked "ALOY / PROJECTS" text beside the AP mark */
  showWordmark?: boolean;
  /** Optional extra classes on the wrapper */
  className?: string;
}

/**
 * Crisp, 100% transparent vector SVG rendition of the ALOY PROJECTS "AP" monogram,
 * paired with a refined stacked wordmark. Inherits `currentColor` cleanly on any
 * light or dark surface with zero background box.
 */
export function AloyLogo({
  markHeight = 36,
  showWordmark = true,
  className = "",
}: AloyLogoProps) {
  const aspectRatio = 64 / 44;
  const markWidth = Math.round(markHeight * aspectRatio);

  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <svg
        width={markWidth}
        height={markHeight}
        viewBox="0 0 64 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer A chevron */}
        <path
          d="M5 40L21.5 6L38 40"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="butt"
          strokeLinejoin="miter"
        />
        {/* Inner parallel architectural bar of the A */}
        <path
          d="M19.5 18.5L30.5 40"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="butt"
        />
        {/* Open circular P bowl springing from the upper right of the A */}
        <path
          d="M31.5 23.5C30.8 14.5 36.2 7.2 44.5 7.2C52.6 7.2 58.5 13 58.5 20.6C58.5 28.2 52.6 33.8 44.8 33.8C41.8 33.8 39 32.8 36.8 31.1"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>

      {showWordmark && (
        <span className="flex flex-col text-left leading-[1.18]">
          <span className="text-[0.72rem] font-normal tracking-[0.26em] uppercase">
            ALOY
          </span>
          <span className="text-[0.68rem] font-light tracking-[0.24em] uppercase opacity-90">
            PROJECTS
          </span>
        </span>
      )}
    </span>
  );
}
