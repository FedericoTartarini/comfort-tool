/**
 * The scanned dynamic chart of an output without a Classifier (ADR-0002
 * decision 94, rules 2 and 3): its one default band, below the declared Edge,
 * is filled, its Edge stroked and the band named once in the legend and, as
 * an unlabelled band, in the readout inside it; outside it the readout gives
 * the value alone. Shown on a declaration made for the tests whose Heat Index
 * is the dry-bulb temperature plus a tenth of the relative humidity, with its
 * default Edge at 35 °C, and on PHS's rectal temperature at its 38 °C.
 */
import { describe, expect, it } from "vitest";
import { phs } from "$lib/models/phs";
import { bandColorWithoutClassifier } from "$lib/core/bandPalette";
import { addEdge, setColor, setLabel, type BandList } from "$lib/core/bands";
import { dynamicChartOf, requireScan, type ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities, type Quantity } from "$lib/core/quantities";
import { defaultSlot } from "$lib/core/slot";
import { scanWithoutClassifierTestModel } from "$lib/core/scanWithoutClassifierTestModel";
import { defaultBandListOf } from "$lib/core/writtenSession";
import { pmvPpdAshrae } from "$lib/models/pmvPpdAshrae";
import { copy } from "$lib/text/copy";
import type { ChartSpec, HoverGridTrace } from "./chartSpec";
import { bandFillsOf, edgeLinesOf, heldBetween, numberAtDisplayed, regionOf, unflippedEdgeVertices } from "./chartTestPaths";
import { chartRequestFor } from "./chartTestRequests";
import { dynamicScanFrameFor, dynamicSpec } from "./dynamicChart";
import { scannedField } from "./scan";

/**
 * `model`'s dynamic chart of its default slot, painting `bands` over `output`,
 * by default the first its scan lists, and the values its scan read.
 */
function chartOf(
  model: ModelDeclaration,
  bands: BandList,
  output: Quantity = firstOutputOf(model),
): { spec: ChartSpec; values: readonly (readonly number[])[]; numberAt: (x: number, y: number) => number } {
  const chart = dynamicChartOf(model);
  if (!chart) {
    throw new Error(`${model.info.label} declares a dynamic chart`);
  }
  const request = chartRequestFor(model, defaultSlot(model));
  const frame = dynamicScanFrameFor(model, output, chart.axes, request.entryModes, request.atmosphericPressure);
  const slot = request.slots[0].slot;
  return {
    spec: dynamicSpec({ ...request, output, bands }, chart.axes),
    values: scannedField(frame, slot).values,
    numberAt: numberAtDisplayed(frame, slot, request.unitSystem),
  };
}

function firstOutputOf(model: ModelDeclaration): Quantity {
  return requireScan(model).outputs[0].output;
}

function hoverGridOf(spec: ChartSpec): HoverGridTrace {
  const trace = spec.traces.find((candidate): candidate is HoverGridTrace => candidate.kind === "hoverGrid");
  if (!trace) {
    throw new Error("spec has no hover grid");
  }
  return trace;
}

/** The filled paths of `spec`, named or not. */
function filledPathsOf(spec: ChartSpec) {
  return spec.traces.filter((trace) => trace.kind === "path" && trace.fill !== undefined);
}

const model = scanWithoutClassifierTestModel;
const defaultBands = defaultBandListOf(model, quantities.hi);

describe("the dynamic chart of an output without a Classifier", () => {
  it("on its default list fills the one band below the Edge, strokes the Edge, and names the band once in the legend", () => {
    const { spec, values, numberAt } = chartOf(model, defaultBands);
    const fills = bandFillsOf(spec);

    expect(filledPathsOf(spec)).toHaveLength(1);
    expect(fills.map((fill) => fill.fill)).toEqual([bandColorWithoutClassifier]);
    expect(regionOf(spec, fills[0])).toEqual(heldBetween(values, { upper: 35 }, false));
    const lines = edgeLinesOf(spec);
    expect(lines).toHaveLength(1);
    expect(unflippedEdgeVertices(spec, defaultBands, numberAt)).toEqual([[]]);
    expect(spec.legend.flat().filter((item) => item.swatch === "fill")).toEqual([
      { label: copy.unlabelledBand, swatch: "fill", color: bandColorWithoutClassifier },
    ]);
  });

  it("names the unlabelled band in the readout below the Edge, and gives the value alone on it and above", () => {
    const { hoverText } = hoverGridOf(chartOf(model, defaultBands).spec);

    // Row 0, column 0: 27 °C and 0 %, a Heat Index of 27 °C.
    expect(hoverText[0][0]).toEqual([
      "Dry-bulb air temperature: 27 °C",
      "Relative humidity: 0 %",
      "Heat index: 27 °C",
      copy.unlabelledBand,
    ]);
    // Row 40, column 0: 27 °C and 80 %, a Heat Index of 35 °C, on the Edge.
    expect(hoverText[40][0]).toEqual(["Dry-bulb air temperature: 27 °C", "Relative humidity: 80 %", "Heat index: 35 °C"]);
  });

  it("with no colour on its one band fills nothing and still strokes the Edge", () => {
    const { spec } = chartOf(model, setColor(defaultBands, 0, undefined));

    expect(filledPathsOf(spec)).toEqual([]);
    expect(edgeLinesOf(spec)).toHaveLength(1);
  });

  it("split below the Edge, fills and names each coloured band, and names the band above an Edge for a value on it", () => {
    const split = setColor(setLabel(setLabel(addEdge(defaultBands, 0, defaultBands), 0, "Cool"), 1, "Mild"), 0, "#0000ff");
    const { spec } = chartOf(model, split);

    expect(bandFillsOf(spec).map((fill) => ({ label: fill.label, color: fill.fill }))).toEqual([
      { label: "Cool", color: "#0000ff" },
      { label: "Mild", color: bandColorWithoutClassifier },
    ]);
    expect(spec.legend.flat().filter((item) => item.swatch === "fill").map((item) => item.label)).toEqual(["Cool", "Mild"]);
    // Row 35, column 0: 27 °C and 70 %, a Heat Index of 34 °C, on the new Edge: the band above it.
    expect(hoverGridOf(spec).hoverText[35][0][3]).toBe("Mild");
  });
});

describe("PHS's dynamic chart on its default list", () => {
  const { spec, values } = chartOf(phs, defaultBandListOf(phs, quantities.t_re));

  it("holds one filled path, one Edge line and one Band legend item", () => {
    expect(filledPathsOf(spec)).toHaveLength(1);
    expect(edgeLinesOf(spec)).toHaveLength(1);
    expect(spec.legend.flat().filter((item) => item.swatch === "fill")).toEqual([
      { label: copy.unlabelledBand, swatch: "fill", color: bandColorWithoutClassifier },
    ]);
  });

  it("names an unlabelled band in the readout below 38 °C, and gives the rectal temperature alone above", () => {
    const { hoverText } = hoverGridOf(spec);
    const cells = values.flatMap((row, y) => row.map((value, x) => ({ value, last: hoverText[y][x][hoverText[y][x].length - 1] })));
    const below = cells.find(({ value }) => value < 37.9);
    const above = cells.find(({ value }) => value > 38.1);

    expect(below?.last).toBe(copy.unlabelledBand);
    expect(above?.last).toMatch(/^Rectal temperature: /);
  });
});

describe("PMV / PPD (ASHRAE 55)'s dynamic chart painting PPD on its default list", () => {
  const ppdBands = defaultBandListOf(pmvPpdAshrae, quantities.ppd);
  const { spec, values, numberAt } = chartOf(pmvPpdAshrae, ppdBands, quantities.ppd);

  it("scans PPD, never below Fanger's 5 %, and fills the one band where it is below 10 %, its Edge stroked there", () => {
    expect(Math.min(...values.flat())).toBeGreaterThanOrEqual(5);
    const fills = bandFillsOf(spec);
    expect(fills.map((fill) => fill.fill)).toEqual([bandColorWithoutClassifier]);
    expect(regionOf(spec, fills[0])).toEqual(heldBetween(values, { upper: 10 }, false));
    const lines = edgeLinesOf(spec);
    expect(lines).toHaveLength(1);
    expect(unflippedEdgeVertices(spec, ppdBands, numberAt)).toEqual([[]]);
    expect(spec.legend.flat().filter((item) => item.swatch === "fill")).toEqual([
      { label: copy.unlabelledBand, swatch: "fill", color: bandColorWithoutClassifier },
    ]);
  });

  it("reads PPD in the readout, naming the unlabelled band below 10 % and giving the value alone above", () => {
    const { hoverText } = hoverGridOf(spec);
    const cells = values.flatMap((row, y) => row.map((value, x) => ({ value, lines: hoverText[y][x] })));
    const below = cells.find(({ value }) => value < 9.9);
    const above = cells.find(({ value }) => value > 10.1);

    expect(below?.lines.slice(2)).toEqual([expect.stringMatching(/^PPD: [\d.]+ %$/), copy.unlabelledBand]);
    expect(above?.lines.slice(2)).toEqual([expect.stringMatching(/^PPD: [\d.]+ %$/)]);
  });
});
