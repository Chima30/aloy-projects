import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { SITE } from "@/data/site";
import { getAdminSession } from "@/lib/auth";
import { getProjectBySlug, listProjects } from "@/lib/cms";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ImageReveal, Reveal } from "@/components/Reveal";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug, false);

  if (!project) {
    return { title: "Project Study" };
  }

  return {
    title: `${project.title} — ${project.category}`,
    description: project.excerpt,
    openGraph: {
      title: `${project.title} | ${SITE.name}`,
      description: project.excerpt,
      images: project.heroImage
        ? [{ url: project.heroImage, alt: project.heroAlt }]
        : undefined,
    },
  };
}

export default async function ProjectCaseStudyPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { slug } = await params;
  const resolvedSearch = await searchParams;

  const isPreviewRequest = resolvedSearch.preview === "1";
  const adminSession = isPreviewRequest
    ? await getAdminSession()
    : { authenticated: false };

  const project = await getProjectBySlug(
    slug,
    isPreviewRequest && adminSession.authenticated
  );

  if (!project) {
    notFound();
  }

  const publishedProjects = await listProjects({ status: "published" });
  const currentIdx = publishedProjects.findIndex((p) => p.slug === project.slug);
  const hasAdjacent = publishedProjects.length > 1;
  const prev = hasAdjacent
    ? publishedProjects[
        (currentIdx > -1 ? currentIdx - 1 + publishedProjects.length : 0) %
          publishedProjects.length
      ]
    : null;
  const next = hasAdjacent
    ? publishedProjects[
        (currentIdx > -1 ? currentIdx + 1 : 0) % publishedProjects.length
      ]
    : null;

  const heroSrc = project.heroImage || "/images/hero-living.jpg";

  return (
    <>
      <Navbar variant="solid" />

      <main className="bg-ivory pt-20 text-charcoal">
        {/* Draft Preview Banner (only visible to authenticated owner) */}
        {project.status === "draft" && (
          <div className="border-b border-bronze/40 bg-obsidian px-6 py-3 text-center text-xs tracking-[0.2em] uppercase text-ivory">
            Draft Preview Mode — Not yet visible on the public portfolio ·{" "}
            <Link href="/admin" className="underline hover:text-bronze">
              Return to Studio Dashboard
            </Link>
          </div>
        )}

        {/* Case Study Header */}
        <section className="mx-auto max-w-[1440px] px-6 pt-14 pb-12 md:px-12 md:pt-24 md:pb-16 lg:px-16">
          <Link
            href="/#projects"
            className="editorial-link text-[0.7rem] font-medium tracking-[0.22em] uppercase text-stone hover:text-charcoal"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to The Spatial Journal</span>
          </Link>

          <div className="mt-10 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <Reveal className="lg:col-span-8">
              <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.6875rem] tracking-[0.22em] uppercase text-stone">
                <span className="font-medium text-bronze">
                  Study {project.number}
                </span>
                <span>/</span>
                <span>{project.category}</span>
                {project.location && (
                  <>
                    <span>/</span>
                    <span>{project.location}</span>
                  </>
                )}
                {project.year && (
                  <>
                    <span>/</span>
                    <span>{project.year}</span>
                  </>
                )}
              </div>

              <h1 className="font-editorial text-5xl leading-[1.02] font-light tracking-[-0.02em] text-charcoal sm:text-6xl lg:text-7xl">
                {project.title}
              </h1>
              {project.subtitle && (
                <p className="font-editorial mt-3 text-2xl font-light italic text-bronze sm:text-3xl">
                  {project.subtitle}
                </p>
              )}
            </Reveal>

            <div className="lg:col-span-4">
              {project.isPlaceholder && (
                <div className="border-l-2 border-bronze bg-cream/70 py-3.5 pr-4 pl-4 text-xs leading-relaxed text-charcoal/80">
                  <p className="eyebrow mb-1.5 text-charcoal">
                    Demonstration Study
                  </p>
                  <p>
                    This entry demonstrates ALOY PROJECTS&apos; case-study
                    format. Publish or replace projects directly from the{" "}
                    <Link
                      href="/admin"
                      className="font-medium underline hover:text-bronze"
                    >
                      Owner Dashboard
                    </Link>
                    .
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Full-Width Hero Photograph */}
        <section className="mx-auto max-w-[1440px] px-0 md:px-12 lg:px-16">
          <ImageReveal>
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-cream md:aspect-[16/9]">
              <Image
                src={heroSrc}
                alt={project.heroAlt || project.title}
                fill
                priority
                unoptimized={
                  heroSrc.startsWith("/api/media/") || heroSrc.startsWith("http")
                }
                sizes="(max-width: 1440px) 100vw, 1344px"
                className="object-cover"
              />
            </div>
          </ImageReveal>
        </section>

        {/* Project Introduction, Concept, Architectural Details & Materials */}
        <section className="mx-auto max-w-[1440px] px-6 py-20 md:px-12 md:py-28 lg:px-16">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
            <Reveal className="space-y-10 lg:col-span-7">
              {project.overview && (
                <div>
                  <p className="eyebrow mb-4 text-bronze">Overview</p>
                  <p className="font-editorial text-2xl leading-[1.45] font-light text-charcoal md:text-3xl">
                    {project.overview}
                  </p>
                </div>
              )}

              {project.designConcept && (
                <div className="border-t border-hairline pt-10">
                  <p className="eyebrow mb-4 text-bronze">Design Concept</p>
                  <p className="text-[0.9375rem] leading-[1.9] font-light text-stone">
                    {project.designConcept}
                  </p>
                </div>
              )}

              {project.architecturalDetails.length > 0 && (
                <div className="border-t border-hairline pt-10">
                  <p className="eyebrow mb-6 text-bronze">
                    Architectural Details
                  </p>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                    {project.architecturalDetails.map((item) => (
                      <div
                        key={item.label}
                        className="border-l border-hairline pl-4"
                      >
                        <h3 className="text-xs font-medium tracking-[0.16em] uppercase text-charcoal">
                          {item.label}
                        </h3>
                        <p className="mt-2.5 text-xs leading-[1.8] font-light text-stone">
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-4 lg:col-start-9">
              {project.materialNotes.length > 0 && (
                <div className="border-t border-hairline pt-8">
                  <p className="eyebrow mb-5 text-bronze">
                    Material &amp; Texture Details
                  </p>
                  <ul className="divide-y divide-hairline border-b border-hairline">
                    {project.materialNotes.map((material) => (
                      <li
                        key={material}
                        className="py-3.5 text-sm font-light text-charcoal/85"
                      >
                        {material}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-10 space-y-3 border-t border-hairline pt-8 text-xs">
                <div className="flex justify-between">
                  <span className="eyebrow text-stone">Category</span>
                  <span className="text-charcoal">{project.category}</span>
                </div>
                {project.location && (
                  <div className="flex justify-between">
                    <span className="eyebrow text-stone">Location</span>
                    <span className="text-charcoal">{project.location}</span>
                  </div>
                )}
                {project.year && (
                  <div className="flex justify-between">
                    <span className="eyebrow text-stone">Year</span>
                    <span className="text-charcoal">{project.year}</span>
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </section>

        {/* Curated Project Gallery */}
        {project.gallery.length > 0 && (
          <section
            aria-label="Project gallery"
            className="bg-cream py-20 md:py-28"
          >
            <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
              <Reveal className="mb-12 flex items-end justify-between border-b border-hairline pb-6">
                <div>
                  <p className="eyebrow mb-2 text-bronze">Visual Sequence</p>
                  <h2 className="font-editorial text-3xl font-light text-charcoal md:text-4xl">
                    Spatial &amp; Material Gallery
                  </h2>
                </div>
              </Reveal>

              <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-12">
                {project.gallery.map((item, idx) => {
                  const colSpan =
                    item.span === "wide" ? "md:col-span-12" : "md:col-span-6";
                  const aspect =
                    item.span === "wide"
                      ? "aspect-[16/9]"
                      : item.span === "tall"
                        ? "aspect-[3/4]"
                        : "aspect-[4/3]";

                  return (
                    <figure key={`${item.src}-${idx}`} className={colSpan}>
                      <ImageReveal delay={idx * 0.06}>
                        <div
                          className={`relative ${aspect} w-full overflow-hidden bg-ivory`}
                        >
                          <Image
                            src={item.src}
                            alt={item.alt || project.title}
                            fill
                            unoptimized={
                              item.src.startsWith("/api/media/") ||
                              item.src.startsWith("http")
                            }
                            sizes={
                              item.span === "wide"
                                ? "(max-width: 1440px) 100vw, 1344px"
                                : "(max-width: 768px) 100vw, 48vw"
                            }
                            className="object-cover"
                          />
                        </div>
                      </ImageReveal>
                      {item.caption && (
                        <figcaption className="mt-3 text-xs tracking-wide text-stone">
                          {item.caption}
                        </figcaption>
                      )}
                    </figure>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Previous / Next Project Navigation */}
        {prev && next && (
          <section className="border-t border-hairline bg-ivory">
            <div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-hairline md:grid-cols-2 md:divide-x md:divide-y-0">
              <Link
                href={`/projects/${prev.slug}`}
                className="group flex flex-col justify-between px-6 py-12 transition-colors hover:bg-cream/60 md:px-12 md:py-16 lg:px-16"
              >
                <span className="eyebrow inline-flex items-center gap-2 text-stone">
                  <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
                  Previous Study
                </span>
                <div className="mt-5">
                  <p className="text-xs tracking-[0.2em] uppercase text-bronze">
                    {prev.number} · {prev.category}
                  </p>
                  <p className="font-editorial mt-1 text-3xl font-light text-charcoal group-hover:text-bronze md:text-4xl">
                    {prev.title}
                  </p>
                </div>
              </Link>

              <Link
                href={`/projects/${next.slug}`}
                className="group flex flex-col justify-between px-6 py-12 text-left transition-colors hover:bg-cream/60 md:px-12 md:py-16 md:text-right lg:px-16"
              >
                <span className="eyebrow inline-flex items-center gap-2 text-stone md:justify-end">
                  Next Study
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
                <div className="mt-5">
                  <p className="text-xs tracking-[0.2em] uppercase text-bronze">
                    {next.number} · {next.category}
                  </p>
                  <p className="font-editorial mt-1 text-3xl font-light text-charcoal group-hover:text-bronze md:text-4xl">
                    {next.title}
                  </p>
                </div>
              </Link>
            </div>
          </section>
        )}

        {/* Case Study Closing CTA */}
        <section
          data-nav-theme="dark"
          className="bg-obsidian py-20 text-ivory md:py-28"
        >
          <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-6 md:flex-row md:items-end md:px-12 lg:px-16">
            <div>
              <p className="eyebrow mb-4 text-white/55">Commission a Space</p>
              <h2 className="font-editorial text-4xl font-normal text-white md:text-5xl">
                Let&apos;s shape your next space.
              </h2>
            </div>

            <div className="flex flex-wrap gap-4">
              <a
                href={SITE.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 bg-ivory px-7 py-4 text-[0.7rem] font-medium tracking-[0.22em] uppercase text-obsidian transition-colors hover:bg-cream"
              >
                <span>Let&apos;s Talk About Your Project</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <Link
                href="/#contact"
                className="inline-flex items-center border border-ivory/35 px-7 py-4 text-[0.7rem] font-medium tracking-[0.22em] uppercase text-ivory transition-colors hover:border-ivory hover:bg-ivory/10"
              >
                Inquiry Form
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
