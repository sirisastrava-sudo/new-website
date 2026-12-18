import { NextRequest } from "next/server";
import { apiErrorResponse, assertSameOrigin, enforceRateLimit, readJson, requireCompletedProfile } from "@/lib/api";
import { prisma } from "@/lib/db";
import { serviceSchema } from "@/lib/validation";

export async function GET() {
  try {
    await requireCompletedProfile("ADMIN");
    const services = await prisma.service.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
    return Response.json({ services });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    await enforceRateLimit(request, "admin-services", 30, 60_000);
    const admin = await requireCompletedProfile("ADMIN");
    const input = serviceSchema.parse(await readJson(request));
    const service = await prisma.$transaction(async (transaction) => {
      const saved = await transaction.service.create({
        data: {
          ...input,
          imageUrl: input.imageUrl || null,
          createdById: admin.id,
        },
      });
      await transaction.adminAuditLog.create({
        data: { actorId: admin.id, action: "SERVICE_CREATED", entityType: "service", entityId: saved.id },
      });
      return saved;
    });
    return Response.json({ service }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "P2002") {
      return Response.json({ error: "A service already uses this slug." }, { status: 409 });
    }
    return apiErrorResponse(error);
  }
}
