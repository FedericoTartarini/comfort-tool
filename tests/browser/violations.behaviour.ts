import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * A run that breaks a bound is calculated and shown, and its row in the
 * result table carries an amber icon named by the bounds it broke, no control
 * (ADR-0002 decision 84, rules 8 and 9; decision 85, rule 5); the Results card
 * has no alert above the table. A slot's toast is raised when its run breaks a
 * bound it did not break before, not again while the same bounds stay broken.
 * Both pages draw the row's icon; Compare, and so a slot's own icon, is
 * Standard's alone.
 */

const STANDARD_ADDRESS = "/standard/ashrae-55-2023/pmv-ppd-ashrae";
const EXPLORE_ADDRESS = "/explore/pmv-ppd-ashrae";

/**
 * An air speed past what PMV (ASHRAE 55) allows occupants without local control at the defaults' 25 °C operative
 * temperature, 0.64 m/s, and one further past it, which breaks the same bound.
 */
const PAST_NO_CONTROL = "0.9";
const FURTHER_PAST_NO_CONTROL = "1";
const NO_CONTROL_BOUND = "Relative air speed must be ≤ 0.64 m/s";
/** The same bound at Input 2's 26.5 °C, the defaults' 25 °C moved by its Slot offset, which the air speed also breaks. */
const NO_CONTROL_BOUND_AT_INPUT_2 = "Relative air speed must be ≤ 0.8 m/s";
const BOUNDS_HEADING = "Calculated, but outside these limits:";

async function open(page: Page, address: string) {
  await page.clock.install();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(address);
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();
}

const resultsCard = (page: Page) =>
  page.locator('[data-slot="card"]').filter({ has: page.getByRole("heading", { name: "Results", exact: true }) });

/** The toasts standing: a closed one stays a moment for Sonner's exit animation, marked `data-removed`. */
function toasts(page: Page) {
  return page.getByRole("region", { name: /^Notifications/ }).locator('li[data-sonner-toast]:not([data-removed="true"])');
}

/** The air speed's box, of `slotLabel`'s slot under Compare. */
function airSpeedOf(page: Page, slotLabel?: string) {
  return page.getByRole("spinbutton", { name: slotLabel ? new RegExp(`^Air speed.*, ${slotLabel}$`) : /^Air speed/ });
}

/** Types `text` over `box`'s and commits it at once, as Enter does. */
async function commit(box: Locator, text: string) {
  await box.fill(text);
  await box.press("Enter");
}

/** The icons standing for broken bounds in `scope`. */
const boundsIcons = (scope: Locator) => scope.getByRole("img", { name: BOUNDS_HEADING });

/**
 * Expects `row` to carry one icon, first in its first cell, named by the heading and `bound`, the no-control bound by
 * default, on the line under it; to hold no control and no caption beside the bound; and the icon, clicked, to open
 * nothing.
 */
async function expectIconOf(page: Page, row: Locator, bound = NO_CONTROL_BOUND) {
  const icon = boundsIcons(row);
  await expect(icon).toHaveCount(1);
  await expect(icon).toHaveAccessibleName(`${BOUNDS_HEADING} ${bound}`);
  // Hovered, the icon shows the heading and the bound at once, each on its own line, with no `title` to wait for.
  await expect(icon).not.toHaveAttribute("title");
  await icon.hover();
  const tooltip = page.locator(`[data-slot="tooltip-content"]`);
  await expect(tooltip).toBeVisible({ timeout: 300 });
  await expect(tooltip.locator(":scope > span")).toHaveText([BOUNDS_HEADING, bound]);
  // Nothing the cell shows, text or a swatch, stands before the icon.
  const before = await row.getByRole("cell").first().evaluate((cell) => {
    const range = document.createRange();
    range.setStart(cell, 0);
    range.setEndBefore(cell.querySelector('[role="img"]')!);
    return { text: range.toString().trim(), swatches: range.cloneContents().querySelectorAll(".swatch").length };
  });
  expect(before).toEqual({ text: "", swatches: 0 });
  await expect(row.getByRole("button")).toHaveCount(0);
  await expect(row).not.toContainText(NO_CONTROL_BOUND);
  await icon.click();
  await expect(page.locator(`[data-slot="popover-content"]`)).toHaveCount(0);
  // Nor does the click close the tooltip, whose trigger says so before its closing animation ends.
  await expect(icon).toHaveAttribute("data-state", "instant-open");
}

for (const [name, address] of [["Standard", STANDARD_ADDRESS], ["Explore", EXPLORE_ADDRESS]] as const) {
  test(`on ${name}, a run past the air-speed bound without local control carries the row's icon, named by the bound and opening nothing, the card has no alert, and one toast appears; a commit keeping the same bound broken raises none`, async ({ page }) => {
    await open(page, address);
    const card = resultsCard(page);
    await expect(boundsIcons(card)).toHaveCount(0);

    await commit(airSpeedOf(page), PAST_NO_CONTROL);

    await expectIconOf(page, card.getByRole("table").getByRole("row").nth(1));
    await expect(card.getByRole("alert")).toHaveCount(0);
    await expect(card.getByRole("status")).toHaveCount(0);
    await expect(toasts(page)).toHaveCount(1);
    await expect(toasts(page)).toContainText(NO_CONTROL_BOUND);
    // A warning in the warning's tint, with the row's amber triangle as its icon (ADR-0002 decision 101, rule 2).
    await expect(toasts(page)).toHaveAttribute("data-type", "warning");
    await expect(toasts(page)).toHaveCSS("background-color", "rgb(254, 243, 199)");
    await expect(toasts(page).locator("[data-icon] svg")).toHaveCSS("color", "rgb(217, 119, 6)");

    await toasts(page).getByRole("button", { name: "Close" }).click();
    await expect(toasts(page)).toHaveCount(0);
    await commit(airSpeedOf(page), FURTHER_PAST_NO_CONTROL);

    await expect(airSpeedOf(page)).toHaveValue(FURTHER_PAST_NO_CONTROL);
    await expect(boundsIcons(card)).toHaveCount(1);
    // Past the moment a toast the commit raised would have shown.
    await page.clock.runFor(1000);
    await expect(toasts(page)).toHaveCount(0);
  });
}

test("Tab reaches the row's icon and opens its tooltip, whose words are the icon's name and not its description too", async ({ page }) => {
  await open(page, STANDARD_ADDRESS);
  await commit(airSpeedOf(page), PAST_NO_CONTROL);
  const icon = boundsIcons(resultsCard(page));
  await expect(icon).toHaveCount(1);

  for (let presses = 0; presses < 40 && !(await icon.evaluate((node) => node === document.activeElement)); presses++) {
    await page.keyboard.press("Tab");
  }

  await expect(icon).toBeFocused();
  await expect(page.locator(`[data-slot="tooltip-content"]`)).toBeVisible();
  await expect(icon).toHaveAccessibleName(`${BOUNDS_HEADING} ${NO_CONTROL_BOUND}`);
  await expect(icon).toHaveAccessibleDescription("");
});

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

// Input 2's Comfort zone at the defaults has a vertical edge: left of it, without local control, its relative air
// speed of 0.275 m/s is past the library's maximum (`pmv_ppd_ashrae`'s `vr` row at tr 26.5 °C), 0.26 m/s at 22 °C,
// where its PMV is inside ±0.5.
test("under Compare, pointing at Input 2's zone left of its vertical edge reads the bound it breaks there", async ({ page }) => {
  await open(page, STANDARD_ADDRESS);
  await page.getByRole("switch", { name: "Compare", exact: true }).click();
  await expect(airSpeedOf(page, "Input 2")).toBeVisible();

  await pointAt(page, 22, 14.4);

  const readout = page.locator(".chart-plot .hoverlayer .hovertext").first();
  await expect(readout).toContainText("Dry-bulb air temperature: 22 °C");
  await expect(readout).toContainText("Input 2 · Relative air speed must be ≤ 0.26 m/s");
  await expect(readout).not.toContainText("Input 1 · Relative air speed");
});

test("under Compare, only the slot whose run breaks a bound carries the icon, its toast names it, and Compare off and on again raises none", async ({ page }) => {
  await open(page, STANDARD_ADDRESS);
  await page.getByRole("switch", { name: "Compare", exact: true }).click();

  await commit(airSpeedOf(page, "Input 2"), PAST_NO_CONTROL);

  const card = resultsCard(page);
  const second = card.getByRole("row", { name: /Input 2/ });
  await expect(boundsIcons(card)).toHaveCount(1);
  await expect(toasts(page)).toHaveCount(1);
  await expect(toasts(page)).toContainText(`Input 2: Calculated, but outside a limit. ${NO_CONTROL_BOUND_AT_INPUT_2}.`);
  await expectIconOf(page, second, NO_CONTROL_BOUND_AT_INPUT_2);

  await toasts(page).getByRole("button", { name: "Close" }).click();
  await expect(toasts(page)).toHaveCount(0);
  const compare = page.getByRole("switch", { name: "Compare", exact: true });
  await compare.click();
  await compare.click();

  await expect(boundsIcons(second)).toHaveCount(1);
  // Past the moment a toast Compare raised would have shown.
  await page.clock.runFor(1000);
  await expect(toasts(page)).toHaveCount(0);
});
