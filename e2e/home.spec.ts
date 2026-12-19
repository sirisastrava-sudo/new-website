import { expect, test } from "@playwright/test";

test("the public Home renders all five accessible scenes with no database", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/");
  await expect(page.getByRole("status").filter({ hasText: "Preview mode" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "SASTRAVA", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "TRANSFORM", level: 2 })).toBeAttached();
  expect(await page.locator(".home-scene").evaluateAll((scenes) => scenes.map((scene) => scene.getAttribute("data-scene"))))
    .toEqual(["brand", "cycle", "roles", "services", "transform"]);
  expect(await page.locator(".home-progress__link").evaluateAll((links) => links.map((link) => link.getAttribute("aria-label"))))
    .toEqual(["Go to SASTRAVA", "Go to New Creation", "Go to Together", "Go to Services", "Go to Transform"]);
  await expect(page.locator(".home-progress__link").first()).toHaveAttribute("aria-current", "step");
  await expect(page.getByRole("link", { name: "Scroll to explore" })).toHaveAttribute("href", "#scene-cycle");
  await expect(page.getByRole("navigation", { name: "Main navigation" }).getByRole("link")).toHaveText([
    "Home", "About Us", "Services", "Contact Us",
  ]);
  await expect(page.locator("#scene-brand")).toBeVisible();

  const scenes = [
    { selector: "#scene-cycle", heading: "The New Creation Cycle" },
    { selector: "#scene-roles", heading: /WE DON'T JUST ADVISE\./ },
    { selector: "#scene-services", heading: "OUR SERVICES" },
    { selector: "#scene-transform", heading: "TRANSFORM" },
  ];
  for (const scene of scenes) {
    await page.locator(scene.selector).scrollIntoViewIfNeeded();
    await expect(page.getByRole("heading", { name: scene.heading }).first()).toBeVisible();
  }
  expect(pageErrors).toEqual([]);
});

test("service node links and finale actions navigate to the existing public routes", async ({ page }) => {
  await page.goto("/");
  await page.locator(".transform-node[href='#digital-learning']").click();
  await expect(page).toHaveURL(/#digital-learning$/);
  await expect(page.locator("#digital-learning")).toBeVisible();

  await page.goto("/");
  const exploreServices = page.getByRole("link", { name: "Explore Services" });
  await expect(exploreServices).toHaveAttribute("href", "/services");
  await page.goto(new URL(await exploreServices.getAttribute("href") ?? "/services", page.url()).toString());
  await expect(page).toHaveURL(/\/services$/);
  await expect(page.getByRole("heading", { name: /Services that work better together/i })).toBeVisible();
});

test("role cards are keyboard operable and Escape closes their details", async ({ page }) => {
  await page.goto("/");
  const consultant = page.locator(".home-role-card").first();
  await page.locator("#scene-roles").scrollIntoViewIfNeeded();
  await consultant.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(consultant).toHaveAttribute("open", "");
  await expect(consultant.getByText("Business Optimization")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(consultant).not.toHaveAttribute("open", "");
  await expect(consultant.locator("summary")).toBeFocused();
});

test("reduced motion presents the poster fallback and the complete live copy", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "SASTRAVA", level: 1 })).toBeVisible();
  await expect(page.getByTestId("home-stage")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "DIGITAL LEARNING" })).toBeAttached();
  await page.locator("#scene-cycle").scrollIntoViewIfNeeded();
  await expect(page.getByRole("heading", { name: "The New Creation Cycle" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore Services" })).toBeVisible();
});

test("WebGL failure selects the same static visual and keeps service links usable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      configurable: true,
      value: () => null,
    });
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "SASTRAVA", level: 1 })).toBeVisible();
  await expect(page.getByTestId("home-stage")).toHaveCount(0);
  await expect(page.locator(".home-experience--static .home-scene__poster").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore Services" })).toBeAttached();
});

test("the mobile Home fits a narrow viewport without horizontal scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "SASTRAVA", level: 1 })).toBeVisible();
  await expect(page.locator("#scene-transform").getByRole("link", { name: /CREATE/ })).toBeAttached();
  await page.locator("#scene-services").scrollIntoViewIfNeeded();
  await expect(page.getByRole("heading", { name: "CONTENT & MEDIA" })).toBeVisible();
  const widths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(widths.content).toBeLessThanOrEqual(widths.viewport);
});
