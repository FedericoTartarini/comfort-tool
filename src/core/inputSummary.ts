import { copy } from "$lib/text/copy";
import { boundsBrokenLines, type ViolationRow } from "./applicability";
import type { BandList } from "./bands";
import { optionsReader } from "./libraryInputs";
import { choiceLabelOf, optionsOf, standardOf, type ModelDeclaration } from "./modelDeclaration";
import { formatNumber } from "./numberFormat";
import { quantities, type Quantity } from "./quantities";
import { enteredValue, panelQuantities, type Slot } from "./slot";
import { standardEntryFor } from "./standard";
import { displayUnitFor, labelWithUnit } from "./units";
import type { UnitSystem } from "./unitSystem";

/**
 * A slot the chart draws, as it is: the slot as it was entered, the
 * atmospheric pressure it ran at and the violation rows its run reported,
 * with its slot's label where the slot has one.
 */
export interface DrawnRun {
  readonly label?: string;
  readonly slot: Slot;
  readonly atmosphericPressure: number;
  readonly violations: readonly ViolationRow[];
}

/**
 * The Input summary's lines in groups, in the order they stand: the chart's,
 * then one per drawn slot in slot order, then the Edges' where Bands are
 * painted.
 */
export type InputSummary = readonly (readonly string[])[];

/**
 * What the chart of `runs` is computed from, as an Image writes it under its
 * legend (ADR-0002 decision 64, rule 3): the model's label and its standard;
 * then each run's group, headed by its slot's label where the run has one:
 * its rows as the input panel lists them for its slot, its options and its
 * atmospheric pressure, and, where its run broke a bound, the bounds icon's
 * heading and one line per bound in its row's sentence (decision 84, rule
 * 8); then, given the Band list the chart paints, its Edges, on the first
 * output the model's scan lists. No line names an
 * entry mode: a run's rows are those of its own modes, and their quantities
 * say which. It holds no outputs.
 */
export function inputSummary(parts: {
  model: ModelDeclaration;
  runs: readonly DrawnRun[];
  unitSystem: UnitSystem;
  bands: BandList | null;
}): InputSummary {
  const { model, runs, unitSystem, bands } = parts;
  const standard = standardOf(model);
  const modelLine = standard === undefined ? model.info.label : copy.summaryModel(model.info.label, standardEntryFor(standard).label);
  // The open upper end of a model the library does not classify is no number a person set, and is not listed.
  const shownEdges = bands?.edges.filter((edge) => Number.isFinite(edge)) ?? [];
  const edges = model.scan && shownEdges.length > 0 ? [[edgesLine(model.scan.outputs[0].output, shownEdges, unitSystem)]] : [];
  return [[modelLine], ...runs.map((run) => runLines(model, run, unitSystem)), ...edges];
}

function runLines(model: ModelDeclaration, run: DrawnRun, unitSystem: UnitSystem): string[] {
  const { slot, atmosphericPressure, violations } = run;
  const options = optionsReader(slot.options);
  return [
    ...(run.label === undefined ? [] : [run.label]),
    ...panelQuantities(model, slot).map((quantity) =>
      valueLine(quantity, enteredValue(slot, quantity, model, atmosphericPressure), unitSystem),
    ),
    ...optionsOf(model).map((option) =>
      copy.summaryValue(option.label, option.kind === "switch" ? (options(option) ? copy.yes : copy.no) : choiceLabelOf(option, options(option))),
    ),
    valueLine(quantities.p_atm, atmosphericPressure, unitSystem),
    // One line a bound: a line holding them all runs off the single-column Image, which wraps nothing.
    ...boundsBrokenLines(violations, unitSystem),
  ];
}

/** `quantity`'s line as its panel row shows it: the label with the unit, and the SI `value` in that unit. */
function valueLine(quantity: Quantity, value: number | undefined, unitSystem: UnitSystem): string {
  const unit = displayUnitFor(quantity, unitSystem);
  const shown = value === undefined ? copy.notAvailable : formatNumber(unit.fromSi(value));
  return copy.summaryValue(labelWithUnit(quantity, unit), shown);
}

/** A Band list's `edges` in order, in `output`'s display unit, as the Bands table's Edge column reads them. */
function edgesLine(output: Quantity, edges: readonly number[], unitSystem: UnitSystem): string {
  const unit = displayUnitFor(output, unitSystem);
  return copy.summaryEdges(labelWithUnit(output, unit), edges.map((edge) => formatNumber(unit.fromSi(edge))).join(", "));
}
