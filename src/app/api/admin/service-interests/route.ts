import { NextRequest } from "next/server";
import { apiErrorResponse, requireCompletedProfile } from "@/lib/api";
import { prisma } from "@/lib/db";
import { pageQuerySchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  try {
    await requireCompletedProfile("ADMIN");
    const parsed = pageQuerySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
    if (!parsed.success) return Response.json({ error: "Invalid pagination parameters." }, { status: 400 });
    const { page, pageSize } = parsed.data;
    const [total, interests] = await Promise.all([
      prisma.serviceInterest.count(),
      prisma.serviceInterest.findMany({
        include: {
          client: { select: { id: true, email: true, profile: { select: { fullName: true, phone: true, organization: true } } } },
          service: { select: { id: true, slug: true, name: true, category: true } },
          lead: { select: { id: true, status: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);
    return Response.json({ interests, pagination: { page, pageSize, total, pages: Math.ceil(total / pageSize) } });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
