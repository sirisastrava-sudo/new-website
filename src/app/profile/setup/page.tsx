import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/profile-form";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Complete Your Profile" };

export default async function ProfileSetupPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, include: { profile: true } });
  if (!user || user.status !== "ACTIVE") redirect("/login");
  if (user.profileCompletedAt && user.profile) redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");

  return (
    <section className="centered-page">
      <div style={{ width: "min(100%, 680px)" }}>
        <div className="section-heading"><span className="eyebrow">{user.role === "ADMIN" ? "Administrator profile" : "Client profile"}</span><h1 style={{ fontSize: "2.3rem" }}>A few details to get started.</h1><p>Your verified account email is already set. Complete the details you want SASTRAVA to use for account and service follow-up.</p></div>
        <ProfileForm profile={user.profile} email={user.email ?? ""} role={user.role} initialName={user.name ?? ""} />
      </div>
    </section>
  );
}
