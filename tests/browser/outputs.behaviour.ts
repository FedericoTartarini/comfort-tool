import { existsSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { airSpeedMode, clothingMode, humidityMode, temperatureMode } from "../../src/core/entryModes";
import { choiceLabelOf, declaredQuantitiesOf, optionsOf, standardOf, type ModelDeclaration } from "../../src/core/modelDeclaration";
import { quantities, type Quantity } from "../../src/core/quantities";
import { registeredModels } from "../../src/models";
import { exploreSegmentsOf, routeSegmentsOf } from "../../src/routes/routeModels";
import { copy } from "../../src/text/copy";

/**
 * The outputs the Result table shows, against pythermalcomfort's (ADR-0002 decision 100). Each registered model with
 * a file in `tests/browser/reference/` gets the same tests: every case typed into a fresh page shows pythermalcomfort's
 * outputs at the precision shown; the cases typed one after another into one page each update the row; the row reads
 * the same when the units switch to IP and back; and, on a Standard page, Compare shows each slot's own outputs. A
 * registered model with no file is listed as a `fixme` test, so the report names every model still missing one.
 * `scripts/reference/generate.py` fills each case's `expected` from pythermalcomfort; the cases themselves are written
 * by hand.
 */

const REFERENCE_FOLDER = "tests/browser/reference";

/** A value as pythermalcomfort returns it: a number, a label, or null where it gives none. */
type Expected = number | string | boolean | null;

interface ReferenceCase {
  readonly name: string;
  readonly units: "SI" | "IP";
  /** What is typed into each box, keyed by quantity, in the case's units and in the order typed. */
  readonly inputs: Readonly<Record<string, number>>;
  /** A value typed that the box holds at another, the one `inputs` names: a value past the box's range. */
  readonly typed?: Readonly<Record<string, number>>;
  readonly options?: Readonly<Record<string, boolean | string>>;
  readonly expected: Readonly<Record<string, Expected>>;
  /** A cell the page writes otherwise than `expected` would, keyed by quantity, with the reason under `why`. */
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

/** `value`, in SI, in the unit the page shows `quantity` in under `units`. */
function inUnits(value: number, quantity: Quantity, units: ReferenceCase["units"]): number {
  if (units === "SI") {
    return value;
  }
  switch (quantity.kind) {
    case "temperature":
      return (value * 9) / 5 + 32;
    case "temperatureDifference":
      return (value * 9) / 5;
    case "thermalSensation":
    case "percentage":
      return value;
    default:
      throw new Error(`teach this test how ${quantity.label}, a ${quantity.kind}, shows in IP`);
  }
}

/** Where the row's cells differ from what the case expects, one line each; empty when they agree. */
async function mismatchesOf(page: Page, model: ModelDeclaration, testCase: ReferenceCase, units: ReferenceCase["units"], row: number) {
  const cells = await resultsCard(page).getByRole("row").nth(row).getByRole("cell").allInnerTexts();
  const shown = cells.slice(1).map((text) => text.trim());
  if (shown.length !== model.table.length) {
    return [`the row has ${shown.length} value cells, the model declares ${model.table.length}`];
  }
  const mismatches: string[] = [];
  model.table.forEach((quantity, index) => {
    const text = shown[index];
    const override = testCase.shown?.[quantity.key];
    const expected = testCase.expected[quantity.key];
    if (override !== undefined) {
      if (text !== override) {
        mismatches.push(`${quantity.label}: shows "${text}", the case says "${override}"`);
      }
    } else if (expected === null || expected === undefined) {
      if (text !== copy.notAvailable) {
        mismatches.push(`${quantity.label}: shows "${text}", pythermalcomfort gives no value`);
      }
    } else if (quantity.kind === "flag") {
      const word = expected ? copy.yes : copy.no;
      if (text !== word) {
        mismatches.push(`${quantity.label}: shows "${text}", pythermalcomfort gives ${String(expected)}`);
      }
    } else if (typeof expected === "string") {
      if (text !== expected) {
        mismatches.push(`${quantity.label}: shows "${text}", pythermalcomfort gives "${expected}"`);
      }
    } else {
      const match = /^-?\d+(?:\.(\d+))?/.exec(text.replace("−", "-"));
      if (!match) {
        mismatches.push(`${quantity.label}: shows "${text}", no number; pythermalcomfort gives ${expected}`);
        return;
      }
      const decimals = match[1]?.length ?? 0;
      const reference = inUnits(expected as number, quantity, units);
      // Half a unit in the last digit shown, and a hair more for the floating-point difference between the two
      // libraries at a value that sits on a rounding boundary.
      if (Math.abs(Number(match[0]) - reference) > 0.5 * 10 ** -decimals + 1e-9) {
        mismatches.push(`${quantity.label}: shows ${match[0]}, pythermalcomfort gives ${reference}`);
      }
    }
  });
  return mismatches;
}

async function expectRow(page: Page, model: ModelDeclaration, testCase: ReferenceCase, units = testCase.units, row = 1) {
  await expect
    .poll(() => mismatchesOf(page, model, testCase, units, row), { message: `row ${row} shows ${testCase.name}` })
    .toEqual([]);
}

/** A case typed in SI into the boxes the page opens with, so several can follow one another on one page. */
function isPlain(model: ModelDeclaration, testCase: ReferenceCase): boolean {
  const opening = new Set(declaredQuantitiesOf(model).map((declared) => declared.quantity.key));
  return testCase.units === "SI" && !testCase.typed && Object.keys(testCase.inputs).every((key) => opening.has(key));
}

/** A plain case whose options are the model's defaults, which Compare's inputs can each hold. */
function isComparable(model: ModelDeclaration, testCase: ReferenceCase): boolean {
  return (
    isPlain(model, testCase) &&
    Object.entries(testCase.options ?? {}).every(([key, value]) => optionsOf(model).find((option) => option.key === key)?.default === value)
  );
}

for (const model of registeredModels) {
  const reference = referenceOf(model);

  test.describe(model.info.label, () => {
    if (!reference) {
      test.fixme(`has no reference file, ${REFERENCE_FOLDER}/${model.info.name}.json`, () => {});
      return;
    }

    for (const testCase of reference.cases) {
      test(`shows pythermalcomfort's outputs for ${testCase.name}`, async ({ page }) => {
        const errors = errorsOf(page);
        await open(page, model);
        await enter(page, model, testCase);
        await expectRow(page, model, testCase);
        expect(errors).toEqual([]);
      });
    }

    const plain = reference.cases.filter((testCase) => isPlain(model, testCase));

    test("updates the row as each case is typed over the last, without a reload", async ({ page }) => {
      test.skip(plain.length < 2, "needs two plain cases");
      const errors = errorsOf(page);
      await open(page, model);
      for (const testCase of plain) {
        await enter(page, model, testCase);
        await expectRow(page, model, testCase);
      }
      expect(errors).toEqual([]);
    });

    test("shows the same outputs in IP and back in SI", async ({ page }) => {
      test.skip(plain.length < 1, "needs a plain case");
      const errors = errorsOf(page);
      const [first] = plain;
      await open(page, model);
      await enter(page, model, first);
      await expectRow(page, model, first);
      await useUnits(page, "IP");
      await expectRow(page, model, first, "IP");
      await useUnits(page, "SI");
      await expectRow(page, model, first, "SI");
      expect(errors).toEqual([]);
    });

    if (standardOf(model) !== undefined) {
      const comparable = reference.cases.filter((testCase) => isComparable(model, testCase));

      test("Compare shows each slot's own outputs, and a change to Input 1 leaves Input 2's", async ({ page }) => {
        test.skip(comparable.length < 3, "needs three comparable cases");
        const [first, second, third] = comparable;
        const errors = errorsOf(page);
        await open(page, model);
        await page.getByRole("switch", { name: "Compare", exact: true }).click();
        await enter(page, model, first, 1);
        await enter(page, model, second, 2);
        await expectRow(page, model, first, "SI", 1);
        await expectRow(page, model, second, "SI", 2);
        await enter(page, model, third, 1);
        await expectRow(page, model, third, "SI", 1);
        await expectRow(page, model, second, "SI", 2);
        expect(errors).toEqual([]);
      });
    }
  });
}
