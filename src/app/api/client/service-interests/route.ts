import { Prisma } from "@prisma/client";
import { NextRequest } from "next/server";
import { createAdminNotifications } from "@/lib/admin-notifications";
import { adminNotificationMessage } from "@/lib/format";
import { ApiError, apiErrorResponse, assertSameOrigin, enforceRateLimit, readJson, requireCompletedProfile } from "@/lib/api";
import { prisma } from "@/lib/db";
import { interestSchema } from "@/lib/validation";

export async function GET() {
  try {
    const user = await requireCompletedProfile("CLIENT");
    const interests = await prisma.serviceInterest.findMany({
      where: { clientId: user.id },
      include: { service: { select: { id: true, slug: true, name: true, category: true, summary: true } }, lead: { select: { status: true } } },
      orderBy: { createdAt: "desc" },
    });
    return Response.json({ interests });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    await enforceRateLimit(request, "service-interest", 5, 60_000);
    const user = await requireCompletedProfile("CLIENT");
    const input = interestSchema.parse(await readJson(request));
    const service = await prisma.service.findFirst({
      where: { id: input.serviceId, published: true },
      select: { id: true, name: true, category: true },
    });
    if (!service) throw new ApiError("This service is not currently available.", 404);
    if (!user.profile?.privacyConsentAt) throw new ApiError("Complete the privacy consent step in your profile first.", 409);

    const result = await prisma.$transaction(async (transaction) => {
      const interest = await transaction.serviceInterest.create({
        data: {
          clientId: user.id,
          serviceId: service.id,
          clientNameSnapshot: user.profile?.fullName ?? user.name ?? "Client",
          clientEmailSnapshot: user.email ?? "",
          clientPhoneSnapshot: user.profile?.phone,
          organizationSnapshot: user.profile?.organization,
          serviceNameSnapshot: service.name,
          categorySnapshot: service.category,
          privacyConsentAt: new Date(),
          privacyNoticeVersion: "2026-12",
        },
      });
      const lead = await transaction.lead.create({
        data: {
          clientId: user.id,
          serviceInterestId: interest.id,
          activities: {
            create: {
              userId: user.id,
              type: "SERVICE_INTEREST_CREATED",
              notes: `Client expressed interest in ${service.name}.`,
            },
          },
        },
      });
      await createAdminNotifications(transaction, {
        type: "SERVICE_INTEREST",
        message: adminNotificationMessage(`A client expressed interest in ${service.name}.`, user.profile?.fullName ?? "Client"),
        clientId: user.id,
        serviceInterestId: interest.id,
      });
      return { interest, lead };
    });

    return Response.json({ ok: true, interestId: result.interest.id, message: "Your interest has been shared with SASTRAVA." }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return Response.json({ error: "You have already expressed interest in this service." }, { status: 409 });
    }
    return apiErrorResponse(error);
  }
}
