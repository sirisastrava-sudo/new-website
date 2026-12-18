import { NextRequest } from "next/server";
import { apiErrorResponse, requireCompletedProfile } from "@/lib/api";
import { prisma } from "@/lib/db";
import { pageQuerySchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  try {
    await requireCompletedProfile("ADMIN");
    const parsed = pageQuerySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
    if (!parsed.success) return Response.json({ error: "Invalid search or pagination parameters." }, { status: 400 });
    const { q, page, pageSize } = parsed.data;
    const where = q ? {
      OR: [
        { client: { email: { contains: q, mode: "insensitive" as const } } },
        { client: { profile: { fullName: { contains: q, mode: "insensitive" as const } } } },
        { contactMessage: { email: { contains: q, mode: "insensitive" as const } } },
        { contactMessage: { name: { contains: q, mode: "insensitive" as const } } },
      ],
    } : {};
    const [total, leads] = await Promise.all([
      prisma.lead.count({ where }),
      prisma.lead.findMany({
        where,
        include: {
          client: { select: { id: true, email: true, profile: { select: { fullName: true } } } },
          serviceInterest: { select: { id: true, serviceNameSnapshot: true, categorySnapshot: true } },
          contactMessage: { select: { id: true, name: true, email: true, serviceOfInterest: true } },
          assignedTo: { select: { id: true, profile: { select: { fullName: true } } } },
        },
        orderBy: { updatedAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);
    return Response.json({ leads, pagination: { page, pageSize, total, pages: Math.ceil(total / pageSize) } });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
