import Link from "next/link";
import type { Metadata } from "next";
import { requireDashboardUser } from "@/lib/page-auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Service Interests" };

export default async function InterestsPage() {
  await requireDashboardUser("ADMIN");
  const interests = await prisma.serviceInterest.findMany({
    include: { client: { select: { id: true, email: true, profile: { select: { fullName: true, phone: true, organization: true } } } }, service: { select: { name: true, category: true } }, lead: { select: { id: true, status: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <>
      <div className="dashboard-header"><div><span className="eyebrow">Admin / Activity</span><h1>Service interests</h1><p>Client interests captured with consent and linked to follow-up leads.</p></div><span className="status-pill">{interests.length} recent records</span></div>
      <div className="table-wrap"><table><thead><tr><th>Client</th><th>Selected service</th><th>Category</th><th>Selected at</th><th>Interest status</th><th>Lead</th></tr></thead><tbody>
        {interests.map((interest) =>         <tr key={interest.id}><td><Link className="card-link" href={`/admin/clients/${interest.client.id}`}>{interest.clientNameSnapshot}</Link><br /><span className="small-label">{interest.clientEmailSnapshot}</span><br /><span className="small-label">{interest.clientPhoneSnapshot ?? "No phone"} · {interest.organizationSnapshot ?? "No organization"}</span></td><td>{interest.serviceNameSnapshot}</td><td>{interest.categorySnapshot}</td><td>{interest.createdAt.toLocaleString()}</td><td><span className="status-pill">{interest.status}</span></td><td>{interest.lead && <Link className="card-link" href={`/admin/leads/${interest.lead.id}`}>{interest.lead.status.replaceAll("_", " ")}</Link>}</td></tr>)}
      </tbody></table>{!interests.length && <div className="empty-state">Service selections will appear here automatically.</div>}</div>
    </>
  );
}
