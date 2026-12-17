import { expect, test, type Page } from "@playwright/test";

/**
 * The Chart settings dialog and the zoom (ADR-0002 decision 102): From and To
 * typed for an axis draw the chart across them on Apply, an end typed past the
 * axis range is cut to its end, an axis whose From is not below its To holds
 * Apply back, a box zoom writes the same range rounded to the unit's step, a
 * double click returns to the whole axis range, and a reload keeps the range.
 * A Slot colour is offered on Standard alone and recolours the slot's swatch
 * in the result table. Ranges are read off the drawn node; nothing is a
 * screenshot.
 */

/** PMV (ASHRAE 55)'s psychrometric chart, its dry-bulb axis 10 to 40 °C. */
const STANDARD_ADDRESS = "/standard/ashrae-55-2023/pmv-ppd-ashrae";
const EXPLORE_ADDRESS = "/explore/pmv-ppd-ashrae";

/** The axis ranges Plotly drew, off the plot's node. */
function rangesOf(page: Page): Promise<{ x: number[]; y: number[] }> {
  return page.locator(".chart-plot").evaluate((node) => {
    const { xaxis, yaxis } = (node as unknown as { _fullLayout: { xaxis: { range: number[] }; yaxis: { range: number[] } } })._fullLayout;
    return { x: [...xaxis.range], y: [...yaxis.range] };
  });
}

async function open(page: Page, address: string) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(address);
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();
}

async function openSettings(page: Page) {
  await page.getByRole("button", { name: "Chart settings", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
}

/** The open dialog's box for the x axis's From or To. */
const xEnd = (page: Page, end: "From" | "To") => page.getByRole("dialog").getByRole("spinbutton", { name: new RegExp(`temperature.*, ${end}$`) });

async function typeInto(page: Page, end: "From" | "To", value: string) {
  const box = xEnd(page, end);
  await box.fill(value);
  await box.press("Tab");
}

test("From and To typed for the x axis draw the chart across them on Apply, and a reload keeps them", async ({ page }) => {
  await open(page, STANDARD_ADDRESS);
  await openSettings(page);
  await expect(xEnd(page, "From")).toHaveValue("10");
  await expect(xEnd(page, "To")).toHaveValue("40");
  await typeInto(page, "From", "15");
  await typeInto(page, "To", "25");
  await page.getByRole("dialog").getByRole("button", { name: "Apply", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect.poll(async () => (await rangesOf(page)).x).toEqual([15, 25]);

  await page.reload();
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();
  await expect.poll(async () => (await rangesOf(page)).x).toEqual([15, 25]);
});

test("an end typed past the axis range is cut to it, and a From not below its To holds Apply back", async ({ page }) => {
  await open(page, STANDARD_ADDRESS);
  await openSettings(page);
  await typeInto(page, "To", "50");
  await expect(xEnd(page, "To")).toHaveValue("40");
  await typeInto(page, "From", "30");
  await typeInto(page, "To", "20");
  await expect(page.getByRole("dialog").getByText("From must be below To.")).toBeVisible();
  await expect(page.getByRole("dialog").getByRole("button", { name: "Apply", exact: true })).toBeDisabled();
  await page.getByRole("dialog").getByRole("button", { name: "Reset to defaults", exact: true }).click();
  await expect(xEnd(page, "From")).toHaveValue("10");
  await expect(page.getByRole("dialog").getByRole("button", { name: "Apply", exact: true })).toBeEnabled();
});

test("a box zoom writes its window, rounded to 0.1 °C, which the dialog then reads, and a double click returns to the whole axis", async ({ page }) => {
  await open(page, STANDARD_ADDRESS);
  const area = await page.locator(".chart-plot .nsewdrag").first().boundingBox();
  if (!area) {
    throw new Error("the plot has no drag area");
  }
  await page.mouse.move(area.x + area.width * 0.3, area.y + area.height * 0.3);
  await page.mouse.down();
  await page.mouse.move(area.x + area.width * 0.7, area.y + area.height * 0.7, { steps: 10 });
  await page.mouse.up();
  // A box from 30 % to 70 % of 10 to 40 °C is about 19 to 31 °C, its ends on tenths of a degree.
  await expect.poll(async () => (await rangesOf(page)).x[0]).toBeCloseTo(19, 0);
  const { x } = await rangesOf(page);
  for (const end of x) {
    expect(Math.abs(end * 10 - Math.round(end * 10))).toBeLessThan(1e-6);
  }
  await openSettings(page);
  await expect(xEnd(page, "From")).toHaveValue(String(x[0]));
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();

  await page.mouse.dblclick(area.x + area.width * 0.5, area.y + area.height * 0.5);
  await expect.poll(async () => (await rangesOf(page)).x).toEqual([10, 40]);
});

test("a Slot colour is offered on Standard and recolours the slot's swatch, and Explore offers none", async ({ page }) => {
  await open(page, STANDARD_ADDRESS);
  // The result table shows a slot's swatch while the slots are named, under Compare.
  await page.getByRole("switch", { name: "Compare" }).click();
  await openSettings(page);
  await expect(page.getByRole("dialog").getByLabel("Input 2", { exact: true })).toBeVisible();
  await page.getByRole("dialog").getByLabel("Input 1", { exact: true }).fill("#0072b2");
  await page.getByRole("dialog").getByRole("button", { name: "Apply", exact: true }).click();
  const swatch = page.locator("table .swatch-marker").first();
  await expect.poll(() => swatch.evaluate((node) => (node as HTMLElement).style.getPropertyValue("--swatch-color"))).toBe("#0072b2");
  // The slot's button, over its input column, wears the same colour.
  const buttonSwatch = page.getByRole("button", { name: "Input 1", exact: true }).locator(".swatch-marker");
  expect(await buttonSwatch.evaluate((node) => (node as HTMLElement).style.getPropertyValue("--swatch-color"))).toBe("#0072b2");

  await open(page, EXPLORE_ADDRESS);
  await openSettings(page);
  await expect(page.getByRole("dialog").getByText("Colours", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("dialog").getByText("Axes", { exact: true })).toBeVisible();
});

/** Each page with a step inside the app from PMV (ASHRAE 55) to PMV (ISO 7730), whose dry-bulb axis is 10 to 30 °C. */
const MODEL_CHANGES = [
  { address: STANDARD_ADDRESS, toIso: (page: Page) => page.getByRole("link", { name: "ISO 7730:2025", exact: true }).click() },
  {
    address: EXPLORE_ADDRESS,
    toIso: async (page: Page) => {
      await page.getByRole("button", { name: "Model", exact: true }).click();
      await page.getByRole("option", { name: "PMV / PPD (ISO 7730)", exact: true }).click();
    },
  },
];

for (const { address, toIso } of MODEL_CHANGES) {
  test(`${address}: back to another model with the dialog open closes it and drops its draft`, async ({ page }) => {
    await open(page, address);
    await toIso(page);
    await expect.poll(async () => (await rangesOf(page)).x).toEqual([10, 30]);
    await openSettings(page);
    await typeInto(page, "From", "20");
    await page.goBack();
    await expect.poll(async () => (await rangesOf(page)).x).toEqual([10, 40]);
    await expect(page.getByRole("dialog")).toHaveCount(0);

    // The page behind answers again, on a fresh draft of its own chart, and the chart left took nothing.
    await openSettings(page);
    await expect(xEnd(page, "From")).toHaveValue("10");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await page.goForward();
    await expect.poll(async () => (await rangesOf(page)).x).toEqual([10, 30]);
  });
}
