import { expect, test, type Page } from "@playwright/test";

/**
 * Predicted Heat Strain (PHS) under ISO 7933:2023 (round 2's remaining items, stories 46, 62 to 68, 70 and 73): its
 * Standard page is the Input panel and the Result table with no Chart card, since ISO 7933 draws no Comfort zone; its
 * Posture is a select per Slot, carried by a share link; and its Dynamic chart on Explore starts on one band below the
 * declared 38 °C (ADR-0002 decision 94, rules 2 and 3), filled, its Edge drawn, named in the legend and at the pointer
 * inside it, its one row in the Bands dialog not removable. Both pages load from their addresses with no page error.
 */

const STANDARD_ADDRESS = "/standard/iso-7933-2023/phs";
const EXPLORE_ADDRESS = "/explore/phs";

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

/** The line under the box named by `name`. */
function captionOf(page: Page, name: RegExp) {
  return page.getByRole("spinbutton", { name }).locator('xpath=ancestor::*[@data-slot="field"][1]').locator(".caption-line");
}

/** The filled regions the plot paints: Plotly draws a trace's fill as a path of its own. */
function fills(page: Page) {
  return page.locator(".chart-plot svg path.js-fill");
}

/** The lines the plot strokes. */
function lines(page: Page) {
  return page.locator(".chart-plot svg path.js-line");
}

/** Moves the pointer over the plot to the point (`x`, `y`) in the axes' units, through Plotly's own axis mapping. */
async function pointAt(page: Page, x: number, y: number) {
  const point = await page.locator(".chart-plot").evaluate(
    (node, [atX, atY]) => {
      type Axis = { _offset: number; l2p: (value: number) => number };
      const { xaxis, yaxis } = (node as unknown as { _fullLayout: { xaxis: Axis; yaxis: Axis } })._fullLayout;
      const box = node.getBoundingClientRect();
      return { x: box.left + xaxis._offset + xaxis.l2p(atX), y: box.top + yaxis._offset + yaxis.l2p(atY) };
    },
    [x, y],
  );
  await page.mouse.move(point.x, point.y);
}

test("the sidebar's ISO 7933:2023 opens PHS's Standard page: six number boxes, five result columns and no Chart card", async ({ page }) => {
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.getByRole("navigation").getByRole("group", { name: "Standard" }).getByRole("link", { name: "ISO 7933:2023", exact: true }).click();

  await expect(page).toHaveURL((url) => url.pathname === STANDARD_ADDRESS);
  await expect(page.getByRole("button", { name: "Model", exact: true })).toHaveText("Predicted Heat Strain (PHS)");
  await expect(card(page, "Inputs").getByRole("spinbutton")).toHaveCount(6);
  await expect(card(page, "Results").getByRole("columnheader")).toHaveText([
    "Input",
    "Exposure limit for rectal temperature",
    "Exposure limit for water loss, 50% of population",
    "Exposure limit for water loss, 95% of population",
    "Rectal temperature",
    "Sweat loss",
  ]);
  await expect(page.getByRole("heading", { name: "Chart", exact: true })).toHaveCount(0);
  await expect(page.locator(".chart-plot")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("PHS's Standard page loads from its address at its defaults with the model's rows under its entries, and Compare gives a result row per Slot", async ({ page }) => {
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(STANDARD_ADDRESS);

  // A new tab at the address starts at pythermalcomfort's example call: 480, 313 and 313 minutes, 37.5 °C, 5841.88 g.
  await expect(card(page, "Results").getByRole("row").nth(1).getByRole("cell")).toHaveText([
    /.*/,
    "480 min",
    "313 min",
    "313 min",
    "37.5 °C",
    /^5,?841\.88 g$/,
  ]);
  await expect(captionOf(page, /^Dry-bulb air temperature/)).toHaveText("15 – 50 °C");
  await expect(captionOf(page, /^Air speed/)).toHaveText("0 – 3 m/s");
  await expect(captionOf(page, /^Clothing insulation/)).toHaveText("0.1 – 1 clo");

  await page.getByRole("switch", { name: "Compare", exact: true }).click();
  await page.getByRole("button", { name: /Input 3/ }).click();
  await expect(card(page, "Results").getByRole("row")).toHaveCount(4);
  await expect(page.getByRole("heading", { name: "Chart", exact: true })).toHaveCount(0);
  expect(errors).toEqual([]);
});

/** The Posture select of the slot named `slotLabel` under Compare, or the one select without it. */
function postureSelect(page: Page, slotLabel?: string) {
  return card(page, "Inputs").getByRole("button", { name: slotLabel === undefined ? "Posture" : `Posture, ${slotLabel}`, exact: true });
}

/** Opens `select` and picks `value` among its options. */
async function choose(page: Page, select: ReturnType<typeof postureSelect>, value: string) {
  await select.click();
  await page.getByRole("listbox").getByRole("option", { name: value, exact: true }).click();
  await expect(select).toHaveText(value);
}

/** The cells of the Result table's row `index`, the heading row being 0. */
function resultCells(page: Page, index: number) {
  return card(page, "Results").getByRole("row").nth(index).getByRole("cell");
}

test("PHS's Posture select offers sitting, standing and crouching, starts at standing, and choosing sitting changes a result", async ({ page }) => {
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(STANDARD_ADDRESS);

  const select = postureSelect(page);
  await expect(select).toHaveText("standing");
  await select.click();
  await expect(page.getByRole("listbox").getByRole("option")).toHaveText(["sitting", "standing", "crouching"]);
  await page.keyboard.press("Escape");

  const standing = await resultCells(page, 1).allTextContents();
  await choose(page, select, "sitting");
  await expect.poll(() => resultCells(page, 1).allTextContents()).not.toEqual(standing);
  expect(errors).toEqual([]);
});

test("with Compare on, two Slots of PHS hold different postures, each row its own", async ({ page }) => {
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(STANDARD_ADDRESS);
  await page.getByRole("switch", { name: "Compare", exact: true }).click();
  await expect(card(page, "Results").getByRole("row")).toHaveCount(3);
  const first = await resultCells(page, 1).allTextContents();
  const second = await resultCells(page, 2).allTextContents();

  await choose(page, postureSelect(page, "Input 2"), "crouching");

  await expect(postureSelect(page, "Input 1")).toHaveText("standing");
  await expect(postureSelect(page, "Input 2")).toHaveText("crouching");
  await expect.poll(() => resultCells(page, 2).allTextContents()).not.toEqual(second);
  expect(await resultCells(page, 1).allTextContents()).toEqual(first);
  expect(errors).toEqual([]);
});

test("a shared link from PHS's page reopens with each Slot's posture chosen", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(STANDARD_ADDRESS);
  await page.getByRole("switch", { name: "Compare", exact: true }).click();
  await choose(page, postureSelect(page, "Input 1"), "sitting");
  await choose(page, postureSelect(page, "Input 2"), "crouching");

  await page.getByRole("group", { name: "Settings" }).getByRole("button", { name: "Share" }).click();
  const link = await page.evaluate(() => navigator.clipboard.readText());

  // A new tab keeps nothing, so the link opens without a question.
  const opened = await context.newPage();
  const openedErrors = errorsOf(opened);
  await opened.setViewportSize({ width: 1440, height: 900 });
  await opened.goto(link);
  await expect(postureSelect(opened, "Input 1")).toHaveText("sitting");
  await expect(postureSelect(opened, "Input 2")).toHaveText("crouching");
  expect(errors).toEqual([]);
  expect(openedErrors).toEqual([]);
});

/** The legend items of the Chart card. */
function legendItems(page: Page) {
  return card(page, "Chart").locator(".chart-legend li");
}

test("/explore/phs paints one band below 38 °C with its Edge and one legend item, and names it at the pointer inside it alone", async ({ page }) => {
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(EXPLORE_ADDRESS);
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();

  await expect(page.locator(".chart-plot svg .scatterlayer .points path")).not.toHaveCount(0);
  await expect(fills(page)).toHaveCount(1);
  await expect(legendItems(page).filter({ hasText: "Unlabelled band" })).toHaveCount(1);

  // At the defaults, 40 °C and 33.85 %, the rectal temperature is 37.5 °C, inside the band.
  const readout = page.locator(".chart-plot .hoverlayer .hovertext").first();
  await pointAt(page, 40, 33.85);
  await expect(readout).toContainText("Rectal temperature: 37.5 °C");
  await expect(readout).toContainText("Unlabelled band");
  // Hot and humid, the rectal temperature is above 38 °C, outside it.
  await pointAt(page, 49, 95);
  await expect(readout).toContainText("Rectal temperature: ");
  await expect(readout).not.toContainText("Unlabelled band");
  expect(errors).toEqual([]);
});

test("PHS's Bands dialog shows its one band with Remove disabled, and No colour leaves the Edge drawn and nothing filled", async ({ page }) => {
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(EXPLORE_ADDRESS);
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();
  const linesBefore = await lines(page).count();

  await page.getByRole("button", { name: "Bands", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("row")).toHaveCount(2);
  await expect(dialog.getByRole("textbox", { name: "Label, band 1", exact: true })).toHaveValue("");
  await expect(dialog.getByRole("spinbutton", { name: /^Upper edge.*, band 1$/ })).toHaveValue("38");
  await expect(dialog.getByRole("button", { name: "Remove, band 1", exact: true })).toBeDisabled();

  await dialog.getByRole("button", { name: "No colour, band 1", exact: true }).click();
  await dialog.locator('[data-slot="dialog-footer"]').getByRole("button", { name: "Apply", exact: true }).click();
  await expect(dialog).toBeHidden();

  // The band's fill, with its own outline, goes; the Edge's line is the one line left.
  await expect(fills(page)).toHaveCount(0);
  await expect.poll(() => lines(page).count()).toBe(linesBefore - 1);
  await expect(lines(page)).toHaveCount(1);
  expect(errors).toEqual([]);
});
