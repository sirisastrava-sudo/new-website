import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClientStatusButton } from "@/components/admin-actions";
import { requireDashboardUser } from "@/lib/page-auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Client Details" };

export default async function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireDashboardUser("ADMIN");
  const { id } = await params;
  const client = await prisma.user.findFirst({
    where: { id, role: "CLIENT" },
    select: {
      id: true, email: true, status: true, createdAt: true, profileCompletedAt: true, profile: true,
      interests: {
        include: {
          service: { select: { slug: true, name: true, category: true } },
          lead: {
            select: {
              id: true,
              status: true,
              activities: {
                include: { user: { select: { profile: { select: { fullName: true } } } } },
                orderBy: { createdAt: "desc" },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
      contactMessages: {
        include: {
          lead: {
            select: {
              id: true,
              status: true,
              activities: {
                include: { user: { select: { profile: { select: { fullName: true } } } } },
                orderBy: { createdAt: "desc" },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
      clientNotifications: { orderBy: { createdAt: "desc" }, take: 20 },
    },
  });
  if (!client) notFound();

  return (
    <>
      <div className="dashboard-header"><div><Link className="card-link" href="/admin/clients">← All clients</Link><span className="eyebrow" style={{ display: "flex", marginTop: 16 }}>Client profile</span><h1>{client.profile?.fullName ?? "Profile not completed"}</h1><div className="profile-meta"><span>{client.email}</span><span>Registered {client.createdAt.toLocaleDateString()}</span><span className={`status-pill${client.status === "ACTIVE" ? "" : " status-red"}`}>{client.status}</span></div></div><ClientStatusButton clientId={client.id} status={client.status} /></div>
      <div className="dashboard-grid">
        <section className="dashboard-panel"><h2>Profile information</h2><div className="data-list">
          {[["Email", client.email], ["Phone", client.profile?.phone], ["Organization", client.profile?.organization], ["Designation", client.profile?.designation], ["Location", client.profile?.location], ["Profile completed", client.profileCompletedAt?.toLocaleString()]].map(([label, value]) => <div className="data-row" key={label}><span>{label}</span><strong>{value || "—"}</strong></div>)}
        </div></section>
        <section className="dashboard-panel"><h2>Service selection history</h2>
          {!client.interests.length ? <div className="empty-state">No service interests yet.</div> : <div className="data-list">{client.interests.map((interest) => <div className="data-row" key={interest.id}><div><strong><Link href={`/services/${interest.service.slug}`}>{interest.serviceNameSnapshot}</Link></strong><p>{interest.categorySnapshot} · {interest.createdAt.toLocaleString()}</p></div><Link className="status-pill" href={`/admin/leads/${interest.lead?.id}`}>{interest.lead?.status.replaceAll("_", " ") ?? interest.status}</Link></div>)}</div>}
        </section>
        <section className="dashboard-panel"><h2>Enquiries</h2>
          {!client.contactMessages.length ? <div className="empty-state">No contact enquiries linked to this account.</div> : <div className="data-list">{client.contactMessages.map((message) => <div className="data-row" key={message.id}><div><strong>{message.serviceOfInterest || "General enquiry"}</strong><p>{message.createdAt.toLocaleString()}</p><p>{message.description}</p></div>{message.lead && <Link className="status-pill" href={`/admin/leads/${message.lead.id}`}>{message.lead.status.replaceAll("_", " ")}</Link>}</div>)}</div>}
        </section>
        <section className="dashboard-panel"><h2>Follow-up history</h2>
          {client.interests.flatMap((interest) => interest.lead?.activities ?? []).concat(client.contactMessages.flatMap((message) => message.lead?.activities ?? [])).length === 0 ? <div className="empty-state">No lead follow-ups recorded.</div> : <div className="data-list">{client.interests.flatMap((interest) => interest.lead?.activities ?? []).concat(client.contactMessages.flatMap((message) => message.lead?.activities ?? [])).map((activity) => <div className="data-row" key={activity.id}><div><strong>{activity.type.replaceAll("_", " ")}</strong><p>{activity.notes}</p><p>{activity.user.profile?.fullName ?? "Administrator"} · {activity.createdAt.toLocaleString()}</p></div></div>)}</div>}
        </section>
        <section className="dashboard-panel"><h2>Notifications about this client</h2>
          {!client.clientNotifications.length ? <div className="empty-state">No linked notifications.</div> : <div className="data-list">{client.clientNotifications.map((notice) => <div className="data-row" key={notice.id}><div><strong>{notice.message}</strong><p>{notice.createdAt.toLocaleString()}</p></div></div>)}</div>}
        </section>
      </div>
    </>
  );
}
