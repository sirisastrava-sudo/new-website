import { NextRequest } from "next/server";
import { z } from "zod";
import { apiErrorResponse, assertSameOrigin, enforceRateLimit, readJson, requireRole } from "@/lib/api";
import { prisma } from "@/lib/db";

const adminProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  organization: z.string().trim().max(120).optional().or(z.literal("")),
  designation: z.string().trim().max(100).optional().or(z.literal("")),
  location: z.string().trim().max(120).optional().or(z.literal("")),
});

export async function PATCH(request: NextRequest) {
  try {
    assertSameOrigin(request);
    await enforceRateLimit(request, "admin-profile", 10, 60_000);
    const admin = await requireRole("ADMIN");
    const input = adminProfileSchema.parse(await readJson(request));
    const profile = await prisma.userProfile.upsert({
      where: { userId: admin.id },
      create: {
        userId: admin.id,
        fullName: input.fullName,
        phone: input.phone || null,
        organization: input.organization || null,
        designation: input.designation || null,
        location: input.location || null,
      },
      update: {
        fullName: input.fullName,
        phone: input.phone || null,
        organization: input.organization || null,
        designation: input.designation || null,
        location: input.location || null,
      },
    });
    await prisma.user.update({ where: { id: admin.id }, data: { name: input.fullName, profileCompletedAt: new Date() } });
    return Response.json({ profile });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
