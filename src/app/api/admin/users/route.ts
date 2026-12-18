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
        { email: { contains: q, mode: "insensitive" as const } },
        { profile: { fullName: { contains: q, mode: "insensitive" as const } } },
      ],
    } : {};
    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
          profile: { select: { fullName: true, phone: true, organization: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);
    return Response.json({ users, pagination: { page, pageSize, total, pages: Math.ceil(total / pageSize) } });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
