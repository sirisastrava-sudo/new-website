import "dotenv/config";
import { UserRole } from "@prisma/client";
import { prisma } from "../src/lib/db";

async function main() {
  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!configuredEmail || !configuredEmail.includes("@")) {
    throw new Error("Set ADMIN_EMAIL to the exact verified Google email to bootstrap.");
  }

  await prisma.$transaction(async (transaction) => {
    const user = await transaction.user.findUnique({
      where: { email: configuredEmail },
      include: { profile: true },
    });
    if (!user || !user.emailVerified) {
      throw new Error("The configured account must first sign in through verified Google OAuth.");
    }

    const existingAdmin = await transaction.user.findFirst({
      where: { role: UserRole.ADMIN },
      select: { id: true, email: true },
    });
    if (existingAdmin && existingAdmin.id !== user.id) {
      throw new Error("An Admin is already provisioned; refusing to create a second Admin.");
    }

    if (!user.profile) {
      await transaction.userProfile.create({
        data: { userId: user.id, fullName: user.name?.trim() || configuredEmail },
      });
    }
    await transaction.user.update({
      where: { id: user.id },
      data: { role: UserRole.ADMIN, profileCompletedAt: user.profileCompletedAt ?? new Date() },
    });
  });

  console.log("The configured verified account is provisioned as the sole Admin.");
}

main()
  .catch((error: unknown) => {
    console.error("Admin bootstrap failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
