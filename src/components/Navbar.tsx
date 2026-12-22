"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { NAV_LINKS, SITE } from "@/data/site";
import { EDITORIAL_EASE } from "@/components/Reveal";

interface NavbarProps {
  /** "transparent" for the homepage full-bleed Hero, "solid" for inner pages */
  variant?: "transparent" | "solid";
}

export function Navbar({ variant = "transparent" }: NavbarProps) {
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [overDarkSection, setOverDarkSection] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const evaluateSurface = () => {
      const y = window.scrollY;
      setScrolledPastHero(y > window.innerHeight * 0.78);

      const triggerY = 44;
      const darkSections = document.querySelectorAll<HTMLElement>(
        '[data-nav-theme="dark"]'
      );
      let isDark = false;
      darkSections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= triggerY && rect.bottom >= triggerY) {
          isDark = true;
        }
      });
      setOverDarkSection(isDark);
    };

    evaluateSurface();
    window.addEventListener("scroll", evaluateSurface, { passive: true });
    window.addEventListener("resize", evaluateSurface, { passive: true });
    return () => {
      window.removeEventListener("scroll", evaluateSurface);
      window.removeEventListener("resize", evaluateSurface);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const isLightBackdrop =
    variant === "solid" ? !overDarkSection : scrolledPastHero && !overDarkSection;

  return (
    <>
      {/* Minimal Floating Top-Right Menu Trigger (plus subtle back-to-home logo on inner pages) */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-[70]">
        <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-6 md:px-10 lg:px-14">
          {/* Show subtle wordmark on inner pages or after scrolling past homepage hero */}
          <div className="pointer-events-auto">
            {(variant === "solid" || scrolledPastHero) && (
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className={`inline-flex items-center gap-2.5 rounded-full px-3.5 py-2 text-xs font-semibold tracking-[0.24em] uppercase transition-colors duration-300 ${
                  isLightBackdrop
                    ? "bg-white/90 text-[#111111] shadow-xs backdrop-blur-md hover:opacity-70"
                    : "bg-[#111111]/65 text-white backdrop-blur-md hover:bg-[#111111]/85"
                }`}
                aria-label="ALOY PROJECTS — Home"
              >
                <span>{SITE.name}</span>
              </Link>
            )}
          </div>

          {/* Floating Menu = Pill */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className={`pointer-events-auto inline-flex items-center gap-3 rounded-xl px-5 py-2.5 text-sm font-medium tracking-[0.04em] transition-all duration-300 ${
              menuOpen
                ? "bg-white text-[#111111]"
                : isLightBackdrop
                  ? "border border-[#E5E5E3] bg-white/95 text-[#111111] shadow-xs backdrop-blur-md hover:border-[#111111]"
                  : "border border-white/15 bg-[#111111]/45 text-white backdrop-blur-md hover:bg-[#111111]/70"
            }`}
          >
            <span>{menuOpen ? "Close" : "Menu"}</span>
            {menuOpen ? (
              <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <span
                className="flex flex-col items-end justify-center gap-[4px]"
                aria-hidden="true"
              >
                <span className="block h-[1.5px] w-4 bg-current" />
                <span className="block h-[1.5px] w-3 bg-current" />
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Full-Height Dark Architectural Right-Side Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-[60] bg-black/55 backdrop-blur-xs"
            />

            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              initial={
                prefersReducedMotion ? { opacity: 1 } : { x: "100%" }
              }
              animate={{ x: "0%" }}
              exit={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
              transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
              className="fixed top-0 right-0 bottom-0 z-[65] flex w-full max-w-md flex-col justify-between bg-[#111111] px-8 pt-24 pb-10 text-white shadow-2xl sm:px-12"
            >
              <div>
                <div className="mb-10 flex items-center gap-3 border-b border-white/12 pb-6">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/aloy-logo.jpg"
                    alt="ALOY PROJECTS monogram"
                    className="h-9 w-9 object-contain mix-blend-screen"
                  />
                  <span className="text-xs font-medium tracking-[0.26em] uppercase text-white/90">
                    {SITE.name}
                  </span>
                </div>

                <nav
                  aria-label="Primary navigation"
                  className="divide-y divide-white/10"
                >
                  {NAV_LINKS.map((item, idx) => (
                    <motion.div
                      key={item.label}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: 12 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.4,
                        delay: prefersReducedMotion ? 0 : 0.05 * idx + 0.08,
                        ease: EDITORIAL_EASE,
                      }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        className="group flex items-baseline justify-between py-5"
                      >
                        <span className="font-editorial text-4xl font-normal text-white transition-opacity group-hover:opacity-65">
                          {item.label}
                        </span>
                        <span className="text-xs tracking-[0.2em] text-white/45">
                          0{idx + 1}
                        </span>
                      </Link>
                    </motion.div>
                  ))}
                </nav>
              </div>

              <div className="space-y-4 border-t border-white/12 pt-7">
                <a
                  href={SITE.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-between bg-white px-5 py-3.5 text-xs font-medium tracking-[0.18em] uppercase text-[#111111] transition-colors hover:bg-[#F1F1EF]"
                >
                  <span>Book a Consultation</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <div className="flex items-center justify-between pt-2 text-xs text-white/60">
                  <a
                    href={SITE.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 tracking-[0.14em] uppercase hover:text-white"
                  >
                    <span>Instagram</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <span className="tracking-[0.18em] uppercase">
                    ALOY PROJECTS
                  </span>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
