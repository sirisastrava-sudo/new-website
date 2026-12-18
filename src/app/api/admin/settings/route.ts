import { NextRequest } from "next/server";
import { z } from "zod";
import { apiErrorResponse, assertSameOrigin, enforceRateLimit, readJson, requireCompletedProfile } from "@/lib/api";
import { prisma } from "@/lib/db";

const settingsSchema = z.object({
  company_email: z.union([z.email().max(254), z.literal("")]),
  company_phone: z.string().trim().max(40),
  company_address: z.string().trim().max(300),
});

export async function GET() {
  try {
    await requireCompletedProfile("ADMIN");
    const settings = await prisma.siteSetting.findMany({
      where: { key: { in: ["company_email", "company_phone", "company_address"] } },
    });
    return Response.json({ settings: Object.fromEntries(settings.map(({ key, value }) => [key, value])) });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    assertSameOrigin(request);
    await enforceRateLimit(request, "admin-settings", 20, 60_000);
    const admin = await requireCompletedProfile("ADMIN");
    const input = settingsSchema.parse(await readJson(request));
    await prisma.$transaction(async (transaction) => {
      for (const [key, value] of Object.entries(input)) {
        await transaction.siteSetting.upsert({ where: { key }, create: { key, value }, update: { value } });
      }
      await transaction.adminAuditLog.create({
        data: { actorId: admin.id, action: "SITE_CONTACT_SETTINGS_UPDATED", entityType: "site_settings", entityId: "contact" },
      });
    });
    return Response.json({ ok: true, message: "Website contact settings have been saved." });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
