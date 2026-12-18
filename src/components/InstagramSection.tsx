import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { SITE, SOCIAL_GALLERY } from "@/data/site";
import { ImageReveal, Reveal } from "@/components/Reveal";

export function InstagramSection({
  instagramUrl = SITE.instagram,
  instagramHandle = SITE.instagramHandle,
}: {
  instagramUrl?: string;
  instagramHandle?: string;
}) {
  return (
    <section
      className="bg-ivory py-24 md:py-32 lg:py-40"
      aria-labelledby="instagram-heading"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
        <div className="flex flex-col justify-between gap-8 border-b border-hairline pb-10 md:flex-row md:items-end">
          <Reveal>
            <p className="eyebrow mb-4 text-bronze">Instagram Journal</p>
            <h2
              id="instagram-heading"
              className="font-editorial text-4xl leading-[1.06] font-light tracking-[-0.02em] text-charcoal sm:text-5xl"
            >
              Inside the world of{" "}
              <span className="italic">ALOY PROJECTS.</span>
            </h2>
            <p className="mt-4 max-w-lg text-[0.9375rem] leading-[1.8] font-light text-stone">
              Discover our projects, creative process, and the details that
              inspire our work.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-link text-[0.7rem] font-medium tracking-[0.22em] uppercase text-charcoal hover:text-bronze"
            >
              <span>Follow {instagramHandle}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </Reveal>
        </div>

        {/* Curated visual gallery — easily replaceable with studio photography */}
        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {SOCIAL_GALLERY.map((item, idx) => (
            <a
              key={item.id}
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group block"
            >
              <ImageReveal delay={idx * 0.06}>
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-cream">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 768px) 50vw, 24vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-obsidian/0 transition-colors duration-500 group-hover:bg-obsidian/15" />
                </div>
              </ImageReveal>
              <div className="mt-3 flex items-center justify-between text-[0.6875rem] tracking-[0.16em] uppercase text-stone">
                <span>{item.label}</span>
                <ArrowUpRight
                  className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100"
                  aria-hidden="true"
                />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
