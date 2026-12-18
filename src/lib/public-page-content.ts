import type { Service } from "@prisma/client";
import { starterServices } from "./service-catalog";

export type PublicServiceContent = Pick<
  Service,
  | "id"
  | "name"
  | "category"
  | "slug"
  | "summary"
  | "description"
  | "offerings"
  | "problems"
  | "process"
  | "tools"
  | "faqs"
  | "icon"
  | "imageUrl"
>;

const previewServices = starterServices.map((service) => ({
  ...service,
  id: `preview-${service.slug}`,
  imageUrl: null,
})) satisfies PublicServiceContent[];

export async function getPublicServiceList() {
  if (!process.env.DATABASE_URL) {
    return { previewMode: true, services: previewServices };
  }

  const { listPublicServices } = await import("./services");
  return { previewMode: false, services: await listPublicServices() };
}

export async function getPublicService(slug: string) {
  if (!process.env.DATABASE_URL) {
    return {
      previewMode: true,
      service: previewServices.find((service) => service.slug === slug) ?? null,
    };
  }

  const { prisma } = await import("./db");
  return {
    previewMode: false,
    service: await prisma.service.findFirst({ where: { slug, published: true } }),
  };
}

export async function getContactPageContent() {
  if (!process.env.DATABASE_URL) {
    return {
      previewMode: true,
      services: previewServices,
      settings: new Map<string, string>(),
    };
  }

  const { prisma } = await import("./db");
  const [services, settings] = await Promise.all([
    prisma.service.findMany({
      where: { published: true },
      select: { id: true, name: true, slug: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.siteSetting.findMany({
      where: { key: { in: ["company_email", "company_phone", "company_address"] } },
    }),
  ]);
  return {
    previewMode: false,
    services,
    settings: new Map(settings.map((setting) => [setting.key, setting.value])),
  };
}
