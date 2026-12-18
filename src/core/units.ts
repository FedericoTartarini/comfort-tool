import type { UnitSymbol } from "jsthermalcomfort";
import { copy } from "$lib/text/copy";
import { defaultRounding, formatNumber, type Rounding } from "./numberFormat";
import type { Quantity, QuantityKind } from "./quantities";
import { unitSystem, type UnitSystem } from "./unitSystem";

/**
 * Display units. The conversion formulas live here on purpose: this is the
 * one exception to "the app never implements a formula" (ADR §3). The library
 * is called in SI, apart from a key its model info gives in km/h or hPa,
 * converted by `libraryUnitConversion` below (ADR-0002 decision 104, rule 6);
 * its own IP units (fps) are not what the tool shows (fpm), so its
 * `units_converter` is never read.
 */
export interface DisplayUnit {
  readonly symbol: string;
  /** Input step in the displayed unit (ADR §4.6). */
  readonly step: number;
  toSi(value: number): number;
  fromSi(value: number): number;
}

interface UnitPair {
  readonly si: DisplayUnit;
  readonly ip: DisplayUnit;
}

const identity = (value: number): number => value;

function sameInBothSystems(unit: Pick<DisplayUnit, "symbol" | "step">): UnitPair {
  const both: DisplayUnit = { ...unit, toSi: identity, fromSi: identity };
  return { si: both, ip: both };
}

const METRES_PER_FOOT = 0.3048;
const SECONDS_PER_MINUTE = 60;
const PASCALS_PER_INCH_OF_MERCURY = 3386.389;
const PASCALS_PER_KILOPASCAL = 1000;
const GRAMS_PER_KILOGRAM = 1000;
const POUNDS_PER_KILOPOUND = 1000;

// Both pressure kinds, vapour and atmospheric, are held in the library's
// pascals and shown in kPa and inHg: vapour pressure as in the deployed tool,
// atmospheric pressure by ADR-0002 decision 87, rule 6, where the deployed
// tool shows pascals. The two decimals of kPa read 101 325 Pa as 101.33; a
// typed value is not rounded, so 101.325 typed holds 101 325 Pa.
const pressureUnits: UnitPair = {
  si: {
    symbol: "kPa",
    step: 0.1,
    toSi: (kilopascals) => kilopascals * PASCALS_PER_KILOPASCAL,
    fromSi: (pascals) => pascals / PASCALS_PER_KILOPASCAL,
  },
  ip: {
    symbol: "inHg",
    step: 0.01,
    toSi: (inches) => inches * PASCALS_PER_INCH_OF_MERCURY,
    fromSi: (pascals) => pascals / PASCALS_PER_INCH_OF_MERCURY,
  },
};

// `satisfies Record<QuantityKind, …>`: a kind added to `QuantityKind` fails
// to compile here until the app decides how to display it.
const displayUnits = {
  temperature: {
    si: { symbol: "°C", step: 0.1, toSi: identity, fromSi: identity },
    ip: {
      symbol: "°F",
      step: 0.1,
      toSi: (fahrenheit) => ((fahrenheit - 32) * 5) / 9,
      fromSi: (celsius) => (celsius * 9) / 5 + 32,
    },
  },
  // A difference of two temperatures, UTCI's `"tr - tdb"`: a degree
  // Fahrenheit is 5/9 of a degree Celsius, and no 32 °F offset applies.
  temperatureDifference: {
    si: { symbol: "°C", step: 0.1, toSi: identity, fromSi: identity },
    ip: {
      symbol: "°F",
      step: 0.1,
      toSi: (fahrenheit) => (fahrenheit * 5) / 9,
      fromSi: (celsius) => (celsius * 9) / 5,
    },
  },
  airSpeed: {
    si: { symbol: "m/s", step: 0.05, toSi: identity, fromSi: identity },
    ip: {
      symbol: "fpm",
      step: 10,
      toSi: (feetPerMinute) => (feetPerMinute * METRES_PER_FOOT) / SECONDS_PER_MINUTE,
      fromSi: (metresPerSecond) => (metresPerSecond / METRES_PER_FOOT) * SECONDS_PER_MINUTE,
    },
  },
  percentage: sameInBothSystems({ symbol: "%", step: 1 }),
  // Stored as the library's kg/kg, shown per thousand, g/kg and lb/klb as the
  // deployed tool's psychrometric chart shows it (ADR-0002 decision 45): two
  // decimals of kg/kg read 0.01 for 30, 50 and 70 % relative humidity at 25 °C.
  humidityRatio: {
    si: {
      symbol: "g/kg",
      step: 1,
      toSi: (gramsPerKilogram) => gramsPerKilogram / GRAMS_PER_KILOGRAM,
      fromSi: (kilogramsPerKilogram) => kilogramsPerKilogram * GRAMS_PER_KILOGRAM,
    },
    ip: {
      symbol: "lb/klb",
      step: 1,
      toSi: (poundsPerKilopound) => poundsPerKilopound / POUNDS_PER_KILOPOUND,
      fromSi: (poundsPerPound) => poundsPerPound * POUNDS_PER_KILOPOUND,
    },
  },
  metabolicRate: sameInBothSystems({ symbol: "met", step: 0.1 }),
  clothingInsulation: sameInBothSystems({ symbol: "clo", step: 0.1 }),
  thermalSensation: sameInBothSystems({ symbol: "", step: 0.1 }),
  // The solar-gain inputs stay as the standard and the library give them in
  // IP too: `solar_gain` takes SI alone, and the deployed tool converts only
  // the temperature increase (ADR-0002 decision 75).
  angle: sameInBothSystems({ symbol: "°", step: 1 }),
  irradiance: sameInBothSystems({ symbol: "W/m²", step: 10 }),
  fraction: sameInBothSystems({ symbol: "", step: 0.01 }),
  // PHS's exposure limits and sweat loss, as the library gives them in both
  // systems: minutes, and the grams of sweat of the whole person.
  duration: sameInBothSystems({ symbol: "min", step: 1 }),
  mass: sameInBothSystems({ symbol: "g", step: 1 }),
  // PHS's accumulated evaporative load, as the library gives it in both systems.
  evaporativeLoad: sameInBothSystems({ symbol: "W·min/m²", step: 1 }),
  // The sports heat stress risk's level, a number with no unit
  // (`risk_level_interpolated`, 1.0 to 4.9), its Edges typed to 0.1.
  riskLevel: sameInBothSystems({ symbol: "", step: 0.1 }),
  // IREQ's clothing air permeability, in the library's unit in both systems:
  // its `units_converter` converts no such kind.
  airPermeability: sameInBothSystems({ symbol: "l/(m² s)", step: 1 }),
  // The vertical air temperature gradient: the library's °C/m in SI, °F/ft in
  // IP as ASHRAE 55 (2020 addendum a, §5.3.3.4) and the deployed tool write
  // it. A degree's difference, so no 32 °F offset.
  temperatureGradient: {
    si: { symbol: "°C/m", step: 0.1, toSi: identity, fromSi: identity },
    ip: {
      symbol: "°F/ft",
      step: 0.1,
      toSi: (fahrenheitPerFoot) => ((fahrenheitPerFoot * 5) / 9) / METRES_PER_FOOT,
      fromSi: (celsiusPerMetre) => ((celsiusPerMetre * 9) / 5) * METRES_PER_FOOT,
    },
  },
  // IREQ's duration limited exposures, in the library's hours in both systems.
  durationInHours: sameInBothSystems({ symbol: "h", step: 0.1 }),
  // A model's coefficient with no unit, PMV's adaptive coefficient and
  // expectancy factor: entered, never a result.
  coefficient: sameInBothSystems({ symbol: "", step: 0.01 }),
  // An index the library gives no unit, the environmental stress index and the
  // temperature-humidity index.
  index: sameInBothSystems({ symbol: "", step: 0.1 }),
  // A band's label (`tsv`, `stress_category`): no unit, no meaningful
  // step — it is never an editable input.
  label: sameInBothSystems({ symbol: "", step: 0 }),
  // A yes-or-no output (`acceptability_80`, `compliance`), shown as "Yes" or
  // "No": no unit, and like a label never an editable input.
  flag: sameInBothSystems({ symbol: "", step: 0 }),
  pressure: pressureUnits,
  atmosphericPressure: pressureUnits,
} satisfies Record<QuantityKind, UnitPair>;

export function displayUnitFor(quantity: Quantity, system: UnitSystem): DisplayUnit {
  const pair: UnitPair = displayUnits[quantity.kind];
  return system === unitSystem.si ? pair.si : pair.ip;
}

/**
 * How a result of a kind is rounded where it is not to the formatter's two
 * decimals (ADR-0002 decision 100): as the library's `round_output` rounds the
 * registered models' outputs of that kind, so PPD reads 5.1 % and a comfort
 * temperature 24.6 °C, and PMV keeps two. A registry test in
 * `quantities.test.ts` fails when the decimals disagree. Only a result reads
 * this, a cell of the results table or a line of a chart's hover readout, the
 * axis values among them; an entered value, its bound and the gate keep two
 * decimals.
 */
const resultRoundingByKind: Readonly<Partial<Record<QuantityKind, Rounding>>> = {
  temperature: { decimals: 1 },
  percentage: { decimals: 1 },
  duration: { decimals: 1 },
  durationInHours: { decimals: 1 },
  index: { decimals: 1 },
  mass: { decimals: 1 },
  // IREQ's required and intrinsic clothing insulations, which its `round_output` rounds to one.
  clothingInsulation: { decimals: 1 },
  // Solar gain's ERF and mean radiant temperature delta, which its `round_output` rounds to one.
  irradiance: { decimals: 1 },
  temperatureDifference: { decimals: 1 },
  // Down, so a level of 1.957 does not read 2 beside the advice for the level below.
  riskLevel: { decimals: 1, down: true },
};

/** How a result of `quantity` is rounded: as its kind is, else to the formatter's two decimals. */
export function resultRoundingOf(quantity: Quantity): Rounding {
  return resultRoundingByKind[quantity.kind] ?? defaultRounding;
}

// The unit the app holds a kind's values in, the library's SI unit, where
// its SI display unit is another: pressures are held in pascals and shown in
// kPa, the humidity ratio in kg/kg and shown in g/kg. Every other kind is held
// in its SI display unit.
const heldUnitsNotShown: Partial<Record<QuantityKind, string>> = {
  pressure: "Pa",
  atmosphericPressure: "Pa",
  humidityRatio: "kg/kg",
};

/** The unit the app holds `quantity`'s values in: the library's SI unit. */
function heldUnitOf(quantity: Quantity): string {
  return heldUnitsNotShown[quantity.kind] ?? displayUnitFor(quantity, unitSystem.si).symbol;
}

const METRES_PER_KILOMETRE = 1000;
const SECONDS_PER_HOUR = 3600;
const PASCALS_PER_HECTOPASCAL = 100;

// The units a model's info gives a key in other than the one the app holds it
// in, each with the held unit it converts from: `wind_chill_temperature`'s `v`
// and `pet_steady`'s `p_atm` (ADR-0002 decision 104, rule 6).
interface LibraryUnit {
  readonly held: string;
  convert(value: number): number;
  toHeld(value: number): number;
}

const libraryUnits: Readonly<Partial<Record<UnitSymbol, LibraryUnit>>> = {
  "km/h": {
    held: "m/s",
    convert: (metresPerSecond) => (metresPerSecond * SECONDS_PER_HOUR) / METRES_PER_KILOMETRE,
    toHeld: (kilometresPerHour) => (kilometresPerHour * METRES_PER_KILOMETRE) / SECONDS_PER_HOUR,
  },
  hPa: { held: "Pa", convert: (pascals) => pascals / PASCALS_PER_HECTOPASCAL, toHeld: (hectopascals) => hectopascals * PASCALS_PER_HECTOPASCAL },
};

/** The table's row for `unit`, `undefined` when `unit` is `quantity`'s held unit or none; throws for a unit the table does not know, or knows for another held unit. */
function libraryUnitOf(quantity: Quantity, unit: string | null | undefined): LibraryUnit | undefined {
  const held = heldUnitOf(quantity);
  if (unit === null || unit === undefined || unit === held) {
    return undefined;
  }
  const known = libraryUnits[unit as UnitSymbol];
  if (known?.held !== held) {
    throw new Error(`The app cannot convert ${quantity.label} from ${held} to ${unit}`);
  }
  return known;
}

/**
 * How a value of `quantity`, held in SI, is converted to `unit`, the unit a
 * model's info gives its key (ADR-0002 decision 104, rule 6): as it is when
 * `unit` is the held unit or none, else by the table above. Throws for a unit
 * the table does not know, or knows for another held unit.
 */
export function libraryUnitConversion(quantity: Quantity, unit: string | null | undefined): (value: number) => number {
  return libraryUnitOf(quantity, unit)?.convert ?? identity;
}

/**
 * The inverse of {@link libraryUnitConversion}: a value of `quantity` in
 * `unit`, the unit a model's info gives its key, converted to the unit the
 * app holds it in, so a declaration states a default in the library's unit.
 */
export function toHeldUnit(quantity: Quantity, unit: string | null | undefined): (value: number) => number {
  return libraryUnitOf(quantity, unit)?.toHeld ?? identity;
}

/**
 * The unit a library row of `quantity` stated in `rowUnit` is shown in, where
 * that is not the unit the app holds `quantity` in: the library's unit, in
 * both unit systems, its numbers unconverted (PHS's metabolic rate in W/m²,
 * UTCI's vapour pressure in kPa; ADR-0002 decision 93 rule 11). `undefined`
 * where the row is in the held unit or states none: it is shown as any value
 * of `quantity` is ({@link displayUnitFor}).
 */
export function unconvertedUnitFor(quantity: Quantity, rowUnit: string | null): DisplayUnit | undefined {
  if (rowUnit === null || rowUnit === heldUnitOf(quantity)) {
    return undefined;
  }
  return { symbol: rowUnit, step: 0, toSi: identity, fromSi: identity };
}

/** `quantity`'s label with its display unit in brackets, or the bare label when the unit has no symbol. */
export function labelWithUnit(quantity: Quantity, unit: DisplayUnit): string {
  return textWithUnit(quantity.label, unit);
}

/** `text` with `unit` in brackets, or bare when the unit has no symbol: a label that is not a quantity's own. */
export function textWithUnit(text: string, unit: DisplayUnit): string {
  return unit.symbol ? `${text} (${unit.symbol})` : text;
}

/**
 * `text`, already in `unit` and formatted, followed by the unit's symbol after
 * a space, or bare when the unit has no symbol. It takes text, not a number,
 * so a formatted bound (`≤ 0.2`) reads the same way as a single value.
 */
export function valueWithUnit(text: string, unit: DisplayUnit): string {
  return unit.symbol ? `${text} ${unit.symbol}` : text;
}

/**
 * The SI `value` as a row shows it in `unit`, where the label carries the
 * symbol: converted and formatted, to two decimals unless a result gives its
 * own rounding ({@link resultRoundingOf}); the dash for anything that is not a
 * finite number.
 */
export function numberInUnit(value: number, unit: DisplayUnit, rounding = defaultRounding): string {
  return Number.isFinite(value) ? formatNumber(unit.fromSi(value), rounding) : copy.notAvailable;
}

/**
 * The SI `value` as the tool shows it: {@link numberInUnit}, followed by the
 * unit's symbol as {@link valueWithUnit} writes it; the dash alone for
 * anything that is not a finite number.
 */
export function numberWithUnit(value: number, unit: DisplayUnit, rounding = defaultRounding): string {
  return Number.isFinite(value) ? valueWithUnit(numberInUnit(value, unit, rounding), unit) : copy.notAvailable;
}
