import { expect, test, type Page } from "@playwright/test";
import { Sports } from "jsthermalcomfort";
import { choiceLabelOf, optionsOf, type ChoiceOption } from "../../src/core/modelDeclaration";
import { sportsHeatStressRisk } from "../../src/models/sportsHeatStressRisk";
import { copy } from "../../src/text/copy";

/**
 * The sports heat stress risk (ADR-0002 decision 94, rule 8; stories 6 to 13): on Explore it loads from its address
 * with no page error, its Sport button opens the value list of the library's sports by readable names with the
 * default chosen, its result row reads pythermalcomfort's example call, and its chart paints the recommendation's
 * four Bands. It has no standard (jsthermalcomfort 2.0.0-next.6), so it has no Standard page: Explore's model select
 * lists it under Other, and the address its Standard page had names no model.
 */

const EXPLORE_ADDRESS = "/explore/sports-heat-stress-risk";
/** The address of the Standard page the model had while the library listed ISO 7933:2023 for it. */
const FORMER_STANDARD_ADDRESS = "/standard/iso-7933-2023/sports-heat-stress-risk";
const DEFAULT_ADDRESS = "/standard/ashrae-55-2023/pmv-ppd-ashrae";

/** The model's one choice, the sport. */
const SPORT = optionsOf(sportsHeatStressRisk).find((option): option is ChoiceOption => option.kind === "choice")!;
/** The library's sports, each by the label the page shows it with, in the library's order. */
const SPORT_LABELS = Object.keys(Sports).map((sport) => choiceLabelOf(SPORT, sport));
const DEFAULT_LABEL = choiceLabelOf(SPORT, SPORT.default);
const LAST_LABEL = SPORT_LABELS[SPORT_LABELS.length - 1];

/** The Input panel's Sport button: Explore shows slot 1 alone. */
function sportButton(page: Page) {
  return card(page, "Inputs").getByRole("button", { name: copy.sport, exact: true });
}

/** The open value list's popover. */
function listPopover(page: Page) {
  return page.locator('[data-slot="popover-content"]');
}

/** Each option's check mark's opacity, "1" where the option is the one chosen. */
function checkMarksOf(page: Page) {
  return listPopover(page)
    .getByRole("option")
    .evaluateAll((options) => options.map((option) => getComputedStyle(option.querySelector("svg")!).opacity));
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

/** The card headed `heading`. */
function card(page: Page, heading: string) {
  return page.locator('[data-slot="card"]').filter({ has: page.getByRole("heading", { name: heading, exact: true }) });
}

test("the sports heat stress risk opens on Explore with no page error, the default sport chosen among the library's, its example call's results and four Bands", async ({ page }) => {
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(EXPLORE_ADDRESS);
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();

  await expect(page.getByRole("button", { name: "Model", exact: true })).toHaveText("Sports heat stress risk");
  const button = sportButton(page);
  await expect(button).toHaveText(DEFAULT_LABEL);
  await button.click();
  const popover = listPopover(page);
  await expect(popover.getByPlaceholder(copy.valueListSearchPlaceholder)).toBeVisible();
  await expect(popover.getByRole("listbox").getByRole("option")).toHaveText(SPORT_LABELS);
  expect(await checkMarksOf(page)).toEqual(SPORT_LABELS.map((label) => (label === DEFAULT_LABEL ? "1" : "0")));
  await page.keyboard.press("Escape");
  await expect(popover).toHaveCount(0);
  await expect(button).toBeFocused();

  // pythermalcomfort's example call: level 2.11, thresholds 34.5, 39 and 41.57 °C, and its recommendation.
  await expect(card(page, "Results").getByRole("row").nth(1).getByRole("cell")).toHaveText([
    /.*/,
    "Increase frequency and/or duration of rest breaks",
    "2.11",
    "34.5 °C",
    "39 °C",
    "41.57 °C",
  ]);
  await expect(page.locator(".chart-plot svg path.js-fill")).toHaveCount(4);
  expect(errors).toEqual([]);
});

/**
 * The Sport's list scrolls inside its popover, so every sport can be reached
 * in a window shorter than the list, and the page stays where it was (ADR-0002
 * decision 76, rule 1, as revised 2026-11-27).
 */
test("the Sport's list scrolls inside its popover to its last sport, which can then be chosen, and the page does not scroll", async ({ page }) => {
  const errors = errorsOf(page);
  const HEIGHT = 900;
  await page.setViewportSize({ width: 1440, height: HEIGHT });
  await page.goto(EXPLORE_ADDRESS);
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();
  const button = sportButton(page);
  // The page's scroll and where the button stands in the window: either moves if anything around the list scrolls.
  const placeOf = async () => ({
    page: await page.evaluate(() => document.scrollingElement!.scrollTop),
    button: (await button.boundingBox())!.y,
  });
  const before = await placeOf();

  await button.click();
  const list = listPopover(page).getByRole("listbox");
  await expect(list).toBeVisible();
  // The popover zooms in and takes its side; read its box once it stands there.
  await listPopover(page).evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished)));
  const listBox = (await list.boundingBox())!;
  expect(listBox.y).toBeGreaterThanOrEqual(0);
  expect(listBox.y + listBox.height).toBeLessThanOrEqual(HEIGHT);
  const last = list.getByRole("option", { name: LAST_LABEL, exact: true });
  expect((await last.boundingBox())!.y).toBeGreaterThan(listBox.y + listBox.height);

  await list.hover();
  await page.mouse.wheel(0, 10_000);
  await expect(async () => {
    const scrolled = (await last.boundingBox())!;
    expect(scrolled.y).toBeGreaterThanOrEqual(listBox.y);
    expect(scrolled.y + scrolled.height).toBeLessThanOrEqual(Math.min(listBox.y + listBox.height, HEIGHT));
  }).toPass();
  await last.click();

  await expect(listPopover(page)).toHaveCount(0);
  await expect(button).toHaveText(LAST_LABEL);
  expect(await placeOf()).toEqual(before);
  expect(errors).toEqual([]);
});

/**
 * Opening the list scrolls the list itself, never the page, so the chosen
 * value is in view, the last sport included (ADR-0002 decision 76, rule 1's
 * note of 2026-11-28).
 */
test("the Sport's list reopened on the last sport scrolls itself to it, highlighted and in view, and the page does not scroll", async ({ page }) => {
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(EXPLORE_ADDRESS);
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();
  const button = sportButton(page);
  await button.click();
  await listPopover(page).getByPlaceholder(copy.valueListSearchPlaceholder).fill(LAST_LABEL);
  await listPopover(page).getByRole("option", { name: LAST_LABEL, exact: true }).click();
  await expect(listPopover(page)).toHaveCount(0);
  await expect(button).toHaveText(LAST_LABEL);
  const placeOf = async () => ({
    page: await page.evaluate(() => document.scrollingElement!.scrollTop),
    button: (await button.boundingBox())!.y,
  });
  const before = await placeOf();

  await button.click();
  const list = listPopover(page).getByRole("listbox");
  await expect(list).toBeVisible();
  await listPopover(page).evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished)));
  const highlighted = list.getByRole("option", { selected: true });
  await expect(highlighted).toHaveText(LAST_LABEL);
  const listBox = (await list.boundingBox())!;
  const itemBox = (await highlighted.boundingBox())!;
  expect(itemBox.y).toBeGreaterThanOrEqual(listBox.y);
  expect(itemBox.y + itemBox.height).toBeLessThanOrEqual(listBox.y + listBox.height);
  expect(await placeOf()).toEqual(before);
  expect(errors).toEqual([]);
});

test("typing in the Sport's search box narrows the list to the sports that match, says so where none does, and reopening lists every sport", async ({ page }) => {
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(EXPLORE_ADDRESS);
  const button = sportButton(page);
  await button.click();
  const popover = listPopover(page);
  const search = popover.getByPlaceholder(copy.valueListSearchPlaceholder);
  const options = popover.getByRole("listbox").getByRole("option");

  await search.fill("foot");
  await expect(options).not.toHaveCount(SPORT_LABELS.length);
  const kept = (await options.allTextContents()).map((text) => text.trim());
  expect(kept.length).toBeLessThan(SPORT_LABELS.length);
  for (const label of SPORT_LABELS.filter((label) => label.toLowerCase().includes("foot"))) {
    expect(kept).toContain(label);
  }

  await search.fill("zzzz");
  await expect(options).toHaveCount(0);
  await expect(popover.getByText(copy.valueListEmpty, { exact: true })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(popover).toHaveCount(0);
  await button.click();
  await expect(search).toHaveValue("");
  await expect(options).toHaveText(SPORT_LABELS);
  expect(errors).toEqual([]);
});

test("the Sport's list opens on the default sport, highlighted, so ArrowDown then Enter picks the sport after it", async ({ page }) => {
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(EXPLORE_ADDRESS);
  const button = sportButton(page);
  const next = SPORT_LABELS[SPORT_LABELS.indexOf(DEFAULT_LABEL) + 1];
  expect(next).toBeDefined();

  await button.click();
  const list = listPopover(page).getByRole("listbox");
  await expect(list.getByRole("option", { selected: true })).toHaveText(DEFAULT_LABEL);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(listPopover(page)).toHaveCount(0);
  await expect(button).toHaveText(next);
  expect(errors).toEqual([]);
});

test("Explore's model select lists the sports heat stress risk under Other, not under ISO 7933:2023", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(EXPLORE_ADDRESS);
  await page.getByRole("button", { name: "Model", exact: true }).click();
  const list = page.getByRole("listbox");

  await expect(list.getByRole("group", { name: "Other" }).getByRole("option", { name: "Sports heat stress risk", exact: true })).toHaveCount(1);
  await expect(list.getByRole("group", { name: "ISO 7933:2023" }).getByRole("option")).toHaveText(["Predicted Heat Strain (PHS)"]);
});

test("the address the sports heat stress risk's Standard page had names no model, and opens the default model with the address corrected", async ({ page }) => {
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(FORMER_STANDARD_ADDRESS);

  await expect(page).toHaveURL((url) => url.pathname === DEFAULT_ADDRESS);
  await expect(page.getByRole("button", { name: "Model", exact: true })).toHaveText("PMV / PPD (ASHRAE 55)");
  expect(errors).toEqual([]);
});

test("a shared link from the sports heat stress risk's Explore page reopens with the sport chosen and its result", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(EXPLORE_ADDRESS);
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();
  const results = card(page, "Results").getByRole("row").nth(1).getByRole("cell");
  const running = await results.allTextContents();

  const button = sportButton(page);
  await button.click();
  await page.getByRole("listbox").getByRole("option", { name: LAST_LABEL, exact: true }).click();
  await expect(button).toHaveText(LAST_LABEL);
  await expect(results).not.toHaveText(running);
  const last = await results.allTextContents();

  await page.getByRole("group", { name: "Settings" }).getByRole("button", { name: "Share" }).click();
  const link = await page.evaluate(() => navigator.clipboard.readText());

  // A new tab keeps nothing, so the link opens without a question.
  const opened = await context.newPage();
  const openedErrors = errorsOf(opened);
  await opened.setViewportSize({ width: 1440, height: 900 });
  await opened.goto(link);
  await expect(opened).toHaveURL((url) => url.pathname === EXPLORE_ADDRESS);
  await expect(sportButton(opened)).toHaveText(LAST_LABEL);
  await expect(card(opened, "Results").getByRole("row").nth(1).getByRole("cell")).toHaveText(last);
  expect(errors).toEqual([]);
  expect(openedErrors).toEqual([]);
});
