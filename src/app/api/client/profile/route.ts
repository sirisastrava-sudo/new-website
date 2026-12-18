import { NextRequest } from "next/server";
import { createAdminNotifications } from "@/lib/admin-notifications";
import { apiErrorResponse, assertSameOrigin, enforceRateLimit, readJson, requireRole } from "@/lib/api";
import { prisma } from "@/lib/db";
import { profileSchema } from "@/lib/validation";

export async function GET() {
  try {
    const user = await requireRole("CLIENT");
    return Response.json({
      profile: user.profile,
      account: { id: user.id, name: user.name, email: user.email, profileCompleted: Boolean(user.profileCompletedAt) },
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    assertSameOrigin(request);
    await enforceRateLimit(request, "client-profile", 8, 60_000);
    const user = await requireRole("CLIENT");
    const input = profileSchema.parse(await readJson(request));
    const firstCompletion = !user.profileCompletedAt;

    const profile = await prisma.$transaction(async (transaction) => {
      const saved = await transaction.userProfile.upsert({
        where: { userId: user.id },
        create: {
          userId: user.id,
          fullName: input.fullName,
          phone: input.phone || null,
          organization: input.organization || null,
          designation: input.designation || null,
          location: input.location || null,
          privacyConsentAt: new Date(),
          privacyNoticeVersion: "2026-12",
        },
        update: {
          fullName: input.fullName,
          phone: input.phone || null,
          organization: input.organization || null,
          designation: input.designation || null,
          location: input.location || null,
          privacyConsentAt: new Date(),
          privacyNoticeVersion: "2026-12",
        },
      });
      await transaction.user.update({
        where: { id: user.id },
        data: { name: input.fullName, profileCompletedAt: new Date() },
      });
      if (firstCompletion) {
        await createAdminNotifications(transaction, {
          type: "CLIENT_REGISTERED",
          message: "A client created an account and completed their profile.",
          clientId: user.id,
        });
        await createAdminNotifications(transaction, {
          type: "PROFILE_COMPLETED",
          message: "A client completed their profile.",
          clientId: user.id,
        });
      }
      return saved;
    });

    return Response.json({ profile, message: "Your profile has been saved." });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
