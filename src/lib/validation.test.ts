import { describe, expect, it } from "vitest";
import { contactSchema, interestSchema, profileSchema, serviceSchema } from "./validation";

describe("request validation", () => {
  it("requires explicit consent for contact and service-interest submissions", () => {
    expect(
      contactSchema.safeParse({
        name: "Taylor Sample",
        email: "taylor@example.invalid",
        description: "I would like to discuss a project.",
      }).success,
    ).toBe(false);
    expect(interestSchema.safeParse({ serviceId: "service-1" }).success).toBe(false);
  });

  it("rejects malformed service slugs and oversized profile fields", () => {
    expect(
      serviceSchema.safeParse({
        name: "Example service",
        category: "Example category",
        slug: "../not-safe",
        summary: "A suitable summary for this service",
        description: "A sufficiently detailed service description for a valid example.",
        offerings: ["Discovery"],
        problems: ["A problem statement"],
        process: ["A process step"],
        tools: ["A tool"],
        faqs: [],
      }).success,
    ).toBe(false);
    expect(profileSchema.safeParse({ fullName: "Taylor Sample", phone: "x".repeat(31), consent: true }).success).toBe(false);
  });

  it("accepts valid client profile and service-interest requests", () => {
    expect(profileSchema.safeParse({ fullName: "Taylor Sample", organization: "Example Org", consent: true }).success).toBe(true);
    expect(interestSchema.safeParse({ serviceId: "service-1", consent: true }).success).toBe(true);
  });
});
