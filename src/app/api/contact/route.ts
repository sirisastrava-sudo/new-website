import { getServerSession } from "next-auth";
import { NextRequest } from "next/server";
import { authOptions } from "@/lib/auth";
import { adminNotificationMessage } from "@/lib/format";
import { createAdminNotifications } from "@/lib/admin-notifications";
import { ApiError, apiErrorResponse, assertSameOrigin, enforceRateLimit, readJson } from "@/lib/api";
import { prisma } from "@/lib/db";
import { contactSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    await enforceRateLimit(request, "contact", 5, 60_000);
    const input = contactSchema.parse(await readJson(request));
    const serviceName = input.serviceOfInterest?.trim();
    if (serviceName) {
      const service = await prisma.service.findFirst({
        where: { name: { equals: serviceName, mode: "insensitive" }, published: true },
        select: { name: true },
      });
      if (!service) throw new ApiError("Choose a currently published service.", 400);
    }
    const session = await getServerSession(authOptions);
    const signedInClient = session?.user?.id
      ? await prisma.user.findFirst({
          where: { id: session.user.id, role: "CLIENT", status: "ACTIVE" },
          include: { profile: true },
        })
      : null;

    const result = await prisma.$transaction(async (transaction) => {
      const message = await transaction.contactMessage.create({
        data: {
          clientId: signedInClient?.id,
          name: signedInClient?.profile?.fullName ?? input.name,
          email: signedInClient?.email ?? input.email,
          phone: signedInClient?.profile?.phone ?? (input.phone || null),
          organization: signedInClient?.profile?.organization ?? (input.organization || null),
          serviceOfInterest: serviceName || null,
          description: input.description,
          preferredContact: input.preferredContact,
          privacyConsentAt: new Date(),
        },
      });
      const lead = await transaction.lead.create({ data: { contactMessageId: message.id } });
      await createAdminNotifications(transaction, {
        type: "CONTACT_ENQUIRY",
        message: adminNotificationMessage("A new contact enquiry was received.", signedInClient?.profile?.fullName ?? input.name),
        clientId: signedInClient?.id,
        contactMessageId: message.id,
      });
      return { id: message.id, leadId: lead.id };
    });

    return Response.json({ ok: true, enquiryId: result.id, message: "Your enquiry has been received." }, { status: 201 });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
