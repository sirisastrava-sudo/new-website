import { clientFacingLeadStatus } from "@/lib/format";
import { apiErrorResponse, requireCompletedProfile } from "@/lib/api";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const user = await requireCompletedProfile("CLIENT");
    const [services, interests, enquiries] = await Promise.all([
      prisma.service.findMany({ where: { published: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
      prisma.serviceInterest.findMany({
        where: { clientId: user.id },
        include: { service: { select: { slug: true, name: true, summary: true, category: true } }, lead: { select: { status: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.contactMessage.findMany({
        where: { clientId: user.id },
        include: { lead: { select: { status: true } } },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return Response.json({
      profile: user.profile,
      services,
      interests: interests.map(({ lead, ...item }) => ({ ...item, status: clientFacingLeadStatus(lead?.status ?? "NEW") })),
      enquiries: enquiries.map(({ lead, ...item }) => ({ ...item, status: clientFacingLeadStatus(lead?.status ?? "NEW") })),
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
