import type { Metadata } from "next";
import { requireDashboardUser } from "@/lib/page-auth";
import { AdminProfileForm } from "@/components/admin-profile-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin Profile" };

export default async function AdminProfilePage() {
  const admin = await requireDashboardUser("ADMIN");
  return (
    <>
      <div className="dashboard-header"><div><span className="eyebrow">Admin / Account</span><h1>Administrator profile</h1><p>Update your contact details. Your verified sign-in email and Admin role cannot be changed here.</p></div></div>
      <AdminProfileForm email={admin.email ?? ""} profile={admin.profile} />
    </>
  );
}
