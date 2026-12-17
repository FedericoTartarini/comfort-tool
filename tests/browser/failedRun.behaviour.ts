import { expect, test, type Locator, type Page } from "@playwright/test";
import { copy } from "../../src/text/copy";

/**
 * A run the library throws on is shown as failed, never as the numbers of the run before it (ADR-0002 decision 90,
 * rule 7, as noted 2026-12-14): its result row reads a dash in every column and carries the row's icon, named by the
 * sentence that says so, one toast says the same when the failure appears and none while it stands, the page throws
 * nothing, and the next run that completes brings the numbers back.
 *
 * Driven on Predicted Heat Strain (PHS), whose library function throws a `RangeError` at a metabolic rate of 0 or
 * below, a value the page takes because the model info gives that input no bound (ADR-0002 decision 90's note of
 * 2026-12-17). A bound on it would cut the value and this test would need another throwing input.
 */

const EXPLORE_ADDRESS = "/explore/phs";
/** Metabolic rates the library throws on, and the model's default, which it runs. */
const FAILING = "0";
const STILL_FAILING = "-1";
const DEFAULT = "2.5";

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

/** Closes the Bands dialog, which opens by itself on PHS's chart, whose output has no bands of its own. */
async function closeBandsDialog(page: Page) {
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
}

/** Types `text` over `box`'s and commits it at once, as Enter does. */
async function commit(box: Locator, text: string) {
  await box.fill(text);
  await box.press("Enter");
}

test("a run the library throws on reads a dash in every result column, with the row's icon and one toast saying so and no page error, and the next run that completes brings the numbers back", async ({ page }) => {
  const errors = errorsOf(page);
  await open(page, EXPLORE_ADDRESS);
  await closeBandsDialog(page);
  const metabolicRate = page.getByRole("spinbutton", { name: /^Metabolic rate/ });
  const row = resultsCard(page).getByRole("table").getByRole("row").nth(1);
  /** The row's value cells: every cell after the Input cell, which holds the icon. */
  const values = row.getByRole("cell").filter({ hasNot: page.locator(".bounds-icon") });
  const icon = row.getByRole("img", { name: copy.runFailed });
  const fills = page.locator(".chart-plot svg path.js-fill");
  const numbersAtDefaults = await values.allTextContents();
  expect(numbersAtDefaults).not.toContain(copy.notAvailable);
  await expect(fills).toHaveCount(1);

  await commit(metabolicRate, FAILING);

  await expect(metabolicRate).toHaveValue(FAILING);
  await expect(values).toHaveText(numbersAtDefaults.map(() => copy.notAvailable));
  await expect(icon).toHaveCount(1);
  await icon.hover();
  await expect(page.locator('[data-slot="tooltip-content"] > span')).toHaveText([copy.runFailed]);
  await expect(toasts(page)).toHaveCount(1);
  await expect(toasts(page)).toContainText(copy.runFailed);
  // A warning like the bounds-broken toast, as both are the slot's run toast (ADR-0002 decision 101, rule 2).
  await expect(toasts(page)).toHaveAttribute("data-type", "warning");
  // The chart still stands, painting nothing: the metabolic rate is on neither axis, so every cell's run fails.
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();
  await expect(fills).toHaveCount(0);

  // A run that fails again raises no second toast.
  await toasts(page).getByRole("button", { name: "Close" }).click();
  await expect(toasts(page)).toHaveCount(0);
  await commit(metabolicRate, STILL_FAILING);
  await expect(metabolicRate).toHaveValue(STILL_FAILING);
  await expect(values).toHaveText(numbersAtDefaults.map(() => copy.notAvailable));
  // Past the moment a toast the commit raised would have shown.
  await page.clock.runFor(1000);
  await expect(toasts(page)).toHaveCount(0);

  await commit(metabolicRate, DEFAULT);

  await expect(values).toHaveText(numbersAtDefaults);
  await expect(icon).toHaveCount(0);
  await expect(fills).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("a slot has one toast about its run: a failed run's replaces the one naming a broken limit, and a broken limit's the one of a failed run", async ({ page }) => {
  await open(page, "/explore/pmv-ppd-ashrae");
  const airSpeed = page.getByRole("spinbutton", { name: /air speed/i });
  const metabolicRate = page.getByRole("spinbutton", { name: /^Metabolic rate/ });
  const switchTo = async (model: string) => {
    await page.getByRole("button", { name: "Model", exact: true }).click();
    await page.getByRole("option", { name: model, exact: true }).click();
  };
  // 1.5 m/s is past ASHRAE 55's limit without local control.
  await commit(airSpeed, "1.5");
  await expect(toasts(page)).toHaveCount(1);
  await expect(toasts(page)).toContainText("Calculated, but outside a limit.");

  await switchTo("Predicted Heat Strain (PHS)");
  await closeBandsDialog(page);
  await commit(metabolicRate, FAILING);
  await expect(toasts(page)).toHaveCount(1);
  await expect(toasts(page)).toContainText(copy.runFailed);
  // 1.2 met is inside both models' limits, so the failed run's toast still stands and the switch back asks nothing; it
  // is under 1.3 met, from which ASHRAE 55's limit without local control no longer holds.
  await commit(metabolicRate, "1.2");
  await expect(toasts(page)).toContainText(copy.runFailed);

  await switchTo("PMV / PPD (ASHRAE 55)");
  await commit(airSpeed, "0.1");
  await commit(airSpeed, "1.5");
  await expect(toasts(page)).toHaveCount(1);
  await expect(toasts(page)).toContainText("Calculated, but outside a limit.");
});
