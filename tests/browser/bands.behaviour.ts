import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

/**
 * The Bands dialog edits a draft of the Band list (ADR-0002 decision 84, rule
 * 6): the chart changes only on Apply, at the footer's right with Reset bands
 * at its left, and the corner's Close and Escape discard the draft.
 * An Edge typed out of order is refused when it is committed, its box showing
 * the Edge as it was and its cell saying why, with no toast, until a new value
 * is typed in it. The last band cannot be removed (ADR-0002 decision 94, rule 3).
 * Where the model's scan lists more than one output, an Output select above
 * the table picks the output the draft holds, and Apply paints it (rule 5).
 */

/** PMV (ASHRAE 55)'s thermal sensation: band 4, Neutral, has its upper Edge at 0.5, between -0.5 and 1.5. */
const EXPLORE_ADDRESS = "/explore/pmv-ppd-ashrae";

async function open(page: Page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(EXPLORE_ADDRESS);
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();
}

async function openBands(page: Page) {
  await page.getByRole("button", { name: "Bands", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
}

/** The accessible name of band `band`'s upper-Edge box, counted from 1. */
const edgeName = (band: number) => new RegExp(`^Upper edge.*, band ${band}$`);

/** Band `band`'s upper-Edge box in the open dialog. */
const edgeBox = (page: Page, band: number) => page.getByRole("dialog").getByRole("spinbutton", { name: edgeName(band) });

/** The open dialog's footer: Reset bands and Apply, no Close of its own. */
const footer = (page: Page) => page.getByRole("dialog").locator('[data-slot="dialog-footer"]');

/** Every path the chart's plot draws, in order: what moves when a band's Edge does. */
function plotPaths(page: Page): Promise<string[]> {
  return page.locator(".chart-plot svg path").evaluateAll((paths) => paths.map((path) => path.getAttribute("d") ?? ""));
}

/** The toasts standing: a closed one stays a moment for Sonner's exit animation, marked `data-removed`. */
function toasts(page: Page) {
  return page.getByRole("region", { name: /^Notifications/ }).locator('li[data-sonner-toast]:not([data-removed="true"])');
}

/**
 * How far each of band `band`'s colour box, No colour, Add and Remove stands from its row's top and bottom edges, and
 * the row's and the controls' heights, read in one frame.
 */
function rowGaps(page: Page, band: number) {
  return page
    .getByRole("dialog")
    .getByRole("row")
    .filter({ has: page.getByRole("spinbutton", { name: edgeName(band) }) })
    .evaluate((row) => {
      const edges = row.getBoundingClientRect();
      const controls = [...row.querySelectorAll('input[type="color"], button')].filter((control) => !control.closest('[data-slot="input-group"]'));
      return {
        row: edges.height,
        controls: controls.map((control) => {
          const box = control.getBoundingClientRect();
          return { name: control.getAttribute("aria-label") ?? "", height: box.height, top: box.top - edges.top, bottom: edges.bottom - box.bottom };
        }),
      };
    });
}

test("a row's colour box, No colour, Add and Remove stand as far from its top edge as from its bottom, with a refusal's words too", async ({ page }) => {
  await open(page);
  await openBands(page);
  // The dialog zooms in as it opens: the rows are read once it stands at its full size.
  await page.getByRole("dialog").evaluate((dialog) => Promise.all(dialog.getAnimations().map((animation) => animation.finished)));

  const quiet = await rowGaps(page, 3);
  expect(quiet.controls).toHaveLength(4);
  for (const { name, top, bottom } of quiet.controls) {
    expect(top, name).toBeGreaterThan(0);
    expect(Math.abs(top - bottom), name).toBeLessThanOrEqual(1);
  }
  // A compact row: the controls stand in one line, so the row is shorter than two of them.
  for (const { name, height } of quiet.controls) {
    expect(quiet.row, name).toBeLessThan(2 * height);
  }

  const box = edgeBox(page, 4);
  await box.fill("2");
  await box.press("Tab");
  await expect(page.getByRole("dialog").getByRole("alert")).toBeVisible();
  const refused = await rowGaps(page, 4);
  expect(refused.row).toBeGreaterThan(quiet.row);
  expect(refused.controls).toHaveLength(4);
  for (const { name, top, bottom } of refused.controls) {
    expect(top, name).toBeGreaterThan(0);
    expect(Math.abs(top - bottom), name).toBeLessThanOrEqual(1);
  }
});

/**
 * The open dialog's Bands table, read once the dialog stands at its full size: a row's Label and Edge boxes, the
 * table and the dialog's content box, and the Edge heading's lines and whether its text overflows its cell.
 */
async function bandsTable(page: Page) {
  // The dialog zooms in as it opens: the table is read once it stands at its full size.
  await page.getByRole("dialog").evaluate((dialog) => Promise.all(dialog.getAnimations().map((animation) => animation.finished)));
  return page.getByRole("dialog").evaluate((dialog) => {
    const style = getComputedStyle(dialog);
    const heading = dialog.querySelectorAll("th")[2];
    const text = document.createRange();
    text.selectNodeContents(document.createTreeWalker(heading, NodeFilter.SHOW_TEXT).nextNode()!);
    return {
      label: dialog.querySelector('input[type="text"]')!.getBoundingClientRect().width,
      edge: dialog.querySelector('[role="spinbutton"]')!.closest('[data-slot="input-group"]')!.getBoundingClientRect().width,
      table: dialog.querySelector("table")!.getBoundingClientRect().width,
      room: dialog.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
      headingLines: new Set([...text.getClientRects()].map((line) => Math.round(line.top))).size,
      headingCut: heading.scrollWidth > heading.clientWidth,
    };
  });
}

test("a row's Label box is wider than its Edge box, and the table fits the dialog with no sideways scroll", async ({ page }) => {
  await open(page);
  await openBands(page);

  const table = await bandsTable(page);
  expect(table.label).toBeGreaterThan(table.edge);
  expect(table.table).toBeLessThanOrEqual(table.room);
  // A heading that fits stands on one line.
  expect(table.headingLines).toBe(1);
});

test("UTCI's Edge heading stands on one line, shown whole, and its table fits the dialog with no sideways scroll", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/explore/utci");
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();
  await openBands(page);
  await expect(page.getByRole("dialog").getByRole("columnheader", { name: "Upper edge, UTCI (°C)" })).toBeVisible();

  const table = await bandsTable(page);
  expect(table.table).toBeLessThanOrEqual(table.room);
  expect(table.headingLines).toBe(1);
  expect(table.headingCut).toBe(false);
});

test("a number of seven characters typed into an Edge box shows whole beside its step buttons, in a narrow window's larger type too", async ({ page }) => {
  await open(page);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await openBands(page);
    const box = edgeBox(page, 7);

    await box.fill("1000.00");
    await expect(box).toHaveValue("1000.00");
    const { content, room } = await box.evaluate((input: HTMLInputElement) => ({ content: input.scrollWidth, room: input.clientWidth }));
    expect(content, `at ${width} px`).toBeLessThanOrEqual(room);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  }
});

test("the footer holds Reset bands at its left and Apply at its right, and no Close", async ({ page }) => {
  await open(page);
  await openBands(page);
  await expect(footer(page).getByRole("button")).toHaveCount(2);
  // The three boxes read in one frame: on a page taller than the window the dialog's scroll lock takes the page's
  // scrollbar away as it opens, and the dialog moves while boxes read one by one would be taken apart.
  const boxes = () =>
    footer(page).evaluate((bar) => {
      const [reset, apply] = [...bar.querySelectorAll("button")].map((button) => button.getBoundingClientRect());
      return { reset, apply, bar: bar.getBoundingClientRect() };
    });

  // Each stands at the footer's padding on its own side, the room between them empty.
  await expect
    .poll(async () => {
      const { reset, apply, bar } = await boxes();
      return Math.abs(reset.x - bar.x - (bar.x + bar.width - apply.x - apply.width));
    })
    .toBeLessThan(1);
  const { reset, apply, bar } = await boxes();
  expect(apply.x - (reset.x + reset.width)).toBeGreaterThan(bar.width / 2);
});

test("moving an Edge in the dialog leaves the chart as it was until Apply, and Close and Escape discard the move", async ({ page }) => {
  await open(page);
  const drawn = await plotPaths(page);

  for (const discard of [() => page.getByRole("dialog").getByRole("button", { name: "Close", exact: true }).click(), () => page.keyboard.press("Escape")]) {
    await openBands(page);
    await edgeBox(page, 4).fill("0.7");
    await edgeBox(page, 4).press("Enter");
    await expect(edgeBox(page, 4)).toHaveValue("0.7");
    expect(await plotPaths(page)).toEqual(drawn);

    await discard();
    await expect(page.getByRole("dialog")).toBeHidden();
    expect(await plotPaths(page)).toEqual(drawn);
    await openBands(page);
    await expect(edgeBox(page, 4)).toHaveValue("0.5");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  }

  await openBands(page);
  await edgeBox(page, 4).fill("0.7");
  await edgeBox(page, 4).press("Enter");
  await footer(page).getByRole("button", { name: "Apply", exact: true }).click();

  await expect(page.getByRole("dialog")).toBeHidden();
  await expect.poll(() => plotPaths(page)).not.toEqual(drawn);
  await openBands(page);
  await expect(edgeBox(page, 4)).toHaveValue("0.7");
});

test("an Edge typed past its neighbour is refused on leaving its box, and its cell says why until that Edge is typed in again", async ({ page }) => {
  await open(page);
  await openBands(page);
  const box = edgeBox(page, 4);
  const cell = page.getByRole("dialog").getByRole("cell").filter({ has: page.getByRole("spinbutton", { name: edgeName(4) }) });

  await box.fill("2");
  await box.press("Tab");

  await expect(box).toHaveValue("0.5");
  await expect(cell.getByRole("alert")).toHaveText("Not taken: 2 is not between -0.5 and 1.5, the edges beside it.");
  await expect(toasts(page)).toHaveCount(0);

  await box.pressSequentially("7");
  await expect(cell.getByRole("alert")).toHaveCount(0);
});

test("an Edge box shows the Edge its row holds after a band is removed, though that number was typed in it and refused before", async ({ page }) => {
  await open(page);
  await openBands(page);
  const dialog = page.getByRole("dialog");
  const box = edgeBox(page, 2);
  await expect(box).toHaveValue("-1.5");

  // Refused: -0.5 is the Edge of band 3, the next one up.
  await box.fill("-0.5");
  await box.press("Tab");
  await expect(box).toHaveValue("-1.5");

  // Band 3 takes the second row, and its Edge of -0.5 with it.
  await dialog.getByRole("button", { name: "Remove, band 2", exact: true }).click();
  await expect(dialog.getByRole("row")).toHaveCount(7);
  await expect(box).toHaveValue("-0.5");
});

test("Remove is disabled on the last band of a Classifier's list, and enabled while more than one is left", async ({ page }) => {
  await open(page);
  await openBands(page);
  const dialog = page.getByRole("dialog");
  const removeFirst = dialog.getByRole("button", { name: "Remove, band 1", exact: true });

  // Thermal sensation's seven bands, removed from the first until one is left.
  for (let left = 7; left > 1; left--) {
    await expect(removeFirst).toBeEnabled();
    await removeFirst.click();
  }

  await expect(dialog.getByRole("row")).toHaveCount(2);
  await expect(removeFirst).toBeDisabled();
});

/** The open dialog's Output select. */
const outputSelect = (page: Page) => page.getByRole("dialog").getByRole("button", { name: "Output", exact: true });

/** The Chart card's legend items. */
const legendItems = (page: Page) => page.locator(".chart-legend li");

test("the Output select offers PMV and PPD; picking PPD shows its one band at once, Close leaves the chart, Apply repaints it and its legend", async ({ page }) => {
  await open(page);
  const pathsBefore = await plotPaths(page);
  await expect(legendItems(page).filter({ hasText: "Neutral" })).toHaveCount(1);
  await openBands(page);
  const dialog = page.getByRole("dialog");

  await expect(outputSelect(page)).toHaveText("PMV");
  await outputSelect(page).click();
  await expect(page.getByRole("listbox").getByRole("option")).toHaveText(["PMV", "PPD"]);
  await page.getByRole("listbox").getByRole("option", { name: "PPD", exact: true }).click();
  await expect(outputSelect(page)).toHaveText("PPD");
  await expect(dialog.getByRole("row")).toHaveCount(2);
  await expect(dialog.getByRole("columnheader", { name: "Upper edge, PPD (%)" })).toBeVisible();
  await expect(edgeBox(page, 1)).toHaveValue("10");

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  expect(await plotPaths(page)).toEqual(pathsBefore);

  await openBands(page);
  await expect(outputSelect(page)).toHaveText("PMV");
  await outputSelect(page).click();
  await page.getByRole("listbox").getByRole("option", { name: "PPD", exact: true }).click();
  await dialog.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(dialog).toBeHidden();

  await expect.poll(() => plotPaths(page)).not.toEqual(pathsBefore);
  await expect(legendItems(page).filter({ hasText: "Unlabelled band" })).toHaveCount(1);
  await expect(legendItems(page).filter({ hasText: "Neutral" })).toHaveCount(0);

  // The next opening is on PPD, as painted; PMV's list is its own.
  await openBands(page);
  await expect(outputSelect(page)).toHaveText("PPD");
  await outputSelect(page).click();
  await page.getByRole("listbox").getByRole("option", { name: "PMV", exact: true }).click();
  await expect(dialog.getByRole("row")).toHaveCount(8);
  await expect(dialog.getByRole("columnheader", { name: "Upper edge, PMV" })).toBeVisible();
});

test("back to another model with the dialog open closes it and drops its draft: no Apply is left, and neither model's list takes the Edge moved", async ({ page }) => {
  await open(page);
  const model = page.getByRole("button", { name: "Model", exact: true });
  await model.click();
  await page.getByRole("listbox").getByRole("option", { name: "PMV / PPD (ISO 7730)", exact: true }).click();
  await expect(page).toHaveURL((url) => url.pathname === "/explore/pmv-ppd-iso");
  await openBands(page);
  await edgeBox(page, 4).fill("0.7");
  await edgeBox(page, 4).press("Enter");
  await expect(edgeBox(page, 4)).toHaveValue("0.7");

  // The dialog is left open: the page behind it becomes PMV / PPD (ASHRAE 55)'s, which its draft is not of.
  await page.goBack();
  await expect(model).toHaveText("PMV / PPD (ASHRAE 55)");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Apply", exact: true })).toHaveCount(0);
  await openBands(page);
  await expect(outputSelect(page)).toHaveText("PMV");
  await expect(edgeBox(page, 4)).toHaveValue("0.5");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();

  // Forward shows PMV / PPD (ISO 7730) again with no dialog, and its next opening is on a fresh draft.
  await page.goForward();
  await expect(model).toHaveText("PMV / PPD (ISO 7730)");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await openBands(page);
  await expect(edgeBox(page, 4)).toHaveValue("0.5");
});

test("after Apply on PPD, the Image's legend and Input summary are PPD's band and Edges, not PMV's", async ({ page }) => {
  await open(page);
  await openBands(page);
  const dialog = page.getByRole("dialog");
  await outputSelect(page).click();
  await page.getByRole("listbox").getByRole("option", { name: "PPD", exact: true }).click();
  await dialog.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(legendItems(page).filter({ hasText: "Unlabelled band" })).toHaveCount(1);

  await page.getByRole("button", { name: "Export image" }).click();
  await dialog.getByRole("radio", { name: "SVG", exact: true }).click();
  await dialog.getByRole("checkbox").setChecked(true);
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    dialog.getByRole("button", { name: "Download", exact: true }).click(),
  ]);
  const svg = readFileSync((await download.path())!, "utf8");
  expect(svg).toContain("Unlabelled band");
  expect(svg).toContain("Band edges, PPD (%): 10");
  expect(svg).not.toContain("Neutral");
  expect(svg).not.toContain("Band edges, PMV");
});

test("the Edge column follows the output picked in IP: PHS's skin temperature in °F", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/explore/phs");
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();
  // The rectal temperature is unset, so the dialog is open at arrival; closed, the units can be changed.
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.getByRole("radio", { name: "IP" }).click();
  await openBands(page);
  const dialog = page.getByRole("dialog");

  await expect(dialog.getByRole("columnheader", { name: "Upper edge, Rectal temperature (°F)" })).toBeVisible();
  await outputSelect(page).click();
  await expect(page.getByRole("listbox").getByRole("option")).toHaveText(["Rectal temperature", "Core temperature", "Skin temperature"]);
  await page.getByRole("listbox").getByRole("option", { name: "Skin temperature", exact: true }).click();

  await expect(dialog.getByRole("columnheader", { name: "Upper edge, Skin temperature (°F)" })).toBeVisible();
  await expect(edgeBox(page, 1)).toHaveValue("96.8");
});

test("a model whose scan lists one output has no Output select: UTCI", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/explore/utci");
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();
  await openBands(page);

  await expect(page.getByRole("dialog").getByRole("row")).not.toHaveCount(0);
  await expect(outputSelect(page)).toHaveCount(0);
});
