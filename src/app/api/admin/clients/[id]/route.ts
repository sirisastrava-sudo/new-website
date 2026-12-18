import { AccountStatus } from "@prisma/client";
import { NextRequest } from "next/server";
import { z } from "zod";
import { ApiError, apiErrorResponse, assertSameOrigin, enforceRateLimit, readJson, requireCompletedProfile } from "@/lib/api";
import { prisma } from "@/lib/db";

const clientStatusSchema = z.object({ status: z.enum(["ACTIVE", "SUSPENDED"]) });

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireCompletedProfile("ADMIN");
    const { id } = await params;
    const client = await prisma.user.findFirst({
      where: { id, role: "CLIENT" },
      select: {
        id: true,
        email: true,
        name: true,
        status: true,
        createdAt: true,
        profileCompletedAt: true,
        profile: true,
        interests: {
          include: {
            service: { select: { id: true, slug: true, name: true, category: true } },
            lead: {
              select: {
                id: true,
                status: true,
                activities: {
                  include: { user: { select: { profile: { select: { fullName: true } } } } },
                  orderBy: { createdAt: "desc" },
                },
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
        contactMessages: {
          include: {
            lead: {
              select: {
                id: true,
                status: true,
                activities: {
                  include: { user: { select: { profile: { select: { fullName: true } } } } },
                  orderBy: { createdAt: "desc" },
                },
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
        clientNotifications: { orderBy: { createdAt: "desc" }, take: 20 },
      },
    });
    if (!client) throw new ApiError("Client not found.", 404);
    return Response.json({ client });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    await enforceRateLimit(request, "admin-client-status", 20, 60_000);
    const admin = await requireCompletedProfile("ADMIN");
    const { id } = await params;
    const { status } = clientStatusSchema.parse(await readJson(request));
    const result = await prisma.$transaction(async (transaction) => {
      const client = await transaction.user.findFirst({ where: { id, role: "CLIENT" }, select: { id: true } });
      if (!client) throw new ApiError("Client not found.", 404);
      const updated = await transaction.user.update({ where: { id }, data: { status: status as AccountStatus }, select: { id: true, status: true } });
      await transaction.adminAuditLog.create({
        data: { actorId: admin.id, action: `CLIENT_${status}`, entityType: "client", entityId: id },
      });
      return updated;
    });
    return Response.json({ client: result });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
