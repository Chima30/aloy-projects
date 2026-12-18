"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { NAV_LINKS, SITE } from "@/data/site";
import { EDITORIAL_EASE, RollText } from "@/components/Reveal";

interface NavbarProps {
  variant?: "transparent" | "solid";
}

export function Navbar({ variant = "solid" }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [overDarkSection, setOverDarkSection] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("home");
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const evaluateHeaderState = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      const headerMid = 40;
      const darkSections = document.querySelectorAll<HTMLElement>(
        '[data-nav-theme="dark"]'
      );
      let isDark = false;
      darkSections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= headerMid && rect.bottom >= headerMid) {
          isDark = true;
        }
      });
      setOverDarkSection(isDark);

      const sectionIds = ["home", "projects", "studio", "services", "contact"];
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 180 && rect.bottom >= 180) {
          setActiveSection(id);
          break;
        }
      }
    };

    evaluateHeaderState();
    window.addEventListener("scroll", evaluateHeaderState, { passive: true });
    window.addEventListener("resize", evaluateHeaderState, { passive: true });
    return () => {
      window.removeEventListener("scroll", evaluateHeaderState);
      window.removeEventListener("resize", evaluateHeaderState);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const headerSurfaceClass = mobileOpen
    ? "bg-[#111111] text-white border-b border-white/15"
    : overDarkSection
      ? "bg-[#111111]/95 text-white backdrop-blur-md border-b border-white/12"
      : scrolled || variant === "solid"
        ? "bg-white/95 text-[#111111] backdrop-blur-md border-b border-[#E5E5E3]"
        : "bg-white text-[#111111] border-b border-transparent";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[70] transition-colors duration-400 ease-out ${headerSurfaceClass}`}
      >
        <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-6 md:px-12 lg:px-16">
          {/* Minimal Wordmark */}
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="text-[0.8125rem] font-semibold tracking-[0.26em] uppercase transition-opacity hover:opacity-65"
            aria-label="ALOY PROJECTS — Home"
          >
            {SITE.name}
          </Link>

          {/* Architectural Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            onMouseLeave={() => setHoveredLink(null)}
            className="hidden items-center gap-9 md:flex lg:gap-11"
          >
            {NAV_LINKS.map((item) => {
              const sectionKey = item.href.replace("/#", "");
              const isActive = activeSection === sectionKey;
              const isDimmed = hoveredLink !== null && hoveredLink !== item.label;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onMouseEnter={() => setHoveredLink(item.label)}
                  className={`roll-trigger editorial-link relative py-1 text-[0.72rem] font-medium tracking-[0.18em] uppercase transition-opacity duration-300 ${
                    isDimmed ? "opacity-35" : "opacity-100"
                  }`}
                >
                  <RollText text={item.label} />
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-dot"
                      transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                      className="absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-current"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Discreet Start a Project CTA + Bespoke Mobile Trigger */}
          <div className="flex items-center gap-5">
            <Link
              href="/#contact"
              className="roll-trigger hidden items-center gap-1.5 border-b border-current pb-0.5 text-[0.72rem] font-medium tracking-[0.16em] uppercase transition-opacity hover:opacity-65 lg:inline-flex"
            >
              <RollText text="Start a Project" />
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={
                mobileOpen ? "Close navigation menu" : "Open navigation menu"
              }
              className="group inline-flex items-center gap-3 py-2 md:hidden"
            >
              <span className="text-[0.65rem] font-medium tracking-[0.22em] uppercase">
                {mobileOpen ? "Close" : "Menu"}
              </span>
              <span className="relative flex h-4 w-6 flex-col items-end justify-center gap-1.5">
                <span
                  className={`block h-px w-6 bg-current transition-transform duration-300 ease-out ${
                    mobileOpen ? "translate-y-[3.5px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`block h-px bg-current transition-all duration-300 ease-out ${
                    mobileOpen
                      ? "w-6 -translate-y-[3.5px] -rotate-45"
                      : "w-4 group-hover:w-6"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Bespoke Full-Screen Mobile Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, clipPath: "inset(0% 0% 100% 0%)" }
            }
            animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, clipPath: "inset(0% 0% 100% 0%)" }
            }
            transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
            className="fixed inset-0 z-[60] flex flex-col justify-between bg-[#111111] px-6 pt-28 pb-10 text-white md:hidden"
          >
            <nav
              aria-label="Mobile navigation links"
              className="divide-y divide-white/12 border-t border-b border-white/12"
            >
              {NAV_LINKS.map((item, idx) => (
                <motion.div
                  key={item.label}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 16 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: prefersReducedMotion ? 0 : 0.05 * idx + 0.08,
                    ease: EDITORIAL_EASE,
                  }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="group flex items-baseline justify-between py-4"
                  >
                    <span className="font-editorial text-4xl font-normal tracking-tight text-white transition-opacity group-hover:opacity-65">
                      {item.label}
                    </span>
                    <span className="text-[0.6875rem] tracking-[0.2em] text-white/45">
                      0{idx + 1}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </nav>

            <div className="space-y-4 pt-8">
              <p className="eyebrow text-white/45">{SITE.statement}</p>
              <div className="flex flex-col gap-3">
                <a
                  href={SITE.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between bg-white px-5 py-3.5 text-[0.7rem] font-medium tracking-[0.2em] uppercase text-[#111111]"
                >
                  <span>Start a Project on WhatsApp</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={SITE.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between border border-white/20 px-5 py-3 text-[0.6875rem] tracking-[0.2em] uppercase text-white/80 hover:border-white"
                >
                  <span>Instagram — {SITE.instagramHandle}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
