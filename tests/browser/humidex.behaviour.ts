import { expect, test, type Page } from "@playwright/test";
import { HUMIDEX_INFO } from "jsthermalcomfort";
import { choiceLabelOf, optionsOf, standardOf, type ChoiceOption } from "../../src/core/modelDeclaration";
import { registeredModels } from "../../src/models";
import { humidex } from "../../src/models/humidex";
import { copy } from "../../src/text/copy";

/**
 * Humidex is reached on Explore by its own address and has no Standard page
 * (the Explore outputs spec, stories 1 to 5, 12 and 13): two number boxes and
 * the Formula button opening the value list, the discomfort as a Band badge
 * and the humidex, six Bands painted, and a share link that carries the
 * formula.
 */

const EXPLORE_ADDRESS = "/explore/humidex";

/** The model's one choice, the formula. */
const FORMULA = optionsOf(humidex).find((option): option is ChoiceOption => option.kind === "choice")!;
/** The library's formulas, each by the label the page shows it with, in the library's order. */
const FORMULA_LABELS = HUMIDEX_INFO.inputs.model.allowed.map((formula) => choiceLabelOf(FORMULA, formula));
const DEFAULT_LABEL = choiceLabelOf(FORMULA, FORMULA.default);
/**
 * The formula the reference calls below pass as `model`, typed as one of the
 * library's allowed values, so the check fails if the library drops it.
 */
const MASTERSON: (typeof HUMIDEX_INFO.inputs.model.allowed)[number] = "masterson";
const MASTERSON_LABEL = choiceLabelOf(FORMULA, MASTERSON);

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

/** The Formula button: Explore shows slot 1 alone. */
function formulaButton(page: Page) {
  return card(page, "Inputs").getByRole("button", { name: copy.formula, exact: true });
}

/** Opens `button`'s list and picks `label` among its options. */
async function choose(page: Page, button: ReturnType<typeof formulaButton>, label: string) {
  await button.click();
  await page.getByRole("listbox").getByRole("option", { name: label, exact: true }).click();
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await expect(button).toHaveText(label);
}

/** The cells of the Result table's row `index`, the heading row being 0. */
function resultCells(page: Page, index: number) {
  return card(page, "Results").getByRole("row").nth(index).getByRole("cell");
}

test("/explore/humidex loads with no page error: two number boxes, the Formula button at the default opening the library's formulas with no search box, the discomfort as a badge and the humidex", async ({ page }) => {
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(EXPLORE_ADDRESS);

  await expect(page).toHaveURL((url) => url.pathname === EXPLORE_ADDRESS);
  await expect(page.getByRole("button", { name: "Model", exact: true })).toHaveText("Humidex");
  await expect(card(page, "Inputs").getByRole("spinbutton")).toHaveCount(2);
  await expect(formulaButton(page)).toHaveText(DEFAULT_LABEL);
  await formulaButton(page).click();
  const popover = page.locator('[data-slot="popover-content"]');
  await expect(popover.getByRole("listbox").getByRole("option")).toHaveText(FORMULA_LABELS);
  await expect(popover.getByRole("textbox")).toHaveCount(0);
  await expect(popover.getByRole("combobox")).toHaveCount(0);
  await page.keyboard.press("Escape");

  await expect(card(page, "Results").getByRole("columnheader")).toHaveText(["Input", "Discomfort", "Humidex"]);
  // pythermalcomfort's `humidex(tdb=25, rh=50)`: 28.2, "Little or no discomfort".
  await expect(resultCells(page, 1).nth(1).locator('[data-slot="badge"]')).toHaveText("Little or no discomfort");
  await expect(resultCells(page, 1).nth(2)).toHaveText("28.2 °C");
  // Six Bands, each a fill of its own.
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();
  await expect(page.locator(".chart-plot svg path.js-fill")).toHaveCount(6);
  expect(errors).toEqual([]);
});

test("Explore's model select lists Humidex under Other, in the registry's order", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(EXPLORE_ADDRESS);
  await page.getByRole("button", { name: "Model", exact: true }).click();
  const list = page.getByRole("listbox");
  await expect(list.locator('[data-slot="select-group-heading"]').last()).toHaveText("Other");
  const other = registeredModels.filter((model) => standardOf(model) === undefined).map((model) => model.info.label);
  expect(other).toContain("Humidex");
  await expect(list.getByRole("group", { name: "Other" }).getByRole("option")).toHaveText(other);
});

test("Humidex under masterson at 25 °C and 0 % shows a dash for the discomfort and the humidex, with no icon and no toast", async ({ page }) => {
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(EXPLORE_ADDRESS);
  await choose(page, formulaButton(page), MASTERSON_LABEL);
  const humidity = card(page, "Inputs").getByRole("spinbutton", { name: /^Relative humidity/ });
  await humidity.fill("0");
  await humidity.press("Enter");

  await expect(resultCells(page, 1)).toHaveText([/.*/, "—", "—"]);
  // Every row holds the icon's room; by role, only an icon that shows is found.
  await expect(card(page, "Results").getByRole("img")).toHaveCount(0);
  await expect(page.locator("li[data-sonner-toast]")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("a shared link from Humidex's page reopens with the formula chosen and its result", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(EXPLORE_ADDRESS);
  await expect(resultCells(page, 1).nth(2)).toHaveText("28.2 °C");
  await choose(page, formulaButton(page), MASTERSON_LABEL);
  // pythermalcomfort's `humidex(tdb=25, rh=50, model="masterson")` gives 28.3.
  await expect(resultCells(page, 1).nth(2)).toHaveText("28.3 °C");

  await page.getByRole("group", { name: "Settings" }).getByRole("button", { name: "Share" }).click();
  const link = await page.evaluate(() => navigator.clipboard.readText());

  // A new tab keeps nothing, so the link opens without a question.
  const opened = await context.newPage();
  const openedErrors = errorsOf(opened);
  await opened.setViewportSize({ width: 1440, height: 900 });
  await opened.goto(link);
  await expect(formulaButton(opened)).toHaveText(MASTERSON_LABEL);
  await expect(resultCells(opened, 1).nth(2)).toHaveText("28.3 °C");
  expect(errors).toEqual([]);
  expect(openedErrors).toEqual([]);
});
