import { expect, test, type Locator, type Page } from "@playwright/test";
import { copy } from "../../src/text/copy";

/**
 * A run the library throws on is shown as failed, never as the numbers of the run before it (ADR-0002 decision 90,
 * rule 7, as noted 2026-12-14): its result row reads a dash in every column and carries the row's icon, named by the
 * sentence that says so, one toast says the same when the failure appears and none while it stands, the page throws
 * nothing, and the next run that completes brings the numbers back.
 *
 * Driven on the sports heat stress risk, whose library function throws "Max iterations exceeded" at a relative air
 * speed of 1000 m/s, an input the page takes because the model info bounds none (ADR-0002 decision 94's close-out,
 * open point D35). A bound on that input would cut the value and this test would need another throwing input.
 */

const EXPLORE_ADDRESS = "/explore/sports-heat-stress-risk";
/** Relative air speeds the library throws on at the model's defaults, and the default, which it runs. */
const FAILING = "1000";
const STILL_FAILING = "2000";
const DEFAULT = "2";

async function open(page: Page, address: string) {
  await page.clock.install();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(address);
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();
}

/** Collects every page error and console error from here on. */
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

const resultsCard = (page: Page) =>
  page.locator('[data-slot="card"]').filter({ has: page.getByRole("heading", { name: "Results", exact: true }) });

/** The toasts standing: a closed one stays a moment for Sonner's exit animation, marked `data-removed`. */
function toasts(page: Page) {
  return page.getByRole("region", { name: /^Notifications/ }).locator('li[data-sonner-toast]:not([data-removed="true"])');
}

/** Types `text` over `box`'s and commits it at once, as Enter does. */
async function commit(box: Locator, text: string) {
  await box.fill(text);
  await box.press("Enter");
}

test("a run the library throws on reads a dash in every result column, with the row's icon and one toast saying so and no page error, and the next run that completes brings the numbers back", async ({ page }) => {
  const errors = errorsOf(page);
  await open(page, EXPLORE_ADDRESS);
  const airSpeed = page.getByRole("spinbutton", { name: /^Relative air speed/ });
  const row = resultsCard(page).getByRole("table").getByRole("row").nth(1);
  /** The row's value cells: every cell after the Input cell, which holds the icon. */
  const values = row.getByRole("cell").filter({ hasNot: page.locator(".bounds-icon") });
  const icon = row.getByRole("img", { name: copy.runFailed });
  const numbersAtDefaults = await values.allTextContents();
  expect(numbersAtDefaults).not.toContain(copy.notAvailable);

  await commit(airSpeed, FAILING);

  await expect(airSpeed).toHaveValue(FAILING);
  await expect(values).toHaveText(numbersAtDefaults.map(() => copy.notAvailable));
  await expect(icon).toHaveCount(1);
  await icon.hover();
  await expect(page.locator('[data-slot="tooltip-content"] > span')).toHaveText([copy.runFailed]);
  await expect(toasts(page)).toHaveCount(1);
  await expect(toasts(page)).toContainText(copy.runFailed);
  // The chart is still drawn, of the cells whose runs complete.
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();

  // A run that fails again raises no second toast.
  await toasts(page).getByRole("button", { name: "Close" }).click();
  await expect(toasts(page)).toHaveCount(0);
  await commit(airSpeed, STILL_FAILING);
  await expect(airSpeed).toHaveValue(STILL_FAILING);
  await expect(values).toHaveText(numbersAtDefaults.map(() => copy.notAvailable));
  // Past the moment a toast the commit raised would have shown.
  await page.clock.runFor(1000);
  await expect(toasts(page)).toHaveCount(0);

  await commit(airSpeed, DEFAULT);

  await expect(values).toHaveText(numbersAtDefaults);
  await expect(icon).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("a slot has one toast about its run: a failed run's replaces the one naming a broken limit, and a broken limit's the one of a failed run", async ({ page }) => {
  await open(page, "/explore/pmv-ppd-ashrae");
  const airSpeed = page.getByRole("spinbutton", { name: /air speed/i });
  const switchTo = async (model: string) => {
    await page.getByRole("button", { name: "Model", exact: true }).click();
    await page.getByRole("option", { name: model, exact: true }).click();
  };
  // 1.5 m/s is past ASHRAE 55's limit without local control.
  await commit(airSpeed, "1.5");
  await expect(toasts(page)).toHaveCount(1);
  await expect(toasts(page)).toContainText("Calculated, but outside a limit.");

  await switchTo("Sports heat stress risk");
  await commit(airSpeed, FAILING);
  await expect(toasts(page)).toHaveCount(1);
  await expect(toasts(page)).toContainText(copy.runFailed);

  await switchTo("PMV / PPD (ASHRAE 55)");
  await commit(airSpeed, "0.1");
  await commit(airSpeed, "1.5");
  await expect(toasts(page)).toHaveCount(1);
  await expect(toasts(page)).toContainText("Calculated, but outside a limit.");
});
