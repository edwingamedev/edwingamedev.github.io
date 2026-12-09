
import { test, expect } from "@playwright/test";

const viewports = {
  desktop: { width: 1920, height: 1080 },
  mobile: { width: 390, height: 844 },
};

test.beforeEach(async ({ page }, testInfo) => {
  const isMobile = testInfo.project.name === "mobile";

  await page.setViewportSize(isMobile ? viewports.mobile : viewports.desktop);
  await page.goto("/projects/");
});

test("projects page has the correct vertical spacing", async ({ page }, testInfo) => {
  const layout = page.locator(".projects-layout");
  const isMobile = testInfo.project.name === "mobile";

  await expect(layout).toHaveCSS("row-gap", isMobile ? "32px" : "40px");
  await expect(layout).toHaveCSS("flex-direction", "column");
});

test("project grid has the correct responsive columns", async ({ page }, testInfo) => {
  const grid = page.locator(".projects-grid");
  const isMobile = testInfo.project.name === "mobile";

  const columns = await grid.evaluate((element) => {
    return getComputedStyle(element).gridTemplateColumns
      .split(" ")
      .filter(Boolean).length;
  });

  expect(columns).toBe(isMobile ? 1 : 4);
});

test("project grid is horizontally centered", async ({ page }) => {
  const grid = page.locator(".projects-grid");

  const gridBox = await grid.boundingBox();
  const viewport = page.viewportSize();

  expect(gridBox).not.toBeNull();
  expect(viewport).not.toBeNull();

  const gridCenter = gridBox!.x + gridBox!.width / 2;
  const viewportCenter = viewport!.width / 2;

  expect(Math.abs(gridCenter - viewportCenter)).toBeLessThan(2);
});

test("all project cards are displayed", async ({ page }) => {
  const grid = page.locator(".projects-grid");
  const cards = grid.locator("a[href^='/projects/']");

  expect(await cards.count()).toBeGreaterThan(0);

  for (const card of await cards.all()) {
    await expect(card).toBeVisible();
  }
});
