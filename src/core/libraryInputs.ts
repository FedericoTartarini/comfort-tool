import { temperatureMode } from "./entryModes";
import {
  hasAirSpeedGroup,
  hasClothingGroup,
  hasHumidityGroup,
  hasTemperatureGroup,
  type LibraryInputs,
  type ModelDeclaration,
  type OptionSpec,
  type OptionsReader,
  type OptionValue,
} from "./modelDeclaration";
import { quantities, quantityFor, type Quantity } from "./quantities";
import {
  dynamicClothingInsulationOf,
  expandOperative,
  MissingValueError,
  relativeAirSpeedOf,
  relativeHumidityOf,
  requireValue,
  type Slot,
} from "./slot";
import { libraryUnitConversion } from "./units";

const q = quantities;

/**
 * Entry-group representations → the SI quantities the library model takes
 * (ADR §4.5): operative temperature expands to `tdb = tr = operative_tmp`, the
 * humidity entry becomes `rh` at `atmosphericPressure`, and `v` becomes `vr`
 * when the model asks for it, where an entered `vr` is handed over as it is
 * and nothing is derived (ADR-0002 decision 54). A model with the clothing
 * entry group is given the dynamic clothing insulation under `clo`, the
 * library's key for it: the entered clothing insulation corrected by the rule
 * of the model's standard, or an entered dynamic one as it is. So `clo` among
 * the resolved values is the library's, and among a slot's the entry. A
 * model whose info names `p_atm` is given `atmosphericPressure` under it, the
 * session's, which no declaration lists (ADR-0002 decision 49).
 */
export function resolveQuantities(slot: Slot, model: ModelDeclaration, atmosphericPressure: number): Map<Quantity, number> {
  const resolved = new Map(slot.values);

  if (hasTemperatureGroup(model) && slot.temperature.mode === temperatureMode.operative) {
    expandOperative(resolved);
  }

  if (hasHumidityGroup(model)) {
    resolved.set(q.rh, relativeHumidityOf(slot, atmosphericPressure));
  }

  if (hasAirSpeedGroup(model)) {
    resolved.set(q.vr, relativeAirSpeedOf(slot, model));
    resolved.delete(q.v);
  }

  if (hasClothingGroup(model)) {
    resolved.set(q.clo, dynamicClothingInsulationOf(slot, model));
    resolved.delete(q.clo_dynamic);
  }

  if (Object.keys(model.info.inputs).some((key) => quantityFor(key) === q.p_atm)) {
    resolved.set(q.p_atm, atmosphericPressure);
  }

  return resolved;
}

/**
 * The library's inputs a declaration reads for `slot`, in `run` and in an adaptive
 * chart's `limits`: its resolved quantities in the units the model's info
 * gives their keys ({@link toLibraryUnits}), wrapped by {@link inputsReader}.
 * On the `run` side, the declaration hardcodes
 * `limit_inputs: false` — `core/applicability.ts` gates entered values
 * against `_INFO` before calling, and the library then always returns numbers
 * rather than NaN, the behaviour of the deployed CBE tool. The rows a run
 * still breaks (derived, output, or the air-speed row when the relative air
 * speed breaks a bound the gate does not hold the entry to) come back on the outputs'
 * `warnings` and are reported, not gated, by `applicability.violationRows`.
 */
export function toLibraryInputs(slot: Slot, model: ModelDeclaration, atmosphericPressure: number): LibraryInputs {
  return inputsReader(toLibraryUnits(resolveQuantities(slot, model, atmosphericPressure), model));
}

/**
 * `values`, held in SI, each in the unit `model`'s info gives its key
 * (ADR-0002 decision 104, rule 6): `wind_chill_temperature`'s `v` in km/h. The
 * one conversion between the app's units and a library function's, so a
 * declaration writes none; a value whose key the info does not name is handed
 * over as it is. Throws for a unit the app does not know.
 */
export function toLibraryUnits(values: ReadonlyMap<Quantity, number>, model: ModelDeclaration): Map<Quantity, number> {
  return new Map(
    [...values].map(([quantity, value]) => {
      const row = model.info.inputs[quantity.key];
      return [quantity, libraryUnitConversion(quantity, row?.kind === "numeric" ? row.unit : undefined)(value)];
    }),
  );
}

/**
 * `values` as the object a declaration's `run` reads: one getter per
 * `Quantity`, under its key, and a throw naming the quantity the map does not
 * carry (ADR-0002 decision 34). Never a silent `undefined` — a missing input
 * that reaches the library unnoticed is the failure this shape exists to rule
 * out.
 */
export function inputsReader(values: ReadonlyMap<Quantity, number>): LibraryInputs {
  const object = {};
  for (const [key, quantity] of Object.entries(quantities)) {
    Object.defineProperty(object, key, { enumerable: true, get: () => requireValue(values, quantity) });
  }
  // `defineProperty` cannot tell the compiler what it added; the loop above
  // defines exactly the table's keys, which is what `LibraryInputs` promises.
  return object as LibraryInputs;
}

/**
 * `options` as the reader a declaration's `run` asks: the value the slot
 * holds for the option, and a throw naming an option the map does not carry,
 * for the reason {@link inputsReader} gives (ADR-0002 decision 36).
 */
export function optionsReader(options: ReadonlyMap<OptionSpec, OptionValue>): OptionsReader {
  return <Option extends OptionSpec>(option: Option): Option["default"] => {
    const value = options.get(option);
    if (value === undefined) {
      throw new MissingValueError(`Slot has no value for ${option.label}`);
    }
    // A slot holds a switch's boolean and one of a choice's values: the
    // panel offers no other and the share link's reader refuses any other.
    // The map's one value type cannot say which kind an option is.
    return value as Option["default"];
  };
}
