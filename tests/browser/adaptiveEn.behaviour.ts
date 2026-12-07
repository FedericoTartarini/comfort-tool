import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * Adaptive (EN 16798-1) on its own Standard page (spec stories 55 to 61 and
 * 73): the sidebar's "EN 16798-1:2019" opens it at its address, and the page
 * draws the adaptive chart with the three categories as Comfort zones and
 * the Result table's row, with no page error.
 */
const ADDRESS = "/standard/en-16798-1-2019/adaptive-en";

/** The three categories' Comfort zones, as the chart's legend names them. */
const ZONES = ["Category III acceptability", "Category II acceptability", "Category I acceptability"];

function card(page: Page, heading: string) {
  return page.locator('[data-slot="card"]').filter({ has: page.getByRole("heading", { name: heading, exact: true }) });
}

/** The line under a number box, which states its bound. */
function captionOf(box: Locator) {
  return box.locator('xpath=ancestor::*[@data-slot="field"][1]').locator(".caption-line");
}

/** Records every uncaught page error and every console error from here on. */
function errorsOf(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(message.text());
    }
  });
  return errors;
}

test("loaded from its address, the page draws the three categories' zones and the result row, with no page error", async ({ page }) => {
  const errors = errorsOf(page);
  await page.goto(ADDRESS);

  const legend = card(page, "Chart").locator(".chart-legend li");
  for (const zone of ZONES) {
    await expect(legend.filter({ hasText: zone })).toHaveCount(1);
  }
  const results = card(page, "Results").getByRole("table");
  for (const column of ["Comfort temperature", "Category I lower limit", "Category III upper limit", "Category II acceptability"]) {
    await expect(results.getByRole("columnheader", { name: new RegExp(`^${column}`) })).toHaveCount(1);
  }
  await expect(results.getByRole("row")).toHaveCount(2);
  await expect(results.getByRole("row").nth(1)).toContainText("Yes");
  await expect(captionOf(page.getByRole("spinbutton", { name: /^Prevailing mean outdoor temperature/ }))).toHaveText("10 – 30 °C");
  expect(errors).toEqual([]);
});

/** The yes-or-no outputs lead the table, beside the Input column that stays in view (ADR-0002 decision 98, rule 3). */
test("at 1440 × 900, the three categories' acceptabilities are the first value columns, and with Compare on their cells are in view with the table not scrolled", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(ADDRESS);
  const results = card(page, "Results");
  const acceptabilities = ["Category I acceptability", "Category II acceptability", "Category III acceptability"];
  for (const [position, label] of acceptabilities.entries()) {
    await expect(results.getByRole("columnheader").nth(position + 1)).toHaveText(label);
  }

  await page.getByRole("switch", { name: "Compare", exact: true }).click();
  await expect(results.getByRole("row", { name: /Input 2/ })).toBeVisible();
  const view = await results.getByRole("region").evaluate((region) => {
    const left = region.getBoundingClientRect().left + region.clientLeft;
    return { left, right: left + region.clientWidth, scrolled: region.scrollLeft };
  });
  expect(view.scrolled).toBe(0);
  for (const [index, row] of (await results.getByRole("row").all()).entries()) {
    for (const [position, label] of acceptabilities.entries()) {
      const box = await row.getByRole(index === 0 ? "columnheader" : "cell").nth(position + 1).boundingBox();
      expect(box, `row ${index}, ${label}`).not.toBeNull();
      expect(box!.x, `row ${index}, ${label}: left edge`).toBeGreaterThanOrEqual(view.left);
      expect(box!.x + box!.width, `row ${index}, ${label}: right edge`).toBeLessThanOrEqual(view.right);
    }
  }
});

test("the sidebar's EN 16798-1:2019 opens the page at its address", async ({ page }) => {
  const errors = errorsOf(page);
  await page.goto("/");

  await page.locator('[data-slot="sidebar-content"]').getByRole("link", { name: "EN 16798-1:2019" }).click();

  await expect(page).toHaveURL((url) => url.pathname === ADDRESS);
  await expect(card(page, "Chart").locator(".chart-legend li").filter({ hasText: ZONES[0] })).toHaveCount(1);
  expect(errors).toEqual([]);
});
