import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AboutPageView } from "@/components/AboutPageView";
import {
  DEFAULT_SITE_CONTENT,
  getSiteContent,
  listProjects,
  type CmsProject,
  type EditableSiteContent,
} from "@/lib/cms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About — ALOY PROJECTS",
  description:
    "About ALOY PROJECTS, selected architectural interiors, founder Hope, and our interior design services.",
};

export default async function AboutPage() {
  let siteContent: EditableSiteContent = DEFAULT_SITE_CONTENT;
  let publishedProjects: CmsProject[] = [];

  try {
    const [contentRes, projectsRes] = await Promise.all([
      getSiteContent(),
      listProjects({ status: "published" }),
    ]);
    siteContent = contentRes;
    publishedProjects = projectsRes;
  } catch {
    siteContent = DEFAULT_SITE_CONTENT;
    publishedProjects = [];
  }

  const featured = publishedProjects.filter((p) => p.featured);
  const displayProjects = featured.length > 0 ? featured : publishedProjects;

  return (
    <>
      <Navbar variant="solid" />
      <AboutPageView siteContent={siteContent} projects={displayProjects} />
      <Footer />
    </>
  );
}
