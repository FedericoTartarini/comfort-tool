import { expect, test } from "@playwright/test";

/**
 * The Discomfort Index is reached on Explore by its own address, as every
 * model is (round 2's remaining items, stories 52 and 73), and has no
 * Standard page.
 */
test("/explore/discomfort-index loads with no page error, and the result row reads the condition as a badge and the index", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(message.text());
    }
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/explore/discomfort-index");

  await expect(page).toHaveURL((url) => url.pathname === "/explore/discomfort-index");
  await expect(page.getByRole("button", { name: "Model", exact: true })).toHaveText("Discomfort Index (DI)");
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();
  const results = page.locator('[data-slot="card"]').filter({ has: page.getByRole("heading", { name: "Results", exact: true }) });
  await expect(results.getByRole("columnheader")).toHaveText(["Input", "Discomfort condition", "Discomfort Index"]);
  // 30 °C at 50 %: 30 − 0.55 × 0.5 × 15.5 = 25.74, the third of six conditions.
  const cells = results.getByRole("table").getByRole("row").nth(1).getByRole("cell");
  await expect(cells.nth(1).locator('[data-slot="badge"]')).toHaveText("More than 50% feels discomfort");
  await expect(cells.nth(2)).toHaveText("25.7 °C");
  expect(errors).toEqual([]);
});
