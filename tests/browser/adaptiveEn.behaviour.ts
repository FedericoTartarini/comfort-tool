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

test("the sidebar's EN 16798-1:2019 opens the page at its address", async ({ page }) => {
  const errors = errorsOf(page);
  await page.goto("/");

  await page.locator('[data-slot="sidebar-content"]').getByRole("link", { name: "EN 16798-1:2019" }).click();

  await expect(page).toHaveURL((url) => url.pathname === ADDRESS);
  await expect(card(page, "Chart").locator(".chart-legend li").filter({ hasText: ZONES[0] })).toHaveCount(1);
  expect(errors).toEqual([]);
});
