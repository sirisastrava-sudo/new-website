import { starterServices } from "../src/lib/service-catalog";
import { prisma } from "../src/lib/db";

async function main() {
  for (const service of starterServices) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: {},
      create: {
        ...service,
        published: true,
        offerings: service.offerings,
        problems: service.problems,
        process: service.process,
        tools: service.tools,
        faqs: service.faqs,
      },
    });
  }

  await prisma.siteSetting.createMany({
    data: [
      { key: "company_email", value: process.env.NEXT_PUBLIC_COMPANY_EMAIL ?? "" },
      { key: "company_phone", value: process.env.NEXT_PUBLIC_COMPANY_PHONE ?? "" },
      { key: "company_address", value: process.env.NEXT_PUBLIC_COMPANY_ADDRESS ?? "" },
      { key: "privacy_notice_version", value: "2026-12" },
    ],
    skipDuplicates: true,
  });

  if (process.env.ENABLE_TEST_AUTH === "true") {
    if (process.env.NODE_ENV === "production" || !process.env.TEST_AUTH_SECRET) {
      throw new Error("Development account seeding requires a non-production environment and TEST_AUTH_SECRET.");
    }
    const adminEmail = (process.env.TEST_ADMIN_EMAIL ?? "admin@example.invalid").trim().toLowerCase();
    const clientEmail = (process.env.TEST_CLIENT_EMAIL ?? "client@example.invalid").trim().toLowerCase();
    if (adminEmail === clientEmail || !adminEmail.endsWith(".invalid") || !clientEmail.endsWith(".invalid")) {
      throw new Error("Development fixture accounts must use two distinct .invalid email addresses.");
    }
    const currentAdmins = await prisma.user.findMany({ where: { role: "ADMIN" }, select: { email: true } });
    if (currentAdmins.some((user) => user.email?.toLowerCase() !== adminEmail)) {
      throw new Error("A different Admin exists; refusing to seed a second development Admin.");
    }

    const admin = await prisma.user.upsert({
      where: { email: adminEmail },
      update: { name: "Development Admin", role: "ADMIN", status: "ACTIVE", emailVerified: new Date(), profileCompletedAt: new Date() },
      create: { email: adminEmail, name: "Development Admin", role: "ADMIN", emailVerified: new Date(), profileCompletedAt: new Date() },
    });
    await prisma.userProfile.upsert({
      where: { userId: admin.id },
      update: { fullName: "Development Admin" },
      create: { userId: admin.id, fullName: "Development Admin" },
    });

    const client = await prisma.user.upsert({
      where: { email: clientEmail },
      update: { name: "Development Client", role: "CLIENT", status: "ACTIVE", emailVerified: new Date(), profileCompletedAt: new Date() },
      create: { email: clientEmail, name: "Development Client", role: "CLIENT", emailVerified: new Date(), profileCompletedAt: new Date() },
    });
    await prisma.userProfile.upsert({
      where: { userId: client.id },
      update: { fullName: "Development Client", privacyConsentAt: new Date(), privacyNoticeVersion: "2026-12" },
      create: { userId: client.id, fullName: "Development Client", privacyConsentAt: new Date(), privacyNoticeVersion: "2026-12" },
    });
    console.log("Seeded one synthetic development Admin and one synthetic Client fixture.");
  }
}

main()
  .catch((error: unknown) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
