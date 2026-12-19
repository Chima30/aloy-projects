import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PROCESS_STAGES, SITE } from "@/data/site";
import { getSiteContent } from "@/lib/cms";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ImageReveal, Reveal } from "@/components/Reveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "The Studio — Practice & Philosophy",
  description:
    "Discover the design philosophy, architectural approach, and working methodology behind ALOY PROJECTS.",
};

const STUDIO_PRINCIPLES = [
  {
    index: "01",
    title: "Proportion & Daylight",
    body: "Every project begins by studying the architecture itself — calibrating sightlines, volume, and the quiet path of natural light across every room.",
  },
  {
    index: "02",
    title: "Material Clarity",
    body: "Natural stone, smoked timber, raw linen, and matte plaster are resolved with architectural restraint so surfaces age with quiet permanence.",
  },
  {
    index: "03",
    title: "Everyday Living",
    body: "A considered space is measured not only by how it photographs, but by how effortlessly it supports the rituals and comfort of daily life.",
  },
] as const;

export default async function StudioPage() {
  const siteContent = await getSiteContent();
  const { studio, services, contact } = siteContent;

  const whatsappUrl = `https://wa.me/${contact.whatsappNumber || SITE.whatsappNumber}?text=${encodeURIComponent(
    SITE.whatsappMessage
  )}`;

  return (
    <>
      <Navbar variant="solid" />

      <main className="bg-white pt-20 text-[#111111]">
        {/* Editorial Studio Header */}
        <section className="mx-auto max-w-[1440px] px-6 pt-8 pb-10 md:px-12 md:pt-14 md:pb-14 lg:px-16">
          <Link
            href="/"
            className="editorial-link text-[0.7rem] font-medium tracking-[0.2em] uppercase text-[#777777] hover:text-[#111111]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>

          <div className="mt-10 grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-8">
              <p className="eyebrow mb-4 flex items-center gap-2.5 text-[#777777]">
                <span
                  className="inline-block h-1.5 w-1.5 bg-[#111111]"
                  aria-hidden="true"
                />
                <span>The Studio</span>
              </p>
              <h1 className="font-editorial text-5xl leading-[0.98] font-normal tracking-[-0.025em] text-[#111111] sm:text-6xl lg:text-7xl">
                {studio.headlineLine1}
                <br />
                <span className="italic">{studio.headlineLine2}</span>
              </h1>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-4">
              <p className="text-base leading-[1.68] text-[#3F3F3F]">
                {studio.introParagraph1}
              </p>
            </Reveal>
          </div>
        </section>

        {/* Studio Threshold Photograph & Philosophy */}
        <section className="border-t border-[#E5E5E3] bg-[#FAFAFA] py-12 md:py-16">
          <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-6">
                <ImageReveal>
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F1F1EF]">
                    <Image
                      src={studio.studioImage || "/images/studio-threshold.jpg"}
                      alt={studio.studioImageAlt || "ALOY PROJECTS architectural threshold"}
                      fill
                      priority
                      unoptimized={
                        (studio.studioImage || "").startsWith("/api/media/") ||
                        (studio.studioImage || "").startsWith("http")
                      }
                      sizes="(max-width: 1024px) 100vw, 48vw"
                      className="object-cover"
                    />
                  </div>
                </ImageReveal>
              </div>

              <div className="space-y-10 lg:col-span-6 lg:pl-6">
                <Reveal>
                  <p className="eyebrow mb-4 text-[#777777]">Our Perspective</p>
                  <p className="text-base leading-[1.9] text-[#202020]">
                    {studio.introParagraph2}
                  </p>
                </Reveal>

                <Reveal
                  delay={0.08}
                  className="border-l border-[#111111] pl-6 md:pl-8"
                >
                  <p className="eyebrow mb-3 text-[#777777]">Philosophy</p>
                  <blockquote className="font-editorial text-2xl leading-[1.35] font-normal italic text-[#111111] md:text-3xl">
                    &ldquo;{studio.philosophyQuote}&rdquo;
                  </blockquote>
                </Reveal>

                <div className="divide-y divide-[#E5E5E3] border-t border-b border-[#E5E5E3]">
                  {STUDIO_PRINCIPLES.map((item) => (
                    <div key={item.index} className="py-6">
                      <div className="flex items-baseline gap-5">
                        <span className="text-xs font-medium tracking-[0.18em] text-[#777777]">
                          {item.index}
                        </span>
                        <div>
                          <h2 className="font-editorial text-2xl font-normal text-[#111111]">
                            {item.title}
                          </h2>
                          <p className="mt-2 text-base leading-[1.68] text-[#3F3F3F]">
                            {item.body}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities & Working Methodology */}
        <section className="border-t border-[#E5E5E3] bg-white py-12 md:py-16">
          <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
            <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="eyebrow mb-4 text-[#777777]">Disciplines</p>
                <h2 className="font-editorial text-4xl font-normal text-[#111111]">
                  What we do.
                </h2>
                <ul className="mt-8 divide-y divide-[#E5E5E3] border-t border-b border-[#E5E5E3]">
                  {services.map((service) => (
                    <li key={service.number} className="py-5">
                      <p className="text-xs tracking-[0.18em] text-[#777777]">
                        {service.number} —
                      </p>
                      <h3 className="font-editorial mt-1 text-2xl font-normal text-[#111111]">
                        {service.title}
                      </h3>
                      <p className="mt-2 text-base leading-[1.68] text-[#3F3F3F]">
                        {service.description}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-6">
                <p className="eyebrow mb-4 text-[#777777]">Methodology</p>
                <h2 className="font-editorial text-4xl font-normal text-[#111111]">
                  How we work.
                </h2>
                <ol className="mt-8 divide-y divide-[#E5E5E3] border-t border-b border-[#E5E5E3]">
                  {PROCESS_STAGES.map((stage) => (
                    <li key={stage.number} className="py-5">
                      <p className="text-xs tracking-[0.18em] text-[#777777]">
                        {stage.number} · {stage.title}
                      </p>
                      <p className="mt-2 text-base leading-[1.68] text-[#3F3F3F]">
                        {stage.description}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section
          data-nav-theme="dark"
          className="bg-[#111111] py-14 text-white md:py-20"
        >
          <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-6 md:flex-row md:items-end md:px-12 lg:px-16">
            <div>
              <p className="eyebrow mb-4 text-white/50">Start a Conversation</p>
              <h2 className="font-editorial text-4xl font-normal text-white md:text-5xl">
                Let&apos;s shape your next space.
              </h2>
            </div>

            <div className="flex flex-wrap gap-4">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white px-7 py-4 text-[0.7rem] font-medium tracking-[0.2em] uppercase text-[#111111] transition-colors hover:bg-[#F1F1EF]"
              >
                <span>Message on WhatsApp</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <Link
                href="/projects"
                className="inline-flex items-center border border-white/30 px-7 py-4 text-[0.7rem] font-medium tracking-[0.2em] uppercase text-white transition-colors hover:border-white"
              >
                Explore Projects
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
