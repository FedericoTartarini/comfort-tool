import { expect, test, type Page } from "@playwright/test";

/**
 * The sports heat stress risk (ADR-0002 decision 94, rule 8; stories 6 to 13): on Explore it loads from its address
 * with no page error, its Sport select lists the library's 34 sports by readable names with Running chosen, its
 * result row reads pythermalcomfort's example call, and its chart paints the recommendation's four Bands. Its
 * Standard page, under ISO 7933:2023, is the Input panel and the Result table with no Chart card.
 */

const EXPLORE_ADDRESS = "/explore/sports-heat-stress-risk";
const STANDARD_ADDRESS = "/standard/iso-7933-2023/sports-heat-stress-risk";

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

test("the sports heat stress risk opens on Explore with no page error, Running chosen among 34 sports, its example call's results and four Bands", async ({ page }) => {
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(EXPLORE_ADDRESS);
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();

  await expect(page.getByRole("button", { name: "Model", exact: true })).toHaveText("Sports heat stress risk");
  const select = card(page, "Inputs").getByRole("button", { name: "Sport", exact: true });
  await expect(select).toHaveText("Running");
  await select.click();
  const options = page.getByRole("listbox").getByRole("option");
  await expect(options).toHaveCount(34);
  await expect(options.filter({ hasText: "Australian football" })).toHaveCount(1);
  await page.keyboard.press("Escape");

  // pythermalcomfort's example call: level 2.1, thresholds 34.5, 39 and 41.6 °C, and its recommendation.
  await expect(card(page, "Results").getByRole("row").nth(1).getByRole("cell")).toHaveText([
    /.*/,
    "Increase frequency and/or duration of rest breaks",
    "2.1",
    "34.5 °C",
    "39 °C",
    "41.6 °C",
  ]);
  await expect(page.locator(".chart-plot svg path.js-fill")).toHaveCount(4);
  expect(errors).toEqual([]);
});

test("the sports heat stress risk's Standard page, under ISO 7933:2023, loads with the Input panel and the Result table and no Chart card", async ({ page }) => {
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(STANDARD_ADDRESS);

  await expect(page.getByRole("button", { name: "Model", exact: true })).toHaveText("Sports heat stress risk");
  await expect(card(page, "Inputs").getByRole("spinbutton")).toHaveCount(4);
  await expect(card(page, "Results").getByRole("columnheader")).toHaveText([
    "Input",
    "Recommendation",
    "Risk level",
    "Threshold temperature for medium risk",
    "Threshold temperature for high risk",
    "Threshold temperature for extreme risk",
  ]);
  await expect(page.getByRole("heading", { name: "Chart", exact: true })).toHaveCount(0);
  await expect(page.locator(".chart-plot")).toHaveCount(0);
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

  const select = card(page, "Inputs").getByRole("button", { name: "Sport", exact: true });
  await select.click();
  await page.getByRole("listbox").getByRole("option", { name: "Walking", exact: true }).click();
  await expect(select).toHaveText("Walking");
  await expect(results).not.toHaveText(running);
  const walking = await results.allTextContents();

  await page.getByRole("group", { name: "Settings" }).getByRole("button", { name: "Share" }).click();
  const link = await page.evaluate(() => navigator.clipboard.readText());

  // A new tab keeps nothing, so the link opens without a question.
  const opened = await context.newPage();
  const openedErrors = errorsOf(opened);
  await opened.setViewportSize({ width: 1440, height: 900 });
  await opened.goto(link);
  await expect(opened).toHaveURL((url) => url.pathname === EXPLORE_ADDRESS);
  await expect(card(opened, "Inputs").getByRole("button", { name: "Sport", exact: true })).toHaveText("Walking");
  await expect(card(opened, "Results").getByRole("row").nth(1).getByRole("cell")).toHaveText(walking);
  expect(errors).toEqual([]);
  expect(openedErrors).toEqual([]);
});
