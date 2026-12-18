import { describe, expect, it } from "vitest";
import { Sports, Standard } from "jsthermalcomfort";
import { registeredModels } from "$lib/models";
import { heatIndexRothfusz } from "$lib/models/heatIndexRothfusz";
import { phs } from "$lib/models/phs";
import { pmvPpdAshrae } from "$lib/models/pmvPpdAshrae";
import { pmvPpdIso } from "$lib/models/pmvPpdIso";
import { violationRows, violationSentence } from "./applicability";
import { addEdge, bandListOf, bandListUpTo } from "./bands";
import { declaredChoice, enteredSlotFor } from "./declarationTestSlots";
import { airSpeedMode, clothingMode, humidityMode, temperatureMode } from "./entryModes";
import { inputSummary, type DrawnRun } from "./inputSummary";
import { classifierOf, declaredQuantitiesOf, optionsOf, type ChoiceOption, type ModelDeclaration } from "./modelDeclaration";
import { runOn } from "./modelRun";
import { formatNumber } from "./numberFormat";
import { copy } from "$lib/text/copy";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities, quantityFor, type Quantity } from "./quantities";
import { panelQuantities, defaultSlot, withEntryModes, withHumidityMode, withOption, type Slot } from "./slot";
import { slotLabels } from "./slotAppearance";
import { standardEntryFor } from "./standard";
import { scanWithoutClassifierTestModel } from "./scanWithoutClassifierTestModel";
import { displayUnitFor, labelWithUnit } from "./units";
import { unitSystem, type UnitSystem } from "./unitSystem";
import type { SlotPosition } from "./writtenSession";

const q = quantities;
const si = unitSystem.si;

/** `slot` drawn unnamed, at `atmosphericPressure`, its run breaking nothing. */
function runOf(slot: Slot, atmosphericPressure = DEFAULT_ATMOSPHERIC_PRESSURE): DrawnRun {
  return { slot, atmosphericPressure, violations: [] };
}

/** `slot` drawn unnamed at the default atmospheric pressure, with the violation rows `model`'s run of it reports. */
function reportedRunOf(model: ModelDeclaration, slot: Slot): DrawnRun {
  const outputs = runOn(slot, model, DEFAULT_ATMOSPHERIC_PRESSURE);
  return { ...runOf(slot), violations: violationRows(model, outputs, slot) };
}

/** The lines of a run's broken bounds: the bounds icon's heading, then each bound in its row's sentence. */
function boundLinesOf(run: DrawnRun): string[] {
  return [copy.boundsBrokenHeading, ...run.violations.map((row) => violationSentence(row, si))];
}

/** `slot` drawn as the slot at `position` while the slots are named. */
function namedRunOf(slot: Slot, position: SlotPosition): DrawnRun {
  return { ...runOf(slot), label: slotLabels[position] };
}

/** The summary of `runs` on Standard: no Band list. */
function summaryOf(model: ModelDeclaration, runs: readonly DrawnRun[], system: UnitSystem = si) {
  return inputSummary({ model, runs, unitSystem: system, output: null, bands: null });
}

/** The start of the line that gives `quantity`'s value, as its panel row is labelled. */
function rowOf(quantity: Quantity, system: UnitSystem = si): string {
  return `${labelWithUnit(quantity, displayUnitFor(quantity, system))}: `;
}

function hasRowOf(lines: readonly string[], quantity: Quantity): boolean {
  return lines.some((line) => line.startsWith(rowOf(quantity)));
}

const [ashraeOption] = optionsOf(pmvPpdAshrae);
const LOWER_ATMOSPHERIC_PRESSURE = 90_000;
/** The default and the lower atmospheric pressure as a row shows them, in kPa. */
const DEFAULT_ATMOSPHERIC_PRESSURE_SHOWN = "101.33";
const LOWER_ATMOSPHERIC_PRESSURE_SHOWN = "90";

describe("inputSummary", () => {
  it("of one run on a model's defaults lists the model, its standard, the panel's rows, its options and the atmospheric pressure, with no slot heading", () => {
    const summary = summaryOf(pmvPpdAshrae, [runOf(defaultSlot(pmvPpdAshrae))]);
    expect(summary).toEqual([
      [copy.summaryModel(pmvPpdAshrae.info.label, standardEntryFor(Standard.ashrae_55_2023).label)],
      [
        ...declaredQuantitiesOf(pmvPpdAshrae).map(({ quantity, value }) => `${rowOf(quantity)}${formatNumber(value)}`),
        `${ashraeOption.label}: ${copy.no}`,
        `${rowOf(q.p_atm)}${DEFAULT_ATMOSPHERIC_PRESSURE_SHOWN}`,
      ],
    ]);
  });

  it("lists, for every registered model on its defaults, one row per quantity the panel lists and one line per declared option", () => {
    for (const model of registeredModels) {
      const slot = defaultSlot(model);
      const [, lines] = summaryOf(model, [runOf(slot)]);
      const rows = panelQuantities(model, slot);
      expect(lines, model.info.label).toHaveLength(rows.length + optionsOf(model).length + 1);
      rows.forEach((quantity, index) => expect(lines[index]).toMatch(new RegExp(`^${escaped(rowOf(quantity))}-?\\d`)));
      optionsOf(model).forEach((option, index) => expect(lines[rows.length + index]).toMatch(new RegExp(`^${escaped(option.label)}: \\S`)));
    }
  });

  it("names a choice with the value each run holds, as it names a switch", () => {
    const posture = declaredChoice(phs);
    const standing = defaultSlot(phs);
    const sitting = withOption(standing, posture, "sitting");
    const [, first, second] = summaryOf(phs, [runOf(standing), runOf(sitting)]);
    expect(first).toContain("Posture: standing");
    expect(second).toContain("Posture: sitting");
  });

  it("names a choice read off a library object by its value's label, as its Input panel button shows it", () => {
    const sport: ChoiceOption<keyof typeof Sports> = { kind: "choice", key: "sport", label: "Sport", default: "AUSTRALIAN_FOOTBALL", values: Sports };
    const model: ModelDeclaration = { ...phs, inputs: [...declaredQuantitiesOf(phs), { option: sport }] };
    const [, run] = summaryOf(model, [runOf(defaultSlot(model))]);
    expect(run).toContain("Sport: Australian football");
  });

  it("gives a model with no standard its label alone", () => {
    const [chart] = summaryOf(heatIndexRothfusz, [runOf(defaultSlot(heatIndexRothfusz))]);
    expect(chart).toEqual([heatIndexRothfusz.info.label]);
  });

  it("gives three named runs three groups in slot order, each headed by its slot's label", () => {
    const runs = ([0, 1, 2] as const).map((position) => namedRunOf(defaultSlot(pmvPpdIso), position));
    const [, ...slots] = summaryOf(pmvPpdIso, runs);
    expect(slots.map((lines) => lines[0])).toEqual(["Input 1", "Input 2", "Input 3"]);
  });

  it("heads each run by its label when the runs are named, whatever their count", () => {
    for (const positions of [[0], [1], [0, 2]] as const) {
      const [, ...slots] = summaryOf(pmvPpdIso, positions.map((position) => namedRunOf(defaultSlot(pmvPpdIso), position)));
      expect(slots.map((lines) => lines[0])).toEqual(positions.map((position) => slotLabels[position]));
    }
  });

  it("heads no run when the runs are unnamed, whatever their count", () => {
    const [{ quantity, value }] = declaredQuantitiesOf(pmvPpdIso);
    for (const count of [1, 2, 3]) {
      const runs = Array.from({ length: count }, () => runOf(defaultSlot(pmvPpdIso)));
      const [, ...slots] = summaryOf(pmvPpdIso, runs);
      expect(slots.map((lines) => lines[0]), `${count} drawn`).toEqual(runs.map(() => `${rowOf(quantity)}${formatNumber(value)}`));
    }
  });

  it("lists each entry group's second mode under that mode's quantities and not the first mode's", () => {
    const second = { temperature: { mode: temperatureMode.operative }, airSpeed: { mode: airSpeedMode.relativeAirSpeed }, clothing: { mode: clothingMode.dynamicClothingInsulation } };
    const [, lines] = summaryOf(pmvPpdAshrae, [runOf(withEntryModes(defaultSlot(pmvPpdAshrae), second, pmvPpdAshrae))]);
    for (const quantity of [q.operative_tmp, q.vr, q.clo_dynamic]) {
      expect(hasRowOf(lines, quantity), quantity.key).toBe(true);
    }
    for (const quantity of [q.tdb, q.tr, q.v, q.clo]) {
      expect(hasRowOf(lines, quantity), quantity.key).toBe(false);
    }
  });

  it("lists each humidity entry under its own quantity alone", () => {
    const modes = Object.values(humidityMode);
    for (const mode of modes) {
      const slot = withHumidityMode(defaultSlot(pmvPpdIso), mode, DEFAULT_ATMOSPHERIC_PRESSURE);
      const [, lines] = summaryOf(pmvPpdIso, [runOf(slot)]);
      for (const other of modes) {
        expect(hasRowOf(lines, other.quantity), `${mode.quantity.key} lists ${other.quantity.key}`).toBe(other === mode);
      }
    }
  });

  it("writes IP's values and units in IP, and a value of more than two decimals at two", () => {
    const slot = enteredSlotFor(pmvPpdIso, { tdb: 25.123, v: 0.123456 });
    const [, ip] = summaryOf(pmvPpdIso, [runOf(slot)], unitSystem.ip);
    expect(ip).toContain(`${q.tdb.label} (°F): 77.22`);
    expect(ip).toContain(`${q.v.label} (fpm): 24.3`);
    const [, metric] = summaryOf(pmvPpdIso, [runOf(slot)]);
    expect(metric).toContain(`${q.tdb.label} (°C): 25.12`);
    expect(metric).toContain(`${q.v.label} (m/s): 0.12`);
  });

  it("lists each run's own option and its own atmospheric pressure", () => {
    const off = defaultSlot(pmvPpdAshrae);
    const on = withOption(off, ashraeOption, true);
    const [, first, second] = summaryOf(pmvPpdAshrae, [runOf(off), runOf(on, LOWER_ATMOSPHERIC_PRESSURE)]);
    expect(first).toContain(`${ashraeOption.label}: ${copy.no}`);
    expect(second).toContain(`${ashraeOption.label}: ${copy.yes}`);
    expect(first).toContain(`${rowOf(q.p_atm)}${DEFAULT_ATMOSPHERIC_PRESSURE_SHOWN}`);
    expect(second).toContain(`${rowOf(q.p_atm)}${LOWER_ATMOSPHERIC_PRESSURE_SHOWN}`);
  });

  it("writes the bounds a run broke after its values, under the icon's heading, one line a bound", () => {
    const run = reportedRunOf(pmvPpdAshrae, enteredSlotFor(pmvPpdAshrae, { v: 0.9 }));
    const [, lines] = summaryOf(pmvPpdAshrae, [run]);
    const [, unbroken] = summaryOf(pmvPpdAshrae, [runOf(run.slot)]);
    expect(lines).toEqual([...unbroken, copy.boundsBrokenHeading, "Relative air speed must be ≤ 0.64 m/s"]);
  });

  it("writes a line for each bound a run broke", () => {
    const run = reportedRunOf(pmvPpdIso, enteredSlotFor(pmvPpdIso, { tdb: 30, tr: 40, met: 2, clo: 1, v: 1.5 }));
    expect(run.violations.length).toBeGreaterThan(1);
    const [, lines] = summaryOf(pmvPpdIso, [run]);
    expect(lines.slice(-boundLinesOf(run).length)).toEqual(boundLinesOf(run));
  });

  it("writes no bounds for a run that broke none", () => {
    const run = reportedRunOf(pmvPpdIso, defaultSlot(pmvPpdIso));
    expect(run.violations).toEqual([]);
    const [, lines] = summaryOf(pmvPpdIso, [run]);
    expect(lines).not.toContain(copy.boundsBrokenHeading);
    expect(lines[lines.length - 1]).toBe(`${rowOf(q.p_atm)}${DEFAULT_ATMOSPHERIC_PRESSURE_SHOWN}`);
  });

  it("writes, under Compare, each run's own bounds after its own values", () => {
    const unbrokenSlot = defaultSlot(pmvPpdIso);
    const runs = [
      { ...reportedRunOf(pmvPpdIso, unbrokenSlot), label: slotLabels[0] },
      { ...reportedRunOf(pmvPpdIso, enteredSlotFor(pmvPpdIso, { tdb: 30, tr: 40, met: 2, clo: 1 })), label: slotLabels[1] },
      { ...reportedRunOf(pmvPpdIso, enteredSlotFor(pmvPpdIso, { v: 1.5 })), label: slotLabels[2] },
    ];
    const [, first, second, third] = summaryOf(pmvPpdIso, runs);
    const [, unbroken] = summaryOf(pmvPpdIso, [namedRunOf(unbrokenSlot, 0)]);
    expect(first).toEqual(unbroken);
    expect(second.slice(-boundLinesOf(runs[1]).length)).toEqual(boundLinesOf(runs[1]));
    expect(third.slice(-boundLinesOf(runs[2]).length)).toEqual(boundLinesOf(runs[2]));
    expect(boundLinesOf(runs[1])).not.toEqual(boundLinesOf(runs[2]));
  });

  it("ends, given a Band list, with the scanned output's label and every Edge in order", () => {
    const scanned = pmvPpdIso.scan.outputs[0];
    const bands = bandListOf(classifierOf(pmvPpdIso.info, scanned.bands));
    const summary = inputSummary({ model: pmvPpdIso, runs: [runOf(defaultSlot(pmvPpdIso))], unitSystem: si, output: scanned.output, bands });
    const last = summary[summary.length - 1];
    expect(last).toHaveLength(1);
    expect(last[0]).toContain(labelWithUnit(scanned.output, displayUnitFor(scanned.output, si)));
    expect(last[0]).toContain(bands.edges.map((edge) => formatNumber(edge)).join(", "));
    expect(summaryOf(pmvPpdIso, [runOf(defaultSlot(pmvPpdIso))]).flat().some((line) => line.includes(rowOf(scanned.output)))).toBe(false);
  });

  it("ends, for a scan without a classified output, with the one default band's Edge, and with every Edge once one is added", () => {
    const model = scanWithoutClassifierTestModel;
    const runs = [runOf(defaultSlot(model))];
    const withoutBands = inputSummary({ model, runs, unitSystem: si, output: null, bands: null });
    const defaultBands = bandListUpTo(35);
    const output = quantities.hi;

    const withEdges = (line: string) => [...withoutBands, [line]];

    expect(inputSummary({ model, runs, unitSystem: si, output, bands: defaultBands })).toEqual(withEdges("Band edges, Heat index (°C): 35"));
    const split = addEdge(defaultBands, 0, defaultBands);
    expect(inputSummary({ model, runs, unitSystem: si, output, bands: split })).toEqual(withEdges("Band edges, Heat index (°C): 34, 35"));
  });

  it("ends, given PPD's Band list, with PPD's label and its Edges, in IP as in SI", () => {
    const runs = [runOf(defaultSlot(pmvPpdAshrae))];
    const output = quantities.ppd;
    const bands = bandListUpTo(10);

    for (const system of [si, unitSystem.ip]) {
      const summary = inputSummary({ model: pmvPpdAshrae, runs, unitSystem: system, output, bands });
      expect(summary[summary.length - 1]).toEqual(["Band edges, PPD (%): 10"]);
    }
  });

  it("holds no outputs of the model", () => {
    for (const model of registeredModels) {
      const slot = defaultSlot(model);
      const lines = summaryOf(model, [runOf(slot)]).flat();
      const entered = panelQuantities(model, slot);
      for (const key of Object.keys(model.info.outputs)) {
        const output = quantityFor(key);
        if (output && !entered.includes(output)) {
          // A value line, not the label alone: the model line "PMV / PPD (…)" starts with PMV's label.
          expect(hasRowOf(lines, output), `${model.info.label} ${key}`).toBe(false);
        }
      }
    }
  });
});

function escaped(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
