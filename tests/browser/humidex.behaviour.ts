import { expect, test, type Page } from "@playwright/test";

/**
 * Humidex is reached on Explore by its own address and has no Standard page
 * (the Explore outputs spec, stories 1 to 5, 12 and 13): two number boxes and
 * the Formula select, the discomfort as a Band badge and the humidex, six
 * Bands painted, and a share link that carries the formula.
 */

const EXPLORE_ADDRESS = "/explore/humidex";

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

/** The card headed `heading`. */
function card(page: Page, heading: string) {
  return page.locator('[data-slot="card"]').filter({ has: page.getByRole("heading", { name: heading, exact: true }) });
}

/** The Formula select: Explore shows slot 1 alone. */
function formulaSelect(page: Page) {
  return card(page, "Inputs").getByRole("button", { name: "Formula", exact: true });
}

/** Opens `select` and picks `value` among its options. */
async function choose(page: Page, select: ReturnType<typeof formulaSelect>, value: string) {
  await select.click();
  await page.getByRole("listbox").getByRole("option", { name: value, exact: true }).click();
  await expect(select).toHaveText(value);
}

/** The cells of the Result table's row `index`, the heading row being 0. */
function resultCells(page: Page, index: number) {
  return card(page, "Results").getByRole("row").nth(index).getByRole("cell");
}

test("/explore/humidex loads with no page error: two number boxes, the Formula select at rana, the discomfort as a badge and the humidex", async ({ page }) => {
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(EXPLORE_ADDRESS);

  await expect(page).toHaveURL((url) => url.pathname === EXPLORE_ADDRESS);
  await expect(page.getByRole("button", { name: "Model", exact: true })).toHaveText("Humidex");
  await expect(card(page, "Inputs").getByRole("spinbutton")).toHaveCount(2);
  await expect(formulaSelect(page)).toHaveText("rana");
  await formulaSelect(page).click();
  await expect(page.getByRole("listbox").getByRole("option")).toHaveText(["rana", "masterson"]);
  await page.keyboard.press("Escape");

  await expect(card(page, "Results").getByRole("columnheader")).toHaveText(["Input", "Discomfort", "Humidex"]);
  // pythermalcomfort's `humidex(tdb=25, rh=50)`: 28.2, "Little or no discomfort".
  await expect(resultCells(page, 1).nth(1).locator('[data-slot="badge"]')).toHaveText("Little or no discomfort");
  await expect(resultCells(page, 1).nth(2)).toHaveText("28.23 °C");
  // Six Bands, each a fill of its own.
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();
  await expect(page.locator(".chart-plot svg path.js-fill")).toHaveCount(6);
  expect(errors).toEqual([]);
});

test("Explore's model select lists Humidex last under Other", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(EXPLORE_ADDRESS);
  await page.getByRole("button", { name: "Model", exact: true }).click();
  const list = page.getByRole("listbox");
  await expect(list.locator('[data-slot="select-group-heading"]').last()).toHaveText("Other");
  await expect(list.getByRole("group", { name: "Other" }).getByRole("option").last()).toHaveText("Humidex");
});

test("Humidex under masterson at 25 °C and 0 % shows the library's \"Heat stroke probable\" and no humidex", async ({ page }) => {
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(EXPLORE_ADDRESS);
  await choose(page, formulaSelect(page), "masterson");
  const humidity = card(page, "Inputs").getByRole("spinbutton", { name: /^Relative humidity/ });
  await humidity.fill("0");
  await humidity.press("Enter");

  await expect(resultCells(page, 1).nth(1).locator('[data-slot="badge"]')).toHaveText("Heat stroke probable");
  await expect(resultCells(page, 1).nth(2)).toHaveText("—");
  expect(errors).toEqual([]);
});

test("a shared link from Humidex's page reopens with the formula chosen and its result", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(EXPLORE_ADDRESS);
  await expect(resultCells(page, 1).nth(2)).toHaveText("28.23 °C");
  await choose(page, formulaSelect(page), "masterson");
  // pythermalcomfort's `humidex(tdb=25, rh=50, model="masterson")` gives 28.3.
  await expect(resultCells(page, 1).nth(2)).toHaveText("28.29 °C");

  await page.getByRole("group", { name: "Settings" }).getByRole("button", { name: "Share" }).click();
  const link = await page.evaluate(() => navigator.clipboard.readText());

  // A new tab keeps nothing, so the link opens without a question.
  const opened = await context.newPage();
  const openedErrors = errorsOf(opened);
  await opened.setViewportSize({ width: 1440, height: 900 });
  await opened.goto(link);
  await expect(formulaSelect(opened)).toHaveText("masterson");
  await expect(resultCells(opened, 1).nth(2)).toHaveText("28.29 °C");
  expect(errors).toEqual([]);
  expect(openedErrors).toEqual([]);
});
