import Link from "next/link";
import type { Metadata } from "next";
import { requireDashboardUser } from "@/lib/page-auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Leads and Follow-ups" };

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  await requireDashboardUser("ADMIN");
  const search = await searchParams;
  const q = search.q?.trim().slice(0, 100) ?? "";
  const status = ["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL_SENT", "CONVERTED", "LOST"].includes(search.status ?? "") ? search.status : undefined;
  const leads = await prisma.lead.findMany({
    where: {
      ...(status ? { status: status as "NEW" | "CONTACTED" | "QUALIFIED" | "PROPOSAL_SENT" | "CONVERTED" | "LOST" } : {}),
      ...(q ? { OR: [
        { client: { email: { contains: q, mode: "insensitive" } } },
        { client: { profile: { fullName: { contains: q, mode: "insensitive" } } } },
        { contactMessage: { email: { contains: q, mode: "insensitive" } } },
        { contactMessage: { name: { contains: q, mode: "insensitive" } } },
      ] } : {}),
    },
    include: {
      client: { select: { id: true, profile: { select: { fullName: true } } } },
      serviceInterest: { select: { serviceNameSnapshot: true } },
      contactMessage: { select: { name: true, email: true, serviceOfInterest: true } },
      assignedTo: { select: { profile: { select: { fullName: true } } } },
      _count: { select: { activities: true } },
    },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });
  return (
    <>
      <div className="dashboard-header"><div><span className="eyebrow">Admin / Pipeline</span><h1>Leads & follow-ups</h1><p>Track each service interest and enquiry through to its next step.</p></div><span className="status-pill">{leads.length} recent leads</span></div>
      <div className="toolbar"><form method="get" role="search"><label className="sr-only" htmlFor="lead-search">Search leads</label><input className="search-input" id="lead-search" name="q" defaultValue={q} placeholder="Client or enquiry name/email" maxLength={100} /><label className="sr-only" htmlFor="lead-status-filter">Filter by status</label><select id="lead-status-filter" name="status" defaultValue={status ?? ""}><option value="">All statuses</option><option value="NEW">New</option><option value="CONTACTED">Contacted</option><option value="QUALIFIED">Qualified</option><option value="PROPOSAL_SENT">Proposal sent</option><option value="CONVERTED">Converted</option><option value="LOST">Lost</option></select><button className="button button-outline button-small">Filter</button></form></div>
      <div className="table-wrap"><table><thead><tr><th>Client / Enquiry</th><th>Service</th><th>Status</th><th>Assigned to</th><th>Activities</th><th>Last updated</th><th>Action</th></tr></thead><tbody>
        {leads.map((lead) => <tr key={lead.id}><td>{lead.client ? <Link className="card-link" href={`/admin/clients/${lead.client.id}`}>{lead.client.profile?.fullName ?? "Client profile incomplete"}</Link> : <strong>{lead.contactMessage?.name ?? "Visitor"}</strong>}<br /><span className="small-label">{lead.client?.id ? "Registered client" : lead.contactMessage?.email}</span></td><td>{lead.serviceInterest?.serviceNameSnapshot ?? lead.contactMessage?.serviceOfInterest ?? "General enquiry"}</td><td><span className="status-pill">{lead.status.replaceAll("_", " ")}</span></td><td>{lead.assignedTo?.profile?.fullName ?? "Unassigned"}</td><td>{lead._count.activities}</td><td>{lead.updatedAt.toLocaleString()}</td><td><Link className="button button-outline button-small" href={`/admin/leads/${lead.id}`}>Open lead</Link></td></tr>)}
      </tbody></table>{!leads.length && <div className="empty-state">No leads match this filter.</div>}</div>
    </>
  );
}
