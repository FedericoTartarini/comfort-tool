import { describe, expect, it } from "vitest";
import { adaptive_en } from "jsthermalcomfort";
import { adaptive_en_zone } from "./adaptive_en_zone.ts";
import type { AdaptivePoint } from "./adaptive_ashrae_zone.ts";

/** The categories, by the names of the `adaptive_en` outputs they are the regions of, category I first. */
const LABELS = ["acceptability_cat_i", "acceptability_cat_ii", "acceptability_cat_iii"] as const;
type Label = (typeof LABELS)[number];

/** The `adaptive_en` limits each category's lines follow. */
const LIMITS = {
  acceptability_cat_i: { upper: "tmp_cmf_cat_i_up", lower: "tmp_cmf_cat_i_low" },
  acceptability_cat_ii: { upper: "tmp_cmf_cat_ii_up", lower: "tmp_cmf_cat_ii_low" },
  acceptability_cat_iii: { upper: "tmp_cmf_cat_iii_up", lower: "tmp_cmf_cat_iii_low" },
} as const;

/** The running mean's applicability, [°C], `ADAPTIVE_EN_INFO`'s row. */
const [START, END] = [10, 30];

/** The air speeds that carry a cooling effect, [m/s], EN 16798-1's 0.6, 0.9 and 1.2 m/s steps. */
const MOVING_AIR = [0.6, 0.9, 1.2] as const;

/** How far a vertex may sit from the one worked by hand, [°C]. */
const TOLERANCE = 1e-9;

/**
 * Each category's limits over running means 10–30 °C, worked by hand from
 * EN 16798-1:2019's θc = 0.33 θrm + 18.8, category I at θc + 2 and θc − 3,
 * category II at + 3 and − 4, category III at + 4 and − 5, with the cooling
 * effect (1.2, 1.8 and 2.2 °C at 0.6, 0.9 and 1.2 m/s) added to the upper
 * limits from an operative temperature of 25 °C. Category I's base upper
 * limit reaches 25 °C at 4.2 / 0.33 = 12.73; categories II and III are past
 * 25 °C at 10 °C already, so their upper limits are shifted end to end.
 */
const STILL = {
  acceptability_cat_i: { upper: [[10, 24.1], [30, 30.7]], lower: [[10, 19.1], [30, 25.7]] },
  acceptability_cat_ii: { upper: [[10, 25.1], [30, 31.7]], lower: [[10, 18.1], [30, 24.7]] },
  acceptability_cat_iii: { upper: [[10, 26.1], [30, 32.7]], lower: [[10, 17.1], [30, 23.7]] },
} as const;
const UPPER_LIMIT_WITH_STRIP = {
  0.6: {
    acceptability_cat_i: [[10, 24.1], [4.2 / 0.33, 25], [10, 25], [10, 25.3], [30, 31.9]],
    acceptability_cat_ii: [[10, 26.3], [30, 32.9]],
    acceptability_cat_iii: [[10, 27.3], [30, 33.9]],
  },
  0.9: {
    acceptability_cat_i: [[10, 24.1], [4.2 / 0.33, 25], [10, 25], [10, 25.9], [30, 32.5]],
    acceptability_cat_ii: [[10, 26.9], [30, 33.5]],
    acceptability_cat_iii: [[10, 27.9], [30, 34.5]],
  },
  1.2: {
    acceptability_cat_i: [[10, 24.1], [4.2 / 0.33, 25], [10, 25], [10, 26.3], [30, 32.9]],
    acceptability_cat_ii: [[10, 27.3], [30, 33.9]],
    acceptability_cat_iii: [[10, 28.3], [30, 34.9]],
  },
} as const;

/** Each element of `items` with the one after it, in order. */
function pairsOf<T>(items: readonly T[]): [T, T][] {
  return items.slice(1).map((item, index) => [items[index], item]);
}

/** Asserts a limit's vertices; a failure names the limit and lists each vertex that is off. */
function expectLimit(actual: readonly AdaptivePoint[], expected: readonly (readonly [number, number])[], label: string) {
  const off = expected.flatMap(([runningMean, operative], vertex) => {
    const drawn = actual[vertex];
    const on =
      drawn !== undefined &&
      Math.abs(drawn.t_running_mean - runningMean) < TOLERANCE &&
      Math.abs(drawn.operative_tmp - operative) < TOLERANCE;
    return on ? [] : [{ vertex, drawn, expected: [runningMean, operative] }];
  });
  expect({ limit: label, vertex_count: actual.length, off }).toEqual({ limit: label, vertex_count: expected.length, off: [] });
}

/** Whether `point` lies inside the closed `polygon`, by the even-odd rule. */
function inside(polygon: readonly AdaptivePoint[], point: AdaptivePoint): boolean {
  return pairsOf(polygon).reduce((odd, [a, b]) => {
    const straddles = a.operative_tmp > point.operative_tmp !== b.operative_tmp > point.operative_tmp;
    const crossing =
      a.t_running_mean +
      ((point.operative_tmp - a.operative_tmp) * (b.t_running_mean - a.t_running_mean)) / (b.operative_tmp - a.operative_tmp);
    return straddles && point.t_running_mean < crossing ? !odd : odd;
  }, false);
}

/** `adaptive_en` at a running mean and an operative temperature, `tdb = tr` making it that whatever the air speed. */
function runAt(t_running_mean: number, operative_tmp: number, v: number) {
  return adaptive_en({ tdb: operative_tmp, tr: operative_tmp, t_running_mean, v, limit_inputs: false, round_output: false });
}

/** The error `run` throws; it fails the test where `run` throws none. */
function thrownBy(run: () => unknown): Error {
  try {
    run();
  } catch (error) {
    if (error instanceof Error) return error;
  }
  throw new Error("Nothing was thrown");
}

/** Calls the zone with arguments its type does not allow. */
const call = (...args: unknown[]) => () => (adaptive_en_zone as (...a: unknown[]) => unknown)(...args);

/** How far either side of a limit the region is sampled, [°C]. */
const SIDE_OFFSET = 1e-6;

describe("adaptive_en_zone", () => {
  it.each([0, 0.3, 0.59])("draws each category's straight limits at %s m/s, where the library adds no cooling effect", (v) => {
    const zone = adaptive_en_zone(v, START, END);
    expect(Object.keys(zone)).toEqual(LABELS);
    for (const label of LABELS) {
      expectLimit(zone[label].upper_limit, STILL[label].upper, `${label} upper`);
      expectLimit(zone[label].lower_limit, STILL[label].lower, `${label} lower`);
    }
  });

  it.each(MOVING_AIR)("holds the strip from 25 °C to the shifted limit in each upper limit at %s m/s", (v) => {
    const zone = adaptive_en_zone(v, START, END);
    for (const label of LABELS) {
      expectLimit(zone[label].upper_limit, UPPER_LIMIT_WITH_STRIP[v][label], `${label} upper at ${v} m/s`);
      expectLimit(zone[label].lower_limit, STILL[label].lower, `${label} lower at ${v} m/s`);
    }
  });

  it.each(LABELS.flatMap((label) => [0.3, ...MOVING_AIR].map((v) => [label, v] as const)))(
    "lays the %s lines on the limits adaptive_en returns at sampled running means, at %s m/s",
    (label, v) => {
      const { upper_limit, lower_limit } = adaptive_en_zone(v, START, END)[label];
      const sampled = [
        ...pairsOf(upper_limit).map((side) => [side, LIMITS[label].upper] as const),
        ...pairsOf(lower_limit).map((side) => [side, LIMITS[label].lower] as const),
      ]
        // A run along 25 °C or up an end is where the cooling effect starts or the chart stops, not a limit.
        .filter(([[a, b]]) => a.t_running_mean !== b.t_running_mean && !(a.operative_tmp === 25 && b.operative_tmp === 25))
        .flatMap(([[a, b], key]) =>
          // Inside each side: where the base line ends at 25 °C, the model already shifts it.
          [0.1, 0.25, 0.5, 0.75, 0.9].map((along) => {
            const t_running_mean = a.t_running_mean + along * (b.t_running_mean - a.t_running_mean);
            const operative_tmp = a.operative_tmp + along * (b.operative_tmp - a.operative_tmp);
            return { t_running_mean, operative_tmp, model: runAt(t_running_mean, operative_tmp, v)[key] };
          }),
        );
      expect(sampled.filter((point) => Math.abs((point.model ?? NaN) - point.operative_tmp) > TOLERANCE)).toEqual([]);
      expect(sampled.length).toBeGreaterThan(0);
    },
  );

  it.each(LABELS.flatMap((label) => [0.3, ...MOVING_AIR].map((v) => [label, v] as const)))(
    "holds the %s region adaptive_en accepts at %s m/s, on either side of every limit",
    (label, v) => {
      const { polygon } = adaptive_en_zone(v, START, END)[label];
      const samples = pairsOf(polygon).flatMap(([a, b]) => {
        const length = Math.hypot(b.t_running_mean - a.t_running_mean, b.operative_tmp - a.operative_tmp);
        const normal = {
          t_running_mean: -(b.operative_tmp - a.operative_tmp) / length,
          operative_tmp: (b.t_running_mean - a.t_running_mean) / length,
        };
        return [0.25, 0.5, 0.75].flatMap((along) =>
          [SIDE_OFFSET, -SIDE_OFFSET].map((offset) => ({
            t_running_mean: a.t_running_mean + along * (b.t_running_mean - a.t_running_mean) + offset * normal.t_running_mean,
            operative_tmp: a.operative_tmp + along * (b.operative_tmp - a.operative_tmp) + offset * normal.operative_tmp,
          })),
        );
      });
      // Past the drawn running means is where the chart stops, not a limit.
      const drawn = samples.filter((point) => START < point.t_running_mean && point.t_running_mean < END);
      const answers = drawn.map((point) => ({
        point,
        accepted: runAt(point.t_running_mean, point.operative_tmp, v)[label],
        inside: inside(polygon, point),
      }));
      expect(answers.filter((answer) => answer.accepted !== answer.inside)).toEqual([]);
      expect(new Set(answers.map((answer) => answer.accepted))).toEqual(new Set([true, false]));
    },
  );

  it.each([0.3, ...MOVING_AIR])("nests the categories at %s m/s, category III outermost", (v) => {
    const zone = adaptive_en_zone(v, START, END);
    const pairs: [Label, Label][] = [
      ["acceptability_cat_i", "acceptability_cat_ii"],
      ["acceptability_cat_ii", "acceptability_cat_iii"],
    ];
    for (const [inner, outer] of pairs) {
      const escaped = zone[inner].polygon
        .map((point) => ({ ...point, t_running_mean: Math.min(Math.max(point.t_running_mean, START + 1e-6), END - 1e-6) }))
        .filter((point) => !inside(zone[outer].polygon, point));
      expect(escaped, `${inner} inside ${outer}`).toEqual([]);
    }
  });

  it("closes each category as one polygon, upper limit out and lower limit back", () => {
    const zone = adaptive_en_zone(0.9, START, END);
    for (const label of LABELS) {
      const { upper_limit, lower_limit, polygon } = zone[label];
      expect(polygon).toEqual([...upper_limit, ...[...lower_limit].reverse(), upper_limit[0]]);
    }
  });

  it("draws the running means asked for, and none outside 10–30 °C", () => {
    expect(adaptive_en_zone(0.6, 0, 40)).toEqual(adaptive_en_zone(0.6, START, END));
    const part = adaptive_en_zone(0.3, 15, 20);
    expectLimit(part.acceptability_cat_ii.upper_limit, [[15, 26.75], [20, 28.4]], "category II upper over 15–20 °C");
    for (const label of LABELS) {
      expect(adaptive_en_zone(0.6, 0, 5)[label].polygon).toEqual([]);
      expect(adaptive_en_zone(0.6, 35, 40)[label].polygon).toEqual([]);
    }
  });

  it("throws for a range that ends before a base line reaches 25 °C while its shifted line is past it", () => {
    // At 0.6 m/s category I's shifted line is past 25 °C from 10 °C, its base
    // line only from 12.73: over 10–12 °C the strip above 25 °C touches no
    // other part of the band, which one polygon cannot hold.
    expect(() => adaptive_en_zone(0.6, 10, 12)).toThrow(RangeError);
    expect(() => adaptive_en_zone(0.6, 10, 12)).toThrow(/^t_running_mean_max 12 °C ends the category I band /);
    expect(adaptive_en_zone(0.3, 10, 12).acceptability_cat_i.polygon).not.toEqual([]);
  });

  it.each([
    [0.9, 10, 30],
    [0.6, 0, 5],
  ] as const)("returns a frozen zone, its categories, limits and points frozen, at %s m/s over %s–%s °C", (v, low, high) => {
    const zone = adaptive_en_zone(v, low, high);
    expect(Object.isFrozen(zone)).toBe(true);
    for (const label of LABELS) {
      const band = zone[label];
      expect(Object.isFrozen(band), label).toBe(true);
      for (const line of [band.upper_limit, band.lower_limit, band.polygon]) {
        expect(Object.isFrozen(line), label).toBe(true);
        for (const point of line) expect(Object.isFrozen(point), label).toBe(true);
      }
    }
  });

  it("throws the model's error for a NaN air speed or running mean", () => {
    const forAirSpeed = thrownBy(() => runAt(20, 25, NaN));
    const forRunningMean = thrownBy(() => runAt(NaN, 25, 0.6));
    expect(() => adaptive_en_zone(NaN, START, END)).toThrow(forAirSpeed);
    expect(() => adaptive_en_zone(0.6, NaN, END)).toThrow(forRunningMean);
    expect(() => adaptive_en_zone(0.6, START, NaN)).toThrow(forRunningMean);
  });

  it("throws TypeError for an argument of the wrong type, naming it", () => {
    for (const bad of [null, undefined, true, "1", [1], {}]) {
      expect(call(bad, START, END)).toThrow(new TypeError("v must be a number."));
      expect(call(0.6, bad, END)).toThrow(new TypeError("t_running_mean_min must be a number."));
      expect(call(0.6, START, bad)).toThrow(new TypeError("t_running_mean_max must be a number."));
    }
  });
});
