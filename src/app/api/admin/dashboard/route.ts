import { apiErrorResponse, requireCompletedProfile } from "@/lib/api";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const admin = await requireCompletedProfile("ADMIN");
    const [totalClients, newClients, totalInterests, newEnquiries, pendingFollowUps, convertedLeads, notifications] = await Promise.all([
      prisma.user.count({ where: { role: "CLIENT" } }),
      prisma.user.count({ where: { role: "CLIENT", createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } }),
      prisma.serviceInterest.count(),
      prisma.contactMessage.count({ where: { lead: { status: "NEW" } } }),
      prisma.lead.count({ where: { status: { in: ["CONTACTED", "QUALIFIED", "PROPOSAL_SENT"] } } }),
      prisma.lead.count({ where: { status: "CONVERTED" } }),
      prisma.notification.findMany({
        where: { recipientAdminId: admin.id },
        include: { client: { select: { id: true, profile: { select: { fullName: true } } } }, serviceInterest: { select: { serviceNameSnapshot: true } } },
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
    ]);
    return Response.json({ stats: { totalClients, newClients, totalInterests, newEnquiries, pendingFollowUps, convertedLeads }, notifications });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
