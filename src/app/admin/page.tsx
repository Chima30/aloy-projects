import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession, getAllowedAdminEmails } from "@/lib/auth";
import {
  getDashboardOverview,
  getSiteContent,
  listCategories,
  listMediaAssets,
  listProjects,
} from "@/lib/cms";
import { getDatabaseMode } from "@/lib/db";
import { getStorageMode } from "@/lib/storage";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner Dashboard — Studio CMS",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session.authenticated || !session.email) {
    redirect("/admin/login");
  }

  const [overview, projects, media, categories, siteContent] =
    await Promise.all([
      getDashboardOverview(),
      listProjects({ status: "all" }),
      listMediaAssets(),
      listCategories(),
      getSiteContent(),
    ]);

  return (
    <AdminDashboardClient
      ownerEmail={session.email}
      initialOverview={overview}
      initialProjects={projects}
      initialMedia={media}
      initialCategories={categories}
      initialSiteContent={siteContent}
      systemInfo={{
        databaseMode: getDatabaseMode(),
        storageMode: getStorageMode(),
        allowedEmailCount: getAllowedAdminEmails().length,
        emailDeliveryConfigured: Boolean(
          process.env.BREVO_API_KEY || process.env.RESEND_API_KEY
        ),
      }}
    />
  );
}
