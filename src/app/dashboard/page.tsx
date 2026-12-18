import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ClientDashboard } from "@/components/client-dashboard";

export const dynamic = "force-dynamic";

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  const serviceSuffix = service && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(service) ? `?service=${encodeURIComponent(service)}` : "";
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true, status: true, profileCompletedAt: true } });
  if (!user || user.status !== "ACTIVE") redirect("/login");
  if (user.role === "ADMIN") redirect(user.profileCompletedAt ? "/admin" : "/profile/setup");
  if (!user.profileCompletedAt) redirect(`/profile/setup${serviceSuffix}`);
  return <ClientDashboard />;
}
