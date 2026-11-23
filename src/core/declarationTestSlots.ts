/**
 * The slot a test enters values over: a model's own default slot, so every
 * test that shares it runs a declaration on the numbers the app starts it on;
 * the entry modes a test asks a rule about; and a model's option, typed by
 * its kind, for a test that sets it.
 */
import {
  airSpeedMode,
  clothingMode,
  humidityMode,
  temperatureMode,
  type AirSpeedMode,
  type ClothingMode,
  type TemperatureMode,
} from "./entryModes";
import { optionsOf, type ChoiceOption, type ModelDeclaration, type SwitchOption } from "./modelDeclaration";
import { quantities } from "./quantities";
import { defaultEntryModes, defaultSlot, type Slot, type ValueEntryModes } from "./slot";

/** The entry modes of a session that changed none but temperature's, to `mode`. */
export function entryModesWithTemperature(mode: TemperatureMode): ValueEntryModes {
  return { ...defaultEntryModes, temperature: { mode } };
}

/** The entry modes of a session that changed none but air speed's, to `mode`. */
export function entryModesWithAirSpeed(mode: AirSpeedMode): ValueEntryModes {
  return { ...defaultEntryModes, airSpeed: { mode } };
}

/** The entry modes of a session that changed none but clothing's, to `mode`. */
export function entryModesWithClothing(mode: ClothingMode): ValueEntryModes {
  return { ...defaultEntryModes, clothing: { mode } };
}

/** A humidity mode's quantity, which the slot holds as its humidity entry rather than among its values. */
type HumidityKey = (typeof humidityMode)[keyof typeof humidityMode]["quantity"]["key"];

/**
 * `model`'s default slot with `entered` over its values. Entering
 * `operative_tmp` puts the slot under operative entry, where it stands in for
 * the separate temperatures, as the input panel shows it, and entering `vr`
 * under relative air speed entry, where it stands in for the air speed, and
 * entering `clo_dynamic` under dynamic clothing entry, likewise. The
 * humidity entry is not among the values, so it cannot be entered here.
 */
export function enteredSlotFor(
  model: ModelDeclaration,
  entered: Partial<Record<Exclude<keyof typeof quantities, HumidityKey>, number>>,
): Slot {
  const slot = defaultSlot(model);
  const values = new Map(slot.values);
  const mode = entered.operative_tmp === undefined ? temperatureMode.separate : temperatureMode.operative;
  if (mode === temperatureMode.operative) {
    for (const quantity of temperatureMode.separate.panel) {
      values.delete(quantity);
    }
  }
  const airSpeedEntryMode = entered.vr === undefined ? airSpeedMode.airSpeed : airSpeedMode.relativeAirSpeed;
  if (airSpeedEntryMode === airSpeedMode.relativeAirSpeed) {
    values.delete(quantities.v);
  }
  const clothingEntryMode = entered.clo_dynamic === undefined ? clothingMode.clothingInsulation : clothingMode.dynamicClothingInsulation;
  if (clothingEntryMode === clothingMode.dynamicClothingInsulation) {
    values.delete(quantities.clo);
  }
  for (const [key, value] of Object.entries(entered)) {
    if (value !== undefined) {
      values.set(quantities[key as keyof typeof quantities], value);
    }
  }
  return { ...slot, values, temperature: { mode }, airSpeed: { mode: airSpeedEntryMode }, clothing: { mode: clothingEntryMode } };
}

/** `model`'s one switch, typed as one, for a test that sets it: PMV (ASHRAE 55)'s air-speed control. */
export function declaredSwitch(model: ModelDeclaration): SwitchOption {
  const [only, ...more] = optionsOf(model).filter((option): option is SwitchOption => option.kind === "switch");
  if (!only || more.length > 0) {
    throw new Error(`${model.info.label} declares other than one switch`);
  }
  return only;
}

/** `model`'s one choice, typed as one, for a test that picks its value: PHS's posture. */
export function declaredChoice(model: ModelDeclaration): ChoiceOption {
  const [only, ...more] = optionsOf(model).filter((option): option is ChoiceOption => option.kind === "choice");
  if (!only || more.length > 0) {
    throw new Error(`${model.info.label} declares other than one choice`);
  }
  return only;
}
