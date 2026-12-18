import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { SpatialJournal } from "@/components/SpatialJournal";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { getSiteContent, listProjects } from "@/lib/cms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "The Spatial Journal — Projects",
  description:
    "Explore ALOY PROJECTS' curated interior architecture and spatial studies across residential, contemporary living, architectural, and hospitality spaces.",
};

export default async function ProjectsIndexPage() {
  const [publishedProjects, siteContent] = await Promise.all([
    listProjects({ status: "published" }),
    getSiteContent(),
  ]);

  return (
    <>
      <Navbar variant="solid" />
      <main className="pt-16">
        <SpatialJournal projects={publishedProjects} showViewAllLink={false} />
        <ContactSection content={siteContent.contact} />
      </main>
      <Footer />
    </>
  );
}
