import type { NotificationType, Prisma } from "@prisma/client";
import { ApiError } from "@/lib/api";

type NotificationInput = {
  type: NotificationType;
  message: string;
  clientId?: string;
  serviceInterestId?: string;
  contactMessageId?: string;
};

export async function createAdminNotifications(
  transaction: Prisma.TransactionClient,
  notification: NotificationInput,
) {
  const admins = await transaction.user.findMany({
    where: { role: "ADMIN", status: "ACTIVE" },
    select: { id: true },
  });
  if (!admins.length) {
    throw new ApiError("Service is temporarily unavailable while administrator access is being configured.", 503);
  }
  await transaction.notification.createMany({
    data: admins.map((admin) => ({
      recipientAdminId: admin.id,
      ...notification,
    })),
  });
}
