import { NextRequest } from "next/server";
import { z } from "zod";
import { ApiError, apiErrorResponse, assertSameOrigin, enforceRateLimit, readJson, requireCompletedProfile } from "@/lib/api";
import { prisma } from "@/lib/db";

const activitySchema = z.object({ notes: z.string().trim().min(2).max(2000), type: z.enum(["FOLLOW_UP", "INTERACTION"]).default("FOLLOW_UP") });

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireCompletedProfile("ADMIN");
    const { id } = await params;
    const lead = await prisma.lead.findUnique({ where: { id }, select: { id: true } });
    if (!lead) throw new ApiError("Lead not found.", 404);
    const activities = await prisma.leadActivity.findMany({
      where: { leadId: id },
      include: { user: { select: { id: true, profile: { select: { fullName: true } } } } },
      orderBy: { createdAt: "desc" },
    });
    return Response.json({ activities });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    await enforceRateLimit(request, "admin-lead-activity", 30, 60_000);
    const admin = await requireCompletedProfile("ADMIN");
    const { id } = await params;
    const input = activitySchema.parse(await readJson(request));
    const lead = await prisma.lead.findUnique({ where: { id }, select: { id: true } });
    if (!lead) throw new ApiError("Lead not found.", 404);
    const activity = await prisma.$transaction(async (transaction) => {
      const saved = await transaction.leadActivity.create({ data: { leadId: id, userId: admin.id, notes: input.notes, type: input.type } });
      await transaction.adminAuditLog.create({ data: { actorId: admin.id, action: "LEAD_ACTIVITY_ADDED", entityType: "lead", entityId: id } });
      return saved;
    });
    return Response.json({ activity }, { status: 201 });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
