import { existsSync, readdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import * as library from "jsthermalcomfort";
import type { ModelOutputs } from "jsthermalcomfort";
import { airSpeedMode, clothingMode, humidityMode, temperatureMode } from "../../src/core/entryModes";
import { inLibraryUnits, resolveQuantities } from "../../src/core/libraryInputs";
import { choiceLabelOf, declaredQuantitiesOf, firstScanOutputOf, optionsOf, scanOutputOf, standardOf, type ModelDeclaration, type OptionValue } from "../../src/core/modelDeclaration";
import { outputValue } from "../../src/core/modelRun";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities, type Quantity } from "../../src/core/quantities";
import { defaultSlot } from "../../src/core/slot";
import { resultRoundingOf } from "../../src/core/units";
import { registeredModels } from "../../src/models";
import { exploreSegmentsOf, routeSegmentsOf } from "../../src/routes/routeModels";
import { copy } from "../../src/text/copy";

/**
 * The outputs the Result table shows, against the installed jsthermalcomfort's (ADR-0002 decision 103): a mistake
 * between what a person types and what the page shows fails here. Whether the library calculates correctly is its own
 * tests' to say. Every registered model is read at its defaults, in SI, in IP and back. A model with a file in
 * `tests/browser/reference/` is also read at the file's cases: each typed into a fresh page; typed one after another
 * into one page; and, on a Standard page, typed into two slots under Compare. A case names what is typed and, beside
 * it, the SI inputs the library is to be given for it, so a mistake in the app's own conversions is not repeated here.
 */

const REFERENCE_FOLDER = "tests/browser/reference";

interface ReferenceCase {
  readonly name: string;
  readonly units: "SI" | "IP";
  /** What is typed into each box, keyed by quantity, in the case's units and in the order typed. */
  readonly inputs: Readonly<Record<string, number>>;
  /** A value typed that the box holds at another, the one `inputs` names: a value past the box's range. */
  readonly typed?: Readonly<Record<string, number>>;
  /** Every option the model declares, by its key. */
  readonly options?: Readonly<Record<string, OptionValue>>;
  /** What the library is to be given for what is typed: the SI inputs, under the library's own keys. */
  readonly library_inputs: Readonly<Record<string, number>>;
  /** A cell the page writes otherwise than the library's output, keyed by quantity, with the reason under `why`. */
  readonly shown?: Readonly<Record<string, string>>;
}

interface Reference {
  readonly model: string;
  readonly cases: readonly ReferenceCase[];
}

function referenceOf(model: ModelDeclaration): Reference | undefined {
  const path = `${REFERENCE_FOLDER}/${model.info.name}.json`;
  return existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as Reference) : undefined;
}

/** A row the page is to show: the library's outputs, and the cells it writes otherwise. */
interface ExpectedRow {
  readonly name: string;
  readonly outputs: ModelOutputs;
  readonly shown?: ReferenceCase["shown"];
}

/**
 * The library's own outputs for `inputs` and `options`, unrounded and past its limits as the page shows them. The
 * library's function is called by its name and not through the declaration's `run`, so a mistake in `run` shows.
 */
function libraryOutputsOf(
  model: ModelDeclaration,
  inputs: Readonly<Record<string, number>>,
  options: Readonly<Record<string, OptionValue>> = {},
): ModelOutputs {
  const call = (library as unknown as Readonly<Record<string, (inputs: object) => ModelOutputs>>)[model.info.name];
  const given: Record<string, unknown> = { ...inputs, ...options };
  for (const option of optionsOf(model)) {
    // Left out, the page would keep its own choice and the library take its default.
    if (!(option.key in given)) {
      throw new Error(`a case of ${model.info.label} names no ${option.key}`);
    }
    if (option.kind === "choice" && option.values) {
      given[option.key] = option.values[String(given[option.key])];
    }
  }
  // The library refuses a key its function does not take.
  for (const key of ["limit_inputs", "round_output"].filter((key) => key in model.info.inputs)) {
    given[key] = false;
  }
  return call(given);
}

/** The row of `testCase`, from the library inputs it names. */
function rowOf(model: ModelDeclaration, testCase: ReferenceCase): ExpectedRow {
  return { name: testCase.name, outputs: libraryOutputsOf(model, testCase.library_inputs, testCase.options), shown: testCase.shown };
}

/**
 * The row `model` opens with. No file names its library inputs, so they are the app's own for the declared defaults:
 * a mistake in correcting an air speed or a clothing insulation would be on both sides, and a file's cases find it.
 */
function defaultRowOf(model: ModelDeclaration): ExpectedRow {
  const slot = defaultSlot(model);
  const inputs = [...inLibraryUnits(resolveQuantities(slot, model, DEFAULT_ATMOSPHERIC_PRESSURE), model)].map(([quantity, value]) => [quantity.key, value]);
  const options = [...slot.options].map(([option, value]) => [option.key, value]);
  return { name: "the defaults", outputs: libraryOutputsOf(model, Object.fromEntries(inputs), Object.fromEntries(options)) };
}

/** The Standard page where the model has one, where Compare is; Explore otherwise. */
function addressOf(model: ModelDeclaration): string {
  if (standardOf(model) === undefined) {
    return `/explore/${exploreSegmentsOf(model).model}`;
  }
  const segments = routeSegmentsOf(model);
  return `/standard/${segments.standard}/${segments.model}`;
}

function quantityOf(key: string): Quantity {
  const quantity = (quantities as Record<string, Quantity>)[key];
  if (!quantity) {
    throw new Error(`the reference names ${key}, which is no quantity`);
  }
  return quantity;
}

/** The entry group whose menu offers a mode entering `quantity`, by its label. */
function entryGroupOf(quantity: Quantity): string {
  const groups: [string, readonly Quantity[]][] = [
    [copy.temperatureGroup, Object.values(temperatureMode).flatMap((mode): readonly Quantity[] => mode.panel)],
    [copy.airSpeedGroup, Object.values(airSpeedMode).flatMap((mode): readonly Quantity[] => mode.panel)],
    [copy.humidityGroup, Object.values(humidityMode).map((mode) => mode.quantity)],
    [copy.clothingGroup, Object.values(clothingMode).flatMap((mode): readonly Quantity[] => mode.panel)],
  ];
  const group = groups.find(([, members]) => members.includes(quantity));
  if (!group) {
    throw new Error(`${quantity.label} is in no entry group, so the page has no box for it`);
  }
  return group[0];
}

const escaped = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The number box of `quantity`, of Input `slot` under Compare. */
function boxOf(page: Page, quantity: Quantity, slot?: number) {
  const suffix = slot === undefined ? "" : `, Input ${slot}`;
  return page.getByRole("spinbutton", { name: new RegExp(`^${escaped(quantity.label)} \\(.*\\)${escaped(suffix)}$`) });
}

const resultsCard = (page: Page) =>
  page.locator('[data-slot="card"]').filter({ has: page.getByRole("heading", { name: "Results", exact: true }) });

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

async function open(page: Page, model: ModelDeclaration) {
  await page.goto(addressOf(model));
  await expect(resultsCard(page).getByRole("row").nth(1)).toBeVisible();
  // On Explore the Bands dialog opens by itself over an output with no Classifier (ADR-0002 decision 94, rule 6).
  const painted = firstScanOutputOf(model);
  if (standardOf(model) === undefined && painted && scanOutputOf(model, painted).bands === undefined) {
    const dialog = page.getByRole("dialog", { name: copy.bands, exact: true });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  }
}

async function useUnits(page: Page, units: ReferenceCase["units"]) {
  const radio = page.getByRole("radio", { name: units, exact: true });
  if (!(await radio.isChecked())) {
    await radio.click();
  }
  await expect(radio).toBeChecked();
}

/** Switches each entry group to the mode that enters what the case types, where the page shows no box for it yet. */
async function useEntryModes(page: Page, testCase: ReferenceCase) {
  for (const key of Object.keys(testCase.inputs)) {
    const quantity = quantityOf(key);
    if ((await boxOf(page, quantity).count()) + (await boxOf(page, quantity, 1).count()) > 0) {
      continue;
    }
    await page.getByRole("button", { name: copy.entryGroupButtonName(entryGroupOf(quantity)), exact: true }).click();
    await page.getByRole("menuitemradio", { name: new RegExp(`^${escaped(quantity.label)}( |$)`) }).click();
    await expect(boxOf(page, quantity).or(boxOf(page, quantity, 1)).first()).toBeVisible();
  }
}

async function useOptions(page: Page, model: ModelDeclaration, testCase: ReferenceCase, slot?: number) {
  const suffix = slot === undefined ? "" : `, Input ${slot}`;
  for (const [key, value] of Object.entries(testCase.options ?? {})) {
    const option = optionsOf(model).find((candidate) => candidate.key === key);
    if (!option) {
      throw new Error(`${model.info.label} declares no option ${key}`);
    }
    if (option.kind === "switch") {
      const control = page.getByRole("switch", { name: `${option.label}${suffix}`, exact: true });
      if ((await control.isChecked()) !== value) {
        await control.click();
      }
      await expect(control).toBeChecked({ checked: value as boolean });
    } else {
      const button = page.getByRole("button", { name: `${option.label}${suffix}`, exact: true });
      const label = choiceLabelOf(option, value as string);
      await button.click();
      await page.getByRole("listbox").getByRole("option", { name: label, exact: true }).click();
      await expect(button).toHaveText(label);
    }
  }
}

/** Types each of the case's values over its box and commits it, as Enter does. */
async function typeInputs(page: Page, testCase: ReferenceCase, slot?: number) {
  for (const [key, value] of Object.entries(testCase.inputs)) {
    const box = boxOf(page, quantityOf(key), slot);
    await box.fill(String(testCase.typed?.[key] ?? value));
    await box.press("Enter");
    await expect.poll(async () => Number(await box.inputValue()), { message: `${key}'s box holds ${value}` }).toBe(value);
  }
}

async function enter(page: Page, model: ModelDeclaration, testCase: ReferenceCase, slot?: number) {
  await useUnits(page, testCase.units);
  await useEntryModes(page, testCase);
  await useOptions(page, model, testCase, slot);
  await typeInputs(page, testCase, slot);
}

/** Where the row's cells differ from `expected`, one line each; empty when they agree. */
async function mismatchesOf(page: Page, model: ModelDeclaration, expected: ExpectedRow, units: ReferenceCase["units"], row: number) {
  const cells = await resultsCard(page).getByRole("row").nth(row).getByRole("cell").allInnerTexts();
  const shown = cells.slice(1).map((text) => text.trim());
  if (shown.length !== model.table.length) {
    return [`the row has ${shown.length} value cells, the model declares ${model.table.length}`];
  }
  return model.table.flatMap((quantity, index) => {
    const value = expected.shown?.[quantity.key] ?? outputValue(expected.outputs, quantity);
    return isShownAs(shown[index], value, quantity, units) ? [] : [`${quantity.label}: shows "${shown[index]}", expected ${String(value)} in SI`];
  });
}

/** Whether `text` is how a cell of `quantity` shows `value`, the library's, in SI. */
function isShownAs(text: string, value: ReturnType<typeof outputValue>, quantity: Quantity, units: ReferenceCase["units"]): boolean {
  if (typeof value === "boolean") {
    return text === (value ? copy.yes : copy.no);
  }
  if (typeof value === "string") {
    return text === value;
  }
  if (typeof value !== "number" || Number.isNaN(value)) {
    return text === copy.notAvailable;
  }
  // Of the kinds a table shows, a temperature and a temperature difference alone change with the units; the library's
  // own converter converts both, a difference as the converted value less the converted zero, so no 32 °F offset.
  const toIp = (celsius: number) => library.units_converter("SI", { tmp: celsius }).tmp;
  const converted =
    units !== "IP" ? value
    : quantity.kind === "temperature" ? toIp(value)
    : quantity.kind === "temperatureDifference" ? toIp(value) - toIp(0)
    : value;
  // Rounded to the nearest, the number shown is within half a step of the library's; rounded down, less than a step
  // below it (decision 100). The decimals are the quantity's, not the text's: the page strips trailing zeros.
  const { decimals, down } = resultRoundingOf(quantity);
  const step = 10 ** -decimals;
  const lowest = down ? 0 : -step / 2;
  const cutOff = converted - Number.parseFloat(text);
  // The hair allows for the floating-point difference of a value that sits on a rounding boundary.
  return cutOff >= lowest - 1e-9 && cutOff <= lowest + step + 1e-9;
}

async function expectRow(page: Page, model: ModelDeclaration, expected: ExpectedRow, units: ReferenceCase["units"], row = 1) {
  await expect
    .poll(() => mismatchesOf(page, model, expected, units, row), { message: `row ${row} shows ${expected.name}` })
    .toEqual([]);
}

/** A case typed in SI into the boxes the page opens with, so several can follow one another on one page. */
function isPlain(model: ModelDeclaration, testCase: ReferenceCase): boolean {
  const opening = new Set(declaredQuantitiesOf(model).map((declared) => declared.quantity.key));
  return testCase.units === "SI" && !testCase.typed && Object.keys(testCase.inputs).every((key) => opening.has(key));
}

test("every reference file is a registered model's", () => {
  const files = registeredModels.map((model) => `${model.info.name}.json`);
  expect(readdirSync(REFERENCE_FOLDER).filter((file) => !files.includes(file))).toEqual([]);
});

for (const model of registeredModels) {
  const cases = referenceOf(model)?.cases ?? [];
  const plain = cases.filter((testCase) => isPlain(model, testCase));

  test.describe(model.info.label, () => {
    test("shows the library's outputs at its defaults, in SI, in IP and back in SI", async ({ page }) => {
      const errors = errorsOf(page);
      const row = defaultRowOf(model);
      await open(page, model);
      for (const units of ["SI", "IP", "SI"] as const) {
        await useUnits(page, units);
        await expectRow(page, model, row, units);
      }
      expect(errors).toEqual([]);
    });

    for (const testCase of cases) {
      test(`shows the library's outputs for ${testCase.name}`, async ({ page }) => {
        const errors = errorsOf(page);
        await open(page, model);
        await enter(page, model, testCase);
        await expectRow(page, model, rowOf(model, testCase), testCase.units);
        expect(errors).toEqual([]);
      });
    }

    if (plain.length >= 2) {
      test("updates the row as each case is typed over the last, without a reload", async ({ page }) => {
        const errors = errorsOf(page);
        await open(page, model);
        for (const testCase of plain) {
          await enter(page, model, testCase);
          await expectRow(page, model, rowOf(model, testCase), "SI");
        }
        expect(errors).toEqual([]);
      });
    }

    if (standardOf(model) !== undefined && plain.length >= 3) {
      test("Compare shows each slot's own outputs, and a change to Input 1 leaves Input 2's", async ({ page }) => {
        const [first, second, third] = plain;
        const errors = errorsOf(page);
        await open(page, model);
        await page.getByRole("switch", { name: "Compare", exact: true }).click();
        await enter(page, model, first, 1);
        await enter(page, model, second, 2);
        await expectRow(page, model, rowOf(model, first), "SI", 1);
        await expectRow(page, model, rowOf(model, second), "SI", 2);
        await enter(page, model, third, 1);
        await expectRow(page, model, rowOf(model, third), "SI", 1);
        await expectRow(page, model, rowOf(model, second), "SI", 2);
        expect(errors).toEqual([]);
      });
    }
  });
}
