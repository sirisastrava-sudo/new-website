import { NextRequest } from "next/server";
import { ApiError, apiErrorResponse, assertSameOrigin, readJson, requireCompletedProfile } from "@/lib/api";
import { prisma } from "@/lib/db";
import { serviceSchema } from "@/lib/validation";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const admin = await requireCompletedProfile("ADMIN");
    const { id } = await params;
    const input = serviceSchema.parse(await readJson(request));
    const service = await prisma.$transaction(async (transaction) => {
      const existing = await transaction.service.findUnique({ where: { id }, select: { id: true } });
      if (!existing) throw new ApiError("Service not found.", 404);
      const updated = await transaction.service.update({
        where: { id },
        data: { ...input, imageUrl: input.imageUrl || null },
      });
      await transaction.adminAuditLog.create({
        data: { actorId: admin.id, action: "SERVICE_UPDATED", entityType: "service", entityId: id },
      });
      return updated;
    });
    return Response.json({ service });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "P2002") {
      return Response.json({ error: "A service already uses this slug." }, { status: 409 });
    }
    return apiErrorResponse(error);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const admin = await requireCompletedProfile("ADMIN");
    const { id } = await params;
    const service = await prisma.$transaction(async (transaction) => {
      const current = await transaction.service.findUnique({ where: { id }, select: { id: true } });
      if (!current) throw new ApiError("Service not found.", 404);
      const archived = await transaction.service.update({ where: { id }, data: { published: false } });
      await transaction.adminAuditLog.create({
        data: { actorId: admin.id, action: "SERVICE_ARCHIVED", entityType: "service", entityId: id },
      });
      return archived;
    });
    return Response.json({ service, message: "Service unpublished; existing interest records are preserved." });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
