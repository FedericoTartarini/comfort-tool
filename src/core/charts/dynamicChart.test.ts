import { describe, expect, it } from "vitest";
import { enteredSlotFor, entryModesWithAirSpeed, entryModesWithClothing, entryModesWithTemperature } from "$lib/core/declarationTestSlots";
import { chartColors } from "$lib/core/bandPalette";
import { airSpeedMode, clothingMode, temperatureMode } from "$lib/core/entryModes";
import { inputsReader } from "$lib/core/libraryInputs";
import {
  dynamicChartOf,
  optionsOf,
  requireAxisRange,
  type ComfortZone,
  type DeclaredDynamicChart,
  type ModelDeclaration,
} from "$lib/core/modelDeclaration";
import { palette } from "$lib/core/palette";
import { quantities, type Quantity } from "$lib/core/quantities";
import { enteredQuantities, defaultSlot, withOption, withSlotOffset, type Slot } from "$lib/core/slot";
import { displayUnitFor } from "$lib/core/units";
import { unitSystem } from "$lib/core/unitSystem";
import { copy } from "$lib/text/copy";
import { heatIndexRothfusz } from "$lib/models/heatIndexRothfusz";
import { pmvPpdAshrae } from "$lib/models/pmvPpdAshrae";
import { pmvPpdIso } from "$lib/models/pmvPpdIso";
import type { ChartRequest } from "./chartRequest";
import type { ChartSpec, HoverGridTrace, PathTrace, PointTrace } from "./chartSpec";
import { regionOf, zoneFillsOf, zoneLinesOf } from "./chartTestPaths";
import { chartRequestFor, chartRequestForSlots } from "./chartTestRequests";
import { dynamicAxisQuantities, dynamicScanFrameFor, dynamicSpec, resolvedAxes } from "./dynamicChart";
import { requireScannedOutput, scannedField } from "./scan";

const q = quantities;

const isoChart = dynamicChartOf(pmvPpdIso);
if (!isoChart) {
  throw new Error("pmvPpdIso no longer declares a dynamic chart");
}

const slot = enteredSlotFor(pmvPpdIso, { tdb: 26, tr: 26 });

const request = chartRequestFor(pmvPpdIso, slot);

/** PMV (ISO 7730)'s own air speed, which every slot here keeps. */
const { v } = inputsReader(defaultSlot(pmvPpdIso).values);

/** The range `pmvPpdIso` declares for `quantity`, as the layout writes a range. */
function declaredRangeOf(quantity: Quantity): [number, number] {
  const { min, max } = requireAxisRange(pmvPpdIso, quantity);
  return [min, max];
}

function markerOf(spec: { traces: readonly { kind: string }[] }): PointTrace | undefined {
  return spec.traces.find((trace): trace is PointTrace => trace.kind === "point");
}

/** `at(-1)`, which this project's ES2020 target does not have. */
function last<T>(row: readonly T[]): T {
  return row[row.length - 1];
}

/** Slot 1's scanned number in `drawn`'s dynamic chart on `axes`, `[yIndex][xIndex]`, in SI: the field every region is traced from. */
function scannedValuesOf(drawn: ChartRequest, axes: Parameters<typeof dynamicSpec>[1]): readonly (readonly number[])[] {
  const frame = dynamicScanFrameFor(drawn.model, requireScannedOutput(drawn), axes, drawn.entryModes, drawn.atmosphericPressure);
  return scannedField(frame, drawn.slots[0].slot).values;
}

/** Whether every vertex of `line` is a vertex of `fill`'s rings: the line runs along the fill's boundary. */
function runsAlong(line: PathTrace, fill: PathTrace): boolean {
  const vertices = new Set(fill.pieces.flatMap((ring) => ring.x.map((x, index) => `${x} ${ring.y[index]}`)));
  return line.pieces.every((piece) => piece.x.every((x, index) => vertices.has(`${x} ${piece.y[index]}`)));
}

function hoverGridOf(spec: ChartSpec): HoverGridTrace {
  const trace = spec.traces.find((candidate): candidate is HoverGridTrace => candidate.kind === "hoverGrid");
  if (!trace) {
    throw new Error("spec has no hover grid");
  }
  return trace;
}

/** `model`'s dynamic chart. */
function dynamicOf(model: ModelDeclaration): DeclaredDynamicChart {
  const chart = dynamicChartOf(model);
  if (!chart) {
    throw new Error(`${model.info.label} no longer declares a dynamic chart`);
  }
  return chart;
}

/** The Comfort zones `model`'s scan declares, largest first. */
function declaredZonesOf(model: ModelDeclaration): ComfortZone[] {
  return [...(model.scan?.comfortZones ?? [])].sort((a, b) => b.limit - a.limit);
}

describe("dynamicSpec", () => {
  it("scans a square field across the declared axis ranges", () => {
    const spec = dynamicSpec(request, isoChart.axes);
    const { x, y, hoverText } = hoverGridOf(spec);
    // One grid count for both axes, whatever it is; the hover text follows
    // the axes rather than a number restated here.
    const grid = x.length;
    expect(y).toHaveLength(grid);
    expect(hoverText).toHaveLength(grid);
    expect(hoverText[0]).toHaveLength(grid);
    // The declared ranges, which are what the deployed tool draws, not
    // ISO 7730's applicability bounds.
    expect([x[0], last(x)]).toEqual(declaredRangeOf(q.tdb));
    expect([y[0], last(y)]).toEqual(declaredRangeOf(q.v));
  });

  it("keeps its y axis on the plot's left (ADR-0002 decision 89, rule 7)", () => {
    expect(dynamicSpec(request, isoChart.axes).layout.y.side).not.toBe("right");
  });

  it("puts a lower number at a cold still point than at a warm one", () => {
    // The scan's own number, signed.
    const values = scannedValuesOf(request, isoChart.axes);
    // Cold and still at the bottom left, warm and still at the bottom right.
    expect(values[0][0]).toBeLessThan(last(values[0]));
  });

  it("marks the value the user entered, not the derived one", () => {
    const marker = markerOf(dynamicSpec(request, isoChart.axes));
    expect(marker?.x).toBe(26);
    // The library is called with vr = v_relative(v, met); the axis is the entered v.
    expect(marker?.y).toBe(v);
  });

  it("sweeps a swapped axis just as well", () => {
    const { x, y } = hoverGridOf(dynamicSpec(request, { x: q.clo, y: q.met }));
    expect([x[0], last(x)]).toEqual(declaredRangeOf(q.clo));
    expect([y[0], last(y)]).toEqual(declaredRangeOf(q.met));
  });

  it("converts both axes to the displayed unit, every zone's vertex the SI vertex converted", () => {
    const spec = dynamicSpec({ ...request, unitSystem: unitSystem.ip }, isoChart.axes);
    const { x, y } = hoverGridOf(spec);
    // 10 °C and 1 m/s, the declared ends.
    expect(x[0]).toBeCloseTo(50, 10);
    expect(last(y)).toBeCloseTo(196.85, 2);
    expect(spec.layout.y.title).toContain("fpm");
    const [xUnit, yUnit] = [displayUnitFor(q.tdb, unitSystem.ip), displayUnitFor(q.v, unitSystem.ip)];
    const si = zoneFillsOf(dynamicSpec(request, isoChart.axes));
    const ip = zoneFillsOf(spec);
    expect(ip).toHaveLength(si.length);
    ip.forEach((zone, position) => {
      expect(zone.pieces).toEqual(si[position].pieces.map((ring) => ({ x: ring.x.map((value) => xUnit.fromSi(value)), y: ring.y.map((value) => yUnit.fromSi(value)) })));
    });
  });
});

/**
 * One slot and no Band list, as the Standard page asks with Compare off
 * (ADR-0002 decision 58): the slot's Comfort zones traced from its scan,
 * exactly as each of two slots paints its own, and no band.
 */
describe("the scanned dynamic chart of one slot", () => {
  const spec = dynamicSpec(request, isoChart.axes);

  it("paints PMV (ISO 7730)'s four Comfort zones, nested, largest first, and one marker", () => {
    const fills = zoneFillsOf(spec);
    expect(fills.map((zone) => zone.label)).toEqual(declaredZonesOf(pmvPpdIso).map((zone) => copy.zoneLegend(zone)));
    expect(fills).toHaveLength(4);
    const regions = fills.map((fill) => regionOf(spec, fill));
    regions.slice(1).forEach((inner, level) => {
      const outer = regions[level];
      expect(inner.every((row, yIndex) => row.every((held, xIndex) => !held || outer[yIndex][xIndex]))).toBe(true);
    });
    expect(spec.traces.filter((trace) => trace.kind === "point")).toHaveLength(1);
  });

  it("paints each zone as a fill in the slot's hue by its level, and after every fill its line along the fill's boundary", () => {
    const zones = declaredZonesOf(pmvPpdIso);
    const hue = palette.slots[0];
    const fills = zoneFillsOf(spec);
    const lines = zoneLinesOf(spec);
    expect(spec.traces.slice(0, 2 * zones.length)).toEqual([...fills, ...lines]);
    expect(fills.map((fill) => [fill.color, fill.fill])).toEqual(zones.map((_, level) => Array(2).fill(chartColors.zoneFill(hue, level, zones.length))));
    expect(lines.map((line) => [line.label, line.color, line.width, line.fill])).toEqual(
      zones.map((zone) => [copy.zoneLegend(zone), chartColors.zoneLine(hue), chartColors.zoneLineWidth, undefined]),
    );
    lines.forEach((line, index) => {
      expect(line.pieces.length).toBeGreaterThan(0);
      expect(runsAlong(line, fills[index])).toBe(true);
    });
  });

  it("paints them as the first of two slots paints its own, named without the slot", () => {
    const two = dynamicSpec(chartRequestForSlots(pmvPpdIso, [slot, slot]), isoChart.axes);
    const unnamed = ({ label: _label, ...zone }: PathTrace) => zone;
    expect(zoneFillsOf(spec).map(unnamed)).toEqual(zoneFillsOf(two).slice(0, 4).map(unnamed));
    expect(zoneLinesOf(spec).map(unnamed)).toEqual(zoneLinesOf(two).slice(0, 4).map(unnamed));
  });

  it("paints PMV (ASHRAE 55)'s one Comfort zone and one marker", () => {
    const ashrae = dynamicOf(pmvPpdAshrae);
    const drawn = dynamicSpec(chartRequestFor(pmvPpdAshrae, defaultSlot(pmvPpdAshrae)), ashrae.axes);
    expect(zoneFillsOf(drawn).map((zone) => zone.label)).toEqual(declaredZonesOf(pmvPpdAshrae).map((zone) => copy.zoneLegend(zone)));
    expect(zoneLinesOf(drawn).map((zone) => zone.label)).toEqual(declaredZonesOf(pmvPpdAshrae).map((zone) => copy.zoneLegend(zone)));
    expect(drawn.traces.filter((trace) => trace.kind === "point")).toHaveLength(1);
  });

  it("paints Heat Index's marker alone, its output being no PMV", () => {
    const heat = dynamicOf(heatIndexRothfusz);
    const drawn = dynamicSpec(chartRequestFor(heatIndexRothfusz, defaultSlot(heatIndexRothfusz)), heat.axes);
    expect(drawn.traces.filter((trace) => trace.hover === "off").map((trace) => trace.kind)).toEqual(["point"]);
    expect(drawn.legend.map((group) => group.map((item) => item.swatch))).toEqual([["marker"]]);
  });

  it("starts Heat Index's temperature axis where the regression holds", () => {
    const heat = dynamicOf(heatIndexRothfusz);
    const heatRequest = chartRequestFor(heatIndexRothfusz, defaultSlot(heatIndexRothfusz));
    expect(dynamicSpec(heatRequest, heat.axes).layout.x.range).toEqual([27, 50]);
    const [ipMin, ipMax] = dynamicSpec({ ...heatRequest, unitSystem: unitSystem.ip }, heat.axes).layout.x.range;
    expect(ipMin).toBeCloseTo(80.6, 2);
    expect(ipMax).toBeCloseTo(122, 2);
  });

  it("ends PMV (ISO 7730)'s temperature axis at its 30 °C entry bound, in either entry mode", () => {
    const operative = chartRequestFor(pmvPpdIso, enteredSlotFor(pmvPpdIso, { operative_tmp: 26 }));
    for (const drawn of [request, operative]) {
      expect(dynamicSpec(drawn, isoChart.axes).layout.x.range).toEqual([10, 30]);
    }
    const [ipMin, ipMax] = dynamicSpec({ ...request, unitSystem: unitSystem.ip }, isoChart.axes).layout.x.range;
    expect(ipMin).toBeCloseTo(50, 2);
    expect(ipMax).toBeCloseTo(86, 2);
  });

  it.each([1, 3])("draws the fills, the outlines, the hover grid, then the markers, of %i slot(s)", (count) => {
    const drawn = dynamicSpec(chartRequestForSlots(pmvPpdIso, Array.from({ length: count }, () => slot)), isoChart.axes);
    const markers = drawn.traces.filter((trace) => trace.kind === "point");
    expect(markers).toHaveLength(count);
    expect(drawn.traces).toEqual([...zoneFillsOf(drawn), ...zoneLinesOf(drawn), hoverGridOf(drawn), ...markers]);
  });

  it("reads both axis values and the slot's number in every cell, and no band", () => {
    const { hoverText } = hoverGridOf(spec);
    // A line past the third is a broken bound's sentence alone ("the scanned chart's hover readout" below).
    expect(hoverText.flat().every((readout) => readout.length >= 3 && readout.slice(3).every((line) => line.includes(" must be ")))).toBe(true);
    expect(spec.traces.filter((trace) => trace.hover !== "off").map((trace) => trace.kind)).toEqual(["hoverGrid"]);
  });

  it("carries one legend: every zone, then the slot, in the slot's one group", () => {
    expect(spec.legend.map((group) => group.map((item) => [item.label, item.swatch]))).toEqual([
      [...declaredZonesOf(pmvPpdIso).map((zone) => [copy.zoneLegend(zone), "fill"]), ["Input", "marker"]],
    ]);
  });
});

describe("a model's own number in the scanned field", () => {
  const chart = dynamicOf(pmvPpdIso);

  /** A model whose PMV is `value` at every point of the field. */
  function flatModel(value: number): ModelDeclaration {
    return { ...pmvPpdIso, run: () => ({ pmv: value, warnings: [] }) } satisfies ModelDeclaration;
  }

  function flat(value: number): ChartSpec {
    return dynamicSpec({ ...request, model: flatModel(value) }, chart.axes);
  }

  function numberAt(value: number): number {
    return scannedValuesOf({ ...request, model: flatModel(value) }, chart.axes)[0][0];
  }

  it("is handed on, wherever it falls", () => {
    expect(numberAt(-500)).toBe(-500);
    expect(numberAt(0)).toBe(0);
    expect(numberAt(0.3)).toBe(0.3);
    expect(numberAt(250)).toBe(250);
  });

  it("keeps no number only where the model gives none", () => {
    expect(numberAt(Number.NaN)).toBeNaN();
  });

  it("reads a dash for the output where the model gives no number, as the results table does", () => {
    expect(hoverGridOf(flat(Number.NaN)).hoverText[0][0][2]).toBe(`${q.pmv.label}: ${copy.notAvailable}`);
  });
});

describe("dynamicAxisQuantities", () => {
  it("offers every entered quantity the chart declares a range for", () => {
    const separate = dynamicAxisQuantities(pmvPpdIso, entryModesWithTemperature(temperatureMode.separate));
    // Every entered quantity, humidity included: no standard bounds `rh`, and
    // an axis range is a viewport rather than an applicability bound.
    expect(separate).toEqual(enteredQuantities(pmvPpdIso, entryModesWithTemperature(temperatureMode.separate)));
    expect(separate).toContain(q.rh);
  });

  it("follows the temperature entry mode", () => {
    const operative = dynamicAxisQuantities(pmvPpdIso, entryModesWithTemperature(temperatureMode.operative));
    expect(operative).toContain(q.operative_tmp);
    expect(operative).not.toContain(q.tdb);
  });

  it("never offers a yes-or-no quantity, which has no range to sweep", () => {
    const model = {
      ...pmvPpdIso,
      inputs: [...pmvPpdIso.inputs, { quantity: q.compliance, value: 0 }],
    } satisfies ModelDeclaration;
    expect(enteredQuantities(model, entryModesWithTemperature(temperatureMode.separate))).toContain(q.compliance);
    expect(dynamicAxisQuantities(model, entryModesWithTemperature(temperatureMode.separate))).not.toContain(q.compliance);
  });
});

describe("axes across a temperature entry mode switch", () => {
  it("sweeps the operative temperature when a remembered tdb axis no longer exists", () => {
    // isoChart.axes.x is tdb, which the slot no longer holds.
    const drawn = chartRequestFor(pmvPpdIso, enteredSlotFor(pmvPpdIso, { operative_tmp: 26 }));
    const spec = dynamicSpec(drawn, isoChart.axes);
    expect(spec.layout.x.title).toContain(q.operative_tmp.label);
    // The whole field would carry one number if the sweep were being discarded.
    expect(new Set(scannedValuesOf(drawn, isoChart.axes).flat()).size).toBeGreaterThan(1);
    expect(markerOf(spec)?.x).toBe(26);
  });

  it("moves the second axis off the first when the mode maps both onto operative_tmp", () => {
    // tdb × tr is a chart under separate entry; under operative entry both
    // become operative_tmp, and a quantity against itself is not a chart.
    const axes = resolvedAxes(pmvPpdIso, { x: q.tdb, y: q.tr }, entryModesWithTemperature(temperatureMode.operative));
    expect(axes.x).toBe(q.operative_tmp);
    expect(axes.y).not.toBe(q.operative_tmp);
    expect(dynamicAxisQuantities(pmvPpdIso, entryModesWithTemperature(temperatureMode.operative))).toContain(axes.y);
  });

  it("leaves axes that do not collide alone", () => {
    expect(resolvedAxes(pmvPpdIso, { x: q.tdb, y: q.v }, entryModesWithTemperature(temperatureMode.separate))).toEqual({ x: q.tdb, y: q.v });
  });
});

describe("axes across an air-speed entry mode switch", () => {
  const corrected = entryModesWithAirSpeed(airSpeedMode.relativeAirSpeed);

  it("offers the relative air speed where it offered the air speed", () => {
    const offered = dynamicAxisQuantities(pmvPpdIso, corrected);
    expect(offered).toContain(q.vr);
    expect(offered).not.toContain(q.v);
    expect(dynamicAxisQuantities(pmvPpdIso, entryModesWithAirSpeed(airSpeedMode.airSpeed))).toContain(q.v);
  });

  it("sweeps the relative air speed when a remembered air-speed axis no longer exists, and marks the entry", () => {
    // isoChart.axes.y is v, which the slot no longer holds.
    const drawn = chartRequestFor(pmvPpdIso, enteredSlotFor(pmvPpdIso, { vr: 0.4 }));
    const spec = dynamicSpec(drawn, isoChart.axes);
    expect(spec.layout.y.title).toContain(q.vr.label);
    expect(new Set(scannedValuesOf(drawn, isoChart.axes).flat()).size).toBeGreaterThan(1);
    expect(markerOf(spec)?.y).toBe(0.4);
  });

  it("draws the relative air speed as far as the air speed", () => {
    const spec = dynamicSpec(chartRequestFor(pmvPpdIso, enteredSlotFor(pmvPpdIso, { vr: 0.4 })), isoChart.axes);
    expect(spec.layout.y.range).toEqual(declaredRangeOf(q.v));
  });

  it("gives the model the swept relative air speed unchanged, so the field is the one the air speed gives at the same vr", () => {
    // At met 1 the activity adds nothing, so v and vr are one number and the two fields one field.
    const fieldOf = (entered: Parameters<typeof enteredSlotFor>[1]) =>
      scannedValuesOf(chartRequestFor(pmvPpdIso, enteredSlotFor(pmvPpdIso, entered)), { x: q.tdb, y: q.clo });
    expect(fieldOf({ vr: 0.4, met: 1 })).toEqual(fieldOf({ v: 0.4, met: 1 }));
    expect(fieldOf({ vr: 0.4, met: 2 })).not.toEqual(fieldOf({ v: 0.4, met: 2 }));
  });
});

describe("axes across a clothing entry mode switch", () => {
  const corrected = entryModesWithClothing(clothingMode.dynamicClothingInsulation);
  const clothingAxes = { x: q.tdb, y: q.clo };

  it("offers the dynamic clothing insulation where it offered the clothing insulation", () => {
    const offered = dynamicAxisQuantities(pmvPpdIso, corrected);
    expect(offered).toContain(q.clo_dynamic);
    expect(offered).not.toContain(q.clo);
    expect(dynamicAxisQuantities(pmvPpdIso, entryModesWithClothing(clothingMode.clothingInsulation))).toContain(q.clo);
  });

  it("sweeps the dynamic clothing insulation when a remembered clothing axis no longer exists, as far as it drew the clothing, and marks the entry", () => {
    const drawn = chartRequestFor(pmvPpdIso, enteredSlotFor(pmvPpdIso, { clo_dynamic: 0.8 }));
    const spec = dynamicSpec(drawn, clothingAxes);
    expect(spec.layout.y.title).toContain(q.clo_dynamic.label);
    expect(spec.layout.y.range).toEqual(declaredRangeOf(q.clo));
    expect(new Set(scannedValuesOf(drawn, clothingAxes).flat()).size).toBeGreaterThan(1);
    expect(markerOf(spec)?.y).toBe(0.8);
  });

  // PMV (ASHRAE 55) corrects nothing at or below 1.2 met, so there the two
  // entries are one number and the two fields one field; above it the swept
  // clothing insulation is corrected in every cell and the dynamic one is not.
  it("gives the model the swept dynamic clothing insulation unchanged, and the swept clothing insulation corrected", () => {
    const fieldOf = (entered: Parameters<typeof enteredSlotFor>[1]) =>
      scannedValuesOf(chartRequestFor(pmvPpdAshrae, enteredSlotFor(pmvPpdAshrae, entered)), clothingAxes);
    expect(fieldOf({ clo_dynamic: 0.5, met: 1.2 })).toEqual(fieldOf({ clo: 0.5, met: 1.2 }));
    expect(fieldOf({ clo_dynamic: 0.5, met: 2 })).not.toEqual(fieldOf({ clo: 0.5, met: 2 }));
  });
});

describe("the scanned chart's hover readout", () => {
  const pmvRequest = chartRequestFor(pmvPpdIso, defaultSlot(pmvPpdIso));

  // Cell (row 4, column 40) of the 51 × 51 field at PMV (ISO 7730)'s defaults:
  // tdb 26 °C, v 0.08 m/s, where the model gives a PMV of -0.1459… on the
  // clothing ISO 7730's rule gives it (0.4238 clo for the 0.5 clo entered).
  it("reads both axis values and the output, each number at two decimals at most", () => {
    const grid = hoverGridOf(dynamicSpec(pmvRequest, isoChart.axes));
    expect(grid.hoverText[4][40]).toEqual([
      "Dry-bulb air temperature: 26 °C",
      "Air speed: 0.08 m/s",
      "PMV: -0.15",
    ]);
  });

  describe("of a cell a Comfort zone leaves out for a broken bound", () => {
    /** PMV (ASHRAE 55)'s slot 2 as Compare first enables it: the defaults moved by one Slot offset. */
    const input2 = withSlotOffset(defaultSlot(pmvPpdAshrae), pmvPpdAshrae, 1);
    const ashraeAxes = dynamicOf(pmvPpdAshrae).axes;
    const compared = (second: Slot) =>
      hoverGridOf(dynamicSpec(chartRequestForSlots(pmvPpdAshrae, [defaultSlot(pmvPpdAshrae), second]), ashraeAxes)).hoverText;

    // Cell (row 5, column 19): 21.4 °C at 0.2 m/s, left of Input 2's vertical edge. Without local
    // control the library's `pmv_ppd_ashrae` bounds the relative air speed there at 0.2 m/s for Input 1 (vr 0.23 m/s,
    // tr 25 °C) and at 0.2103 m/s for Input 2 (vr 0.275 m/s, tr 26.5 °C): each slot's lines end with its own.
    it("reads after each slot's number that slot's Violation sentence", () => {
      expect(compared(input2)[5][19]).toEqual([
        "Dry-bulb air temperature: 21.4 °C",
        "Air speed: 0.2 m/s",
        "Input 1 · PMV: -1.24",
        "Input 1 · Relative air speed must be ≤ 0.2 m/s",
        "Input 2 · PMV: -0.73",
        "Input 2 · Relative air speed must be ≤ 0.21 m/s",
      ]);
    });

    it("reads no sentence for Input 2 with its local control on", () => {
      const withControl = withOption(input2, optionsOf(pmvPpdAshrae)[0], true);
      expect(compared(withControl)[5][19].slice(2)).toEqual([
        "Input 1 · PMV: -1.24",
        "Input 1 · Relative air speed must be ≤ 0.2 m/s",
        "Input 2 · PMV: -0.73",
      ]);
    });

    it("reads as before inside the zone, and outside it for the PMV alone", () => {
      const { hoverText } = hoverGridOf(dynamicSpec(chartRequestFor(pmvPpdAshrae, defaultSlot(pmvPpdAshrae)), ashraeAxes));
      // 25 °C and 37 °C at 0.12 m/s: inside the zone, and a PMV past 0.5 with no bound broken.
      expect(hoverText[3][25].slice(2)).toEqual(["PMV: -0.19"]);
      expect(hoverText[3][45].slice(2)).toEqual(["PMV: 1.99"]);
    });
  });

  it("reads the axis values in the displayed unit", () => {
    const grid = hoverGridOf(dynamicSpec({ ...pmvRequest, unitSystem: unitSystem.ip }, isoChart.axes));
    expect(grid.hoverText[4][40]).toEqual([
      "Dry-bulb air temperature: 78.8 °F",
      "Air speed: 15.75 fpm",
      "PMV: -0.15",
    ]);
  });
});
