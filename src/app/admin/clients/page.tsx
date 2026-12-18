import Link from "next/link";
import type { Metadata } from "next";
import { requireDashboardUser } from "@/lib/page-auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Clients" };

export default async function ClientsPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  await requireDashboardUser("ADMIN");
  const search = await searchParams;
  const q = search.q?.trim().slice(0, 100) ?? "";
  const page = Math.max(1, Number.parseInt(search.page ?? "1", 10) || 1);
  const pageSize = 20;
  const where = {
    role: "CLIENT" as const,
    ...(q ? { OR: [
      { email: { contains: q, mode: "insensitive" as const } },
      { profile: { fullName: { contains: q, mode: "insensitive" as const } } },
      { profile: { organization: { contains: q, mode: "insensitive" as const } } },
    ] } : {}),
  };
  const [total, clients] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        status: true,
        createdAt: true,
        profile: { select: { fullName: true, phone: true, organization: true } },
        interests: { select: { serviceNameSnapshot: true }, orderBy: { createdAt: "desc" }, take: 3 },
        leads: { select: { status: true, updatedAt: true }, orderBy: { updatedAt: "desc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  const pages = Math.ceil(total / pageSize);

  return (
    <>
      <div className="dashboard-header"><div><span className="eyebrow">Admin / Clients</span><h1>Client management</h1><p>Search registered client profiles and their service activity.</p></div><span className="status-pill">{total} clients</span></div>
      <div className="toolbar"><form method="get" role="search"><label className="sr-only" htmlFor="client-search">Search clients</label><input id="client-search" className="search-input" name="q" defaultValue={q} placeholder="Name, email, or organization" maxLength={100} /><button className="button button-outline button-small">Search</button></form></div>
      <div className="table-wrap"><table><thead><tr><th>Client</th><th>Contact</th><th>Organization</th><th>Selected services</th><th>Lead status</th><th>Registered</th></tr></thead><tbody>
        {clients.map((client) => <tr key={client.id}><td><Link className="card-link" href={`/admin/clients/${client.id}`}>{client.profile?.fullName ?? "Profile not completed"}</Link><br /><span className="small-label">{client.email}</span></td><td>{client.profile?.phone ?? "—"}</td><td>{client.profile?.organization ?? "—"}</td><td>{client.interests.length ? client.interests.map((item) => item.serviceNameSnapshot).join(", ") : "—"}</td><td>{client.leads[0] ? <span className="status-pill">{client.leads[0].status.replaceAll("_", " ")}</span> : "—"}</td><td>{client.createdAt.toLocaleDateString()}</td></tr>)}
      </tbody></table>
      {!clients.length && <div className="empty-state">No client accounts match this search.</div>}
      {pages > 1 && <div className="pagination"><Link className="button button-outline button-small" aria-disabled={page <= 1} href={`?q=${encodeURIComponent(q)}&page=${page - 1}`}>Previous</Link><span>Page {page} of {pages}</span><Link className="button button-outline button-small" aria-disabled={page >= pages} href={`?q=${encodeURIComponent(q)}&page=${page + 1}`}>Next</Link></div>}
      </div>
    </>
  );
}
