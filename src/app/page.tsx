import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { SpatialJournal } from "@/components/SpatialJournal";
import { FounderSection } from "@/components/FounderSection";
import { StudioSection } from "@/components/StudioSection";
import { TransformationExperience } from "@/components/TransformationExperience";
import { ServicesSection } from "@/components/ServicesSection";
import { ProcessSection } from "@/components/ProcessSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { ScrollProgressLine } from "@/components/Reveal";
import {
  HeroToJournalBridge,
  JournalToStudioBridge,
} from "@/components/SpatialTransitions";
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
        <HeroSection
          content={siteContent?.hero}
          whatsappNumber={siteContent?.contact.whatsappNumber}
        />
        <HeroToJournalBridge />
        <SpatialJournal projects={journalProjects} showViewAllLink />
        <FounderSection
          content={siteContent?.founder}
          whatsappNumber={siteContent?.contact.whatsappNumber}
        />
        <JournalToStudioBridge />
        <StudioSection content={siteContent?.studio} />
        <TransformationExperience />
        <ServicesSection services={siteContent?.services} />
        <ProcessSection />
        <TestimonialsSection testimonials={siteContent?.testimonials} />
        <ContactSection content={siteContent?.contact} />
      </main>
      <Footer />
    </>
  );
}
