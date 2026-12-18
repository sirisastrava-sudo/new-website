import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { requireDashboardUser } from "@/lib/page-auth";
import { prisma } from "@/lib/db";

export default async function AdminOverviewPage() {
  const admin = await requireDashboardUser("ADMIN");
  const [clients, newClients, interests, enquiries, followups, converted, notifications] = await Promise.all([
    prisma.user.count({ where: { role: "CLIENT" } }),
    prisma.user.count({ where: { role: "CLIENT", createdAt: { gte: new Date(Date.now() - 7 * 86400000) } } }),
    prisma.serviceInterest.count(),
    prisma.contactMessage.count({ where: { lead: { is: { status: "NEW" } } } }),
    prisma.lead.count({ where: { status: { in: ["CONTACTED", "QUALIFIED", "PROPOSAL_SENT"] } } }),
    prisma.lead.count({ where: { status: "CONVERTED" } }),
    prisma.notification.findMany({
      where: { recipientAdminId: admin.id },
      include: { client: { select: { id: true, profile: { select: { fullName: true } } } }, serviceInterest: { select: { id: true, serviceNameSnapshot: true, lead: { select: { id: true } } } }, contactMessage: { select: { id: true, lead: { select: { id: true } } } } },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);
  const stats = [
    ["Registered clients", clients],
    ["New this week", newClients],
    ["Service interests", interests],
    ["New enquiries", enquiries],
    ["Pending follow-ups", followups],
    ["Converted leads", converted],
  ];

  return (
    <>
      <div className="dashboard-header"><div><span className="eyebrow">Admin dashboard</span><h1>Overview</h1><p>Current SASTRAVA client, service, and lead activity.</p></div><Link className="button button-outline" href="/admin/notifications">Notifications <ArrowRight size={16} /></Link></div>
      <div className="stat-grid">{stats.map(([label, count]) => <div className="stat-card" key={label}><span>{label}</span><strong>{count}</strong></div>)}</div>
      <div className="dashboard-grid">
        <section className="dashboard-panel"><h2>Recent notifications</h2>
          {!notifications.length ? <div className="empty-state">New account, service-interest, and enquiry notifications will appear here.</div> : <div className="data-list">{notifications.map((notice) => {
            const clientName = notice.client?.profile?.fullName ?? "A visitor";
            const destination = notice.client ? `/admin/clients/${notice.client.id}` : notice.contactMessage?.lead ? `/admin/leads/${notice.contactMessage.lead.id}` : notice.serviceInterest?.lead ? `/admin/leads/${notice.serviceInterest.lead.id}` : "/admin/notifications";
            return <Link className="data-row" href={destination} key={notice.id}><div><strong>{notice.message}</strong><p>{clientName} · {notice.createdAt.toLocaleString()}</p></div><span className={`status-pill${notice.readAt ? " status-muted" : ""}`}>{notice.readAt ? "Read" : "New"}</span></Link>;
          })}</div>}
        </section>
        <section className="dashboard-panel"><h2>Quick links</h2><div className="data-list">
          {[["View clients", "/admin/clients"], ["Review service interests", "/admin/interests"], ["Manage leads & follow-ups", "/admin/leads"], ["Manage public services", "/admin/services"], ["Update contact settings", "/admin/settings"]].map(([label, href]) => <Link className="data-row" href={href} key={href}><strong>{label}</strong><ArrowRight size={16} /></Link>)}
        </div></section>
      </div>
    </>
  );
}
