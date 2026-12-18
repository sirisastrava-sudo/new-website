import { LeadStatus } from "@prisma/client";
import { NextRequest } from "next/server";
import { createAdminNotifications } from "@/lib/admin-notifications";
import { ApiError, apiErrorResponse, assertSameOrigin, enforceRateLimit, readJson, requireCompletedProfile } from "@/lib/api";
import { prisma } from "@/lib/db";
import { leadUpdateSchema } from "@/lib/validation";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireCompletedProfile("ADMIN");
    const { id } = await params;
    const lead = await prisma.lead.findUnique({
      where: { id },
      include: {
        client: { select: { id: true, email: true, profile: true } },
        serviceInterest: { include: { service: { select: { id: true, slug: true, name: true } } } },
        contactMessage: true,
        assignedTo: { select: { id: true, profile: { select: { fullName: true } } } },
        activities: { include: { user: { select: { id: true, profile: { select: { fullName: true } } } } }, orderBy: { createdAt: "desc" } },
      },
    });
    if (!lead) throw new ApiError("Lead not found.", 404);
    return Response.json({ lead });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    await enforceRateLimit(request, "admin-lead-update", 30, 60_000);
    const admin = await requireCompletedProfile("ADMIN");
    const { id } = await params;
    const input = leadUpdateSchema.parse(await readJson(request));
    if (!input.status && input.assignedToId === undefined && !input.notes) {
      throw new ApiError("Provide a status, an assignee, or a follow-up note.", 400);
    }

    await prisma.$transaction(async (transaction) => {
      const current = await transaction.lead.findUnique({
        where: { id },
        include: { client: { select: { id: true, profile: { select: { fullName: true } } } }, serviceInterest: { select: { serviceNameSnapshot: true } } },
      });
      if (!current) throw new ApiError("Lead not found.", 404);
      if (input.assignedToId) {
        const assignee = await transaction.user.findFirst({
          where: { id: input.assignedToId, role: "ADMIN", status: "ACTIVE" },
          select: { id: true },
        });
        if (!assignee) throw new ApiError("Assignee must be an active administrator.", 400);
      }

      const updateData: { status?: LeadStatus; assignedToId?: string | null } = {};
      if (input.status) updateData.status = input.status;
      if (input.assignedToId !== undefined) updateData.assignedToId = input.assignedToId;
      await transaction.lead.update({ where: { id }, data: updateData });

      if (input.status && input.status !== current.status) {
        await transaction.leadActivity.create({
          data: { leadId: id, userId: admin.id, type: "STATUS_CHANGED", notes: `Status changed from ${current.status} to ${input.status}.` },
        });
        if (current.clientId) {
          await createAdminNotifications(transaction, {
            type: "LEAD_UPDATED",
            clientId: current.clientId,
            serviceInterestId: current.serviceInterestId ?? undefined,
            message: `Lead status updated to ${input.status}.`,
          });
        }
        if (current.serviceInterestId) {
          const interestStatus = input.status === "NEW"
            ? "NEW"
            : ["CONTACTED", "QUALIFIED", "PROPOSAL_SENT"].includes(input.status)
              ? "CONTACTED"
              : "CLOSED";
          await transaction.serviceInterest.update({
            where: { id: current.serviceInterestId },
            data: { status: interestStatus },
          });
        }
      }
      if (input.assignedToId !== undefined) {
        await transaction.leadActivity.create({
          data: { leadId: id, userId: admin.id, type: "ASSIGNEE_CHANGED", notes: input.assignedToId ? "Lead assigned to an administrator." : "Lead assignment removed." },
        });
      }
      if (input.notes) {
        await transaction.leadActivity.create({
          data: { leadId: id, userId: admin.id, type: "FOLLOW_UP", notes: input.notes },
        });
      }
      await transaction.adminAuditLog.create({
        data: { actorId: admin.id, action: "LEAD_UPDATED", entityType: "lead", entityId: id },
      });
    });
    return Response.json({ ok: true, message: "Lead activity has been saved." });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
