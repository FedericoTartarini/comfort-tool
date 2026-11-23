// The category I, II and III regions of EN 16798-1's adaptive model as
// polygons: the region of running mean × operative temperature where
// `adaptive_en` answers `acceptability_cat_i`, `_ii` or `_iii` true. Every
// number is read off `adaptive_en` and `ADAPTIVE_EN_INFO` but one, the 25 °C at
// and above which the model applies the cooling effect.
import { ADAPTIVE_EN_INFO, adaptive_en } from "jsthermalcomfort";
import type { AdaptiveEN } from "jsthermalcomfort";
import type { AdaptivePoint } from "./adaptive_ashrae_zone.ts";

/** One category's region. */
export interface AdaptiveEnCategory {
  /**
   * The upper limit, from the lowest running mean to the highest: along the
   * base line, back along 25 °C wherever the category holds a strip above it,
   * and along the shifted line. Where the shifted line is past 25 °C at the
   * lowest running mean already, it runs back to there and up that end to it.
   */
  readonly upper_limit: readonly AdaptivePoint[];
  /** The lower limit, in ascending running mean. */
  readonly lower_limit: readonly AdaptivePoint[];
  /**
   * The closed polygon, crossing and touching itself nowhere: upper limit out,
   * lower limit back, and the first vertex again.
   */
  readonly polygon: readonly AdaptivePoint[];
}

/** The three categories, each under the name of the `adaptive_en` output it is the region of. */
export interface AdaptiveEnZone {
  readonly acceptability_cat_i: AdaptiveEnCategory;
  readonly acceptability_cat_ii: AdaptiveEnCategory;
  readonly acceptability_cat_iii: AdaptiveEnCategory;
}

/** The six limits of `adaptive_en` the categories follow. */
type LimitKey =
  | "tmp_cmf_cat_i_low"
  | "tmp_cmf_cat_i_up"
  | "tmp_cmf_cat_ii_low"
  | "tmp_cmf_cat_ii_up"
  | "tmp_cmf_cat_iii_low"
  | "tmp_cmf_cat_iii_up";

const LIMIT_KEYS: readonly LimitKey[] = [
  "tmp_cmf_cat_i_low",
  "tmp_cmf_cat_i_up",
  "tmp_cmf_cat_ii_low",
  "tmp_cmf_cat_ii_up",
  "tmp_cmf_cat_iii_low",
  "tmp_cmf_cat_iii_up",
];

/**
 * The operative temperature, [°C], at and above which `adaptive_en` widens the
 * upper limits by the cooling effect of elevated air speed: the library holds
 * it unexported, in `src/_internal/adaptive_cooling_effect.ts:13` at
 * `62def1c`, the one onset `adaptive_ashrae` reads too.
 */
const COOLING_EFFECT_ONSET = 25;

/**
 * Draws the category I, II and III regions of the EN 16798-1 adaptive model on
 * running mean outdoor temperature × operative temperature, as the regions
 * where `adaptive_en` answers the category's acceptability true.
 *
 * `adaptive_en` widens each upper limit by the cooling effect of an air speed
 * of 0.6 m/s or more at an operative temperature of 25 °C or more, and not
 * below it, as `adaptive_ashrae` does. So where a category's base upper line
 * lies below 25 °C and its shifted line above it, the category holds two runs
 * of operative temperature: up to the base line, and from 25 °C up to the
 * shifted line. The run between the base line and 25 °C is left out.
 *
 * Each category is traced as one simple polygon:
 * - its upper limit runs along the base line to where it reaches 25 °C;
 * - back along 25 °C to where the shifted line reaches it;
 * - along the shifted line.
 * Where the shifted line is past 25 °C at the lowest running mean already, the
 * run along 25 °C goes back to there instead and up that end to the shifted
 * line. Below 0.6 m/s the model adds no cooling effect, and each upper limit is
 * the one straight base line. The lower limits never shift.
 *
 * The model is evaluated at the ends of the running-mean interval: in still
 * air for the base lines, and at the given air speed at 25 °C for the shifted
 * lines. Where a line reaches 25 °C is interpolated along it, the lines being
 * straight.
 *
 * Output is SI: no unit conversion. The running mean is clipped to the
 * model's applicability, 10–30 °C, whatever range is asked for. The zone, its
 * categories, their limits and their points are frozen.
 *
 * @param v - air speed, [m/s]. Below 0.6 m/s there is no cooling effect
 * @param t_running_mean_min - the lowest running mean to draw, [°C]
 * @param t_running_mean_max - the highest running mean to draw, [°C]
 * @returns the three categories under the names of the `adaptive_en` outputs
 * they are the regions of
 * @throws `TypeError` for an argument that is not a number; `adaptive_en`'s own
 * error for a NaN `v` or running mean; `RangeError` where a category's shifted
 * line reaches 25 °C by `t_running_mean_max` and its base line does not pass
 * it, since the strip there touches the rest of the category nowhere, or at
 * one point, and one polygon cannot hold both; `Error` for a limit the model
 * gives no value for.
 *
 * @example
 * ```ts
 * import { adaptive_en_zone } from "jsthermalcomfort";
 * const zone = adaptive_en_zone(0.6, 10, 30);
 * console.log(zone.acceptability_cat_i.upper_limit);
 * // to two decimals: [{ t_running_mean: 10, operative_tmp: 24.1 }, { t_running_mean: 12.73, operative_tmp: 25 },
 * //  { t_running_mean: 10, operative_tmp: 25 }, { t_running_mean: 10, operative_tmp: 25.3 },
 * //  { t_running_mean: 30, operative_tmp: 31.9 }]
 * ```
 */
export function adaptive_en_zone(v: number, t_running_mean_min: number, t_running_mean_max: number): AdaptiveEnZone {
  for (const [key, value] of Object.entries({ v, t_running_mean_min, t_running_mean_max })) {
    if (typeof (value as unknown) !== "number") throw new TypeError(`${key} must be a number.`);
  }
  const bound = ADAPTIVE_EN_INFO.inputs.t_running_mean.applicability;
  const start = Math.max(t_running_mean_min, bound.min);
  const end = Math.min(t_running_mean_max, bound.max);
  if (start >= end) {
    const nothing: AdaptiveEnCategory = Object.freeze({
      upper_limit: Object.freeze([]),
      lower_limit: Object.freeze([]),
      polygon: Object.freeze([]),
    });
    return Object.freeze({ acceptability_cat_i: nothing, acceptability_cat_ii: nothing, acceptability_cat_iii: nothing });
  }

  // `tdb = tr` makes the operative temperature that value whatever the air
  // speed's weighting of the two.
  const readLimits = (t_running_mean: number, air_speed: number, operative_tmp: number): Readonly<Record<LimitKey, number>> => {
    const limits: Pick<AdaptiveEN, LimitKey> = adaptive_en({
      tdb: operative_tmp,
      tr: operative_tmp,
      t_running_mean,
      v: air_speed,
      limit_inputs: false,
      round_output: false,
    });
    const limitOf = (key: LimitKey): number => {
      const value = limits[key];
      if (value === null) {
        throw new Error(`${key} of adaptive_en is null at a running mean of ${t_running_mean} °C and ${air_speed} m/s.`);
      }
      return value;
    };
    return Object.fromEntries(LIMIT_KEYS.map((key) => [key, limitOf(key)])) as Record<LimitKey, number>;
  };
  // Still air, so no cooling effect whatever the operative temperature.
  const still_start = readLimits(start, 0, COOLING_EFFECT_ONSET);
  const still_end = readLimits(end, 0, COOLING_EFFECT_ONSET);
  // The entered air speed at the onset, where any cooling effect applies.
  const moving_start = readLimits(start, v, COOLING_EFFECT_ONSET);
  const moving_end = readLimits(end, v, COOLING_EFFECT_ONSET);
  const point = (t_running_mean: number, operative_tmp: number): AdaptivePoint => Object.freeze({ t_running_mean, operative_tmp });
  // Where a straight line from `from` at the start to `to` at the end reaches the onset.
  const onsetAlong = (from: number, to: number): number => start + ((COOLING_EFFECT_ONSET - from) * (end - start)) / (to - from);

  const traceUpperLimit = (category: string, upper: LimitKey): [AdaptivePoint, ...AdaptivePoint[]] => {
    const [base_start, base_end] = [still_start[upper], still_end[upper]];
    const [shifted_start, shifted_end] = [moving_start[upper], moving_end[upper]];
    const base: [AdaptivePoint, AdaptivePoint] = [point(start, base_start), point(end, base_end)];
    const shifted: [AdaptivePoint, AdaptivePoint] = [point(start, shifted_start), point(end, shifted_end)];
    // The library applies no cooling effect below 0.6 m/s.
    if (shifted_start === base_start && shifted_end === base_end) return base;
    // Every limit at the onset or above: shifted end to end.
    if (base_start >= COOLING_EFFECT_ONSET) return shifted;
    // The shifted line never reaches the onset, so there is no strip.
    if (shifted_end < COOLING_EFFECT_ONSET) return base;
    if (base_end <= COOLING_EFFECT_ONSET) {
      throw new RangeError(
        `t_running_mean_max ${t_running_mean_max} °C ends the category ${category} band at ${v} m/s where its shifted ` +
          `upper limit reaches ${COOLING_EFFECT_ONSET} °C and the base one does not, so the strip above it touches no ` +
          `other part of the band.`,
      );
    }
    const base_onset = point(onsetAlong(base_start, base_end), COOLING_EFFECT_ONSET);
    const along_onset =
      shifted_start > COOLING_EFFECT_ONSET
        ? [point(start, COOLING_EFFECT_ONSET), shifted[0]]
        : [point(onsetAlong(shifted_start, shifted_end), COOLING_EFFECT_ONSET)];
    return [base[0], base_onset, ...along_onset, shifted[1]];
  };

  const traceCategory = (category: string, upper: LimitKey, lower: LimitKey): AdaptiveEnCategory => {
    const upper_limit = traceUpperLimit(category, upper);
    const lower_limit = [point(start, still_start[lower]), point(end, still_end[lower])];
    return Object.freeze({
      upper_limit: Object.freeze(upper_limit),
      lower_limit: Object.freeze(lower_limit),
      polygon: Object.freeze([...upper_limit, ...[...lower_limit].reverse(), upper_limit[0]]),
    });
  };

  return Object.freeze({
    acceptability_cat_i: traceCategory("I", "tmp_cmf_cat_i_up", "tmp_cmf_cat_i_low"),
    acceptability_cat_ii: traceCategory("II", "tmp_cmf_cat_ii_up", "tmp_cmf_cat_ii_low"),
    acceptability_cat_iii: traceCategory("III", "tmp_cmf_cat_iii_up", "tmp_cmf_cat_iii_low"),
  });
}
