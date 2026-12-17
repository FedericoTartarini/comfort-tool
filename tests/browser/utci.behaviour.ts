import { expect, test, type Page } from "@playwright/test";

/**
 * UTCI on Explore, opened from its address (ADR-0002 decision 93 rule 12): it loads with no page error, its result
 * row reads pythermalcomfort's example call, `utci(tdb=25, tr=25, v=1.0, rh=50)`, and the lines under the air speed
 * and the dry-bulb temperature read the model's own ranges.
 */

const ADDRESS = "/explore/utci";

/** The line under the box named by `name`. */
function captionOf(page: Page, name: RegExp) {
  return page.getByRole("spinbutton", { name }).locator('xpath=ancestor::*[@data-slot="field"][1]').locator(".caption-line");
}

test("UTCI opens from its address with no page error, its result row and its two ranges", async ({ page }) => {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(ADDRESS);
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();

  const results = page.locator('[data-slot="card"]').filter({ has: page.getByRole("heading", { name: "Results", exact: true }) });
  const row = results.getByRole("row").nth(1);
  await expect(row).toContainText("no thermal stress");
  await expect(row).toContainText("24.6 °C");

  await expect(captionOf(page, /^Air speed/)).toHaveText("0.5 – 17 m/s");
  await expect(captionOf(page, /^Dry-bulb air temperature/)).toHaveText("-50 – 50 °C");
  expect(errors).toEqual([]);
});
