import { NextRequest } from "next/server";
import { ApiError, apiErrorResponse, assertSameOrigin, enforceRateLimit, requireCompletedProfile } from "@/lib/api";
import { prisma } from "@/lib/db";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    await enforceRateLimit(request, "admin-notification-read", 60, 60_000);
    const admin = await requireCompletedProfile("ADMIN");
    const { id } = await params;
    const result = await prisma.notification.updateMany({
      where: { id, recipientAdminId: admin.id },
      data: { readAt: new Date() },
    });
    if (!result.count) throw new ApiError("Notification not found.", 404);
    return Response.json({ ok: true });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
