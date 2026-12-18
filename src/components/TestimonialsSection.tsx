"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { TestimonialItem } from "@/data/site";
import { Reveal } from "@/components/Reveal";

/**
 * Verified Client Testimonials section.
 * Strictly renders ONLY verified client testimonials supplied by the studio owner via /admin.
 * Renders nothing when no verified testimonials have been supplied (zero fabricated quotes or ratings).
 */
export function TestimonialsSection({
  testimonials,
}: {
  testimonials?: TestimonialItem[];
}) {
  const [index, setIndex] = useState(0);

  if (!testimonials || testimonials.length === 0) {
    return null;
  }

  const safeIndex = index % testimonials.length;
  const active = testimonials[safeIndex];

  return (
    <section
      className="border-t border-[#E5E5E3] bg-white py-20 md:py-32"
      aria-labelledby="testimonials-heading"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow mb-4 flex items-center gap-2.5 text-[#777777]">
              <span
                className="inline-block h-1.5 w-1.5 bg-[#111111]"
                aria-hidden="true"
              />
              <span>Client Perspectives</span>
            </p>
            <h2
              id="testimonials-heading"
              className="font-editorial text-4xl font-normal text-[#111111] md:text-5xl"
            >
              In their words.
            </h2>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-8">
            <blockquote className="font-editorial text-2xl leading-[1.4] font-normal text-[#111111] sm:text-3xl md:text-4xl">
              &ldquo;{active.quote}&rdquo;
            </blockquote>

            <div className="mt-10 flex items-center justify-between border-t border-[#E5E5E3] pt-6">
              <div>
                <p className="text-sm font-medium text-[#111111]">
                  {active.author}
                </p>
                {active.roleOrProject && (
                  <p className="mt-0.5 text-xs text-[#777777]">
                    {active.roleOrProject}
                  </p>
                )}
              </div>

              {testimonials.length > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setIndex(
                        (prev) =>
                          (prev - 1 + testimonials.length) % testimonials.length
                      )
                    }
                    aria-label="Previous testimonial"
                    className="inline-flex h-10 w-10 items-center justify-center border border-[#E5E5E3] text-[#111111] transition-colors hover:border-[#111111]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setIndex((prev) => (prev + 1) % testimonials.length)
                    }
                    aria-label="Next testimonial"
                    className="inline-flex h-10 w-10 items-center justify-center border border-[#E5E5E3] text-[#111111] transition-colors hover:border-[#111111]"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
