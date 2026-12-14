/**
 * What is inside and outside a model's applicability. Reads `applicability`
 * off a model's `info.inputs` for the bound an entered quantity must satisfy
 * (the pre-call gate, and the bound shown beside the input; ADR-0002
 * decision 4), intersected with its kind's bound from `kindBounds` when the
 * model takes the quantity (decision 46); `axisRangeFor` reads the same
 * applicability bounds only as an axis range's fallback (decision 5). The
 * rows a completed run still breaks are the library's, read off the outputs'
 * `warnings` (ADR-0002 decision 23) and mapped to quantities here. The gate
 * also says what relative humidity a model is given for an entry it reads as
 * its bound's end ({@link relativeHumidityGivenTo}).
 *
 * A violation is `{ quantity, bounded, role, value, bound }`, and its
 * violation sentence is assembled here from the bounded quantity's label, the
 * bound and the display unit, in the copy dictionary's words.
 */
import type { Bound, InputsInfo, ModelOutputs, ModelWarning } from "jsthermalcomfort";
import { copy } from "$lib/text/copy";
import type { CalculatorInputs, FormCalculator } from "./calculators";
import { temperatureMode, type HumidityMode } from "./entryModes";
import { declaredQuantitiesOf, type ModelDeclaration } from "./modelDeclaration";
import { formatBoundEnd, isShownBeyond } from "./numberFormat";
import { kindBounds, quantities, quantityFor, type Quantity } from "./quantities";
import {
  dryBulbTemperatureOf,
  isHumidityQuantity,
  relativeHumidityOf,
  requireHumidity,
  valueEntryGroups,
  withEnteredValues,
  type EntryCorrection,
  type Slot,
  type ValueEntryModes,
} from "./slot";
import { displayUnitFor, unconvertedUnitFor, valueWithUnit, type DisplayUnit } from "./units";
import { unitSystem, type UnitSystem } from "./unitSystem";
import type { SlotPosition } from "./writtenSession";

export type { Bound };

const q = quantities;

/** A bound a value broke: the quantity whose row it is shown on, the value, and the bound. */
export interface BrokenBound {
  readonly quantity: Quantity;
  readonly value: number;
  readonly bound: Bound;
}

/** One entered value the pre-call gate stops, with the bound it was tested against. */
export type OutOfRangeRow = BrokenBound;

/**
 * One applicability row a value broke, and where it appeared in the model's
 * evaluation. `quantity` is the row it is reported on; `bounded` is the
 * quantity the bound and value belong to, which the sentence names. The two
 * differ for `vr` under air speed entry, reported on the entered `v`
 * (ADR-0002 decision 4).
 */
export interface ViolationRow extends BrokenBound {
  readonly bounded: Quantity;
  readonly role: "input" | "derived" | "output";
  /**
   * The library row's unit, where it is not the one `bounded` is held in:
   * `value` and `bound` are in it, and the sentence prints them in it,
   * unconverted (ADR-0002 decision 93 rule 11). Absent for a row in the held
   * unit, shown in the session's unit system.
   */
  readonly unconvertedUnit?: DisplayUnit;
}

/**
 * The applicability bound of the numeric input of `inputs` for `quantity`,
 * reconciled by key through `quantityFor` (ADR-0002 decision 2). A switch, a
 * choice or an instance carries no bound.
 */
function boundFor(inputs: InputsInfo | undefined, quantity: Quantity): Bound | undefined {
  if (!inputs) {
    return undefined;
  }
  for (const [key, field] of Object.entries(inputs)) {
    if (field.kind === "numeric" && quantityFor(key) === quantity) {
      return field.applicability;
    }
  }
  return undefined;
}

/**
 * Whether `value` of `quantity` is outside `bound` as its row shows both: the
 * number formatter's comparison, in the quantity's SI display unit (ADR-0002
 * decision 56). A difference no row shows, 1.8751 clo under a maximum of
 * 1.875, is not outside.
 */
function breaksBound(quantity: Quantity, bound: Bound, value: number, judgedIn: DisplayUnit = gateUnitFor(quantity)): boolean {
  return isShownBeyond(value, bound, judgedIn);
}

/**
 * The unit the gate judges a value of `quantity` in, whatever the session
 * shows: g/kg for the humidity ratio, not kg/kg. The bound's text asks the
 * same unit, so an end it writes is one the gate accepts.
 */
function gateUnitFor(quantity: Quantity): DisplayUnit {
  return displayUnitFor(quantity, unitSystem.si);
}

/** The bound between `min` and `max`, keeping only an end that is a finite number. */
function boundOf(min: number | undefined, max: number | undefined): Bound {
  const bound: { min?: number; max?: number } = {};
  if (min !== undefined && Number.isFinite(min)) {
    bound.min = min;
  }
  if (max !== undefined && Number.isFinite(max)) {
    bound.max = max;
  }
  return bound;
}

/** The narrowest bound that satisfies every bound in `bounds`, or `undefined` for none. */
function intersect(bounds: readonly [Bound, ...Bound[]]): Bound;
function intersect(bounds: readonly Bound[]): Bound | undefined;
function intersect(bounds: readonly Bound[]): Bound | undefined {
  if (bounds.length === 0) {
    return undefined;
  }
  const mins = bounds.map((bound) => bound.min).filter((min): min is number => min !== undefined);
  const maxes = bounds.map((bound) => bound.max).filter((max): max is number => max !== undefined);
  return boundOf(mins.length > 0 ? Math.max(...mins) : undefined, maxes.length > 0 ? Math.min(...maxes) : undefined);
}

/**
 * Every bound `model` puts on `quantity`: its applicability row, and, when the
 * model takes the quantity, the bound of the quantity's kind (ADR-0002
 * decision 46). The two hold at once, so a caller intersects them.
 */
function everyBoundFor(model: ModelDeclaration, quantity: Quantity): Bound[] {
  const takes = declaredQuantitiesOf(model).some((input) => input.quantity === quantity);
  return [boundFor(model.info.inputs, quantity), takes ? kindBounds[quantity.kind] : undefined].filter(
    (bound): bound is Bound => bound !== undefined,
  );
}

/**
 * `bound` converted into the quantity a person entered, each end by `convert`:
 * the one rule by which an entry is held to a bound on what it is turned into
 * (ADR-0002 decision 46), the humidity entry's. An end `convert` has no
 * finite value for is dropped. `undefined` where neither end is left, and where the converted
 * ends come out inverted: the entry then has no bound.
 */
function convertedBound(bound: Bound, convert: (end: number) => number): Bound | undefined {
  const converted = boundOf(
    bound.min === undefined ? undefined : convert(bound.min),
    bound.max === undefined ? undefined : convert(bound.max),
  );
  if (isInverted(converted)) {
    return undefined;
  }
  return converted.min === undefined && converted.max === undefined ? undefined : converted;
}

/** Whether no value satisfies `bound`: its lower end is above its upper one. */
function isInverted(bound: Bound): boolean {
  return bound.min !== undefined && bound.max !== undefined && bound.min > bound.max;
}

/**
 * The bound a humidity entry in `mode` must satisfy under `model`: relative
 * humidity's — its kind's 0 to 100, narrowed by any row the model has —
 * converted into the entry's mode by the mode's own `fromRelativeHumidity` at
 * the slot's dry-bulb temperature and the atmospheric pressure (ADR-0002
 * decisions 46 and 49), by {@link convertedBound}. The end the mode has no
 * finite value for is the dew point of 0 %. The library's
 * conversions do not rise with relative humidity everywhere — saturated air's
 * humidity ratio turns negative from 100 °C — so the converted ends come
 * out inverted there, and the entry has no bound at that temperature. The
 * mode says of itself which ends it is bounded at, both or the upper only,
 * and whether its bound reads the atmospheric pressure, in which case it has
 * none while the atmospheric pressure is out of range (decision 53).
 * `undefined` for a model without the humidity entry group.
 */
function humidityEntryBoundFor(model: ModelDeclaration, mode: HumidityMode, slot: Slot, atmosphericPressure: number): Bound | undefined {
  if (mode.readsAtmosphericPressure && isAtmosphericPressureOutOfRange(atmosphericPressure)) {
    return undefined;
  }
  const relativeHumidity = intersect(everyBoundFor(model, q.rh));
  if (!relativeHumidity) {
    return undefined;
  }
  const ends = mode.bounded === "upper" ? boundOf(undefined, relativeHumidity.max) : relativeHumidity;
  const tdb = dryBulbTemperatureOf(slot);
  return convertedBound(ends, (end) => mode.fromRelativeHumidity(end, tdb, atmosphericPressure));
}

/**
 * The relative humidity `model` is given for `slot`: the slot's own
 * ({@link relativeHumidityOf}), or the end of relative humidity's bound where
 * the slot's own lies past that end and the gate reads the humidity entry as
 * within its bound (ADR-0002 decision 56's note of 2026-12-14). The gate
 * judges an entry in its own mode at the precision a row shows, and a cut
 * lands on the converted end itself, so an entry the gate accepts can convert
 * back a little past 100 %: at 25 °C the vapour pressure's bound reads
 * "0 – 3.17 kPa", and 3.17 kPa is 100.02 %. Three library models throw for
 * any relative humidity outside 0 to 100, so the person who types the end the
 * bound's text shows is given the run at that end.
 *
 * An entry the gate reads as beyond its bound is given as it is: a scan runs
 * a supersaturated cell at its true relative humidity above 100 (decision
 * 61). So is an entry with no bound, and one past an end its bound does not
 * have, as below a wet-bulb entry's. The slot keeps what was entered.
 */
export function relativeHumidityGivenTo(model: ModelDeclaration, slot: Slot, atmosphericPressure: number): number {
  const relativeHumidity = relativeHumidityOf(slot, atmosphericPressure);
  const bound = intersect(everyBoundFor(model, q.rh));
  // The library compares exactly, so past an end is read exactly here; whether the entry is within its bound is
  // the gate's verdict below. Nearly every entry and scanned cell is within, and no entry bound is converted for it.
  if (!bound || nearestEnd(relativeHumidity, bound) === relativeHumidity) {
    return relativeHumidity;
  }
  const { mode, value } = requireHumidity(slot);
  const entryBound = humidityEntryBoundFor(model, mode, slot, atmosphericPressure);
  if (!entryBound || breaksBound(mode.quantity, entryBound, value)) {
    return relativeHumidity;
  }
  // Only the ends the entry is held to: an end of the entry's bound is relative humidity's own end, converted.
  const held = boundOf(entryBound.min === undefined ? undefined : bound.min, entryBound.max === undefined ? undefined : bound.max);
  return nearestEnd(relativeHumidity, held);
}

/**
 * The bound an entry of an activity-adjusted group must satisfy under `model`
 * (ADR-0002 decision 93, rule 1): the model's row for the quantity the model
 * takes, `correction.takenByModel`, unconverted, in either entry mode of the
 * group, so no other entry moves it. A run that takes the corrected value past
 * the row is calculated, and its violation is reported on the entered row
 * ({@link violationRows}).
 */
function correctedEntryBoundFor(model: ModelDeclaration, correction: EntryCorrection): Bound | undefined {
  return boundFor(model.info.inputs, correction.takenByModel);
}

/**
 * The bound an input calculator's dialog holds an entry of `quantity` to: the
 * row of the calculator's model info, with the bound of the quantity's kind,
 * as a model's entered quantity is held (ADR-0002 decisions 46 and 75 rule
 * 5); `undefined` for a quantity with neither, as the outdoor temperature.
 */
export function calculatorBound(calculator: FormCalculator, quantity: Quantity): Bound | undefined {
  return intersect([boundFor(calculator.info.inputs, quantity), kindBounds[quantity.kind]].filter((bound): bound is Bound => bound !== undefined));
}

/**
 * The quantities of `inputs` outside {@link calculatorBound}, judged as the
 * gate judges an entry: the dialog's boxes marked out of range, while its
 * outputs are cleared and its Apply disabled (decision 75 rule 5).
 */
export function outOfRangeCalculatorInputs(calculator: FormCalculator, inputs: CalculatorInputs): Quantity[] {
  return [...inputs.values].flatMap(([quantity, value]) => {
    const bound = calculatorBound(calculator, quantity);
    return bound && breaksBound(quantity, bound, value) ? [quantity] : [];
  });
}

/**
 * The bound an entered quantity must satisfy under `model`, given the slot's
 * entry modes. An operative entry stands in for both temperature rows and
 * must satisfy both at once. The humidity entry is held to relative
 * humidity's bound converted into its mode at the slot's dry-bulb
 * temperature and `atmosphericPressure`, so the bound moves with both, at
 * its upper end only in wet-bulb entry, and not at all in humidity-ratio entry
 * while the atmospheric pressure is out of range
 * ({@link humidityEntryBoundFor}); a slot that holds no humidity has no
 * humidity entry to bound. An entry of an activity-adjusted group the model
 * has is held to the model's row for what it takes, `vr` or the dynamic
 * clothing insulation the library calls `clo`, in either entry mode
 * ({@link correctedEntryBoundFor}). In a model without the group an entered
 * `v` or `clo` is held to the model's own row for it.
 */
export function enteredBound(
  model: ModelDeclaration,
  quantity: Quantity,
  slot: Slot,
  atmosphericPressure: number,
): Bound | undefined {
  const { humidity } = slot;
  if (quantity === humidity?.mode.quantity) {
    return humidityEntryBoundFor(model, humidity.mode, slot, atmosphericPressure);
  }
  if (humidity === undefined && isHumidityQuantity(quantity)) {
    return undefined;
  }
  for (const { correction, appliesTo, modes } of valueEntryGroups) {
    if (correction && appliesTo(model) && modes.some((mode) => mode.panel.includes(quantity))) {
      return correctedEntryBoundFor(model, correction);
    }
  }
  return intersect(boundingQuantities(quantity, slot).flatMap((boundingQuantity) => everyBoundFor(model, boundingQuantity)));
}

/** The quantities whose bounds an entry of `quantity` must satisfy, under the slot's entry modes. */
function boundingQuantities(quantity: Quantity, slot: Slot): readonly Quantity[] {
  const { mode } = slot.temperature;
  if (mode !== temperatureMode.separate && mode.panel.includes(quantity)) {
    return temperatureMode.separate.panel;
  }
  return [quantity];
}

/**
 * Entered values outside the bounds {@link enteredBound} gives — the pre-call
 * gate, with the bound each value was tested against. Checks what the user
 * typed, not a derived value: a humidity entry is tested in its own mode,
 * against relative humidity's bound converted into it. It says nothing about
 * a quantity {@link enteredBound} leaves unbounded, as a humidity-ratio entry
 * while the atmospheric pressure is out of range, nor about an end it leaves
 * open, as a wet-bulb entry's lower end. An entered `v` or clothing
 * insulation is tested against the model's row for what the model takes, so
 * a run may still give the model a relative air speed or dynamic clothing
 * insulation past that row at another metabolic rate, which
 * {@link violationRows} reports on the entered row.
 *
 * The bounds are read at `boundsAt`, the slot itself unless given: a bound may be
 * read at another entry, and `core/modelSwitch.ts` asks what the entries
 * break at the values a yes would leave.
 *
 * The one definition of out of range in the app (ADR-0002 decision 32). The
 * input panel's red boxes and the model-switch dialog's rows are both this
 * list, so the two can never disagree about a value.
 */
export function outOfRangeRows(slot: Slot, model: ModelDeclaration, atmosphericPressure: number, boundsAt: Slot = slot): OutOfRangeRow[] {
  const entered: (readonly [Quantity, number])[] = [...slot.values];
  if (slot.humidity) {
    entered.push([slot.humidity.mode.quantity, slot.humidity.value]);
  }
  const rows: OutOfRangeRow[] = [];
  for (const [quantity, value] of entered) {
    const bound = enteredBound(model, quantity, boundsAt, atmosphericPressure);
    if (bound && breaksBound(quantity, bound, value)) {
      rows.push({ quantity, value, bound });
    }
  }
  return rows;
}

/** An out-of-range row of one of the session's slots, the slot named by its position. */
export interface SlotOutOfRangeRow extends OutOfRangeRow {
  readonly position: SlotPosition;
}

/**
 * What the gate says of a value a person would commit (ADR-0002 decision 84,
 * rule 2), and so what a commit of it does: **written**, as it is;
 * **cut**, past its own bound, written as the end it is beyond, the end
 * itself in SI (decision 56); or **refused**, as it would put another value
 * out of range, written not at all, with the rows of what it would break. The
 * other value is never cut. `Row` is a slot's own row, or one naming its slot
 * where the value is the session's.
 */
export type Verdict<Row extends OutOfRangeRow = OutOfRangeRow> =
  | { readonly kind: "written" }
  | { readonly kind: "cut"; readonly value: number; readonly bound: Bound }
  | { readonly kind: "refused"; readonly rows: readonly Row[] };

const writtenAsItIs = { kind: "written" } as const;

/**
 * The {@link Verdict} on `value` past `bound` cut to its end, then checked by
 * `rowsAt` at what would be written: refused for any row there, cut where the
 * end differs from `value`, and written otherwise.
 */
function verdictOf<Row extends OutOfRangeRow>(
  value: number,
  quantity: Quantity,
  bound: Bound | undefined,
  rowsAt: (written: number) => readonly Row[],
): Verdict<Row> {
  const written = bound && breaksBound(quantity, bound, value) ? nearestEnd(value, bound) : value;
  const rows = rowsAt(written);
  if (rows.length > 0) {
    return { kind: "refused", rows };
  }
  return bound && written !== value ? { kind: "cut", value: written, bound } : writtenAsItIs;
}

/**
 * The verdict on entering `value` for `quantity` in `slot` under `model`
 * (ADR-0002 decision 84, rules 2 and 3): its own bound, {@link enteredBound},
 * then every entry of the slot as it would be, by {@link outOfRangeRows}, so
 * a value whose own bound is read at another entry, a humidity entry's at the
 * dry bulb, refuses that entry's move. Judged at decision 56's precision, and
 * without running the model.
 */
export function entryVerdict(
  slot: Slot,
  model: ModelDeclaration,
  atmosphericPressure: number,
  quantity: Quantity,
  value: number,
): Verdict {
  const slotWith = (entered: number) => withEnteredValues(slot, new Map([[quantity, entered]]));
  // No bound is read at the entry it bounds, so the bound at `value` is the bound at the end it cuts to.
  const bound = enteredBound(model, quantity, slotWith(value), atmosphericPressure);
  return verdictOf(value, quantity, bound, (written) => outOfRangeRows(slotWith(written), model, atmosphericPressure));
}

/**
 * The verdict on the atmospheric pressure `value` (ADR-0002 decisions 49 and
 * 84): its kind's bound, then the humidity entry of every slot in `slots`,
 * the session's every held slot, read at it, since that entry's bound alone
 * reads the atmospheric pressure. A refusal's rows name their slot.
 */
export function atmosphericPressureVerdict(
  slots: readonly { readonly position: SlotPosition; readonly slot: Slot }[],
  model: ModelDeclaration,
  value: number,
): Verdict<SlotOutOfRangeRow> {
  return verdictOf(value, q.p_atm, kindBounds[q.p_atm.kind], (written) =>
    slots.flatMap(({ position, slot }) =>
      outOfRangeRows(slot, model, written)
        .filter((row) => row.quantity === slot.humidity?.mode.quantity)
        .map((row) => ({ ...row, position })),
    ),
  );
}

/** The end of `bound` that `value` is beyond; `value` itself when it is beyond neither. */
export function nearestEnd(value: number, bound: Bound): number {
  if (bound.min !== undefined && value < bound.min) {
    return bound.min;
  }
  if (bound.max !== undefined && value > bound.max) {
    return bound.max;
  }
  return value;
}

/**
 * Whether the session's atmospheric pressure breaks its kind's bound. Judged
 * apart from {@link outOfRangeRows}: that list is what a model switch asks
 * about and cuts in the slot, and the atmospheric pressure is neither held in
 * a slot nor dependent on the model (ADR-0002 decision 49).
 * {@link enteredBound} applies a kind's bound only to a quantity the model
 * takes, so it never reaches the atmospheric pressure.
 */
export function isAtmosphericPressureOutOfRange(atmosphericPressure: number): boolean {
  return atmosphericPressureRow(atmosphericPressure) !== undefined;
}

/**
 * The session's atmospheric pressure as a row the gate stops, with its kind's
 * bound, or `undefined` while it is within it ({@link isAtmosphericPressureOutOfRange}).
 */
export function atmosphericPressureRow(atmosphericPressure: number): OutOfRangeRow | undefined {
  const bound = kindBounds[q.p_atm.kind];
  return bound !== undefined && breaksBound(q.p_atm, bound, atmosphericPressure)
    ? { quantity: q.p_atm, value: atmosphericPressure, bound }
    : undefined;
}

/**
 * The applicability rows the library says the call broke: the `range` rows of
 * the outputs' `warnings` (ADR-0002 decision 23). A `notice` row is no bound,
 * and is not read.
 */
export function rangeRowsOf(outputs: ModelOutputs): readonly Extract<ModelWarning, { kind: "range" }>[] {
  return outputs.warnings.filter((warning) => warning.kind === "range");
}

/**
 * The rows a completed run broke, as the library reports them on the outputs'
 * `warnings` (ADR-0002 decision 23) — the app finds no row of its own. Each
 * row's key is reconciled to a quantity through `quantityFor`; a key the table
 * lacks is dropped. A row on what an activity-adjusted group the model has
 * gives it is reported on the group's quantity entered under `modes`, the row
 * the person sees, and stays `bounded` by the corrected quantity
 * ({@link reportedRow}; ADR-0002 decision 84's note of 2026-10-28, rule 2):
 * `vr` on the entered `v` or `vr`, and the dynamic clothing insulation the
 * library calls `clo` on the entered clothing insulation or dynamic clothing
 * insulation. The gate holds an entered `v` or clothing insulation to the
 * row unconverted, so such a row arrives whenever a metabolic rate takes what
 * the model is given past it. A
 * quantity can break several bounds in one role (PMV (ASHRAE 55)'s fixed
 * air-speed row plus its no-control rows): those merge into one row over the
 * narrowest bound, so the person reads one sentence; the individual bounds
 * are not kept. A row is only a value shown outside its bound, as the gate
 * judges an entry. A row the library states in a unit other than the one its
 * quantity is held in keeps that unit, and is judged and printed in it
 * ({@link unconvertedUnitFor}).
 */
export function violationRows(model: ModelDeclaration, outputs: ModelOutputs, modes: ValueEntryModes): ViolationRow[] {
  const rows: ViolationRow[] = [];
  for (const { key, role, value, unit, bound } of rangeRowsOf(outputs)) {
    const keyed = quantityFor(key);
    if (!keyed) {
      continue;
    }
    const { quantity, bounded } = reportedRow(model, keyed, modes);
    const unconvertedUnit = unconvertedUnitFor(bounded, unit);
    // The library judges its bounds exactly, and the app at the precision a row
    // shows (ADR-0002 decision 56): a warning on a value a hair over its bound,
    // which no row shows as outside, is not a row and is dropped silently.
    if (!breaksBound(bounded, bound, value, unconvertedUnit)) {
      continue;
    }
    const index = rows.findIndex((row) => row.quantity === quantity && row.role === role);
    if (index === -1) {
      rows.push({ quantity, bounded, role, value, bound, unconvertedUnit });
    } else {
      // Keeps the first row's `bounded`: a model that takes `vr` reports `vr` rows and no `v` rows, and `clo` rows as dynamic.
      rows[index] = { ...rows[index], bound: intersect([rows[index].bound, bound]) };
    }
  }
  return rows;
}

/**
 * Where the library's row for `keyed` is reported under `modes`, and the
 * quantity its bound and value are of: both `keyed` itself, but for what an
 * activity-adjusted group of the model gives it, reported on the group's
 * entry in `modes` and bounding the corrected quantity, read off the group's
 * {@link EntryCorrection}.
 */
function reportedRow(model: ModelDeclaration, keyed: Quantity, modes: ValueEntryModes): Pick<ViolationRow, "quantity" | "bounded"> {
  for (const group of valueEntryGroups) {
    if (group.correction?.takenByModel === keyed && group.appliesTo(model)) {
      return { quantity: group.modeOf(modes).axis, bounded: group.correction.corrected.axis };
    }
  }
  return { quantity: keyed, bounded: keyed };
}

/**
 * Whether the rows `now` break a bound the rows `before` did not, what a
 * slot's toast is raised for (ADR-0002 decision 84, rule 8). A bound is told
 * apart by the quantity it bounds and its role: not by the row it is
 * reported on, which an entry-mode switch moves, nor by its numbers, as
 * PMV (ASHRAE 55)'s air-speed rule builds its bound per call, so the same
 * bound's ends move with the temperature.
 */
export function breaksNewBound(before: readonly ViolationRow[], now: readonly ViolationRow[]): boolean {
  const isSameBound = (a: ViolationRow, b: ViolationRow) => a.bounded === b.bounded && a.role === b.role;
  return now.some((row) => !before.some((earlier) => isSameBound(row, earlier)));
}

/**
 * `bound` on `quantity` in its display unit under `system`, formatted, without
 * the unit symbol. Each end is written as any number is, nearest: `0 – 1.88`
 * for a maximum of 1.875; where that end typed back would be stopped by the
 * gate, which judges in the quantity's SI display unit, it steps one shown
 * digit inward: `≤ 0.79` inHg for 2700 Pa (`formatBoundEnd`). The end a person
 * reads is accepted (ADR-0002 decision 56).
 */
export function formatBound(bound: Bound, quantity: Quantity, system: UnitSystem): string {
  return formatBoundIn(bound, displayUnitFor(quantity, system), gateUnitFor(quantity));
}

/** {@link formatBound} with the unit it is shown in and the unit the gate judges it in given. */
function formatBoundIn(bound: Bound, unit: DisplayUnit, judgedIn: DisplayUnit): string {
  const min = bound.min !== undefined ? formatBoundEnd(bound.min, "min", unit, judgedIn) : undefined;
  const max = bound.max !== undefined ? formatBoundEnd(bound.max, "max", unit, judgedIn) : undefined;
  if (min !== undefined && max !== undefined) {
    return `${min} – ${max}`;
  }
  return min !== undefined ? `≥ ${min}` : `≤ ${max}`;
}

/**
 * The sentence that `quantity` must be within `bound`, from its label, the
 * bound and its display unit under `system`: what a violation row and an entry
 * out of range both say, so a summary line and its row's bound read alike.
 */
export function boundSentence(quantity: Quantity, bound: Bound, system: UnitSystem): string {
  const unit = displayUnitFor(quantity, system);
  return copy.boundSentence(quantity.label, valueWithUnit(formatBound(bound, quantity, system), unit));
}

/**
 * The sentence a violation row shows the user, of the bounded quantity ({@link boundSentence}); a row in a unit
 * other than the quantity's prints its bound in that unit, whatever `unitSystem`.
 */
export function violationSentence(row: ViolationRow, unitSystem: UnitSystem): string {
  const unit = row.unconvertedUnit;
  if (!unit) {
    return boundSentence(row.bounded, row.bound, unitSystem);
  }
  return copy.boundSentence(row.bounded.label, valueWithUnit(formatBoundIn(row.bound, unit, unit), unit));
}

/**
 * The lines naming the bounds a run broke, a result row's icon's and an Image's Input summary's: the heading, then
 * one sentence a bound; none for a run that broke none.
 */
export function boundsBrokenLines(rows: readonly ViolationRow[], unitSystem: UnitSystem): string[] {
  return rows.length === 0 ? [] : [copy.boundsBrokenHeading, ...rows.map((row) => violationSentence(row, unitSystem))];
}
