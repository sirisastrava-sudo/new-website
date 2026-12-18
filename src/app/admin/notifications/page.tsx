import Link from "next/link";
import type { Metadata } from "next";
import { NotificationReadButton } from "@/components/admin-actions";
import { requireDashboardUser } from "@/lib/page-auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const admin = await requireDashboardUser("ADMIN");
  const notifications = await prisma.notification.findMany({
    where: { recipientAdminId: admin.id },
    include: { client: { select: { id: true, profile: { select: { fullName: true } } } }, serviceInterest: { select: { id: true, lead: { select: { id: true } } } }, contactMessage: { select: { id: true, lead: { select: { id: true } } } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <>
      <div className="dashboard-header"><div><span className="eyebrow">Admin / Inbox</span><h1>Notifications</h1><p>Persistent alerts for client registrations, profile completion, service interests, and enquiries.</p></div><span className="status-pill">{notifications.filter((notice) => !notice.readAt).length} unread</span></div>
      <div className="dashboard-panel">
        {!notifications.length ? <div className="empty-state">There are no notifications yet.</div> : <div className="data-list">{notifications.map((notice) => {
          const href = notice.client ? `/admin/clients/${notice.client.id}` : notice.contactMessage?.lead ? `/admin/leads/${notice.contactMessage.lead.id}` : notice.serviceInterest?.lead ? `/admin/leads/${notice.serviceInterest.lead.id}` : "/admin";
          return <div className="data-row" key={notice.id}><div><strong>{notice.message}</strong><p>{notice.type.replaceAll("_", " ")} · {notice.client?.profile?.fullName ?? "Visitor"} · {notice.createdAt.toLocaleString()}</p><Link className="card-link" href={href}>Open related record →</Link></div><div className="table-actions">{notice.readAt ? <span className="status-pill status-muted">Read</span> : <NotificationReadButton notificationId={notice.id} />}</div></div>;
        })}</div>}
      </div>
    </>
  );
}
