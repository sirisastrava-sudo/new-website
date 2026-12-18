import { NextRequest } from "next/server";
import { apiErrorResponse, requireCompletedProfile } from "@/lib/api";
import { prisma } from "@/lib/db";
import { pageQuerySchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  try {
    const admin = await requireCompletedProfile("ADMIN");
    const parsed = pageQuerySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
    if (!parsed.success) return Response.json({ error: "Invalid pagination parameters." }, { status: 400 });
    const { page, pageSize } = parsed.data;
    const [total, unreadCount, notifications] = await Promise.all([
      prisma.notification.count({ where: { recipientAdminId: admin.id } }),
      prisma.notification.count({ where: { recipientAdminId: admin.id, readAt: null } }),
      prisma.notification.findMany({
        where: { recipientAdminId: admin.id },
        include: { client: { select: { id: true, profile: { select: { fullName: true } } } }, serviceInterest: { select: { id: true, serviceNameSnapshot: true } }, contactMessage: { select: { id: true, name: true } } },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);
    return Response.json({ notifications, unreadCount, pagination: { page, pageSize, total, pages: Math.ceil(total / pageSize) } });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
