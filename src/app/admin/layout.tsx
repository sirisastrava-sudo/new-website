import { requireDashboardUser } from "@/lib/page-auth";
import { AdminNavigation } from "@/components/admin-navigation";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireDashboardUser("ADMIN");
  return (
    <section className="dashboard-shell">
      <div className="container">
        <AdminNavigation />
        {children}
      </div>
    </section>
  );
}
