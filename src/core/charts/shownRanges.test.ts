/**
 * The Shown range (ADR-0002 decision 102): drawn cut to the axis range, set
 * only where it narrows it, and a zoom's window rounded outward to the
 * display unit's input step.
 */
import { describe, expect, it } from "vitest";
import { chartType, type ChartType } from "$lib/core/chartType";
import { dynamicChartOf, type ModelDeclaration, type Range } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";
import { defaultSlot } from "$lib/core/slot";
import { displayUnitFor } from "$lib/core/units";
import { unitSystem } from "$lib/core/unitSystem";
import { registeredModels } from "$lib/models";
import { adaptiveSpec } from "./adaptiveChart";
import { axisSweepsOf } from "./axisSweeps";
import type { ChartSpec, HoverGridTrace } from "./chartSpec";
import { chartRequestFor } from "./chartTestRequests";
import { dynamicSpec } from "./dynamicChart";
import { psychrometricSpec } from "./psychrometricChart";
import {
  areSameShownRanges,
  chartAxes,
  cutTo,
  drawnRange,
  movedInside,
  shownRangeFor,
  zoomedRange,
  type ShownRanges,
} from "./shownRanges";

const axisRange = { min: 10, max: 40 };

describe("cutTo", () => {
  it("keeps the part of a range inside the bound, and nothing where none is", () => {
    expect(cutTo({ min: 5, max: 20 }, axisRange)).toEqual({ min: 10, max: 20 });
    expect(cutTo({ min: 15, max: 35 }, axisRange)).toEqual({ min: 15, max: 35 });
    expect(cutTo({ min: 41, max: 50 }, axisRange)).toBeUndefined();
    expect(cutTo({ min: 40, max: 50 }, axisRange)).toBeUndefined();
  });
});

describe("drawnRange", () => {
  it("draws the whole axis range with no Shown range", () => {
    expect(drawnRange(axisRange, undefined)).toEqual(axisRange);
  });

  it("draws the Shown range, cut to the axis range", () => {
    expect(drawnRange(axisRange, { min: 15, max: 35 })).toEqual({ min: 15, max: 35 });
    expect(drawnRange(axisRange, { min: 0, max: 35 })).toEqual({ min: 10, max: 35 });
  });

  it("falls back to the axis range where the cut leaves nothing", () => {
    expect(drawnRange({ min: 0, max: 0.02 }, { min: 0.025, max: 0.03 })).toEqual({ min: 0, max: 0.02 });
  });
});

describe("shownRangeFor", () => {
  it("sets the range cut to the axis range where it narrows it", () => {
    expect(shownRangeFor({ min: 15, max: 35 }, axisRange)).toEqual({ min: 15, max: 35 });
    expect(shownRangeFor({ min: 15, max: 60 }, axisRange)).toEqual({ min: 15, max: 40 });
  });

  it("sets nothing for the whole axis range or a range past it", () => {
    expect(shownRangeFor(axisRange, axisRange)).toBeUndefined();
    expect(shownRangeFor({ min: 0, max: 60 }, axisRange)).toBeUndefined();
    expect(shownRangeFor({ min: 50, max: 60 }, axisRange)).toBeUndefined();
  });
});

describe("movedInside", () => {
  it("moves a window past one end back inside, its width kept", () => {
    expect(movedInside({ min: 5, max: 15 }, axisRange)).toEqual({ min: 10, max: 20 });
    expect(movedInside({ min: 35, max: 45 }, axisRange)).toEqual({ min: 30, max: 40 });
    expect(movedInside({ min: 15, max: 25 }, axisRange)).toEqual({ min: 15, max: 25 });
  });

  it("makes a window wider than the bound the bound itself", () => {
    expect(movedInside({ min: 0, max: 60 }, axisRange)).toEqual(axisRange);
    expect(movedInside({ min: 12, max: 60 }, axisRange)).toEqual(axisRange);
  });
});

describe("areSameShownRanges", () => {
  it("compares each axis by its ends", () => {
    expect(areSameShownRanges({ x: { min: 15, max: 25 } }, { x: { min: 15, max: 25 } })).toBe(true);
    expect(areSameShownRanges({}, {})).toBe(true);
    expect(areSameShownRanges({ x: { min: 15, max: 25 } }, {})).toBe(false);
    expect(areSameShownRanges({ y: { min: 15, max: 25 } }, { y: { min: 15, max: 26 } })).toBe(false);
  });
});

describe("zoomedRange", () => {
  it("rounds a temperature window outward to 0.1 °C", () => {
    const celsius = displayUnitFor(quantities.tdb, unitSystem.si);
    expect(zoomedRange([15.2371, 34.9612], celsius)).toEqual({ min: 15.2, max: 35 });
  });

  it("takes the window either way round", () => {
    const celsius = displayUnitFor(quantities.tdb, unitSystem.si);
    expect(zoomedRange([34.96, 15.24], celsius)).toEqual({ min: 15.2, max: 35 });
  });

  it("keeps a window already on the steps as it is", () => {
    const celsius = displayUnitFor(quantities.tdb, unitSystem.si);
    expect(zoomedRange([15, 35], celsius)).toEqual({ min: 15, max: 35 });
  });

  it("keeps the width of a window whole steps wide, as a pan leaves one", () => {
    const celsius = displayUnitFor(quantities.tdb, unitSystem.si);
    expect(zoomedRange([15.37, 25.37], celsius)).toEqual({ min: 15.4, max: 25.4 });
    const gramsPerKilogram = displayUnitFor(quantities.hr, unitSystem.si);
    const range = zoomedRange([5.4, 10.4], gramsPerKilogram);
    expect(range.min).toBeCloseTo(0.005, 12);
    expect(range.max).toBeCloseTo(0.01, 12);
  });

  it("rounds in the display unit and holds the range in SI", () => {
    // Humidity ratio is shown in g/kg, stepped by 1, and held in kg/kg.
    const gramsPerKilogram = displayUnitFor(quantities.hr, unitSystem.si);
    const range = zoomedRange([3.4, 14.2], gramsPerKilogram);
    expect(range.min).toBeCloseTo(0.003, 12);
    expect(range.max).toBeCloseTo(0.015, 12);
    const fahrenheit = displayUnitFor(quantities.tdb, unitSystem.ip);
    const inCelsius = zoomedRange([59.04, 94.97], fahrenheit);
    expect(fahrenheit.fromSi(inCelsius.min)).toBeCloseTo(59, 9);
    expect(fahrenheit.fromSi(inCelsius.max)).toBeCloseTo(95, 9);
  });
});

/** The middle half of `range`. */
function middleHalfOf(range: Range): Range {
  const quarter = (range.max - range.min) / 4;
  return { min: range.min + quarter, max: range.max - quarter };
}

/** `model`'s chart of `type` drawn of its default slot, showing `shownRanges`. */
function specOf(model: ModelDeclaration, type: ChartType, shownRanges: ShownRanges): ChartSpec {
  const request = { ...chartRequestFor(model, defaultSlot(model)), shownRanges };
  if (type === chartType.psychrometric) {
    return psychrometricSpec(request);
  }
  if (type === chartType.adaptive) {
    return adaptiveSpec(request);
  }
  const dynamic = dynamicChartOf(model);
  if (!dynamic) {
    throw new Error(`${model.info.label} declares no dynamic chart`);
  }
  return dynamicSpec(request, dynamic.axes);
}

describe("every registered chart draws its Shown range", () => {
  for (const model of registeredModels) {
    for (const { type } of model.charts) {
      it(`${model.info.label}'s ${type.label} chart draws and samples the middle half of each axis`, () => {
        const request = chartRequestFor(model, defaultSlot(model));
        const sweeps = axisSweepsOf(model, type, dynamicChartOf(model)?.axes ?? null, request.entryModes, request.atmosphericPressure);
        if (!sweeps) {
          throw new Error(`${model.info.label}'s ${type.label} chart has no axes`);
        }
        const shown = { x: middleHalfOf(sweeps.x.range), y: middleHalfOf(sweeps.y.range) };
        const spec = specOf(model, type, shown);
        for (const axis of chartAxes) {
          const unit = displayUnitFor(sweeps[axis].quantity, request.unitSystem);
          const expected = [unit.fromSi(shown[axis].min), unit.fromSi(shown[axis].max)];
          expect(spec.layout[axis].range[0]).toBeCloseTo(expected[0], 9);
          expect(spec.layout[axis].range[1]).toBeCloseTo(expected[1], 9);
          // The hover grid is the scan's grid, or the adaptive chart's own over the same field: it spans what is drawn.
          const grid = spec.traces.find((trace): trace is HoverGridTrace => trace.kind === "hoverGrid");
          const values = grid?.[axis] ?? [];
          expect(values[0]).toBeCloseTo(expected[0], 9);
          expect(values[values.length - 1]).toBeCloseTo(expected[1], 9);
        }
      });
    }
  }
});
