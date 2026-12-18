import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin-actions";
import { requireDashboardUser } from "@/lib/page-auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Website Settings" };

export default async function AdminSettingsPage() {
  await requireDashboardUser("ADMIN");
  const settings = await prisma.siteSetting.findMany({ where: { key: { in: ["company_email", "company_phone", "company_address"] } } });
  const values = Object.fromEntries(settings.map(({ key, value }) => [key, value]));
  return (
    <>
      <div className="dashboard-header"><div><span className="eyebrow">Admin / Website</span><h1>Website settings</h1><p>Manage official public contact details. Values are blank until SASTRAVA provides verified information.</p></div></div>
      <SettingsForm initial={{ company_email: values.company_email ?? "", company_phone: values.company_phone ?? "", company_address: values.company_address ?? "" }} />
    </>
  );
}
