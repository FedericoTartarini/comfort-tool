/**
 * Documentation's model reference (ADR-0003 rule 4): what one registered
 * model's block lists, derived from its declaration and a unit system as plain
 * data. It names no model and runs none.
 */
import { copy } from "$lib/text/copy";
import { enteredBound, enteredBoundSource, formatBound, type Bound, type BoundSource } from "./applicability";
import { axisRangeFor, choiceLabelOf, optionsOf, type ModelDeclaration, type OptionSpec, type Range } from "./modelDeclaration";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantityFor, type Quantity } from "./quantities";
import { bandLabelOf } from "./resultCell";
import { defaultSlot, enteredValue, panelQuantities, type Slot } from "./slot";
import { displayUnitFor, numberInUnit, numberWithUnit, valueWithUnit, type DisplayUnit } from "./units";
import type { UnitSystem } from "./unitSystem";

/**
 * The bar of one input's range: the numbers under its two ends, in the display
 * unit, and where the default stands between them, 0 at `from` and 1 at `to`.
 * It spans the input's bound, or, for an input with no bound, the axis range
 * its model declares for it.
 */
export interface ReferenceBar {
  /** `undefined`, as `to` is, at an open end the model declares no axis range to number. */
  readonly from: string | undefined;
  readonly to: string | undefined;
  readonly defaultAt: number;
  /** The end a bound with one end leaves open, where the bar fades out. */
  readonly open?: "min" | "max";
}

/** One input of a block: a quantity the declaration lists, as the Input panel first shows it. */
export interface ReferenceInput {
  readonly quantity: Quantity;
  /** The value a slot starts from, with its unit. */
  readonly default: string;
  /** The bound a typed value is held to, with its unit; `undefined` where it has none. */
  readonly bound: string | undefined;
  /** Who sets that bound. */
  readonly setBy: BoundSource;
  /** `undefined` for an input with no bound whose model declares no axis range for it. */
  readonly bar: ReferenceBar | undefined;
}

/** One option of a block: its label, and its default as its control shows it. */
export interface ReferenceOption {
  readonly label: string;
  readonly default: string;
}

/**
 * One output of a block, one the model info publishes: its name, its unit and,
 * where the info gives it a classifier, its bands' labels as a Band badge
 * reads them (`bandLabelOf`). An output the
 * quantities table has no row for is named by its library key and keeps the
 * info's unit in either unit system, as the app holds no label or unit for it.
 */
export interface ReferenceOutput {
  readonly name: string;
  /** The unit's symbol; empty for an output with none. */
  readonly unit: string;
  /** Empty for an output without a classifier. */
  readonly bands: readonly string[];
}

/** One model's block of the model reference. */
export interface ModelReference {
  /** The model name, the block's id and so its address's fragment. */
  readonly id: string;
  readonly label: string;
  /** The model in pythermalcomfort's documentation ({@link pythermalcomfortAddressOf}). */
  readonly address: string;
  readonly inputs: readonly ReferenceInput[];
  readonly options: readonly ReferenceOption[];
  readonly outputs: readonly ReferenceOutput[];
}

/** `model`'s block of the model reference, its numbers in `system`. */
export function modelReferenceOf(model: ModelDeclaration, system: UnitSystem): ModelReference {
  const slot = defaultSlot(model);
  return {
    id: model.info.name,
    label: model.info.label,
    address: pythermalcomfortAddressOf(model.info.name),
    inputs: panelQuantities(model, slot).map((quantity) => inputRow(model, slot, quantity, system)),
    options: optionsOf(model).map((option) => ({ label: option.label, default: defaultTextOf(option) })),
    outputs: Object.entries(model.info.outputs).map(([key, field]) => {
      const quantity = quantityFor(key);
      return {
        name: quantity?.label ?? key,
        unit: quantity ? displayUnitFor(quantity, system).symbol : (field.unit ?? ""),
        bands: (field.classifier?.labels ?? []).map((label, _, labels) => bandLabelOf(labels, label)),
      };
    }),
  };
}

/**
 * The address of the model named `name` in pythermalcomfort's documentation:
 * its models page at the anchor Sphinx gives the function `name` of the module
 * `name`. The one rule for every model; no model has an entry of its own
 * (ADR-0003 rule 3).
 */
function pythermalcomfortAddressOf(name: string): string {
  return `${copy.pythermalcomfortModelsAddress}#pythermalcomfort.models.${name}.${name}`;
}

/** The row of `quantity`, entered in `slot` under `model`, at the atmospheric pressure a session starts on. */
function inputRow(model: ModelDeclaration, slot: Slot, quantity: Quantity, system: UnitSystem): ReferenceInput {
  const unit = displayUnitFor(quantity, system);
  const value = enteredValue(slot, quantity, model, DEFAULT_ATMOSPHERIC_PRESSURE) ?? Number.NaN;
  const bound = enteredBound(model, quantity, slot, DEFAULT_ATMOSPHERIC_PRESSURE);
  return {
    quantity,
    default: numberWithUnit(value, unit),
    bound: bound && valueWithUnit(formatBound(bound, quantity, system), unit),
    setBy: enteredBoundSource(model, quantity, slot, DEFAULT_ATMOSPHERIC_PRESSURE),
    bar: barOf(value, bound, axisRangeFor(model, quantity), unit),
  };
}

/**
 * The bar of an input that starts at `value`, all in SI: over `bound`, else
 * over `axis`, the model's axis range for it. The bar is open at the end a
 * bound lacks, which is the axis range's; without one it is drawn as far past
 * the default as the default is from the bound's own end, and has no number.
 */
function barOf(value: number, bound: Bound | undefined, axis: Range | undefined, unit: DisplayUnit): ReferenceBar | undefined {
  const { min: lower, max: upper } = bound ?? {};
  const min = lower ?? axis?.min ?? (upper === undefined ? undefined : 2 * value - upper);
  const max = upper ?? axis?.max ?? (lower === undefined ? undefined : 2 * value - lower);
  if (min === undefined || max === undefined) {
    return undefined;
  }
  const open = lower === undefined && upper !== undefined ? "min" : upper === undefined && lower !== undefined ? "max" : undefined;
  const from = numberInUnit(min, unit);
  const to = numberInUnit(max, unit);
  return {
    from: open === "min" ? axis && copy.rangeOpenBelow(from) : from,
    to: open === "max" ? axis && copy.rangeOpenAbove(to) : to,
    // A default on the one end of its bound, with no axis range, leaves no span: it stands on that end.
    defaultAt: max === min ? (open === "min" ? 1 : 0) : Math.min(1, Math.max(0, (value - min) / (max - min))),
    open,
  };
}

/** `option`'s default as its control shows it: a switch's state, or a choice's value as its list labels it. */
function defaultTextOf(option: OptionSpec): string {
  if (option.kind === "switch") {
    return option.default ? copy.on : copy.off;
  }
  return choiceLabelOf(option, option.default);
}
