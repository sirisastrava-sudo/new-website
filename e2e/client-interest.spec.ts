import { expect, test, type Page } from "@playwright/test";

const fixtureSecret = process.env.TEST_AUTH_SECRET ?? "e2e-only-fixture-secret-change-me";
const clientEmail = process.env.TEST_CLIENT_EMAIL ?? "client@example.invalid";
const adminEmail = process.env.TEST_ADMIN_EMAIL ?? "admin@example.invalid";

async function signInFixture(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Seeded test account email").fill(email);
  await page.getByLabel("Fixture secret").fill(fixtureSecret);
  await page.getByRole("button", { name: "Use local fixture" }).click();
  await page.waitForURL(/\/(dashboard|admin)/);
}

test("public navigation and contact enquiry are functional", async ({ page }) => {
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "Main navigation" });
  await expect(navigation.getByRole("link")).toHaveText(["Home", "About Us", "Services", "Contact Us"]);
  await expect(page.getByRole("heading", { name: "TRANSFORM", level: 1 })).toBeVisible();
  await page.goto("/contact");
  await page.getByLabel("Full name").fill("Development Visitor");
  await page.getByLabel("Email address").fill("visitor@example.invalid");
  await page.getByLabel("Service of interest").selectOption({ label: "Software Development" });
  await page.getByLabel("How can we help?").fill("I would like to discuss a development project.");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Submit enquiry" }).click();
  await expect(page.getByRole("status")).toContainText("Your enquiry has been received.");
});

test("client service interest creates a lead and admin notification with role isolation", async ({ browser }) => {
  const clientContext = await browser.newContext();
  const clientPage = await clientContext.newPage();
  await signInFixture(clientPage, clientEmail);
  await expect(clientPage).toHaveURL(/\/dashboard/);
  await expect(clientPage.getByRole("heading", { name: /Welcome, Development Client/i })).toBeVisible();

  const services = await clientPage.evaluate(async () => {
    const response = await fetch("/api/services");
    return await response.json() as { services: Array<{ id: string; slug: string; name: string }> };
  });
  const software = services.services.find((service) => service.slug === "software-development");
  expect(software).toBeTruthy();

  const consent = clientPage.getByRole("checkbox", { name: /share my profile and interest in Software Development/i });
  await consent.check();
  await clientPage.getByRole("button", { name: "Confirm interest" }).click();
  await expect(clientPage.getByRole("status").filter({ hasText: "SASTRAVA has received your interest" })).toBeVisible();

  const duplicateResult = await clientPage.evaluate(async (serviceId) => {
    const response = await fetch("/api/client/service-interests", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ serviceId, consent: true }),
    });
    return response.status;
  }, software!.id);
  expect(duplicateResult).toBe(409);

  const adminOnlyResponse = await clientPage.evaluate(async () => (await fetch("/api/admin/clients")).status);
  expect(adminOnlyResponse).toBe(403);
  await clientPage.goto("/admin");
  await expect(clientPage).toHaveURL(/\/dashboard/);

  const adminContext = await browser.newContext();
  const adminPage = await adminContext.newPage();
  await signInFixture(adminPage, adminEmail);
  await expect(adminPage).toHaveURL(/\/admin/);
  await adminPage.goto("/admin/notifications");
  await expect(adminPage.getByText(/A client expressed interest in Software Development/i)).toBeVisible();
  await adminPage.getByRole("link", { name: "Open related record →" }).first().click();
  await expect(adminPage.getByRole("heading", { name: "Development Client" })).toBeVisible();
  await expect(adminPage.getByText("Software Development").first()).toBeVisible();
  await adminPage.getByRole("link", { name: /NEW/i }).first().click();
  await expect(adminPage).toHaveURL(/\/admin\/leads\//);

  await adminPage.getByLabel("Lead status").selectOption("CONTACTED");
  await adminPage.getByLabel("Follow-up note").fill("Sent an introductory follow-up.");
  await adminPage.getByRole("button", { name: "Save update" }).click();
  await expect(adminPage.getByText("Sent an introductory follow-up.")).toBeVisible();

  await clientPage.goto("/dashboard");
  await expect(clientPage.getByRole("heading", { name: "My selected services" })).toBeVisible();
  await expect(clientPage.getByText("Software Development").first()).toBeVisible();
  await clientContext.close();
  await adminContext.close();
});
