import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminLoginClient } from "@/components/admin/AdminLoginClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner Sign In — Studio Administration",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session.authenticated) {
    redirect("/admin");
  }

  return <AdminLoginClient />;
}
