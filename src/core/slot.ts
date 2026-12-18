/**
 * What a slot holds; the entry groups held among its values and the rules
 * over them; the functions that read what the person entered, enter values,
 * add a Slot offset, set an option, convert an entry mode, seed a model's
 * defaults and build the slot a model starts on; and the get-or-throws they
 * read through.
 * Turning a slot into the library's inputs is `core/libraryInputs.ts`'s and
 * cutting it to bounds `core/modelSwitch.ts`'s; both depend on this module,
 * and this module on neither.
 */
import { operative_tmp, type Bound } from "jsthermalcomfort";
import { airSpeedCorrectionFor } from "./airSpeedCorrection";
import type { ClothingCorrectionInputs } from "./clothingCorrection";
import {
  airSpeedMode,
  clothingMode,
  humidityMode,
  temperatureMode,
  type AirSpeedMode,
  type ClothingMode,
  type HumidityMode,
  type TemperatureMode,
  type ValueEntryMode,
} from "./entryModes";
import {
  axisRangeFor,
  clothingCorrectionOf,
  declaredQuantitiesOf,
  hasAirSpeedGroup,
  hasClothingGroup,
  hasHumidityGroup,
  hasTemperatureGroup,
  optionsOf,
  standardOf,
  type DeclaredOption,
  type DeclaredQuantity,
  type ModelDeclaration,
  type OptionSpec,
  type OptionValue,
} from "./modelDeclaration";
import { isShownBeyond } from "./numberFormat";
import { kindBounds, quantities, type Quantity } from "./quantities";
import { isAshraeStandard } from "./standard";
import { displayUnitFor } from "./units";
import { unitSystem } from "./unitSystem";

/**
 * The slice of an input slot that core reads. A plain interface, so core/
 * never imports state/ (ADR §5).
 */
export interface Slot {
  readonly values: ReadonlyMap<Quantity, number>;
  /** Absent until a declaration's default or the person writes it (ADR-0002 decision 32). */
  readonly humidity?: { readonly mode: HumidityMode; readonly value: number };
  readonly temperature: { readonly mode: TemperatureMode };
  readonly airSpeed: { readonly mode: AirSpeedMode };
  readonly clothing: { readonly mode: ClothingMode };
  /** Every option any model put here, by identity: a superset bag like `values` (ADR-0002 decision 36). */
  readonly options: ReadonlyMap<OptionSpec, OptionValue>;
}

const q = quantities;

/**
 * The entry mode of every entry group held among the values: the slice of a
 * slot that says how its values are entered, so a slot is one of these. The
 * session's are slot 1's, and a chart is drawn in them (ADR-0002 decision 51).
 * Humidity's mode is not among them: it is held with the humidity entry.
 */
export type ValueEntryModes = Pick<Slot, "temperature" | "airSpeed" | "clothing">;

/** The entry modes a slot starts in, which are those a declaration writes its inputs in. */
export const defaultEntryModes: ValueEntryModes = {
  temperature: { mode: temperatureMode.separate },
  airSpeed: { mode: airSpeedMode.airSpeed },
  clothing: { mode: clothingMode.clothingInsulation },
};

/** The entry modes `slot` is in, apart from the slot. */
export function entryModesOf(slot: ValueEntryModes): ValueEntryModes {
  return { temperature: slot.temperature, airSpeed: slot.airSpeed, clothing: slot.clothing };
}

/** Whether `a` and `b` are the same entry modes, group by group. */
export function areSameEntryModes(a: ValueEntryModes, b: ValueEntryModes): boolean {
  return valueEntryGroups.every((group) => group.modeOf(a) === group.modeOf(b));
}

/**
 * An entry group whose modes put different quantities among a slot's values.
 * Every rule that reads an entry mode is written once over these, so a new
 * group is a row of {@link valueEntryGroups} and a field of the slot, which
 * {@link ValueEntryModes}, {@link defaultEntryModes} and {@link entryModesOf}
 * name beside the others, and which the session's slot, its setter and its
 * control carry as the slot's shape. What a group's entry resolves to for the
 * library is `core/libraryInputs.ts`'s, which names the group there. The
 * bound an entry must satisfy and the row a library violation is reported on
 * are `core/applicability.ts`'s, which names no activity-adjusted group: it
 * reads the row's {@link EntryCorrection}.
 *
 * Humidity is an entry group and not one of these: its entry is one quantity
 * held apart from the values (`Slot.humidity`), its modes carry their own
 * conversions, which take the atmospheric pressure, and the dynamic chart's
 * axis is the library's `rh` in every mode ({@link panelQuantities}).
 */
export interface ValueEntryGroup {
  /** The group's name, the slot's field that holds its mode: how the input panel tells the groups apart. */
  readonly name: keyof ValueEntryModes;
  /** Every mode of the group, the one in {@link defaultEntryModes} among them. */
  readonly modes: readonly ValueEntryMode[];
  /** Whether `model` has the group: read from the model, not declared (ADR §4.2). */
  readonly appliesTo: (model: ModelDeclaration) => boolean;
  /** The group's mode among `modes`, read from the field named {@link ValueEntryGroup.name}. */
  readonly modeOf: (modes: ValueEntryModes) => ValueEntryMode;
  /**
   * `slot` re-expressed under `mode`, one of the group's, for `model`: the
   * one statement of the conversion a slot undergoes. The session applies it
   * to every slot at an entry-mode change (ADR-0002 decision 51), each chart
   * builder to a slot kept in another mode than the session's
   * ({@link withEntryModes}), and `core/modelSwitch.ts` to a slot bound for a
   * model that has no such group, under the model it leaves.
   */
  readonly convert: (slot: Slot, mode: ValueEntryMode, model: ModelDeclaration) => Slot;
  /** Set for an activity-adjusted group, whose model is given the entry of one mode as it is and of the other corrected. */
  readonly correction?: EntryCorrection;
}

/**
 * What an activity-adjusted group tells the pre-call gate and the violation
 * rows (ADR-0002 decision 93, rule 1): the model's info bounds the quantity
 * the model takes, so an entry of either mode is held to that row
 * unconverted, and a run that breaks the row is reported on the entry.
 * `core/applicability.ts` reads it, by one rule for every such group.
 */
export interface EntryCorrection {
  /** The quantity the model's info names what the model is given by, and so bounds. */
  readonly takenByModel: Quantity;
  /** The mode whose entry the model is given as it is. */
  readonly corrected: ValueEntryMode;
}

// Each group's mode is read from the field of the same name, so the table names the field once.
export const valueEntryGroups: readonly ValueEntryGroup[] = (
  [
    {
      name: "temperature",
      modes: Object.values(temperatureMode),
      appliesTo: hasTemperatureGroup,
      convert: withTemperatureMode,
    },
    {
      name: "airSpeed",
      modes: Object.values(airSpeedMode),
      appliesTo: hasAirSpeedGroup,
      convert: withAirSpeedMode,
      correction: { takenByModel: q.vr, corrected: airSpeedMode.relativeAirSpeed },
    },
    {
      name: "clothing",
      modes: Object.values(clothingMode),
      appliesTo: hasClothingGroup,
      convert: withClothingMode,
      correction: { takenByModel: q.clo, corrected: clothingMode.dynamicClothingInsulation },
    },
  ] satisfies Omit<ValueEntryGroup, "modeOf">[]
).map((group) => ({ ...group, modeOf: (modes: ValueEntryModes) => modes[group.name].mode }));

/**
 * The quantity that stands in for `quantity` under `modes`.
 *
 * An entry group's quantities are named per mode, so anything remembered
 * across a mode switch has to be re-pointed: a remembered `tdb` or `tr`
 * becomes `operative_tmp` under operative entry, and `operative_tmp` becomes
 * `tdb` again under separate entry; a remembered `v` becomes `vr` under
 * relative air speed entry, and back, as `clo` and `clo_dynamic` under dynamic
 * clothing entry. A quantity of no group, or of its group's mode in `modes`,
 * is returned untouched.
 *
 * Of a group `model` does not have, only the quantities of the default mode,
 * the one a declaration writes its inputs in, are re-pointed: Adaptive's `v`
 * is held as `vr` by a slot in relative air speed entry. A quantity only
 * another mode enters is then the model's own input and is returned
 * untouched: the sports heat stress risk, which takes `vr` and no `met`, so
 * has no air-speed group, holds its `vr` as `vr`.
 */
export function underEntryModes(quantity: Quantity, modes: ValueEntryModes, model: ModelDeclaration): Quantity {
  for (const group of valueEntryGroups) {
    const mode = group.modeOf(modes);
    const repointed = group.appliesTo(model) ? group.modes : [group.modeOf(defaultEntryModes)];
    if (!mode.panel.includes(quantity) && repointed.some((other) => other.panel.includes(quantity))) {
      return mode.axis;
    }
  }
  return quantity;
}

/**
 * What a read of a value its holder does not carry throws: a bug in the app,
 * never the library's refusal of an input. It has a class of its own because
 * a declaration's `run` reads its inputs and options inside the one call whose
 * throws are caught, and the catch tells the app's throw from the library's
 * by it (`tryRunOn` in `core/modelRun.ts`).
 */
export class MissingValueError extends Error {}

export function requireValue(values: ReadonlyMap<Quantity, number>, quantity: Quantity): number {
  const value = values.get(quantity);
  if (value === undefined) {
    throw new MissingValueError(`Slot has no value for ${quantity.label}`);
  }
  return value;
}

/** The slot's humidity entry, or a throw naming it for a slot that holds none. */
function requireHumidity(slot: Slot): NonNullable<Slot["humidity"]> {
  if (slot.humidity === undefined) {
    throw new Error("Slot has no humidity entry");
  }
  return slot.humidity;
}

/**
 * The slot's dry-bulb temperature: the entered `tdb`, or the operative entry
 * standing in for it under operative mode.
 */
export function dryBulbTemperatureOf(slot: Slot): number {
  return slot.values.get(q.tdb) ?? requireValue(slot.values, q.operative_tmp);
}

/** Relative humidity's own bound, its kind's 0 to 100: a model's narrower `rh` row is not read here. */
const relativeHumidityEnds = { min: -Infinity, max: Infinity, ...kindBounds[q.rh.kind] };

/**
 * The slot's humidity as the library's `rh`, converted from whatever the user
 * entered at the slot's dry-bulb temperature (the operative temperature under
 * operative entry, ADR §4.5) and the session's atmospheric pressure, in Pa
 * (ADR-0002 decision 49). The one place the mode's conversion to relative
 * humidity is invoked. Throws for a slot that holds no humidity.
 *
 * An entry the gate accepts can convert back a little past 0 or 100: at 25 °C
 * the vapour pressure's bound reads "0 – 3.17 kPa", and 3.17 kPa is 100.02 %,
 * for which some library functions throw. So where the entry, in its own mode
 * and by the gate's comparison, is shown beyond neither end of that bound, the
 * answer is the end it is past (ADR-0002 decision 56's note of 2026-12-17). An
 * entry shown beyond either keeps its own relative humidity, as a cell above
 * saturation that the psychrometric chart's scan sweeps does (decision 61).
 * Both ends are asked, since a dew point or a humidity ratio far below its
 * lower end converts to far above 100.
 */
export function relativeHumidityOf(slot: Slot, atmosphericPressure: number): number {
  const humidity = requireHumidity(slot);
  const tdb = dryBulbTemperatureOf(slot);
  const relativeHumidity = humidity.mode.toRelativeHumidity(humidity.value, tdb, atmosphericPressure);
  const end = Math.min(Math.max(relativeHumidity, relativeHumidityEnds.min), relativeHumidityEnds.max);
  if (end === relativeHumidity) {
    return relativeHumidity;
  }
  return isEntryShownBeyond(humidity, humidityEntryEnds(humidity.mode, tdb, atmosphericPressure)) ? relativeHumidity : end;
}

/**
 * Whether the slot's humidity entry is above saturation at this atmospheric
 * pressure (GLOSSARY.md, **Above saturation**; ADR-0002 decision 61's note of
 * 2026-12-18, rule 1): the entry, in its own mode and by the gate's
 * comparison, is shown beyond the end a relative humidity of 100 % converts to
 * in that mode, at the slot's dry-bulb temperature (the operative temperature
 * under operative entry). The entry is judged, not the relative humidity it
 * converts to: `rh_from_wet_bulb` answers 100 for a wet bulb above the dry
 * bulb. Never true of a slot that holds no humidity, or of one under
 * relative-humidity entry. A mode bounded at both ends has no bound where the
 * ends relative humidity's 0 and 100 convert to come out inverted, as at the
 * gate (`humidityEntryBoundFor` in `core/applicability.ts`).
 */
export function isAboveSaturation(slot: Slot, atmosphericPressure: number): boolean {
  const { humidity } = slot;
  if (humidity === undefined || humidity.mode === humidityMode.relativeHumidity) {
    return false;
  }
  const ends = humidityEntryEnds(humidity.mode, dryBulbTemperatureOf(slot), atmosphericPressure);
  const isInverted = humidity.mode.bounded === "both" && ends.min > ends.max;
  return !isInverted && isEntryShownBeyond(humidity, { max: ends.max });
}

/** The ends {@link relativeHumidityEnds} convert to in `mode`, at this dry-bulb temperature and atmospheric pressure. */
function humidityEntryEnds(mode: HumidityMode, tdb: number, atmosphericPressure: number): Required<Bound> {
  return {
    min: mode.fromRelativeHumidity(relativeHumidityEnds.min, tdb, atmosphericPressure),
    max: mode.fromRelativeHumidity(relativeHumidityEnds.max, tdb, atmosphericPressure),
  };
}

/** Whether a humidity entry is shown beyond `bound`: the gate's comparison, in the SI display unit of the mode's quantity. */
function isEntryShownBeyond({ mode, value }: NonNullable<Slot["humidity"]>, bound: Bound): boolean {
  return isShownBeyond(value, bound, displayUnitFor(mode.quantity, unitSystem.si));
}

/** The quantities some air-speed entry mode enters: `v` and `vr`. */
const airSpeedQuantities = Object.values(airSpeedMode).flatMap((mode): readonly Quantity[] => mode.panel);

/**
 * The slot's operative temperature: the entry itself under operative entry,
 * else the library's `operative_tmp(tdb, tr, v, method)`, by its ASHRAE
 * method for a model of an ASHRAE standard and by its ISO method, the
 * library's default, for any other model or one with no standard.
 * The air speed it weighs by is the slot's air-speed entry: the relative air
 * speed under relative air speed entry, the one air speed the slot then holds,
 * as the library's own ASHRAE 55 check weighs by the `vr` it is given; and
 * the `vr` a model without the air-speed group declares, whatever air speed
 * the slot keeps from another model ({@link underEntryModes}). A model that
 * takes no air speed is a declaration bug, so this throws, naming the model.
 * How the adaptive chart, drawn on an operative axis in every entry mode,
 * marks a slot in separate entry (ADR-0002 decisions 37 and 62), and the
 * value the switch into operative entry stores ({@link withTemperatureMode},
 * decision 39), so the click does not move the marker. The one place the app
 * calls `operative_tmp`.
 *
 * Off the deployed chart's marker, the plain mean `(tdb + tr) / 2`, whenever
 * `tdb ≠ tr`, except under ASHRAE 55 below 0.2 m/s and under ISO 7726 at
 * exactly 0.1 m/s, where the library's weighting is one half.
 */
export function operativeTemperatureOf(slot: Slot, model: ModelDeclaration): number {
  if (slot.temperature.mode === temperatureMode.operative) {
    return requireValue(slot.values, q.operative_tmp);
  }
  const standard = standardOf(model);
  const method = standard !== undefined && isAshraeStandard(standard) ? "ashrae" : "ISO";
  const declared = declaredQuantitiesOf(model).find((input) => airSpeedQuantities.includes(input.quantity))?.quantity;
  if (!declared) {
    throw new Error(`${model.info.label} takes no air speed to weigh its operative temperature by`);
  }
  const airSpeed = requireValue(slot.values, underEntryModes(declared, slot, model));
  return operative_tmp(requireValue(slot.values, q.tdb), requireValue(slot.values, q.tr), airSpeed, method);
}

/**
 * The slot's relative air speed, which `model`, taking `vr`, is given: the
 * entry itself under relative air speed entry, else the entered air speed
 * corrected at the slot's metabolic rate by the rule of `model`'s standard
 * (`core/airSpeedCorrection.ts`): the library's `v_relative(v, met)`, or for
 * ISO 11079 the air speed as entered. What `core/libraryInputs.ts` resolves,
 * and the value the switch into relative air speed entry stores
 * ({@link withAirSpeedMode}), so the person sees the number the model was
 * getting. The one place the app corrects an air speed.
 */
export function relativeAirSpeedOf(slot: Slot, model: ModelDeclaration): number {
  if (slot.airSpeed.mode === airSpeedMode.relativeAirSpeed) {
    return requireValue(slot.values, q.vr);
  }
  return airSpeedCorrectionFor(standardOf(model)).correct(requireValue(slot.values, q.v), requireValue(slot.values, q.met));
}

/**
 * The slot's dynamic clothing insulation, which a model with the clothing
 * entry group is given as the library's `clo`: the entry itself under dynamic
 * clothing entry, else the entered clothing insulation corrected by the rule
 * of `model`'s standard, at the slot's own metabolic rate and relative air
 * speed ({@link relativeAirSpeedOf}). A model without the group is given the
 * clothing insulation as entered. What `core/libraryInputs.ts` resolves, and
 * the value the switch into dynamic clothing entry stores
 * ({@link withClothingMode}), so the person sees the number the model was
 * getting. The one place the app corrects a clothing insulation, by the one
 * rule {@link withClothingMode} and {@link clothingGiving} invert, at
 * {@link correctionInputsOf}.
 */
export function dynamicClothingInsulationOf(slot: Slot, model: ModelDeclaration): number {
  if (slot.clothing.mode === clothingMode.dynamicClothingInsulation) {
    return requireValue(slot.values, q.clo_dynamic);
  }
  const clothing = requireValue(slot.values, q.clo);
  return clothingCorrectionOf(model)?.correct(clothing, correctionInputsOf(slot, model)) ?? clothing;
}

/**
 * The slot's own metabolic rate and relative air speed
 * ({@link relativeAirSpeedOf}), as a clothing correction reads them: where
 * {@link dynamicClothingInsulationOf} corrects and {@link clothingGiving} inverts.
 */
function correctionInputsOf(slot: Slot, model: ModelDeclaration): ClothingCorrectionInputs {
  // Getters: a rule reads only what it takes, so ASHRAE 55's asks for no air speed.
  return {
    get met() {
      return requireValue(slot.values, q.met);
    },
    get vr() {
      return relativeAirSpeedOf(slot, model);
    },
  };
}

/**
 * The air speed that gives the relative air speed `vr` at the slot's own
 * metabolic rate by `model`'s rule ({@link relativeAirSpeedOf}), what the
 * switch back to air speed entry stores ({@link withAirSpeedMode}).
 * `v_relative` rounds to 0.001, so the answer is given exactly `vr`.
 */
function airSpeedGiving(vr: number, slot: Slot, model: ModelDeclaration): number {
  return airSpeedCorrectionFor(standardOf(model)).invert(vr, requireValue(slot.values, q.met));
}

/**
 * The clothing insulation `model`'s rule corrects to `dynamic` at the slot's
 * own values ({@link correctionInputsOf}), by the rule's inverse in the
 * library, what the switch back to clothing insulation entry
 * stores ({@link withClothingMode}). The number itself for a model without a
 * rule.
 */
function clothingGiving(dynamic: number, slot: Slot, model: ModelDeclaration): number {
  return clothingCorrectionOf(model)?.invert(dynamic, correctionInputsOf(slot, model)) ?? dynamic;
}

/**
 * Writes the operative entry into `tdb` and `tr` and removes `operative_tmp`,
 * in place. An entry convention, not an equation (ADR-0002 decision 21).
 */
export function expandOperative(values: Map<Quantity, number>): void {
  const operative = requireValue(values, q.operative_tmp);
  values.set(q.tdb, operative);
  values.set(q.tr, operative);
  values.delete(q.operative_tmp);
}

/**
 * A row of the input panel: a quantity the person enters, with the input
 * calculators it offers, or an option's switch or select, standing where its
 * declaration lists it (ADR-0002 decisions 36 and 75).
 */
export type PanelRow = Required<Pick<DeclaredQuantity, "quantity" | "calculators">> | DeclaredOption;

/**
 * The model's panel list with the rows of each entry group it has replaced by
 * those of the group's mode in `modes`, where the first of them stood. An
 * option is no group's row and keeps its place. A model without a group has
 * no rows of it to replace: without the temperature entry group, its inputs
 * in either temperature mode. A row offers the calculators declared on the
 * quantities it stands for: under the declared mode its own, and under another
 * mode every declared row of the group's, so the operative row offers what the
 * mean radiant temperature's does, and the dynamic clothing row what the
 * clothing insulation's does (ADR-0002 decision 75 rule 3).
 */
function enteredRows(model: ModelDeclaration, modes: ValueEntryModes): PanelRow[] {
  let rows = model.inputs.map((input): PanelRow =>
    "option" in input ? input : { quantity: input.quantity, calculators: input.calculators ?? [] },
  );
  for (const group of valueEntryGroups) {
    if (!group.appliesTo(model)) {
      continue;
    }
    const declaredMode = group.modeOf(defaultEntryModes);
    const mode = group.modeOf(modes);
    const declared = declaredMode.panel;
    const replaced = rows.flatMap((row) => ("option" in row || !declared.includes(row.quantity) ? [] : [row]));
    const calculatorsFor = (quantity: Quantity) => {
      const standsFor = mode === declaredMode ? replaced.filter((row) => row.quantity === quantity) : replaced;
      return [...new Set(standsFor.flatMap((row) => row.calculators))];
    };
    rows = rows.flatMap((row) => {
      if ("option" in row || !declared.includes(row.quantity)) {
        return [row];
      }
      return row.quantity === declared[0] ? mode.panel.map((quantity) => ({ quantity, calculators: calculatorsFor(quantity) })) : [];
    });
  }
  return rows;
}

/** The quantities among `rows`, in order. */
function quantitiesOf(rows: readonly PanelRow[]): Quantity[] {
  return rows.flatMap((row) => ("option" in row ? [] : [row.quantity]));
}

/**
 * The quantities the user actually types, in panel order, under the entry
 * modes in `modes` ({@link enteredRows}). The dynamic chart offers them as
 * axes; the input panel lays out {@link panelRows}.
 */
export function enteredQuantities(model: ModelDeclaration, modes: ValueEntryModes): Quantity[] {
  return quantitiesOf(enteredRows(model, modes));
}

/**
 * The rows the input panel lists for `slot`: {@link enteredRows} under the
 * slot's entry modes, with the slot's humidity entry in `rh`'s place, or `rh`
 * itself for a slot that holds none. Only the panel swaps humidity; the
 * dynamic chart's axes keep the library's `rh`.
 */
export function panelRows(model: ModelDeclaration, slot: Slot): PanelRow[] {
  return enteredRows(model, slot).map((row) =>
    "option" in row || row.quantity !== q.rh ? row : { ...row, quantity: slot.humidity?.mode.quantity ?? row.quantity },
  );
}

/** The quantities among {@link panelRows}, in order. */
export function panelQuantities(model: ModelDeclaration, slot: Slot): Quantity[] {
  return quantitiesOf(panelRows(model, slot));
}

/**
 * An entry group as the row that offers its modes reads it: the group's name
 * (the slot's field that holds its mode), the group's modes in its table's
 * order, and the mode the slot is in. The humidity group is told apart by its
 * name, since its modes are another shape.
 */
export type RowEntryGroup =
  | { readonly name: keyof ValueEntryModes; readonly modes: readonly ValueEntryMode[]; readonly mode: ValueEntryMode }
  | { readonly name: "humidity"; readonly modes: readonly HumidityMode[]; readonly mode: HumidityMode };

/**
 * The entry group whose modes the row of `quantity` offers, among the rows
 * {@link panelQuantities} lists for `slot` under `model`, or `undefined` for a
 * row that offers none (ADR-0002 decision 68). A group of `model`'s is offered
 * on the first row of the mode the slot is in, so the temperature group on the
 * dry-bulb row, which folds the mean radiant row with it, or on the operative
 * row; the humidity group on the row of the humidity entered.
 */
export function rowEntryGroupOf(model: ModelDeclaration, slot: Slot, quantity: Quantity): RowEntryGroup | undefined {
  if (hasHumidityGroup(model) && quantity === slot.humidity?.mode.quantity) {
    return { name: "humidity", modes: Object.values(humidityMode), mode: slot.humidity.mode };
  }
  const group = valueEntryGroups.find((candidate) => candidate.appliesTo(model) && candidate.modeOf(slot).panel[0] === quantity);
  return group && { name: group.name, modes: group.modes, mode: group.modeOf(slot) };
}

/**
 * What the user entered for `quantity`, humidity included. `rh` is answered
 * in every mode, at `atmosphericPressure` — the dynamic chart sweeps and marks
 * the library's `rh`, not the entered representation — and so is
 * `operative_tmp`, which the adaptive chart marks under separate entry too,
 * at `model`'s {@link operativeTemperatureOf}. A slot that holds no humidity
 * has no entered value for any humidity quantity.
 */
export function enteredValue(slot: Slot, quantity: Quantity, model: ModelDeclaration, atmosphericPressure: number): number | undefined {
  const { humidity } = slot;
  if (quantity === humidity?.mode.quantity) {
    return humidity.value;
  }
  if (quantity === q.rh) {
    return humidity === undefined ? undefined : relativeHumidityOf(slot, atmosphericPressure);
  }
  if (quantity === q.operative_tmp) {
    return operativeTemperatureOf(slot, model);
  }
  return slot.values.get(quantity);
}

/**
 * `slot` with `changes` in place of its own fields: the one place this module
 * builds a slot from another, so every change to a slot keeps what it did not
 * change.
 * The fields are read one by one, since the session's slot holds them behind
 * getters a spread does not copy; no change removes a held humidity.
 */
function changedSlot(slot: Slot, changes: Partial<Slot>): Slot {
  return {
    values: changes.values ?? slot.values,
    humidity: changes.humidity ?? slot.humidity,
    temperature: changes.temperature ?? slot.temperature,
    airSpeed: changes.airSpeed ?? slot.airSpeed,
    clothing: changes.clothing ?? slot.clothing,
    options: changes.options ?? slot.options,
  };
}

/** Each humidity entry mode by the quantity it enters. */
const humidityModeByQuantity = new Map<Quantity, HumidityMode>(Object.values(humidityMode).map((mode) => [mode.quantity, mode]));

/** Whether `quantity` is the quantity some humidity entry mode enters. */
export function isHumidityQuantity(quantity: Quantity): boolean {
  return humidityModeByQuantity.has(quantity);
}

/**
 * The same slot with some entered values replaced — how the person enters a
 * value and how the dynamic chart sweeps its axes. Replacing before
 * resolution keeps the derivations honest: an overridden `v` is still turned
 * into `vr`, an overridden `vr` is given to the model as it is, an overridden `operative_tmp` still expands to `tdb = tr`.
 *
 * A value whose quantity is any humidity entry mode's sets the humidity entry
 * to that mode and value, so no humidity quantity lands among the values. An
 * `rh` sweep is one case: it overrides the entry outright, since the chart's
 * axis is the library's `rh`.
 */
export function withEnteredValues(slot: Slot, overrides: ReadonlyMap<Quantity, number>): Slot {
  const values = new Map(slot.values);
  let humidity = slot.humidity;
  for (const [quantity, value] of overrides) {
    const mode = humidityModeByQuantity.get(quantity);
    if (mode) {
      humidity = { mode, value };
    } else {
      values.set(quantity, value);
    }
  }
  return changedSlot(slot, { values, humidity });
}

/**
 * The part of a quantity's axis range a slot first enabled is moved by, per
 * position past slot 1: the app's policy, not a library constant
 * (GLOSSARY.md, **Slot offset**).
 */
const SLOT_OFFSET_PER_POSITION = 1 / 20;

/**
 * The same slot with each value it holds moved up by `position` times
 * {@link SLOT_OFFSET_PER_POSITION} of its quantity's axis range on `model`
 * ({@link axisRangeFor}): the Slot offset (GLOSSARY.md) of a slot first
 * enabled at `position`, 1 for slot 2 and 2 for slot 3 (ADR-0002 decision 89's
 * revision of rule 8). A value whose quantity has no axis range on `model`,
 * as one only another model names, is left. Humidity is held apart from the
 * values, so no offset reaches it; nor the options or the entry modes. Nothing
 * is cut here; the session cuts the slot it lands.
 */
export function withSlotOffset(slot: Slot, model: ModelDeclaration, position: number): Slot {
  const values = new Map(slot.values);
  for (const [quantity, value] of slot.values) {
    const range = axisRangeFor(model, quantity);
    if (range) {
      values.set(quantity, value + position * SLOT_OFFSET_PER_POSITION * (range.max - range.min));
    }
  }
  return changedSlot(slot, { values });
}

/** The same slot with `option` set to `value`: how the person ticks a switch or picks a choice's value. */
export function withOption<Option extends OptionSpec>(slot: Slot, option: Option, value: Option["default"]): Slot {
  const options = new Map(slot.options);
  options.set(option, value);
  return changedSlot(slot, { options });
}

/**
 * The same slot with its temperatures re-expressed under `mode`. Separate →
 * operative stores {@link operativeTemperatureOf}'s answer, the library's
 * `operative_tmp` by the model's own standard's method (ADR-0002
 * decision 39), so the slot lands where the chart marked it; operative →
 * separate sets `tdb = tr = operative_tmp`. Lossy and one-way, and a removal
 * from the bag: the two representations never coexist. The
 * deployed tool converts nothing here — its checkbox copies the air
 * temperature into mean radiant.
 *
 * The temperature group's {@link ValueEntryGroup.convert}, which says who
 * applies it. `resolveQuantities`'s expansion (`core/libraryInputs.ts`) is a
 * different act — it stands the operative entry in for the two temperatures of
 * one library call and changes no entry mode.
 */
export function withTemperatureMode(slot: Slot, mode: TemperatureMode, model: ModelDeclaration): Slot {
  if (mode === slot.temperature.mode) {
    return slot;
  }
  const values = new Map(slot.values);
  if (mode === temperatureMode.operative) {
    values.set(q.operative_tmp, operativeTemperatureOf(slot, model));
    values.delete(q.tdb);
    values.delete(q.tr);
  } else {
    expandOperative(values);
  }
  return changedSlot(slot, { values, temperature: { mode } });
}

/**
 * The same slot with its air speed re-expressed under `mode`. Into relative
 * air speed entry it stores {@link relativeAirSpeedOf}'s answer, the relative
 * air speed `model` was given at the slot's own air speed and metabolic
 * rate; back into air speed entry, the inverse of `model`'s standard's rule
 * (the library's `v_relative_inverse`, or ISO 11079's air speed as it is), the
 * air speed that gives that relative air speed at the slot's metabolic rate
 * (ADR-0002 decision 54 as revised). Exact both ways to `v_relative`'s
 * rounding of 0.001: the model is given the same relative air speed before and
 * after, but for an entry finer than that rounding, which comes back rounded. Unlike
 * {@link withTemperatureMode}, which is lossy; the two representations never
 * coexist.
 * The deployed tool converts nothing here: its checkbox passes the entry as
 * the relative air speed under the label "Air speed".
 *
 * The air-speed group's {@link ValueEntryGroup.convert}, which says who
 * applies it.
 */
export function withAirSpeedMode(slot: Slot, mode: AirSpeedMode, model: ModelDeclaration): Slot {
  if (mode === slot.airSpeed.mode) {
    return slot;
  }
  const values = new Map(slot.values);
  if (mode === airSpeedMode.relativeAirSpeed) {
    values.set(q.vr, relativeAirSpeedOf(slot, model));
    values.delete(q.v);
  } else {
    values.set(q.v, airSpeedGiving(requireValue(values, q.vr), slot, model));
    values.delete(q.vr);
  }
  return changedSlot(slot, { values, airSpeed: { mode } });
}

/**
 * The same slot with its clothing re-expressed under `mode`. Into dynamic
 * clothing entry it stores {@link dynamicClothingInsulationOf}'s answer, the
 * dynamic clothing insulation `model` was given at the slot's own values, by
 * its standard's rule; back into clothing insulation entry, the clothing
 * insulation that rule corrects to the entry, by the rule's inverse in the
 * library (`clo_dynamic_ashrae_inverse`,
 * `clo_dynamic_iso_vr_inverse`), which searches the rule itself: ISO 7730's has no closed inverse, and the
 * app writes neither standard's formula (ADR-0002 decision 54 as revised a
 * third time). So `model` is given the same dynamic clothing insulation
 * before and after, as {@link withAirSpeedMode} leaves the relative air
 * speed: exactly for a clothing insulation a person entered, and within the
 * rule's rounding for a dynamic one typed in that no such entry gives (under
 * ASHRAE 55 the inverse moves it by up to 0.001; see `clo_dynamic_ashrae_inverse`).
 * `model` is the model the slot is on: the rule inverted is the one that
 * corrected the entry, and for a model without the group nothing did, so the
 * number is kept. The two representations never coexist.
 * The deployed tool corrects on its ASHRAE pages and shows nothing of it; its
 * EN page takes the dynamic value and corrects nothing.
 *
 * The clothing group's {@link ValueEntryGroup.convert}, which says who
 * applies it.
 */
export function withClothingMode(slot: Slot, mode: ClothingMode, model: ModelDeclaration): Slot {
  if (mode === slot.clothing.mode) {
    return slot;
  }
  const values = new Map(slot.values);
  if (mode === clothingMode.dynamicClothingInsulation) {
    values.set(q.clo_dynamic, dynamicClothingInsulationOf(slot, model));
    values.delete(q.clo);
  } else {
    values.set(q.clo, clothingGiving(requireValue(values, q.clo_dynamic), slot, model));
    values.delete(q.clo_dynamic);
  }
  return changedSlot(slot, { values, clothing: { mode } });
}

/**
 * `slot` in `modes`: converted by every entry group whose mode differs, each
 * by its own {@link ValueEntryGroup.convert}, and the slot itself when none
 * does. How a chart builder draws a slot kept in other entry modes than the
 * session's (ADR-0002 decision 51).
 */
export function withEntryModes(slot: Slot, modes: ValueEntryModes, model: ModelDeclaration): Slot {
  return valueEntryGroups.reduce((converted, group) => group.convert(converted, group.modeOf(modes), model), slot);
}

/**
 * The same slot with its humidity entry re-expressed under `mode`, at the
 * slot's {@link dryBulbTemperatureOf}: the entered dry-bulb temperature, or the
 * operative temperature under operative entry, and at the session's
 * atmospheric pressure. Lossy and one-way, like {@link withTemperatureMode}.
 * Throws for a slot that holds no humidity: there is nothing to re-express.
 */
export function withHumidityMode(slot: Slot, mode: HumidityMode, atmosphericPressure: number): Slot {
  if (mode === slot.humidity?.mode) {
    return slot;
  }
  const tdb = dryBulbTemperatureOf(slot);
  const humidity = { mode, value: mode.fromRelativeHumidity(relativeHumidityOf(slot, atmosphericPressure), tdb, atmosphericPressure) };
  return changedSlot(slot, { humidity });
}

/**
 * Whether the slot holds an entry for `quantity`: {@link enteredValue}'s
 * question without its conversion, so asking needs no atmospheric pressure.
 */
function holdsEntry(slot: Slot, quantity: Quantity): boolean {
  if (quantity === q.rh || quantity === slot.humidity?.mode.quantity) {
    return slot.humidity !== undefined;
  }
  return slot.values.has(quantity);
}

/**
 * Each quantity `model` declares, in declaration order, with the quantity a
 * slot in `modes` holds it under ({@link underEntryModes}): both declared
 * temperatures under the operative axis in operative entry, the air speed
 * under the relative air speed, the clothing insulation under the dynamic
 * one. `rh` is walked like any other; a slot keeps humidity apart from its
 * values, so a reader of the values leaves it out.
 */
export function declaredQuantitiesUnderEntryModes(model: ModelDeclaration, modes: ValueEntryModes): { input: DeclaredQuantity; held: Quantity }[] {
  return declaredQuantitiesOf(model).map((input) => ({ input, held: underEntryModes(input.quantity, modes, model) }));
}

/**
 * What of `slot` `model` is computed from: the values it holds under the
 * slot's entry modes ({@link declaredQuantitiesUnderEntryModes}), its
 * humidity where the model has the humidity entry group, and its own options.
 * A slot keeps what every model put there (GLOSSARY.md, **Slot**), so the gate
 * judges, and a share link carries, this slice alone.
 */
export function narrowedSlot(slot: Slot, model: ModelDeclaration): Slot {
  const read = new Set(declaredQuantitiesUnderEntryModes(model, slot).map(({ held }) => held));
  return {
    values: new Map([...slot.values].filter(([quantity]) => read.has(quantity))),
    humidity: hasHumidityGroup(model) ? slot.humidity : undefined,
    temperature: slot.temperature,
    airSpeed: slot.airSpeed,
    clothing: slot.clothing,
    options: new Map([...slot.options].filter(([option]) => optionsOf(model).includes(option))),
  };
}

/**
 * Every input the new model declares that the slot has no value for starts at
 * the declaration's own default; what the slot already holds is kept, whatever
 * model put it there. An input of an entry group is sought under the slot's
 * own entry mode, so an operative entry answers for the dry-bulb one it
 * stands in for, an entered relative air speed for the air speed, and an
 * entered dynamic clothing insulation for the clothing insulation.
 *
 * A humidity input is missing only from a slot that holds no humidity, which
 * then starts at the declared default: in relative-humidity entry, since a
 * declaration declares `rh`. A held humidity answers for `rh` in whatever mode
 * it was entered. The defaults are applied through `withEnteredValues`, which
 * puts humidity where the slot keeps it, so no default can land among the
 * values `rh` is excluded from (ADR §4.5).
 *
 * Options are seeded the same way: an option the new model declares and the
 * slot has no value for starts at its default, and every other is kept
 * (ADR-0002 decision 36). The gate never sees them — an option has no bound.
 */
export function seedDeclaredDefaults(slot: Slot, model: ModelDeclaration): Slot {
  const defaults = new Map<Quantity, number>();
  for (const { input, held } of declaredQuantitiesUnderEntryModes(model, slot)) {
    // Two declared temperatures stand in one operative entry, so the first of
    // them — the entry mode's own axis — is the one whose default applies.
    if (!holdsEntry(slot, held) && !defaults.has(held)) {
      defaults.set(held, input.value);
    }
  }
  const options = new Map(slot.options);
  for (const option of optionsOf(model)) {
    if (!options.has(option)) {
      options.set(option, option.default);
    }
  }
  // Always a copy, empty defaults included: what comes back is the plain shape
  // decision 32 rehearses on, never the caller's own slot under another name.
  return changedSlot(withEnteredValues(slot, defaults), { options });
}

/**
 * The slot `model` starts on: the empty slot, in {@link defaultEntryModes},
 * holding no humidity and no option, put through {@link seedDeclaredDefaults}
 * as a switch is, so starting and switching are one rule.
 */
export function defaultSlot(model: ModelDeclaration): Slot {
  return seedDeclaredDefaults({ values: new Map(), ...defaultEntryModes, options: new Map() }, model);
}
