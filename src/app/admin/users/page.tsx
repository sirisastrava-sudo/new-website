import Link from "next/link";
import type { Metadata } from "next";
import { requireDashboardUser } from "@/lib/page-auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Users and Access" };

export default async function AdminUsersPage() {
  await requireDashboardUser("ADMIN");
  const users = await prisma.user.findMany({
    select: { id: true, email: true, role: true, status: true, createdAt: true, profile: { select: { fullName: true } } },
    orderBy: [{ role: "asc" }, { createdAt: "desc" }],
    take: 100,
  });
  return (
    <>
      <div className="dashboard-header"><div><span className="eyebrow">Admin / Access control</span><h1>Users & roles</h1><p>Review account roles and status. Public signup cannot grant or modify roles; Admin provisioning is a verified operator task.</p></div></div>
      <div className="table-wrap"><table><thead><tr><th>Account</th><th>Email</th><th>Role</th><th>Status</th><th>Created</th><th>Profile</th></tr></thead><tbody>
        {users.map((user) => <tr key={user.id}><td>{user.profile?.fullName ?? "Profile not completed"}</td><td>{user.email}</td><td><span className={`status-pill${user.role === "ADMIN" ? " status-red" : ""}`}>{user.role}</span></td><td><span className={`status-pill${user.status === "ACTIVE" ? "" : " status-muted"}`}>{user.status}</span></td><td>{user.createdAt.toLocaleDateString()}</td><td>{user.role === "CLIENT" ? <Link className="card-link" href={`/admin/clients/${user.id}`}>Open profile</Link> : "Admin profile"}</td></tr>)}
      </tbody></table></div>
    </>
  );
}
