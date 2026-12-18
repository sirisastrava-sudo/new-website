import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LeadUpdateForm } from "@/components/admin-actions";
import { requireDashboardUser } from "@/lib/page-auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Lead Details" };

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireDashboardUser("ADMIN");
  const { id } = await params;
  const [lead, admins] = await Promise.all([prisma.lead.findUnique({
    where: { id },
    include: {
      client: { select: { id: true, email: true, profile: true } },
      serviceInterest: { include: { service: { select: { slug: true, name: true } } } },
      contactMessage: true,
      assignedTo: { select: { profile: { select: { fullName: true } } } },
      activities: { include: { user: { select: { profile: { select: { fullName: true } } } } }, orderBy: { createdAt: "desc" } },
    },
  }), prisma.user.findMany({ where: { role: "ADMIN", status: "ACTIVE" }, include: { profile: { select: { fullName: true } } }, orderBy: { createdAt: "asc" } })]);
  if (!lead) notFound();
  const title = lead.client?.profile?.fullName ?? lead.contactMessage?.name ?? "Lead";
  const serviceName = lead.serviceInterest?.serviceNameSnapshot ?? lead.contactMessage?.serviceOfInterest ?? "General enquiry";

  return (
    <>
      <div className="dashboard-header"><div><Link className="card-link" href="/admin/leads">← All leads</Link><span className="eyebrow" style={{ display: "flex", marginTop: 16 }}>Lead record</span><h1>{title}</h1><div className="profile-meta"><span>{serviceName}</span><span>Created {lead.createdAt.toLocaleString()}</span><span className="status-pill">{lead.status.replaceAll("_", " ")}</span></div></div></div>
      <div className="split-layout">
        <div>
          {lead.client && <section className="dashboard-panel" style={{ marginBottom: 18 }}><h2>Client</h2><p>{lead.client.profile?.fullName}</p><p>{lead.client.email}</p><p>{lead.client.profile?.phone}</p><Link className="card-link" href={`/admin/clients/${lead.client.id}`}>Open client profile</Link></section>}
          {lead.contactMessage && <section className="dashboard-panel" style={{ marginBottom: 18 }}><h2>Enquiry</h2><p>{lead.contactMessage.email} · {lead.contactMessage.phone ?? "No phone provided"}</p><p>{lead.contactMessage.organization ?? "No organization provided"}</p><div className="content-panel" style={{ background: "#f8faf8" }}>{lead.contactMessage.description}</div><p className="small-label">Consent recorded {lead.contactMessage.privacyConsentAt.toLocaleString()}</p></section>}
          <section className="dashboard-panel"><h2>Follow-up history</h2>
            {!lead.activities.length ? <div className="empty-state">No activities yet.</div> : <div className="data-list">{lead.activities.map((activity) => <div className="data-row" key={activity.id}><div><strong>{activity.type.replaceAll("_", " ")}</strong><p>{activity.notes}</p><p>{activity.user.profile?.fullName ?? "Administrator"} · {activity.createdAt.toLocaleString()}</p></div></div>)}</div>}
          </section>
        </div>
        <div><LeadUpdateForm leadId={lead.id} status={lead.status} assignedToId={lead.assignedToId} admins={admins.map((admin) => ({ id: admin.id, name: admin.profile?.fullName ?? admin.email ?? "Administrator" }))} />
          {lead.serviceInterest && <section className="dashboard-panel" style={{ marginTop: 18 }}><h2>Service interest</h2><p><Link className="card-link" href={`/services/${lead.serviceInterest.service.slug}`}>{lead.serviceInterest.serviceNameSnapshot}</Link></p><p>{lead.serviceInterest.categorySnapshot}</p><p>Client consent recorded {lead.serviceInterest.privacyConsentAt.toLocaleString()}</p></section>}
        </div>
      </div>
    </>
  );
}
