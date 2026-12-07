import { describe, expect, it } from "vitest";
import { operative_tmp } from "jsthermalcomfort";
import { adaptiveSpec } from "$lib/core/charts/adaptiveChart";
import type { PointTrace } from "$lib/core/charts/chartSpec";
import { limitsOf, onlyPieceOf, zoneFillsOf, zoneLinesOf, type Vertices } from "$lib/core/charts/chartTestPaths";
import { chartRequestFor } from "$lib/core/charts/chartTestRequests";
import { containsPoint } from "$lib/core/charts/polygon";
import { enteredSlotFor } from "$lib/core/declarationTestSlots";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";
import { adaptiveEn } from "./adaptiveEn";

const q = quantities;

/** The categories, by the labels of the outputs they are the regions of, category III first, as the chart draws them. */
const LABELS = [q.acceptability_cat_iii.label, q.acceptability_cat_ii.label, q.acceptability_cat_i.label] as const;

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
  [q.acceptability_cat_i.label]: { upper: [[10, 24.1], [30, 30.7]], lower: [[10, 19.1], [30, 25.7]] },
  [q.acceptability_cat_ii.label]: { upper: [[10, 25.1], [30, 31.7]], lower: [[10, 18.1], [30, 24.7]] },
  [q.acceptability_cat_iii.label]: { upper: [[10, 26.1], [30, 32.7]], lower: [[10, 17.1], [30, 23.7]] },
} as const;
const UPPER_LIMIT_WITH_STRIP = {
  0.6: {
    [q.acceptability_cat_i.label]: [[10, 24.1], [4.2 / 0.33, 25], [10, 25], [10, 25.3], [30, 31.9]],
    [q.acceptability_cat_ii.label]: [[10, 26.3], [30, 32.9]],
    [q.acceptability_cat_iii.label]: [[10, 27.3], [30, 33.9]],
  },
  0.9: {
    [q.acceptability_cat_i.label]: [[10, 24.1], [4.2 / 0.33, 25], [10, 25], [10, 25.9], [30, 32.5]],
    [q.acceptability_cat_ii.label]: [[10, 26.9], [30, 33.5]],
    [q.acceptability_cat_iii.label]: [[10, 27.9], [30, 34.5]],
  },
  1.2: {
    [q.acceptability_cat_i.label]: [[10, 24.1], [4.2 / 0.33, 25], [10, 25], [10, 26.3], [30, 32.9]],
    [q.acceptability_cat_ii.label]: [[10, 27.3], [30, 33.9]],
    [q.acceptability_cat_iii.label]: [[10, 28.3], [30, 34.9]],
  },
} as const;

/** `model`'s running mean drawn over `min` to `max` instead of its applicability. */
function drawnOver(min: number, max: number): ModelDeclaration {
  return { ...adaptiveEn, axisRanges: [...adaptiveEn.axisRanges, { quantity: q.t_running_mean, min, max }] };
}

/** `model`'s chart at air speed `v`. */
function specAt(v: number, model: ModelDeclaration = adaptiveEn) {
  return adaptiveSpec(chartRequestFor(model, enteredSlotFor(model, { v })));
}

/** Each category's two limits as `model`'s chart draws them at air speed `v`, by the category's label. */
function limitsAt(v: number, model: ModelDeclaration = adaptiveEn): Record<string, { upper: Vertices; lower: Vertices }> {
  return Object.fromEntries(zoneLinesOf(specAt(v, model)).map((line) => [line.label, limitsOf(line)]));
}

/** Asserts a limit's vertices; a failure names the limit and lists each vertex that is off. */
function expectLimit(actual: Vertices | undefined, expected: readonly (readonly [number, number])[], label: string) {
  const off = expected.flatMap(([runningMean, operative], vertex) => {
    const drawn = actual?.[vertex];
    const on = drawn !== undefined && Math.abs(drawn[0] - runningMean) < TOLERANCE && Math.abs(drawn[1] - operative) < TOLERANCE;
    return on ? [] : [{ vertex, drawn, expected: [runningMean, operative] }];
  });
  expect({ limit: label, vertexCount: actual?.length, off }).toEqual({ limit: label, vertexCount: expected.length, off: [] });
}

describe("Adaptive (EN 16798-1)'s chart", () => {
  it("draws the running mean over its row, 10 to 30 °C, against the operative temperature over 10 to 40 °C", () => {
    const spec = specAt(0.3);
    expect(spec.layout.x.range).toEqual([10, 30]);
    expect(spec.layout.y.range).toEqual([10, 40]);
  });

  it("marks separate entry at the library's ISO 7726 operative temperature, the one adaptive_en reads", () => {
    const entered = enteredSlotFor(adaptiveEn, { tdb: 24, tr: 28, t_running_mean: 20, v: 0.3 });
    const marker = adaptiveSpec(chartRequestFor(adaptiveEn, entered)).traces.find((trace): trace is PointTrace => trace.kind === "point");
    expect(marker?.x).toBe(20);
    expect(marker?.y).toBeCloseTo(operative_tmp(24, 28, 0.3, "ISO"), 12);
  });

  it.each([0, 0.3, 0.59])("draws each category's straight limits at %s m/s, where the library adds no cooling effect", (v) => {
    const limits = limitsAt(v);
    expect(Object.keys(limits)).toEqual(LABELS);
    for (const label of LABELS) {
      expectLimit(limits[label]?.upper, STILL[label].upper, `${label} upper`);
      expectLimit(limits[label]?.lower, STILL[label].lower, `${label} lower`);
    }
  });

  it.each(MOVING_AIR)("holds the strip from 25 °C to the shifted limit in each upper limit at %s m/s", (v) => {
    const limits = limitsAt(v);
    for (const label of LABELS) {
      expectLimit(limits[label]?.upper, UPPER_LIMIT_WITH_STRIP[v][label], `${label} upper at ${v} m/s`);
      expectLimit(limits[label]?.lower, STILL[label].lower, `${label} lower at ${v} m/s`);
    }
  });

  it.each([0.3, ...MOVING_AIR])("nests the categories at %s m/s, category III outermost", (v) => {
    const [outer, middle, inner] = zoneFillsOf(specAt(v)).map(onlyPieceOf);
    for (const [within, around] of [
      [inner, middle],
      [middle, outer],
    ] as const) {
      // Moved off the two ends, where every category closes on the same running mean.
      const escaped = within!.x
        .map((x, index) => ({ x: Math.min(Math.max(x, 10 + 1e-6), 30 - 1e-6), y: within!.y[index] ?? NaN }))
        .filter((point) => !containsPoint(around!, point.x, point.y));
      expect(escaped).toEqual([]);
    }
  });

  it("draws the running means its x axis is given", () => {
    const part = limitsAt(0.3, drawnOver(15, 20));
    expectLimit(part[q.acceptability_cat_ii.label]?.upper, [[15, 26.75], [20, 28.4]], "category II upper over 15–20 °C");
  });

  it("throws for running means that end before a base line reaches 25 °C while its shifted line is past it", () => {
    // At 0.6 m/s category I's shifted line is past 25 °C from 10 °C, its base
    // line only from 12.73: over 10–12 °C the strip above 25 °C touches no
    // other part of the category.
    expect(() => limitsAt(0.6, drawnOver(10, 12))).toThrow(q.acceptability_cat_i.label);
    expect(limitsAt(0.3, drawnOver(10, 12))[q.acceptability_cat_i.label]?.upper).toHaveLength(2);
  });
});

describe("Adaptive (EN 16798-1)'s Result table", () => {
  it("leads with the three categories' acceptabilities, then the comfort temperature, then each category's limits, I to III", () => {
    // ADR-0002 decision 98, rule 3.
    expect(adaptiveEn.table.map((quantity) => quantity.key)).toEqual([
      "acceptability_cat_i",
      "acceptability_cat_ii",
      "acceptability_cat_iii",
      "tmp_cmf",
      "tmp_cmf_cat_i_low",
      "tmp_cmf_cat_i_up",
      "tmp_cmf_cat_ii_low",
      "tmp_cmf_cat_ii_up",
      "tmp_cmf_cat_iii_low",
      "tmp_cmf_cat_iii_up",
    ]);
  });
});
