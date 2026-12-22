import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { AboutHomeSection } from "@/components/AboutHomeSection";
import { SpatialJournal } from "@/components/SpatialJournal";
import { FounderSection } from "@/components/FounderSection";
import { ServicesSection } from "@/components/ServicesSection";
import { ProcessSection } from "@/components/ProcessSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { ScrollProgressLine } from "@/components/Reveal";
import {
  getSiteContent,
  listProjects,
  type CmsProject,
  type EditableSiteContent,
} from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let publishedProjects: CmsProject[] = [];
  let siteContent: EditableSiteContent | undefined;

  try {
    const [projectsRes, contentRes] = await Promise.all([
      listProjects({ status: "published" }),
      getSiteContent(),
    ]);
    publishedProjects = projectsRes;
    siteContent = contentRes;
  } catch {
    publishedProjects = [];
    siteContent = undefined;
  }

  const featuredProjects = publishedProjects.filter((p) => p.featured);
  const journalProjects =
    featuredProjects.length > 0 ? featuredProjects : publishedProjects;

  return (
    <>
      <ScrollProgressLine />
      <Navbar variant="transparent" />
      <main>
        {/* 01 — HOME / HERO */}
        <HeroSection
          content={siteContent?.hero}
          whatsappNumber={siteContent?.contact.whatsappNumber}
        />

        {/* 02 — ABOUT US (Immediately after Hero) */}
        <AboutHomeSection content={siteContent?.studio} />

        {/* 03 — OUR PROJECTS */}
        <SpatialJournal projects={journalProjects} showViewAllLink />

        {/* 04 — FOUNDER — HOPE */}
        <FounderSection
          content={siteContent?.founder}
          whatsappNumber={siteContent?.contact.whatsappNumber}
        />

        {/* 05 — OUR SERVICES (Asymmetrical Editorial Showcase) */}
        <ServicesSection services={siteContent?.services} />

        {/* 06 — DESIGN PROCESS */}
        <ProcessSection />

        {/* 07 — CONTACT / PROJECT INQUIRY */}
        <TestimonialsSection testimonials={siteContent?.testimonials} />
        <ContactSection content={siteContent?.contact} />
      </main>
      <Footer />
    </>
  );
}
