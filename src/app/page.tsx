import { Navbar } from "@/components/Navbar";
import { OpeningCurtain } from "@/components/OpeningCurtain";
import { HeroSection } from "@/components/HeroSection";
import { SpatialJournal } from "@/components/SpatialJournal";
import { StudioSection } from "@/components/StudioSection";
import { TransformationExperience } from "@/components/TransformationExperience";
import { ServicesSection } from "@/components/ServicesSection";
import { ProcessSection } from "@/components/ProcessSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
// Archived until real Instagram photography is supplied:
// import { InstagramSection } from "@/components/InstagramSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { ScrollProgressLine } from "@/components/Reveal";
import {
  HeroToJournalBridge,
  JournalToStudioBridge,
} from "@/components/SpatialTransitions";
import { getSiteContent, listProjects, type CmsProject, type EditableSiteContent } from "@/lib/cms";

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
    // Graceful failover: if D1 is temporarily unavailable, public sections render clean static baseline
    publishedProjects = [];
    siteContent = undefined;
  }

  const featuredProjects = publishedProjects.filter((p) => p.featured);
  const journalProjects =
    featuredProjects.length > 0 ? featuredProjects : publishedProjects;

  return (
    <>
      <OpeningCurtain />
      <ScrollProgressLine />
      <Navbar variant="solid" />
      <main>
        <HeroSection content={siteContent?.hero} />
        <HeroToJournalBridge />
        <SpatialJournal projects={journalProjects} showViewAllLink />
        <JournalToStudioBridge />
        <StudioSection content={siteContent?.studio} />
        <TransformationExperience />
        <ServicesSection services={siteContent?.services} />
        <ProcessSection />
        <TestimonialsSection testimonials={siteContent?.testimonials} />
        {/* InstagramSection archived in src/components/InstagramSection.tsx until real studio photos are ready */}
        <ContactSection content={siteContent?.contact} />
      </main>
      <Footer />
    </>
  );
}
