import { ADAPTIVE_ASHRAE_INFO, adaptive_ashrae } from "jsthermalcomfort";
import { describe, expect, it } from "vitest";
import { adaptiveSpec } from "$lib/core/charts/adaptiveChart";
import { adaptiveZonesOf } from "$lib/core/charts/adaptiveZones";
import type { PointTrace } from "$lib/core/charts/chartSpec";
import { hoverGridOf, limitsOf, onlyPieceOf, zoneFillsOf, zoneLinesOf, type Vertices } from "$lib/core/charts/chartTestPaths";
import { chartRequestFor, chartRequestForSlots } from "$lib/core/charts/chartTestRequests";
import { containsPoint } from "$lib/core/charts/polygon";
import { labelFor } from "$lib/core/charts/specParts";
import { enteredSlotFor } from "$lib/core/declarationTestSlots";
import { inputsReader } from "$lib/core/libraryInputs";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";
import { defaultSlot } from "$lib/core/slot";
import { unitSystem } from "$lib/core/unitSystem";
import { adaptiveAshrae } from "./adaptiveAshrae";

const q = quantities;

/**
 * Below 0.6 m/s the chart's zones are the ones the CBE Thermal Comfort Tool
 * draws at comfort.cbe.berkeley.edu, and the oracle there is that tool's own
 * vertices, quoted from `drawChart` and `redrawBounds` in
 * `comfort_tool/static/js/ASHRAE/adaptive-chart-ashrae.js` (e809c96) as
 * [running mean, (ta + tr) / 2] in °C. The tool draws each limit out to a
 * running mean of 36 and clips the picture to 10–33.5. From 0.6 m/s the chart
 * draws what `adaptive_ashrae` accepts and the tool does not: the tool steps
 * each upper limit where its base line reaches 25 °C. There the oracles are
 * the standard's equations worked by hand.
 */
const DEPLOYED = {
  [q.acceptability_80.label]: {
    upper: [[10, 24.4], [12, 25], [36, 32.46]],
    lower: [[10, 17.4], [36, 25.46]],
  },
  [q.acceptability_90.label]: {
    upper: [[10, 23.4], [15.16, 25], [36, 31.46]],
    lower: [[10, 18.4], [36, 26.46]],
  },
} as const;

/** The zones, by the labels of the outputs they are the regions of, 80 % first. */
const LABELS = [q.acceptability_80.label, q.acceptability_90.label] as const;

/**
 * How far a vertex may sit from the deployed tool's, in °C. The tool's
 * vertices are hand-rounded to two decimals; its 36 °C ends are exactly the
 * library's lines, which puts its upper 80 % limit 0.002 °C under the library
 * at 33.5.
 */
const TOLERANCE = 0.01;

/**
 * The air speeds that carry a cooling effect, [m/s], at the steps where
 * `adaptive_ashrae` adds 1.2, 1.8 and 2.2 °C.
 */
const COOLING_EFFECT_AIR_SPEEDS = [0.6, 0.9, 1.2] as const;

/**
 * Each zone's upper limit at each air speed of
 * {@link COOLING_EFFECT_AIR_SPEEDS}, over running means 10–33.5 °C, worked by
 * hand from ASHRAE 55's t_cmf = 0.31 trm + 17.8, the 80 % upper limit at
 * t_cmf + 3.5 and the 90 % at t_cmf + 2.5, each plus the cooling effect from
 * an operative temperature of 25 °C. The 80 % base line reaches 25 °C at
 * 3.7 / 0.31 = 11.94, the 90 % at 4.7 / 0.31 = 15.16. Each limit runs along its
 * base line to there, back along 25 °C to where its shifted line reaches
 * 25 °C, or to the lowest running mean and up it where the shifted line is
 * past 25 °C already, then along the shifted line.
 */
const UPPER_LIMIT_WITH_STRIP = {
  0.6: {
    [q.acceptability_80.label]: [[10, 24.4], [3.7 / 0.31, 25], [10, 25], [10, 25.6], [33.5, 32.885]],
    [q.acceptability_90.label]: [[10, 23.4], [4.7 / 0.31, 25], [3.5 / 0.31, 25], [33.5, 31.885]],
  },
  0.9: {
    [q.acceptability_80.label]: [[10, 24.4], [3.7 / 0.31, 25], [10, 25], [10, 26.2], [33.5, 33.485]],
    [q.acceptability_90.label]: [[10, 23.4], [4.7 / 0.31, 25], [10, 25], [10, 25.2], [33.5, 32.485]],
  },
  1.2: {
    [q.acceptability_80.label]: [[10, 24.4], [3.7 / 0.31, 25], [10, 25], [10, 26.6], [33.5, 33.885]],
    [q.acceptability_90.label]: [[10, 23.4], [4.7 / 0.31, 25], [10, 25], [10, 25.6], [33.5, 32.885]],
  },
} as const;

/** `model`'s running mean drawn over `min` to `max` instead of its applicability. */
function drawnOver(min: number, max: number): ModelDeclaration {
  return { ...adaptiveAshrae, axisRanges: [...adaptiveAshrae.axisRanges, { quantity: q.t_running_mean, min, max }] };
}

/** Each zone's two limits as `model`'s chart draws them at air speed `v`, by the zone's label. */
function limitsAt(v: number, model: ModelDeclaration = adaptiveAshrae): Record<string, { upper: Vertices; lower: Vertices }> {
  const spec = adaptiveSpec(chartRequestFor(model, enteredSlotFor(model, { v })));
  return Object.fromEntries(zoneLinesOf(spec).map((line) => [line.label, limitsOf(line)]));
}

/** Each element of `items` with the one after it, in order. */
function pairsOf<T>(items: readonly T[]): [T, T][] {
  return items.slice(1).map((item, index) => [items[index], item]);
}

/** The deployed polyline's operative temperature at `runningMean`, by straight interpolation between its vertices. */
function deployedAt(vertices: readonly (readonly [number, number])[], runningMean: number): number {
  for (const [[x0, y0], [x1, y1]] of pairsOf(vertices)) {
    if (runningMean <= x1) return y0 + ((runningMean - x0) * (y1 - y0)) / (x1 - x0);
  }
  throw new Error(`${runningMean} is past the deployed polyline`);
}

/**
 * Asserts a limit's vertices. The label is part of what is compared, so a
 * failure names the limit, and lists each vertex that is off by its index.
 */
function expectLimit(actual: Vertices | undefined, expected: readonly (readonly [number, number])[], label: string) {
  const off = expected.flatMap(([runningMean, operative], vertex) => {
    const drawn = actual?.[vertex];
    const on = drawn !== undefined && Math.abs(drawn[0] - runningMean) < 1e-9 && Math.abs(drawn[1] - operative) < TOLERANCE;
    return on ? [] : [{ vertex, drawn, expected: [runningMean, operative] }];
  });
  expect({ limit: label, vertexCount: actual?.length, off }).toEqual({ limit: label, vertexCount: expected.length, off: [] });
}

describe("Adaptive (ASHRAE 55)'s chart", () => {
  it("draws the deployed tool's straight limits below 0.6 m/s", () => {
    const limits = limitsAt(0.3);
    expect(Object.keys(limits)).toEqual(LABELS);
    for (const label of LABELS) {
      // The deployed tool keeps its step vertices at no cooling effect, a
      // zero-height step; the limit is the one straight segment between the ends.
      const { upper, lower } = DEPLOYED[label];
      expectLimit(limits[label]?.upper, [[10, deployedAt(upper, 10)], [33.5, deployedAt(upper, 33.5)]], `${label} upper`);
      expectLimit(limits[label]?.lower, [[10, deployedAt(lower, 10)], [33.5, deployedAt(lower, 33.5)]], `${label} lower`);
    }
  });

  it.each([0.3, 0.59])("draws the zones of still air at %s m/s, where the library adds no cooling effect", (v) => {
    expect(limitsAt(v)).toEqual(limitsAt(0));
  });

  it.each(COOLING_EFFECT_AIR_SPEEDS)("holds the strip from 25 °C to the shifted limit in each upper limit at %s m/s", (v) => {
    const limits = limitsAt(v);
    for (const label of LABELS) {
      expectLimit(limits[label]?.upper, UPPER_LIMIT_WITH_STRIP[v][label], `${label} upper at ${v} m/s`);
    }
  });

  it("breaks each upper limit where it runs up the lowest running mean at 0.9 m/s, and strokes it whole in still air", () => {
    // The shifted lines are past the onset there already, so the fill closes up
    // the end from the onset to the shifted limit: the chart's end, not a limit
    // (ADR-0002 decision 78 rule 4).
    const pieceLengthsAt = (v: number) =>
      zoneLinesOf(adaptiveSpec(chartRequestFor(adaptiveAshrae, enteredSlotFor(adaptiveAshrae, { v })))).map((line) =>
        line.pieces.map((piece) => piece.x.length),
      );
    expect(pieceLengthsAt(0.9)).toEqual([[3, 2, 2], [3, 2, 2]]);
    expect(pieceLengthsAt(0)).toEqual([[2, 2], [2, 2]]);
  });

  it.each(COOLING_EFFECT_AIR_SPEEDS)("never moves a lower limit with air speed, at %s m/s", (v) => {
    const [still, moving] = [limitsAt(0), limitsAt(v)];
    for (const label of LABELS) {
      expect(moving[label]?.lower).toEqual(still[label]?.lower);
    }
  });

  it("draws the running means its x axis is given", () => {
    // Past both base lines' 25 °C each upper limit is shifted end to end, worked by hand from ASHRAE 55's
    // t_cmf = 0.31 trm + 17.8, the 80 % limits at ±3.5, the 90 % at ±2.5 and 1.2 °C of cooling effect at 0.6 m/s.
    const past = limitsAt(0.6, drawnOver(20, 30));
    expectLimit(past[q.acceptability_80.label]?.upper, [[20, 28.7], [30, 31.8]], "80 % upper past 25 °C");
    expectLimit(past[q.acceptability_80.label]?.lower, [[20, 20.5], [30, 23.6]], "80 % lower past 25 °C");
    expectLimit(past[q.acceptability_90.label]?.upper, [[20, 27.7], [30, 30.8]], "90 % upper past 25 °C");
  });

  it("throws for running means that end before a base line reaches 25 °C while its shifted line is past it", () => {
    // At 0.6 m/s the 80 % shifted line is past 25 °C from a running mean of
    // 8.06, its base line only from 11.94: over 10–11 °C the strip above 25 °C
    // touches no other part of the zone.
    expect(() => limitsAt(0.6, drawnOver(10, 11))).toThrow(q.acceptability_80.label);
    // With no cooling effect there is no strip, and the same range draws.
    expect(limitsAt(0.3, drawnOver(10, 11))[q.acceptability_80.label]?.upper).toHaveLength(2);
  });
});

const adaptiveRequest = chartRequestFor(adaptiveAshrae, defaultSlot(adaptiveAshrae));

/**
 * The innermost acceptability `adaptive_ashrae` itself answers at `airSpeed`,
 * a running mean and an operative temperature, as its label: 90 % where it
 * accepts that, else 80 %, else none.
 */
function libraryZoneAt(airSpeed: number, runningMean: number, operative: number): string | undefined {
  const run = adaptive_ashrae({
    tdb: operative,
    tr: operative,
    t_running_mean: runningMean,
    v: airSpeed,
    limit_inputs: false,
    round_output: false,
  });
  if (run.acceptability_90) return q.acceptability_90.label;
  if (run.acceptability_80) return q.acceptability_80.label;
  return undefined;
}

describe("Adaptive's running mean axis", () => {
  const bound = ADAPTIVE_ASHRAE_INFO.inputs.t_running_mean?.applicability;

  it("spans the library's applicability, 10 to 33.5 °C today", () => {
    const spec = adaptiveSpec(adaptiveRequest);
    expect(spec.layout.x.range).toEqual([bound?.min, bound?.max]);
    expect(spec.layout.x.range).toEqual([10, 33.5]);
  });

  it("converts the same bound in IP", () => {
    const spec = adaptiveSpec({ ...adaptiveRequest, unitSystem: unitSystem.ip });
    expect(spec.layout.x.range[0]).toBeCloseTo(50, 10);
    expect(spec.layout.x.range[1]).toBeCloseTo(92.3, 10);
  });

  it("moves with the library's bound, since the declaration writes none of its own", () => {
    const info = ADAPTIVE_ASHRAE_INFO;
    const moved = {
      ...adaptiveAshrae,
      info: {
        ...info,
        inputs: { ...info.inputs, t_running_mean: { ...info.inputs.t_running_mean, applicability: { min: 12, max: 30 } } },
      },
    } satisfies ModelDeclaration;
    const spec = adaptiveSpec({ ...adaptiveRequest, model: moved });
    expect(spec.layout.x.range).toEqual([12, 30]);
  });
});


describe("Adaptive's chart against adaptive_ashrae", () => {
  it("marks the audit's example inside the 80 % band the table answers Yes for", () => {
    // A running mean of 11 °C, 25.5 °C and 0.6 m/s: the 80 % base line is at
    // 24.71 °C there, the shifted one at 25.91 °C.
    const entered = enteredSlotFor(adaptiveAshrae, { tdb: 25.5, tr: 25.5, t_running_mean: 11, v: 0.6 });
    const spec = adaptiveSpec(chartRequestFor(adaptiveAshrae, entered));
    const marker = spec.traces.find((trace): trace is PointTrace => trace.kind === "point");
    const [fill80, fill90] = zoneFillsOf(spec);
    expect({ x: marker?.x, y: marker?.y }).toEqual({ x: 11, y: 25.5 });
    expect(adaptiveAshrae.run(inputsReader(entered.values)).acceptability_80).toBe(true);
    expect(containsPoint(onlyPieceOf(fill80), 11, 25.5)).toBe(true);
    expect(containsPoint(onlyPieceOf(fill90), 11, 25.5)).toBe(false);
  });

  it("traces each compared slot's bands at its own air speed, strip included", () => {
    const airSpeeds = [0.3, 1.2];
    const request = chartRequestForSlots(adaptiveAshrae, airSpeeds.map((v) => enteredSlotFor(adaptiveAshrae, { v })));
    const spec = adaptiveSpec(request);
    expect(zoneFillsOf(spec).map((fill) => fill.pieces)).toEqual(
      request.slots.flatMap(({ slot }) => adaptiveZonesOf(adaptiveAshrae, slot, request.entryModes, request.atmosphericPressure).map((zone) => zone.rings)),
    );
    const grid = hoverGridOf(spec);
    const mismatches = grid.y.flatMap((y, row) =>
      grid.x.flatMap((x, column) => {
        const named = grid.hoverText[row]?.[column]?.slice(2);
        const expected = request.slots.flatMap((charted, position) => {
          const label = libraryZoneAt(airSpeeds[position]!, x, y);
          return label === undefined ? [] : [labelFor(charted, label)];
        });
        return JSON.stringify(named) === JSON.stringify(expected) ? [] : [{ x, y, named, expected }];
      }),
    );
    expect(mismatches).toEqual([]);
  });
});

describe("Adaptive (ASHRAE 55)'s Result table", () => {
  it("leads with the two acceptabilities, then the comfort temperature, then the limits under their shorter labels", () => {
    // ADR-0002 decision 98, rules 3 and 4.
    expect(adaptiveAshrae.table.map((quantity) => quantity.label)).toEqual([
      "80% acceptability",
      "90% acceptability",
      "Comfort temperature",
      "80% lower limit",
      "80% upper limit",
      "90% lower limit",
      "90% upper limit",
    ]);
  });
});
