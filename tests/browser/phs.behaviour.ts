import { expect, test, type Page } from "@playwright/test";
import { PHS_INFO } from "jsthermalcomfort";
import { bandColorWithoutClassifier } from "../../src/core/bandPalette";
import { choiceLabelOf, optionsOf, type ChoiceOption } from "../../src/core/modelDeclaration";
import { phs } from "../../src/models/phs";
import { copy } from "../../src/text/copy";

/**
 * Predicted Heat Strain (PHS) under ISO 7933:2023 (round 2's remaining items, stories 46, 62 to 68, 70 and 73): its
 * Standard page is the Input panel and the Result table with no Chart card, since ISO 7933 draws no Comfort zone; its
 * Posture is a button per Slot opening the value list, carried by a share link; and its Dynamic chart on Explore starts on one band below the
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

/** The model's one choice, the posture. */
const POSTURE = optionsOf(phs).find((option): option is ChoiceOption => option.kind === "choice")!;
/** The library's postures, each by the label the page shows it with, in the library's order. */
const POSTURE_LABELS = PHS_INFO.inputs.posture.allowed.map((posture) => choiceLabelOf(POSTURE, posture));
const DEFAULT_LABEL = choiceLabelOf(POSTURE, POSTURE.default);
/** The postures other than the default, in the library's order. */
const [FIRST_OTHER, SECOND_OTHER] = POSTURE_LABELS.filter((label) => label !== DEFAULT_LABEL);

/** The Posture button of the slot named `slotLabel` under Compare, or the one button without it. */
function postureButton(page: Page, slotLabel?: string) {
  return card(page, "Inputs").getByRole("button", {
    name: slotLabel === undefined ? copy.posture : copy.slotControl(copy.posture, slotLabel),
    exact: true,
  });
}

/** Opens `button`'s list and picks `label` among its options. */
async function choose(page: Page, button: ReturnType<typeof postureButton>, label: string) {
  await button.click();
  await page.getByRole("listbox").getByRole("option", { name: label, exact: true }).click();
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await expect(button).toHaveText(label);
}

/** The cells of the Result table's row `index`, the heading row being 0. */
function resultCells(page: Page, index: number) {
  return card(page, "Results").getByRole("row").nth(index).getByRole("cell");
}

test("PHS's Posture button opens the library's postures with no search box, starts at the default, and a click on another changes a result", async ({ page }) => {
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(STANDARD_ADDRESS);

  const button = postureButton(page);
  await expect(button).toHaveText(DEFAULT_LABEL);
  // At a number box's height.
  expect((await button.boundingBox())?.height).toBe((await card(page, "Inputs").getByRole("spinbutton").first().boundingBox())?.height);
  await button.click();
  const popover = page.locator('[data-slot="popover-content"]');
  await expect(popover.getByRole("listbox").getByRole("option")).toHaveText(POSTURE_LABELS);
  await expect(popover.getByRole("textbox")).toHaveCount(0);
  await expect(popover.getByRole("combobox")).toHaveCount(0);
  await page.keyboard.press("Escape");

  const before = await resultCells(page, 1).allTextContents();
  await choose(page, button, FIRST_OTHER);
  await expect(popover).toHaveCount(0);
  await expect.poll(() => resultCells(page, 1).allTextContents()).not.toEqual(before);
  expect(errors).toEqual([]);
});

test("PHS's Posture list opens from its button by Enter, takes ArrowDown and Enter, and gives focus back to its button, and Escape closes it with the posture unchanged", async ({ page }) => {
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(STANDARD_ADDRESS);
  const button = postureButton(page);
  const list = page.getByRole("listbox");

  await button.click();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Escape");
  await expect(list).toHaveCount(0);
  await expect(button).toBeFocused();
  await expect(button).toHaveText(DEFAULT_LABEL);

  // The default is highlighted on opening, so ArrowDown then Enter chooses the posture after it.
  const after = POSTURE_LABELS[POSTURE_LABELS.indexOf(DEFAULT_LABEL) + 1];
  expect(after).toBeDefined();
  const before = await resultCells(page, 1).allTextContents();
  // Focus is on the button after Escape, so Enter opens the list.
  await page.keyboard.press("Enter");
  await expect(list.getByRole("option", { selected: true })).toHaveText(DEFAULT_LABEL);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(list).toHaveCount(0);
  await expect(button).toHaveText(after);
  await expect(button).toBeFocused();
  await expect.poll(() => resultCells(page, 1).allTextContents()).not.toEqual(before);
  expect(errors).toEqual([]);
});

test("PHS's Posture list opens on the posture chosen, highlighted, so ArrowDown then Enter picks the one after it", async ({ page }) => {
  const errors = errorsOf(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(STANDARD_ADDRESS);
  const button = postureButton(page);
  const list = page.getByRole("listbox");
  // A posture neither first nor last, chosen from the list after another one was.
  expect(POSTURE_LABELS.length).toBeGreaterThanOrEqual(3);
  const [first, middle, next] = POSTURE_LABELS;
  await choose(page, button, first);
  await choose(page, button, middle);

  await button.click();
  await expect(list.getByRole("option", { selected: true })).toHaveText(middle);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(list).toHaveCount(0);
  await expect(button).toHaveText(next);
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

  await choose(page, postureButton(page, "Input 2"), SECOND_OTHER);

  await expect(postureButton(page, "Input 1")).toHaveText(DEFAULT_LABEL);
  await expect(postureButton(page, "Input 2")).toHaveText(SECOND_OTHER);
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
  await choose(page, postureButton(page, "Input 1"), FIRST_OTHER);
  await choose(page, postureButton(page, "Input 2"), SECOND_OTHER);

  await page.getByRole("group", { name: "Settings" }).getByRole("button", { name: "Share" }).click();
  const link = await page.evaluate(() => navigator.clipboard.readText());

  // A new tab keeps nothing, so the link opens without a question.
  const opened = await context.newPage();
  const openedErrors = errorsOf(opened);
  await opened.setViewportSize({ width: 1440, height: 900 });
  await opened.goto(link);
  await expect(postureButton(opened, "Input 1")).toHaveText(FIRST_OTHER);
  await expect(postureButton(opened, "Input 2")).toHaveText(SECOND_OTHER);
  expect(errors).toEqual([]);
  expect(openedErrors).toEqual([]);
});

/** The legend items of the Chart card. */
function legendItems(page: Page) {
  return card(page, "Chart").locator(".chart-legend li");
}

/** The Bands dialog. */
function bandsDialog(page: Page) {
  return page.getByRole("dialog", { name: "Bands", exact: true });
}

/** The description the Bands dialog has while the output its Draft holds is unset. */
function unsetNotice(output: string) {
  return `This model has no default bands for ${output}. Select an output and define your own.`;
}

/** Opens `address` at 1440 px and waits for the chart's plot. */
async function openAt(page: Page, address: string) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(address);
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();
}

/** The Bands dialog's Apply, in its footer. */
function applyButton(page: Page) {
  return bandsDialog(page).locator('[data-slot="dialog-footer"]').getByRole("button", { name: "Apply", exact: true });
}

test("/explore/phs paints one band below 38 °C with its Edge and one legend item, and names it at the pointer inside it alone", async ({ page }) => {
  const errors = errorsOf(page);
  await openAt(page, EXPLORE_ADDRESS);
  await expect(bandsDialog(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(bandsDialog(page)).toBeHidden();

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

test("PHS's Bands dialog, open at arrival, shows its one band, grey, with Remove disabled, and No colour leaves the Edge drawn and nothing filled", async ({ page }) => {
  const errors = errorsOf(page);
  await openAt(page, EXPLORE_ADDRESS);
  const dialog = bandsDialog(page);
  await expect(dialog).toBeVisible();
  await expect(fills(page)).toHaveCount(1);
  const linesBefore = await lines(page).count();

  await expect(dialog.getByRole("row")).toHaveCount(2);
  await expect(dialog.getByRole("textbox", { name: "Label, band 1", exact: true })).toHaveValue("");
  await expect(dialog.getByRole("spinbutton", { name: /^Upper edge.*, band 1$/ })).toHaveValue("38");
  await expect(dialog.getByLabel(copy.bandControl(copy.bandColorColumn, 0), { exact: true })).toHaveValue(bandColorWithoutClassifier);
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

test.describe("the Bands dialog opens by itself on an unset output (ADR-0002 decision 94, rule 6; decision 98, rule 5)", () => {
  test("/explore/phs opens it with its notice above the Output select and one row; Apply, then a reload, does not open it again", async ({ page }) => {
    const errors = errorsOf(page);
    await openAt(page, EXPLORE_ADDRESS);

    await expect(bandsDialog(page)).toBeVisible();
    await expect(bandsDialog(page)).toHaveAccessibleDescription(unsetNotice("Rectal temperature"));
    const notice = await bandsDialog(page).getByText(unsetNotice("Rectal temperature"), { exact: true }).boundingBox();
    const select = await bandsDialog(page).getByRole("button", { name: "Output", exact: true }).boundingBox();
    expect(notice!.y + notice!.height).toBeLessThanOrEqual(select!.y);
    await expect(bandsDialog(page).getByRole("row")).toHaveCount(2);

    await applyButton(page).click();
    await expect(bandsDialog(page)).toBeHidden();
    // Opened again without a reload, on the output just applied, it has no notice.
    await page.getByRole("button", { name: "Bands", exact: true }).click();
    await expect(bandsDialog(page)).toHaveAccessibleDescription("");
    await page.keyboard.press("Escape");
    await expect(bandsDialog(page)).toBeHidden();

    await page.reload();
    await expect(page.locator(".chart-plot svg").first()).toBeVisible();
    await expect(fills(page)).toHaveCount(1);
    await expect(bandsDialog(page)).toHaveCount(0);

    // Opened by its button on an output applied, it has no notice.
    await page.getByRole("button", { name: "Bands", exact: true }).click();
    await expect(bandsDialog(page)).toBeVisible();
    await expect(bandsDialog(page)).toHaveAccessibleDescription("");
    expect(errors).toEqual([]);
  });

  test("Close leaves it closed while an input is typed, its button opens it with the notice, and a reload opens it again", async ({ page }) => {
    await openAt(page, EXPLORE_ADDRESS);
    await expect(bandsDialog(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(bandsDialog(page)).toBeHidden();

    const airTemperature = page.getByRole("spinbutton", { name: /^Dry-bulb air temperature/ });
    await airTemperature.fill("38");
    await airTemperature.press("Enter");
    await expect(airTemperature).toHaveValue("38");
    await expect(bandsDialog(page)).toHaveCount(0);

    await page.getByRole("button", { name: "Bands", exact: true }).click();
    await expect(bandsDialog(page)).toHaveAccessibleDescription(unsetNotice("Rectal temperature"));
    await page.keyboard.press("Escape");
    await expect(bandsDialog(page)).toBeHidden();

    await page.reload();
    await expect(bandsDialog(page)).toBeVisible();
    await expect(bandsDialog(page)).toHaveAccessibleDescription(unsetNotice("Rectal temperature"));
  });

  test("the notice follows the output picked: shown for the skin temperature, not for PMV, shown for PPD and gone with PMV picked again", async ({ page }) => {
    await openAt(page, EXPLORE_ADDRESS);
    const output = bandsDialog(page).getByRole("button", { name: "Output", exact: true });
    await output.click();
    await page.getByRole("listbox").getByRole("option", { name: "Skin temperature", exact: true }).click();
    await expect(bandsDialog(page)).toHaveAccessibleDescription(unsetNotice("Skin temperature"));

    await openAt(page, "/explore/pmv-ppd-ashrae");
    await expect(bandsDialog(page)).toHaveCount(0);
    await page.getByRole("button", { name: "Bands", exact: true }).click();
    await expect(bandsDialog(page).getByRole("row")).toHaveCount(8);
    await expect(bandsDialog(page)).toHaveAccessibleDescription("");
    await output.click();
    await page.getByRole("listbox").getByRole("option", { name: "PPD", exact: true }).click();
    await expect(bandsDialog(page)).toHaveAccessibleDescription(unsetNotice("PPD"));
    await output.click();
    await page.getByRole("listbox").getByRole("option", { name: "PMV", exact: true }).click();
    await expect(bandsDialog(page)).toHaveAccessibleDescription("");
  });

  test("a switch to PHS on Explore opens it once landed, and so does coming from the Standard page, which opens none", async ({ page }) => {
    await openAt(page, "/explore/pmv-ppd-ashrae");
    await page.getByRole("button", { name: "Model", exact: true }).click();
    await page.getByRole("listbox").getByRole("option", { name: "Predicted Heat Strain (PHS)", exact: true }).click();
    await expect(page).toHaveURL((url) => url.pathname === EXPLORE_ADDRESS);
    await expect(bandsDialog(page)).toBeVisible();
    await expect(bandsDialog(page)).toHaveAccessibleDescription(unsetNotice("Rectal temperature"));
    await page.keyboard.press("Escape");
    await expect(bandsDialog(page)).toBeHidden();

    await page.getByRole("navigation").getByRole("link", { name: "ISO 7933:2023", exact: true }).click();
    await expect(page).toHaveURL((url) => url.pathname === STANDARD_ADDRESS);
    await expect(card(page, "Results").getByRole("row")).toHaveCount(2);
    await expect(page.getByRole("dialog")).toHaveCount(0);

    await page.getByRole("navigation").getByRole("link", { name: "Explore", exact: true }).click();
    await expect(page).toHaveURL((url) => url.pathname === EXPLORE_ADDRESS);
    await expect(bandsDialog(page)).toBeVisible();
  });

  test("back and forward between two models on Explore open it again each time PHS is shown, and never on PMV / PPD (ASHRAE 55)", async ({ page }) => {
    await openAt(page, "/explore/pmv-ppd-ashrae");
    await page.getByRole("button", { name: "Model", exact: true }).click();
    await page.getByRole("listbox").getByRole("option", { name: "Predicted Heat Strain (PHS)", exact: true }).click();
    await expect(bandsDialog(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(bandsDialog(page)).toBeHidden();

    await page.goBack();
    await expect(page.getByRole("button", { name: "Model", exact: true })).toHaveText("PMV / PPD (ASHRAE 55)");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.goForward();
    await expect(page.getByRole("button", { name: "Model", exact: true })).toHaveText("Predicted Heat Strain (PHS)");
    await expect(bandsDialog(page)).toBeVisible();
  });

  test("back from PHS with the dialog left open closes it on PMV / PPD (ASHRAE 55) and drops its draft; forward opens it again on the rectal temperature, still unset", async ({ page }) => {
    const errors = errorsOf(page);
    await openAt(page, "/explore/pmv-ppd-ashrae");
    await page.getByRole("button", { name: "Model", exact: true }).click();
    await page.getByRole("listbox").getByRole("option", { name: "Predicted Heat Strain (PHS)", exact: true }).click();
    await expect(bandsDialog(page)).toHaveAccessibleDescription(unsetNotice("Rectal temperature"));
    const edge = bandsDialog(page).getByRole("spinbutton", { name: /^Upper edge.*, band 1$/ });
    await edge.fill("37.5");
    await edge.press("Enter");
    await expect(edge).toHaveValue("37.5");

    // The dialog is left open: the page behind it becomes another model's, which its draft is not of.
    await page.goBack();
    await expect(page.getByRole("button", { name: "Model", exact: true })).toHaveText("PMV / PPD (ASHRAE 55)");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(legendItems(page).filter({ hasText: "Neutral" })).toHaveCount(1);

    await page.goForward();
    await expect(page.getByRole("button", { name: "Model", exact: true })).toHaveText("Predicted Heat Strain (PHS)");
    await expect(bandsDialog(page)).toHaveAccessibleDescription(unsetNotice("Rectal temperature"));
    await expect(bandsDialog(page).getByRole("button", { name: "Output", exact: true })).toHaveText("Rectal temperature");
    await expect(edge).toHaveValue("38");
    expect(errors).toEqual([]);
  });

  test("forward to PHS while the Image dialog is open opens no Bands dialog, then or once it closes; the next showing of PHS does", async ({ page }) => {
    await openAt(page, "/explore/pmv-ppd-ashrae");
    await page.getByRole("button", { name: "Model", exact: true }).click();
    await page.getByRole("listbox").getByRole("option", { name: "Predicted Heat Strain (PHS)", exact: true }).click();
    await expect(bandsDialog(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(bandsDialog(page)).toBeHidden();
    await page.goBack();
    await expect(page.getByRole("button", { name: "Model", exact: true })).toHaveText("PMV / PPD (ASHRAE 55)");

    const imageDialog = page.getByRole("dialog", { name: "Export image", exact: true });
    await page.getByRole("button", { name: "Export image", exact: true }).click();
    await expect(imageDialog).toBeVisible();
    await page.goForward();
    await expect(page.getByRole("button", { name: "Model", exact: true })).toHaveText("Predicted Heat Strain (PHS)");
    await expect(page.locator(".chart-plot svg").first()).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(1);
    await expect(imageDialog).toBeVisible();

    // A showing met while another dialog is open is dropped, as a link's "no" drops one.
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);

    await page.goBack();
    await expect(page.getByRole("button", { name: "Model", exact: true })).toHaveText("PMV / PPD (ASHRAE 55)");
    await page.goForward();
    await expect(bandsDialog(page)).toBeVisible();
  });

  test("a Standard link to PHS followed from Explore opens no dialog on the Standard page", async ({ page }) => {
    await openAt(page, "/explore/pmv-ppd-ashrae");
    await page.getByRole("navigation").getByRole("link", { name: "ISO 7933:2023", exact: true }).click();
    await expect(page).toHaveURL((url) => url.pathname === STANDARD_ADDRESS);
    await expect(card(page, "Results").getByRole("row")).toHaveCount(2);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("a switch from PMV / PPD (ASHRAE 55) with a value out of range asks alone; the Bands dialog follows a yes, nothing follows a no", async ({ page }) => {
    await openAt(page, "/explore/pmv-ppd-ashrae");
    // 1.2 clo is inside PMV (ASHRAE 55)'s 1.5 and past PHS's 1, so the switch asks.
    const clothing = page.getByRole("spinbutton", { name: /^Clothing insulation/ });
    await clothing.fill("1.2");
    await clothing.press("Enter");
    const question = page.getByRole("dialog", { name: "Values outside the new model's limits" });

    for (const answer of [/^No/, /^Yes/]) {
      await page.getByRole("button", { name: "Model", exact: true }).click();
      await page.getByRole("listbox").getByRole("option", { name: "Predicted Heat Strain (PHS)", exact: true }).click();
      await expect(question).toBeVisible();
      await expect(page.getByRole("dialog")).toHaveCount(1);
      await question.getByRole("button", { name: answer }).click();
      await expect(question).toBeHidden();
      if (answer.source === "^No") {
        await expect(page.getByRole("dialog")).toHaveCount(0);
      }
    }

    await expect(page).toHaveURL((url) => url.pathname === EXPLORE_ADDRESS);
    await expect(bandsDialog(page)).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(1);
  });

  test("a link whose painted output is unset, into a tab that kept a session, asks first; the Bands dialog follows a yes, nothing follows a no", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await openAt(page, EXPLORE_ADDRESS);
    await page.keyboard.press("Escape");
    await expect(bandsDialog(page)).toBeHidden();
    await page.getByRole("group", { name: "Settings" }).getByRole("button", { name: "Share" }).click();
    const link = await page.evaluate(() => navigator.clipboard.readText());
    const question = page.getByRole("dialog", { name: "Open the shared link?" });

    for (const [answer, bandsAfter] of [
      ["No, keep mine", 0],
      ["Yes, open the link", 1],
    ] as const) {
      await page.goto(link);
      await expect(question).toBeVisible();
      await expect(page.getByRole("dialog")).toHaveCount(1);
      await question.getByRole("button", { name: answer, exact: true }).click();
      await expect(question).toBeHidden();
      await expect(page.locator(".chart-plot svg").first()).toBeVisible();
      await expect(bandsDialog(page)).toHaveCount(bandsAfter);
    }
  });

  test("the Session's Reset on Explore with PHS, after an Apply, opens it again once its yes is pressed", async ({ page }) => {
    await openAt(page, EXPLORE_ADDRESS);
    await applyButton(page).click();
    await expect(bandsDialog(page)).toBeHidden();

    await page.getByRole("group", { name: "Settings" }).getByRole("button", { name: "Reset" }).click();
    const question = page.getByRole("dialog").filter({ has: page.getByRole("button", { name: "Yes, reset", exact: true }) });
    await expect(question).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(1);
    await question.getByRole("button", { name: "Yes, reset", exact: true }).click();
    await expect(page).toHaveURL((url) => url.pathname === EXPLORE_ADDRESS);
    await expect(bandsDialog(page)).toBeVisible();
    await expect(bandsDialog(page)).toHaveAccessibleDescription(unsetNotice("Rectal temperature"));
    await expect(page.getByRole("dialog")).toHaveCount(1);
  });

  test("an output with a classifier and a model that scans nothing open none: UTCI and Adaptive (ASHRAE 55)", async ({ page }) => {
    await openAt(page, "/explore/utci");
    await expect(fills(page)).not.toHaveCount(0);
    await expect(page.getByRole("dialog")).toHaveCount(0);

    await page.goto("/explore/adaptive-ashrae");
    await expect(page.getByRole("button", { name: "Bands", exact: true })).toBeDisabled();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
});
