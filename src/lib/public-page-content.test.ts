import { afterEach, describe, expect, it } from "vitest";
import {
  getContactPageContent,
  getPublicService,
  getPublicServiceList,
} from "./public-page-content";

const originalDatabaseUrl = process.env.DATABASE_URL;

afterEach(() => {
  if (originalDatabaseUrl === undefined) delete process.env.DATABASE_URL;
  else process.env.DATABASE_URL = originalDatabaseUrl;
});

describe("public page preview content", () => {
  it("uses the clearly marked starter catalogue without a database", async () => {
    delete process.env.DATABASE_URL;

    const result = await getPublicServiceList();

    expect(result.previewMode).toBe(true);
    expect(result.services.map((service) => service.slug)).toEqual([
      "edtech",
      "digital-marketing",
      "software-development",
      "content-media",
    ]);
  });

  it("provides service details and contact options without enabling submission", async () => {
    delete process.env.DATABASE_URL;

    const [service, contact] = await Promise.all([
      getPublicService("software-development"),
      getContactPageContent(),
    ]);

    expect(service.previewMode).toBe(true);
    expect(service.service?.name).toBe("Software Development");
    expect(contact.previewMode).toBe(true);
    expect(contact.services).toHaveLength(4);
    expect(contact.settings.size).toBe(0);
  });
});
