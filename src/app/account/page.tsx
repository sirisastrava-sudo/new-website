import type { Metadata } from "next";
import Link from "next/link";
import { requireDashboardUser } from "@/lib/page-auth";
import { ProfileForm } from "@/components/profile-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Account Settings" };

export default async function AccountPage() {
  const user = await requireDashboardUser("CLIENT");
  return (
    <section className="section section-soft">
      <div className="container" style={{ maxWidth: 720 }}>
        <Link className="card-link" href="/dashboard">← Back to dashboard</Link>
        <div style={{ margin: "24px 0" }}><span className="eyebrow">Account settings</span><h1 style={{ fontSize: "2.5rem" }}>Your profile.</h1><p>Update your contact and organization details. Your verified email and role are managed securely by SASTRAVA.</p></div>
        <ProfileForm profile={user.profile} email={user.email ?? ""} role="CLIENT" />
      </div>
    </section>
  );
}
