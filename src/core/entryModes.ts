import {
  hr_to_rh,
  psy_ta_rh,
  rh_from_dew_point,
  rh_from_vapour_pressure,
  rh_from_wet_bulb,
} from "jsthermalcomfort";
import { quantities, type Quantity } from "./quantities";

/**
 * One way of entering an entry group whose entries are held among a slot's
 * values (`core/slot.ts`'s `valueEntryGroups`). The mode decides which
 * quantities the input panel shows in place of the ones a declaration names,
 * and which of them carries the group's axis; labels come from
 * `Quantity.label` either way (ADR §4.2).
 */
export interface ValueEntryMode {
  readonly id: string;
  /** Quantities shown in place of the group's inputs as a declaration names them. */
  readonly panel: readonly Quantity[];
  /**
   * The quantity that carries the group's axis: what stands in, under this
   * mode, for a quantity only another mode of the group enters.
   */
  readonly axis: Quantity;
}

/**
 * How the user enters temperature. Its `axis` is also the temperature axis of
 * the psychrometric chart.
 */
export type TemperatureMode = ValueEntryMode;

export const temperatureMode = {
  separate: { id: "separate", panel: [quantities.tdb, quantities.tr], axis: quantities.tdb },
  operative: { id: "operative", panel: [quantities.operative_tmp], axis: quantities.operative_tmp },
} as const satisfies Record<string, TemperatureMode>;

/**
 * How the user enters the air speed, an activity-adjusted input (ADR-0002
 * decision 54). Air speed entry, the default, enters the air speed, and the
 * model is given the relative air speed derived from it; relative air speed
 * entry enters the relative air speed itself, and the model is given it
 * unchanged.
 */
export type AirSpeedMode = ValueEntryMode;

export const airSpeedMode = {
  airSpeed: { id: "air-speed", panel: [quantities.v], axis: quantities.v },
  relativeAirSpeed: { id: "relative-air-speed", panel: [quantities.vr], axis: quantities.vr },
} as const satisfies Record<string, AirSpeedMode>;

/**
 * How the user enters the clothing, an activity-adjusted input (ADR-0002
 * decision 54). Clothing insulation entry, the default, enters the clothing
 * insulation, the value the presets publish, and the model is given the
 * dynamic clothing insulation its standard's rule derives from it; dynamic
 * clothing entry enters the dynamic clothing insulation itself, and the model
 * is given it unchanged.
 */
export type ClothingMode = ValueEntryMode;

export const clothingMode = {
  clothingInsulation: { id: "clothing-insulation", panel: [quantities.clo], axis: quantities.clo },
  dynamicClothingInsulation: { id: "dynamic-clothing-insulation", panel: [quantities.clo_dynamic], axis: quantities.clo_dynamic },
} as const satisfies Record<string, ClothingMode>;

/**
 * How the user enters humidity. The entered quantity is the truth; `rh` is
 * derived in `core/slot.ts` (ADR §4.5). Each mode carries its own
 * two conversions, library calls, so no caller switches on mode identity to
 * convert. Both take a humidity (the entered value, or relative humidity),
 * the dry-bulb temperature and the session's atmospheric pressure, the order
 * of the library's conversions to relative humidity. Only humidity ratio's
 * pass the atmospheric pressure on as `p_atm`: it is the one humidity the
 * atmospheric pressure moves. `psy_ta_rh` takes a `p_atm` too, but its dew
 * point, wet-bulb temperature and vapour pressure do not depend on it
 * (ADR-0002 decision 49). Each mode also says of itself how the gate in
 * `core/applicability.ts` bounds its entry (ADR-0002 decisions 46 and 53), so
 * the gate holds no check on a mode's identity. Object order is the panel's
 * order.
 */
export interface HumidityMode {
  readonly id: string;
  readonly quantity: Quantity;
  /**
   * Which ends of relative humidity's bound, converted into this mode, the gate
   * holds an entry in this mode to: both, or the upper end only.
   */
  readonly bounded: "both" | "upper";
  /** Whether that bound reads the atmospheric pressure, so none is taken at an atmospheric pressure out of range (decision 53). */
  readonly readsAtmosphericPressure: boolean;
  /** The entered value as relative humidity, at this dry-bulb temperature and atmospheric pressure. */
  readonly toRelativeHumidity: (value: number, tdb: number, atmosphericPressure: number) => number;
  /**
   * Relative humidity expressed in this mode, at this dry-bulb temperature and
   * atmospheric pressure. A finite number for every relative humidity from 0
   * to 100, because a slot stores the answer as its entry and the gate takes
   * it as an end of the entry's bound.
   */
  readonly fromRelativeHumidity: (rh: number, tdb: number, atmosphericPressure: number) => number;
}

/**
 * The lowest dew-point temperature a dew-point entry holds, in °C. It is the
 * app's own bound, as the atmospheric pressure's is (`kindBounds` in
 * `core/quantities.ts`, ADR-0002 decision 49), and the dew-point entry mode's
 * alone, so no other temperature has it. The library gives no lower end. Air
 * at 0 % has no dew point, so `psy_ta_rh` answers NaN there, and
 * `rh_from_dew_point` stops meaning anything far below this end: it reads
 * 0 % down to about -243 °C, and Infinity or a huge number below that
 * (4.4e41 % at -300 °C). At 25 °C a dew point of -100 °C is 0.00009 %, which
 * a row shows as 0 %. Decided on 2026-12-14 (ADR-0002 decision 46's note of
 * that date).
 */
export const DEW_POINT_LOWER_END = -100;

export const humidityMode = {
  relativeHumidity: {
    id: "relative-humidity",
    quantity: quantities.rh,
    bounded: "both",
    readsAtmosphericPressure: false,
    // Every parameter named, the unused ones too, so this stays typed as the
    // three-argument signature `satisfies` narrows to: a shorter arrow here
    // would freeze to its own arity and reject the three-argument calls every
    // other caller (and mode) makes. The same holds for the atmospheric pressure
    // the other modes below take and do not use.
    toRelativeHumidity: (rh, tdb, atmosphericPressure) => rh,
    fromRelativeHumidity: (rh, tdb, atmosphericPressure) => rh,
  },
  humidityRatio: {
    id: "humidity-ratio",
    quantity: quantities.hr,
    bounded: "both",
    readsAtmosphericPressure: true,
    toRelativeHumidity: (hr, tdb, atmosphericPressure) => hr_to_rh(hr, tdb, atmosphericPressure),
    fromRelativeHumidity: (rh, tdb, atmosphericPressure) => psy_ta_rh(tdb, rh, atmosphericPressure).hr,
  },
  dewPoint: {
    id: "dew-point",
    quantity: quantities.dew_point_tmp,
    bounded: "both",
    readsAtmosphericPressure: false,
    toRelativeHumidity: (dewPoint, tdb, atmosphericPressure) => rh_from_dew_point(dewPoint, tdb),
    // The library has no dew point for 0 % and answers NaN, which no slot may
    // hold and no bound can cut. 0 % is entered as `DEW_POINT_LOWER_END`, so
    // that end is also the lower end of the entry's bound, relative humidity's
    // 0 converted. A finite dew point below it is left for the gate to cut.
    fromRelativeHumidity: (rh, tdb, atmosphericPressure) => {
      const dewPoint = psy_ta_rh(tdb, rh).dew_point_tmp;
      return Number.isFinite(dewPoint) ? dewPoint : DEW_POINT_LOWER_END;
    },
  },
  wetBulb: {
    id: "wet-bulb",
    quantity: quantities.wet_bulb_tmp,
    // `rh_from_wet_bulb` clamps to 0 – 100, so a wet bulb above the one of
    // 100 % would run at 100 %: the entry is held to that upper end (ADR-0002
    // decision 84 rule 11). `wet_bulb_tmp` at 0 % is approximate (1.9 °C at 10 °C,
    // which reads back as 16 %), so a lower end would stop valid entries
    // (`.scratch/open-points.md` B28).
    bounded: "upper",
    readsAtmosphericPressure: false,
    toRelativeHumidity: (wetBulb, tdb, atmosphericPressure) => rh_from_wet_bulb(wetBulb, tdb),
    fromRelativeHumidity: (rh, tdb, atmosphericPressure) => psy_ta_rh(tdb, rh).wet_bulb_tmp,
  },
  vapourPressure: {
    id: "vapour-pressure",
    quantity: quantities.pa,
    bounded: "both",
    readsAtmosphericPressure: false,
    toRelativeHumidity: (vapourPressure, tdb, atmosphericPressure) => rh_from_vapour_pressure(vapourPressure, tdb),
    fromRelativeHumidity: (rh, tdb, atmosphericPressure) => psy_ta_rh(tdb, rh).p_vap,
  },
} as const satisfies Record<string, HumidityMode>;
