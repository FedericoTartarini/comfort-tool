/**
 * The scanned dynamic chart of a model whose scan names no classified output
 * (ADR-0002 decision 93, rule 8), on a declaration made for the tests whose
 * Heat Index is the dry-bulb temperature plus a tenth of the relative
 * humidity: its one uncoloured band paints nothing, names nothing in the
 * legend and nothing in the readout; an Edge added is stroked; coloured bands
 * are filled and named, as on any Band list (`dynamicChartBands.test.ts`).
 */
import { describe, expect, it } from "vitest";
import { addEdge, setColor, setLabel, bandListWithoutClassifier, type BandList } from "$lib/core/bands";
import { dynamicChartOf } from "$lib/core/modelDeclaration";
import { defaultSlot } from "$lib/core/slot";
import { scanWithoutClassifierTestModel } from "$lib/core/scanWithoutClassifierTestModel";
import type { ChartSpec, HoverGridTrace } from "./chartSpec";
import { bandFillsOf, edgeLinesOf, heldBetween, numbersAlong, regionOf } from "./chartTestPaths";
import { chartRequestFor } from "./chartTestRequests";
import { dynamicScanFrameFor, dynamicSpec } from "./dynamicChart";
import { scannedField } from "./scan";

const model = scanWithoutClassifierTestModel;
const chart = dynamicChartOf(model);
if (!chart) {
  throw new Error("the test declaration declares a dynamic chart");
}
const axes = chart.axes;
const request = chartRequestFor(model, defaultSlot(model));
const values = scannedField(dynamicScanFrameFor(model, axes, request.entryModes, request.atmosphericPressure), request.slots[0].slot).values;

/** The test declaration's dynamic chart of its default slot, painting `bands`. */
function bandedSpec(bands: BandList): ChartSpec {
  return dynamicSpec({ ...request, bands }, axes);
}

function hoverGridOf(spec: ChartSpec): HoverGridTrace {
  const trace = spec.traces.find((candidate): candidate is HoverGridTrace => candidate.kind === "hoverGrid");
  if (!trace) {
    throw new Error("spec has no hover grid");
  }
  return trace;
}

/** The one band split at 35 °C, the lower band named "Below", the upper "Above". */
const split = setLabel(setLabel(addEdge(bandListWithoutClassifier, 0, bandListWithoutClassifier, 35), 0, "Below"), 1, "Above");

describe("the dynamic chart of a scan without a classified output", () => {
  it("on its default list holds no filled path and no Band legend item, and reads the scanned value alone", () => {
    const spec = bandedSpec(bandListWithoutClassifier);

    expect(spec.traces.filter((trace) => trace.kind === "path" && trace.fill !== undefined)).toEqual([]);
    expect(spec.legend.flat().filter((item) => item.swatch === "fill")).toEqual([]);
    // The chart's own group is empty, so dropped: the slot's alone is left.
    expect(spec.legend.map((group) => group.map((item) => item.label))).toEqual([["Input"]]);
    // Row 40, column 0: 27 °C and 80 %, a Heat Index of 35 °C.
    expect(hoverGridOf(spec).hoverText[40][0]).toEqual(["Dry-bulb air temperature: 27 °C", "Relative humidity: 80 %", "Heat index: 35 °C"]);
  });

  it("with one Edge strokes that Edge's line where the number crosses it, and fills nothing while no band has a colour", () => {
    const spec = bandedSpec(split);
    const [line] = edgeLinesOf(spec);

    expect(line.pieces.length).toBeGreaterThan(0);
    for (const number of numbersAlong(spec, line, values)) {
      expect(number).toBeCloseTo(35, 9);
    }
    expect(bandFillsOf(spec)).toEqual([]);
  });

  it("names the band above an Edge for a value on it", () => {
    const readout = hoverGridOf(bandedSpec(split)).hoverText[40];

    expect(readout[0]).toEqual(["Dry-bulb air temperature: 27 °C", "Relative humidity: 80 %", "Heat index: 35 °C", "Above"]);
    expect(readout[1][3]).toBe("Above");
  });

  it("with two coloured bands fills each over its interval and names each in the legend", () => {
    const coloured = setColor(setColor(split, 0, "#0000ff"), 1, "#ff0000");
    const spec = bandedSpec(coloured);
    const fills = bandFillsOf(spec);

    expect(fills.map((fill) => ({ label: fill.label, color: fill.fill }))).toEqual([
      { label: "Below", color: "#0000ff" },
      { label: "Above", color: "#ff0000" },
    ]);
    expect(regionOf(spec, fills[0])).toEqual(heldBetween(values, { upper: Number.POSITIVE_INFINITY }, false));
    expect(regionOf(spec, fills[1])).toEqual(heldBetween(values, { lower: 35, upper: Number.POSITIVE_INFINITY }, false));
    expect(spec.legend.flat().filter((item) => item.swatch === "fill")).toEqual([
      { label: "Below", swatch: "fill", color: "#0000ff" },
      { label: "Above", swatch: "fill", color: "#ff0000" },
    ]);
  });
});
