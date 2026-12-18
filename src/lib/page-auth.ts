import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function requireDashboardUser(role: "ADMIN" | "CLIENT") {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { profile: true },
  });
  if (!user || user.status !== "ACTIVE") redirect("/login");
  if (user.role !== role) redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");
  if (!user.profile || !user.profileCompletedAt) redirect("/profile/setup");
  return user;
}
