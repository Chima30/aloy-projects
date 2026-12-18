"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { SITE } from "@/data/site";

/**
 * Discreet mobile-only WhatsApp quick-action button.
 * Appears only after scrolling past the Hero and hides on /admin routes.
 */
export function MobileWhatsAppButton() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 320);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname?.startsWith("/admin")) return null;

  return (
    <a
      href={SITE.whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Message ALOY PROJECTS on WhatsApp"
      className={`fixed right-5 bottom-5 z-40 inline-flex items-center gap-2 border border-white/15 bg-[#111111] px-4 py-3 text-[0.6875rem] font-medium tracking-[0.18em] uppercase text-white shadow-lg transition-all duration-300 md:hidden ${
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
      <span>WhatsApp</span>
      <ArrowUpRight className="h-3 w-3 opacity-75" aria-hidden="true" />
    </a>
  );
}
