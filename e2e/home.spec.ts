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

test("scene scroll positions stay aligned with their content on desktop and mobile", async ({ page }) => {
  test.setTimeout(60_000);
  const viewports = [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ];

  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const scenes = await page.locator(".home-scene").evaluateAll((elements) =>
      elements.map((element) => {
        const bounds = element.getBoundingClientRect();
        const content = element.querySelector<HTMLElement>(".home-scene__inner")!.getBoundingClientRect();
        return {
          top: bounds.top + window.scrollY,
          height: bounds.height,
          contentCenter: content.top + window.scrollY + content.height / 2,
        };
      }),
    );
    const maximumScroll = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    const sceneIndices = scenes.map((_, index) => index);

    if (viewport.width > 720) {
      const ranges = await page.evaluate(() => {
        const root = document.querySelector<HTMLElement>("[data-testid='home-experience']")!;
        const travel = root.offsetHeight - window.innerHeight;
        const rootTop = root.getBoundingClientRect().top;
        return [...document.querySelectorAll<HTMLElement>(".home-story > .home-scene, .home-story > .home-transition")]
          .map((element) => {
            const bounds = element.getBoundingClientRect();
            return [
              Math.min(1, Math.max(0, (bounds.top - rootTop) / travel)),
              Math.min(1, Math.max(0, (bounds.bottom - rootTop) / travel)),
            ];
          });
      });
      const expectedRanges = [
        [0, 0.18], [0.18, 0.24], [0.24, 0.44], [0.44, 0.5],
        [0.5, 0.68], [0.68, 0.74], [0.74, 0.9], [0.9, 0.96], [0.96, 1],
      ];
      expect(ranges).toHaveLength(expectedRanges.length);
      ranges.forEach((range, index) => {
        expect(range[0]).toBeCloseTo(expectedRanges[index]![0]!, 2);
        expect(range[1]).toBeCloseTo(expectedRanges[index]![1]!, 2);
      });
    }

    for (const index of [...sceneIndices, ...sceneIndices.slice().reverse()]) {
      const scene = scenes[index]!;
      const target = Math.min(maximumScroll, Math.max(0, scene.contentCenter - viewport.height / 2));
      await page.evaluate((scrollTop) => new Promise<void>((resolve) => {
        window.scrollTo({ top: scrollTop, behavior: "instant" });
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }), target);
      const activeIndex = await page.locator(".home-progress__link").evaluateAll((links) =>
        links.findIndex((link) => link.getAttribute("aria-current") === "step"),
      );
      expect(activeIndex).toBe(index);

      const bounds = await page.locator(".home-scene").nth(index).evaluate((element) => {
        const sceneBounds = element.getBoundingClientRect();
        const contentBounds = element.querySelector<HTMLElement>(".home-scene__inner")!.getBoundingClientRect();
        return {
          sceneTop: sceneBounds.top,
          sceneBottom: sceneBounds.bottom,
          contentTop: contentBounds.top,
          contentBottom: contentBounds.bottom,
        };
      });
      expect(bounds.contentTop).toBeGreaterThanOrEqual(bounds.sceneTop - 1);
      expect(bounds.contentBottom).toBeLessThanOrEqual(bounds.sceneBottom + 1);
    }

    const widths = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(widths.content).toBeLessThanOrEqual(widths.viewport);
  }
});
