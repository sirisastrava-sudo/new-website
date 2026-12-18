import type { Metadata } from "next";
import { ServiceEditor } from "@/components/admin-actions";
import { requireDashboardUser } from "@/lib/page-auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Service Management" };

export default async function AdminServicesPage() {
  await requireDashboardUser("ADMIN");
  const services = await prisma.service.findMany({
    include: { _count: { select: { interests: true } } },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  return <><div className="dashboard-header"><div><span className="eyebrow">Admin / Website content</span><h1>Service management</h1><p>Update the database-backed services shown on the public website.</p></div></div><ServiceEditor services={services} /></>;
}
