/**
 * A scan whose runs fail, the library throwing on them (ADR-0002 decision 90,
 * rule 7, as noted 2026-12-14): a failed run is a point with no number, at a
 * cell and between cells alike, so the scan is still made and the chart is
 * drawn of every other point. Shown on a declaration made for the
 * tests, whose output is the dry-bulb temperature plus a tenth of the relative
 * humidity wherever its `run` does not throw, over 27 to 50 °C and 0 to 100 %.
 */
import { describe, expect, it } from "vitest";
import { testModelFailingWhere } from "$lib/core/failedRunTestModel";
import { dynamicChartOf, type ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";
import { defaultSlot } from "$lib/core/slot";
import { defaultBandListOf } from "$lib/core/writtenSession";
import { copy } from "$lib/text/copy";
import type { HoverGridTrace } from "./chartSpec";
import { chartRequestFor } from "./chartTestRequests";
import { dynamicScanFrameFor, dynamicSpec } from "./dynamicChart";
import { BISECTIONS, GRID, scannedField } from "./scan";

const q = quantities;

/** The step between two cells along the dry-bulb temperature. */
const X_STEP = (50 - 27) / (GRID - 1);

/** `model`'s default slot scanned in its dynamic chart's frame, and the request and the axes that chart is drawn of. */
function scanOf(model: ModelDeclaration) {
  const chart = dynamicChartOf(model);
  if (!chart) {
    throw new Error(`${model.info.label} declares a dynamic chart`);
  }
  const request = chartRequestFor(model, defaultSlot(model));
  const frame = dynamicScanFrameFor(model, q.hi, chart.axes, request.entryModes, request.atmosphericPressure);
  return { field: scannedField(frame, request.slots[0].slot), request, axes: chart.axes };
}

describe("a scan with failed runs", () => {
  it("runs every other cell where one cell's run fails, and reads the failed cell as one with no number, in no region and with no Violation", () => {
    // The first cell alone: 27 °C and 0 %.
    const { field } = scanOf(testModelFailingWhere((tdb, rh) => tdb === 27 && rh === 0));

    expect(field.values).toHaveLength(GRID);
    expect(field.values[0][0]).toBeNaN();
    expect(field.violations[0][0]).toEqual([]);
    expect(field.values.flat().filter((value) => Number.isNaN(value))).toHaveLength(1);
    expect(field.values[0][1]).toBeCloseTo(27 + X_STEP, 2);
    expect(field.values[1][0]).toBeCloseTo(27.2, 2);
    // Its neighbours are below 35 °C and so in the region; the failed cell is not, whatever the region asks.
    const region = field.regionWithin((value) => value < 35);
    expect(region.inside[0][0]).toBe(false);
    expect(region.inside[0][1]).toBe(true);
    expect(region.inside[1][0]).toBe(true);
    expect(field.regionWithin(() => true).inside[0][0]).toBe(false);
  });

  it("bisects a boundary across runs that fail between two cells, placing it where the runs start to give a number", () => {
    // Fails below 27.2 °C: the first column's cells, and the runs between it and the second column up to there.
    const { field } = scanOf(testModelFailingWhere((tdb) => tdb < 27.2));

    const region = field.regionWithin(() => true);

    expect(region.inside[0][0]).toBe(false);
    expect(region.inside[0][1]).toBe(true);
    // The crossing is a fraction of the way from the first column to the second, placed to 1/256 of a cell.
    const crossing = region.across[0][0];
    expect(crossing).toBeDefined();
    expect(Math.abs((crossing ?? Number.NaN) - 0.2 / X_STEP)).toBeLessThan(1 / 2 ** BISECTIONS);
  });

  it("reads no number at any cell, and paints nothing on its chart, where every run fails", () => {
    const model = testModelFailingWhere(() => true);
    const { field, request, axes } = scanOf(model);

    expect(field.values.flat().every((value) => Number.isNaN(value))).toBe(true);
    expect(field.violations.flat().every((rows) => rows.length === 0)).toBe(true);
    expect(field.regionWithin(() => true).inside.flat().some((inside) => inside)).toBe(false);
    const spec = dynamicSpec({ ...request, output: q.hi, bands: defaultBandListOf(model, q.hi) }, axes);
    const fills = spec.traces.filter((trace) => trace.kind === "path" && trace.fill !== undefined);
    expect(fills.every((trace) => trace.kind === "path" && trace.pieces.length === 0)).toBe(true);
  });

  it("draws the chart of a scan with failed cells, whose readout shows the dash at a failed cell and the number at any other", () => {
    // The hottest tenth of the chart: 47.7 °C and above.
    const model = testModelFailingWhere((tdb) => tdb > 47.7);
    const { request, axes } = scanOf(model);

    const spec = dynamicSpec({ ...request, output: q.hi, bands: defaultBandListOf(model, q.hi) }, axes);

    const hoverGrid = spec.traces.find((trace): trace is HoverGridTrace => trace.kind === "hoverGrid");
    // A readout's lines are the two swept values, then the output's.
    expect(hoverGrid?.hoverText[0][GRID - 1][2]).toBe(`${q.hi.label}: ${copy.notAvailable}`);
    expect(hoverGrid?.hoverText[0][0][2]).toBe(`${q.hi.label}: 27 °C`);
    // The one default band, below 35 °C, is still filled.
    const fills = spec.traces.filter((trace) => trace.kind === "path" && trace.fill !== undefined);
    expect(fills).toHaveLength(1);
    expect(fills[0].kind === "path" && fills[0].pieces.length).toBeGreaterThan(0);
  });
});
