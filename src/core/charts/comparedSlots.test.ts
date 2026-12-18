/**
 * Every builder given a list of slots (ADR-0002 decision 50): every slot
 * draws the declaration's Comfort zones at its own values and one
 * marker, in its own hue, and what the slots share is drawn once. A slot's
 * expected zones and marker are the ones a list holding that slot alone
 * gives, so no number here is written by hand.
 */
import { describe, expect, it } from "vitest";
import { chartColors } from "$lib/core/bandPalette";
import { airSpeedMode, clothingMode, temperatureMode } from "$lib/core/entryModes";
import {
  dynamicChartOf,
  type ComfortZone,
  type DeclaredDynamicChart,
  type ModelDeclaration,
} from "$lib/core/modelDeclaration";
import {
  enteredSlotFor,
  entryModesWithAirSpeed,
  entryModesWithClothing,
  entryModesWithTemperature,
} from "$lib/core/declarationTestSlots";
import {
  dynamicClothingInsulationOf,
  operativeTemperatureOf,
  relativeAirSpeedOf,
  defaultSlot,
  withAirSpeedMode,
  withClothingMode,
  withTemperatureMode,
  type Slot,
} from "$lib/core/slot";
import { imageDescription, imageSize } from "$lib/core/image";
import { palette } from "$lib/core/palette";
import { displayUnitFor } from "$lib/core/units";
import { unitSystem } from "$lib/core/unitSystem";
import { quantities } from "$lib/core/quantities";
import { adaptiveAshrae } from "$lib/models/adaptiveAshrae";
import { adaptiveEn } from "$lib/models/adaptiveEn";
import { pmvPpdAshrae } from "$lib/models/pmvPpdAshrae";
import { pmvPpdIso } from "$lib/models/pmvPpdIso";
import { copy } from "$lib/text/copy";
import { adaptiveSpec } from "./adaptiveChart";
import type { ChartSpec, HoverGridTrace, PathTrace, PointTrace } from "./chartSpec";
import { zoneFillsOf } from "./chartTestPaths";
import { chartRequestFor, chartRequestForSlots } from "./chartTestRequests";
import { dynamicSpec } from "./dynamicChart";
import { psychrometricSpec } from "./psychrometricChart";

const q = quantities;

/** The relative-humidity curves: the paths in the isolines' and the saturation line's colours. */
function isolinesOf(spec: ChartSpec): PathTrace[] {
  return spec.traces.filter(
    (trace): trace is PathTrace =>
      trace.kind === "path" && (trace.color === chartColors.isoline || trace.color === chartColors.saturationLine),
  );
}

/** What strokes a zone: a stroked path but an isoline, a traced zone's line or a limit line. */
function outlinesOf(spec: ChartSpec): PathTrace[] {
  const isolines = isolinesOf(spec);
  return spec.traces.filter((trace): trace is PathTrace => trace.kind === "path" && trace.fill === undefined && !isolines.includes(trace));
}

function markersOf(spec: ChartSpec): PointTrace[] {
  return spec.traces.filter((trace): trace is PointTrace => trace.kind === "point");
}

/** A zone's fill colour. */
function fillColorOf(zone: PathTrace): string | undefined {
  return zone.fill;
}

/** A zone's shape: its fill's or its line's pieces. */
function shapeOf(zone: PathTrace) {
  return { pieces: zone.pieces };
}

function alphaOf(fill: string | undefined): number {
  const match = /, ([\d.]+)\)$/.exec(fill ?? "");
  if (!match) {
    throw new Error(`${fill} is not an rgba() fill`);
  }
  return Number(match[1]);
}

/** The Comfort zones `model`'s scan declares. */
function declaredZonesOf(model: ModelDeclaration): readonly ComfortZone[] {
  const zones = model.scan?.comfortZones;
  if (!zones) {
    throw new Error(`${model.info.label} declares no Comfort zones`);
  }
  return zones;
}

function dynamicOf(model: ModelDeclaration): DeclaredDynamicChart {
  const chart = dynamicChartOf(model);
  if (!chart) {
    throw new Error(`${model.info.label} declares no dynamic chart`);
  }
  return chart;
}

/** Three slots that differ in what moves a zone: slot 1 at the defaults, then more clothing, then more activity. */
function threeSlots(model: ModelDeclaration): Slot[] {
  return [defaultSlot(model), enteredSlotFor(model, { clo: 1 }), enteredSlotFor(model, { met: 1.4 })];
}

/**
 * A named way to draw a model's chart of a list of slots, each named by its
 * position as while Compare is on, or of one slot unnamed as while it is off,
 * and how many zones each slot has on it.
 */
interface Drawing {
  readonly name: string;
  readonly slots: readonly Slot[];
  readonly draw: (slots: readonly Slot[]) => ChartSpec;
  readonly drawAlone: (slot: Slot) => ChartSpec;
  readonly zonesPerSlot: number;
  /** The legend's group of the chart's own items, as labels, or none where the chart has no items of its own. */
  readonly chartGroups: readonly (readonly string[])[];
}

function psychrometricDrawing(model: ModelDeclaration): Drawing {
  return {
    name: `${model.info.label}, psychrometric`,
    slots: threeSlots(model),
    draw: (slots) => psychrometricSpec(chartRequestForSlots(model, slots)),
    drawAlone: (slot) => psychrometricSpec(chartRequestFor(model, slot)),
    zonesPerSlot: declaredZonesOf(model).length,
    chartGroups: [["Relative humidity"]],
  };
}

function dynamicDrawing(model: ModelDeclaration): Drawing {
  const chart = dynamicOf(model);
  return {
    name: `${model.info.label}, dynamic`,
    slots: threeSlots(model),
    draw: (drawn) => dynamicSpec(chartRequestForSlots(model, drawn), chart.axes),
    drawAlone: (slot) => dynamicSpec(chartRequestFor(model, slot), chart.axes),
    zonesPerSlot: declaredZonesOf(model).length,
    chartGroups: [],
  };
}

/** Adaptive's chart, whose two acceptability zones move with the air speed alone. */
const adaptiveDrawing: Drawing = {
  name: `${adaptiveAshrae.info.label}, adaptive`,
  slots: [defaultSlot(adaptiveAshrae), enteredSlotFor(adaptiveAshrae, { v: 0.9 }), enteredSlotFor(adaptiveAshrae, { v: 1.2 })],
  draw: (drawn) => adaptiveSpec(chartRequestForSlots(adaptiveAshrae, drawn)),
  drawAlone: (slot) => adaptiveSpec(chartRequestFor(adaptiveAshrae, slot)),
  zonesPerSlot: 2,
  chartGroups: [],
};

/** Adaptive (EN 16798-1)'s chart, whose three category zones move with the air speed alone. */
const adaptiveEnDrawing: Drawing = {
  name: `${adaptiveEn.info.label}, adaptive`,
  slots: [defaultSlot(adaptiveEn), enteredSlotFor(adaptiveEn, { v: 0.9 }), enteredSlotFor(adaptiveEn, { v: 1.2 })],
  draw: (drawn) => adaptiveSpec(chartRequestForSlots(adaptiveEn, drawn)),
  drawAlone: (slot) => adaptiveSpec(chartRequestFor(adaptiveEn, slot)),
  zonesPerSlot: 3,
  chartGroups: [],
};

const drawings: readonly Drawing[] = [
  psychrometricDrawing(pmvPpdIso),
  psychrometricDrawing(pmvPpdAshrae),
  dynamicDrawing(pmvPpdIso),
  dynamicDrawing(pmvPpdAshrae),
  adaptiveDrawing,
  adaptiveEnDrawing,
];

/** The legend's zone items: every item but the markers' and the relative-humidity curves'. */
function zoneLegendOf(spec: ChartSpec) {
  return spec.legend.flat().filter((item) => item.swatch !== "marker" && item.color !== chartColors.isoline);
}

/** `spec`'s legend, each group as its items' labels. */
function legendLabelsOf(spec: ChartSpec): string[][] {
  return spec.legend.map((group) => group.map((item) => item.label));
}

/** The slots' readout lines in every cell of `spec`'s hover grid, past the two axis lines each cell starts with. */
function slotReadoutsOf(spec: ChartSpec): string[] {
  const grid = spec.traces.find((trace): trace is HoverGridTrace => trace.kind === "hoverGrid");
  return (grid?.hoverText ?? []).flat().flatMap((cell) => cell.slice(2));
}

/** The labels of `spec`'s marker items in its legend, in slot order. */
function markerItemsOf(spec: ChartSpec): string[] {
  return spec.legend.flat().filter((item) => item.swatch === "marker").map((item) => item.label);
}

/** The three slots' labels while they are named. */
const slotLabels = ["Input 1", "Input 2", "Input 3"];

/**
 * Asserts that each of the first `count` slots' zones in `spec` are painted as
 * one slot's are, however many slots it draws (ADR-0002 decision 71): nested
 * fills in the slot's hue, the opacity rising inwards, each named with a fill
 * swatch and outlined in the slot's hue at the zone line width, every fill
 * laid before every outline.
 */
function expectNestedFills(spec: ChartSpec, count: number, zonesPerSlot: number) {
  const zones = zoneFillsOf(spec);
  expect(zones).toHaveLength(count * zonesPerSlot);
  palette.slots.slice(0, count).forEach((hue, position) => {
    const zonesOfSlot = zones.slice(position * zonesPerSlot, (position + 1) * zonesPerSlot);
    const alphas = zonesOfSlot.map((zone) => alphaOf(fillColorOf(zone)));
    expect(alphas).toEqual([...alphas].sort((a, b) => a - b));
    expect(new Set(alphas).size).toBe(zonesPerSlot);
    expect(zonesOfSlot.map(fillColorOf)).toEqual(zonesOfSlot.map((_, level) => chartColors.zoneFill(hue, level, zonesPerSlot)));
    const outlinesPerSlot = outlinesOf(spec).length / count;
    const outlinesOfSlot = outlinesOf(spec).slice(position * outlinesPerSlot, (position + 1) * outlinesPerSlot);
    expect(outlinesOfSlot.length).toBeGreaterThanOrEqual(zonesPerSlot);
    expect(outlinesOfSlot.map((outline) => ({ color: outline.color, width: outline.width }))).toEqual(
      outlinesOfSlot.map(() => ({ color: chartColors.zoneLine(hue), width: chartColors.zoneLineWidth })),
    );
  });
  expect(zoneLegendOf(spec)).toEqual(zones.map((zone) => ({ label: zone.label, swatch: "fill", color: fillColorOf(zone) })));
  const lastFill = Math.max(...zones.map((zone) => spec.traces.indexOf(zone)));
  const firstOutline = Math.min(...outlinesOf(spec).map((outline) => spec.traces.indexOf(outline)));
  expect(firstOutline).toBeGreaterThan(lastFill);
}

describe.each(drawings)("$name, drawn of one slot while the slots are not named", ({ slots, drawAlone, zonesPerSlot, chartGroups }) => {
  const spec = drawAlone(slots[0]);

  it("groups its legend: the chart's own items, then the slot's zones and its marker", () => {
    expect(legendLabelsOf(spec)).toEqual([...chartGroups, [...zoneLegendOf(spec).map((item) => item.label), "Input"]]);
  });

  it("fills its zones in its hue, nested, the opacity rising inwards, outlined after them, each with a fill swatch", () => {
    expectNestedFills(spec, 1, zonesPerSlot);
  });

  it("draws its marker filled in its hue, Input in the legend", () => {
    expect(markersOf(spec).map((marker) => ({ label: marker.label, color: marker.color }))).toEqual([
      { label: "Input", color: chartColors.marker(palette.slots[0]) },
    ]);
    expect(markerItemsOf(spec)).toEqual(["Input"]);
  });

  it("draws slot 1 in the ink: its marker and outlines #0f172a, its fills the ink's 15, 23, 42 (decision 93, rule 6)", () => {
    expect(markersOf(spec).map((marker) => marker.color)).toEqual(["#0f172a"]);
    expect(new Set(outlinesOf(spec).map((outline) => outline.color))).toEqual(new Set(["#0f172a"]));
    for (const zone of zoneFillsOf(spec)) {
      expect(fillColorOf(zone)).toMatch(/^rgba\(15, 23, 42, [\d.]+\)$/);
    }
  });

  it("names no zone item and no readout line by its slot", () => {
    const readouts = slotReadoutsOf(spec);
    expect(readouts.length).toBeGreaterThan(0);
    expect([...zoneLegendOf(spec).map((item) => item.label), ...readouts].filter((line) => line.startsWith("Input"))).toEqual([]);
  });
});

describe.each(drawings)("$name, drawn of one slot while the slots are named", ({ slots, draw, drawAlone }) => {
  const spec = draw([slots[0]]);
  const unnamed = drawAlone(slots[0]);

  it("prefixes each zone item and readout line with Input 1, and names its marker Input 1", () => {
    expect(zoneLegendOf(spec).map((item) => item.label)).toEqual(
      zoneLegendOf(unnamed).map((item) => copy.withSlotLabel("Input 1", item.label)),
    );
    expect(slotReadoutsOf(spec)).toEqual(slotReadoutsOf(unnamed).map((line) => copy.withSlotLabel("Input 1", line)));
    expect(markerItemsOf(spec)).toEqual(["Input 1"]);
  });
});

describe.each(drawings)("$name, drawn of two slots", ({ slots, draw, zonesPerSlot }) => {
  const spec = draw(slots.slice(0, 2));

  it("fills each slot's zones as one slot's, nested in its hue, outlined after them, each with a fill swatch", () => {
    expectNestedFills(spec, 2, zonesPerSlot);
  });

  it("draws two markers filled, each in its slot's hue", () => {
    expect(markersOf(spec).map((marker) => marker.color)).toEqual(palette.slots.slice(0, 2).map(chartColors.marker));
  });
});

describe.each(drawings)("$name, drawn of three slots", ({ slots, draw, drawAlone, zonesPerSlot, chartGroups }) => {
  const spec = draw(slots);
  const zones = zoneFillsOf(spec);

  it("groups its legend: the chart's own items, then each slot's zones and its marker, in slot order", () => {
    const slotGroups = slots.map((slot, position) => [
      ...zoneLegendOf(drawAlone(slot)).map((item) => copy.withSlotLabel(slotLabels[position], item.label)),
      slotLabels[position],
    ]);
    expect(legendLabelsOf(spec)).toEqual([...chartGroups, ...slotGroups]);
  });

  it("draws three markers and fills each slot's zones as one slot's, each named and coloured by its slot", () => {
    expect(markersOf(spec).map((marker) => ({ label: marker.label, color: marker.color }))).toEqual(
      slotLabels.map((label, position) => ({ label, color: chartColors.marker(palette.slots[position]) })),
    );
    expectNestedFills(spec, 3, zonesPerSlot);
    expect(outlinesOf(spec).every((outline) => slotLabels.some((slotLabel) => outline.label?.startsWith(slotLabel)))).toBe(true);
  });

  it("draws each slot's zones, outlines and marker as a list holding that slot alone draws them", () => {
    slots.forEach((slot, position) => {
      const alone = draw([slot]);
      expect(zones.slice(position * zonesPerSlot, (position + 1) * zonesPerSlot).map(shapeOf)).toEqual(zoneFillsOf(alone).map(shapeOf));
      const outlinesPerSlot = outlinesOf(alone).length;
      expect(outlinesOf(spec).slice(position * outlinesPerSlot, (position + 1) * outlinesPerSlot).map(shapeOf)).toEqual(
        outlinesOf(alone).map(shapeOf),
      );
      const [marker] = markersOf(alone);
      expect({ x: markersOf(spec)[position].x, y: markersOf(spec)[position].y }).toEqual({ x: marker.x, y: marker.y });
    });
  });

  it("lays traces of the same kinds as one or two slots do, no kind depending on the count", () => {
    const kindsOf = (drawn: ChartSpec) => new Set(drawn.traces.map((trace) => trace.kind));
    expect(kindsOf(draw(slots.slice(0, 1)))).toEqual(kindsOf(spec));
    expect(kindsOf(draw(slots.slice(0, 2)))).toEqual(kindsOf(spec));
  });

  it("draws the axes, the relative-humidity curves and the hover grid once", () => {
    const alone = draw([slots[0]]);
    expect(spec.layout).toEqual(alone.layout);
    expect(spec.annotations).toEqual(alone.annotations);
    expect(isolinesOf(spec)).toEqual(isolinesOf(alone));
    expect(spec.traces.filter((trace) => trace.hover !== "off").length).toBe(
      alone.traces.filter((trace) => trace.hover !== "off").length,
    );
  });

  it("has a fill legend item per slot per zone, in the slot's hue, and one marker item per slot", () => {
    const expected = slots.flatMap((slot, position) =>
      zoneLegendOf(drawAlone(slot)).map((item, level) => ({
        label: copy.withSlotLabel(slotLabels[position], item.label),
        swatch: "fill",
        color: chartColors.zoneFill(palette.slots[position], level, zonesPerSlot),
      })),
    );
    expect(zoneLegendOf(spec)).toEqual(expected);
    expect(expected).toHaveLength(3 * zonesPerSlot);
    expect(markerItemsOf(spec)).toEqual(slotLabels);
  });
});

describe("PMV (ISO 7730) drawn of three slots", () => {
  it("fills and outlines twelve zones on either chart", () => {
    const slots = threeSlots(pmvPpdIso);
    const dynamic = dynamicOf(pmvPpdIso);
    for (const spec of [
      psychrometricSpec(chartRequestForSlots(pmvPpdIso, slots)),
      dynamicSpec(chartRequestForSlots(pmvPpdIso, slots), dynamic.axes),
    ]) {
      expect(zoneFillsOf(spec)).toHaveLength(12);
      expect(outlinesOf(spec)).toHaveLength(12);
    }
  });

  it("names each zone by its slot and by the zone", () => {
    const spec = psychrometricSpec(chartRequestForSlots(pmvPpdIso, threeSlots(pmvPpdIso)));
    const largest = [...declaredZonesOf(pmvPpdIso)].sort((a, b) => b.limit - a.limit)[0];
    const label = copy.withSlotLabel("Input 2", copy.zoneLegend(largest));
    expect(zoneFillsOf(spec)[4].label).toBe(label);
    expect(outlinesOf(spec)[4].label).toBe(label);
  });

  it("is drawn in the Image as on the screen, the same traces of the same kinds", () => {
    const spec = psychrometricSpec(chartRequestForSlots(pmvPpdIso, threeSlots(pmvPpdIso)));
    const image = imageDescription({ chart: spec, title: "", summaryAndFooter: null, size: imageSize.doubleColumn });
    expect(image.chart.traces.map((trace) => trace.kind)).toEqual(spec.traces.map((trace) => trace.kind));
    expect(zoneFillsOf(image.chart)).toHaveLength(12);
    expect(image.chart.legend).toEqual(spec.legend);
  });
});

describe("the scanned dynamic chart drawn of more than one slot", () => {
  const chart = dynamicOf(pmvPpdIso);
  const slots = threeSlots(pmvPpdIso);
  const spec = dynamicSpec(chartRequestForSlots(pmvPpdIso, slots), chart.axes);

  function hoverGridOf(drawn: ChartSpec): HoverGridTrace {
    const grid = drawn.traces.find((trace): trace is HoverGridTrace => trace.kind === "hoverGrid");
    if (!grid) {
      throw new Error("no hover grid");
    }
    return grid;
  }

  it("paints no band, every fill and line being a slot's zone", () => {
    const regions = [...zoneFillsOf(spec), ...outlinesOf(spec)];
    expect(regions.every((region) => slotLabels.some((slotLabel) => region.label?.startsWith(slotLabel)))).toBe(true);
  });

  it("cuts each slot's zones from the field the slot alone is scanned on", () => {
    const fills = zoneFillsOf(spec);
    const lines = outlinesOf(spec);
    slots.forEach((slot, position) => {
      const alone = dynamicSpec(chartRequestFor(pmvPpdIso, slot), chart.axes);
      expect(shapeOf(fills[position * 4])).toEqual(shapeOf(zoneFillsOf(alone)[0]));
      expect(shapeOf(lines[position * 4])).toEqual(shapeOf(outlinesOf(alone)[0]));
    });
  });

  it("reads both axis values and each slot's number, named by the slot, in its one hover grid", () => {
    const grid = hoverGridOf(spec);
    const alone = slots.map((slot) => hoverGridOf(dynamicSpec(chartRequestFor(pmvPpdIso, slot), chart.axes)));
    expect(grid.hoverText[2][26]).toEqual([
      ...alone[0].hoverText[2][26].slice(0, 2),
      ...alone.map((field, position) => copy.withSlotLabel(slotLabels[position], field.hoverText[2][26][2])),
    ]);
  });
});

/**
 * A request may hold a slot in another temperature entry mode than the
 * session's, which the builder converts rather than refuses (ADR-0002
 * decision 51).
 */
describe("a slot in another temperature entry mode than the session's", () => {
  const operative = withTemperatureMode(enteredSlotFor(pmvPpdIso, { tdb: 22, tr: 28 }), temperatureMode.operative, pmvPpdIso);
  const separate = enteredSlotFor(pmvPpdIso, { tdb: 22, tr: 28 });
  const xUnit = displayUnitFor(q.tdb, unitSystem.si);

  it("is drawn on the session's axes, at the temperature the entry-mode change converts it to", () => {
    const spec = psychrometricSpec(
      chartRequestForSlots(pmvPpdIso, [operative, separate], unitSystem.si, entryModesWithTemperature(temperatureMode.operative)),
    );
    expect(spec.layout.x.title).toContain(q.operative_tmp.label);
    expect(markersOf(spec)[1].x).toBe(xUnit.fromSi(operativeTemperatureOf(separate, pmvPpdIso)));
  });

  it("does not decide the axes when it is slot 1", () => {
    const spec = psychrometricSpec(
      chartRequestForSlots(pmvPpdIso, [separate, operative], unitSystem.si, entryModesWithTemperature(temperatureMode.operative)),
    );
    const alone = psychrometricSpec(chartRequestFor(pmvPpdIso, withTemperatureMode(separate, temperatureMode.operative, pmvPpdIso)));
    expect(spec.layout).toEqual(alone.layout);
    expect(markersOf(spec)[0].x).toBe(markersOf(alone)[0].x);
  });

  it("is scanned on the session's axes as the converted slot alone is", () => {
    const chart = dynamicOf(pmvPpdIso);
    const spec = dynamicSpec(
      chartRequestForSlots(pmvPpdIso, [operative, defaultSlot(pmvPpdIso)], unitSystem.si, entryModesWithTemperature(temperatureMode.separate)),
      chart.axes,
    );
    const alone = dynamicSpec(
      chartRequestFor(pmvPpdIso, withTemperatureMode(operative, temperatureMode.separate, pmvPpdIso)),
      chart.axes,
    );
    expect(spec.layout.x.title).toContain(q.tdb.label);
    expect(markersOf(spec)[0].x).toBe(markersOf(alone)[0].x);
  });
});

/** The same, for the air-speed entry group: both builders convert the whole kept slot. */
describe("a slot in another air-speed entry mode than the session's", () => {
  const entered = enteredSlotFor(pmvPpdIso, { v: 0.4, met: 2 });
  const corrected = entryModesWithAirSpeed(airSpeedMode.relativeAirSpeed);

  it("is marked on the session's air-speed axis, at the value the entry-mode change converts it to", () => {
    const chart = dynamicOf(pmvPpdIso);
    const spec = dynamicSpec(chartRequestForSlots(pmvPpdIso, [defaultSlot(pmvPpdIso), entered], unitSystem.si, corrected), chart.axes);
    const alone = dynamicSpec(chartRequestFor(pmvPpdIso, withAirSpeedMode(entered, airSpeedMode.relativeAirSpeed, pmvPpdIso)), chart.axes);
    expect(spec.layout.y.title).toContain(q.vr.label);
    expect(markersOf(spec)[1].y).toBe(relativeAirSpeedOf(entered, pmvPpdIso));
    expect(markersOf(spec)[1].y).toBe(markersOf(alone)[0].y);
  });

  // Back inverts the correction (ADR-0002 decision 54 as revised), so a slot
  // kept in relative air speed entry is drawn at the relative air speed its run
  // was given: marked at the air speed that gives it, its zones where they were.
  it("is drawn in an air-speed session at the relative air speed its run was given", () => {
    const chart = dynamicOf(pmvPpdIso);
    const kept = enteredSlotFor(pmvPpdIso, { vr: 0.7, met: 2 });
    const back = withAirSpeedMode(kept, airSpeedMode.airSpeed, pmvPpdIso);
    const uncorrected = entryModesWithAirSpeed(airSpeedMode.airSpeed);
    const spec = dynamicSpec(chartRequestFor(pmvPpdIso, kept, unitSystem.si, uncorrected), chart.axes);
    const alone = dynamicSpec(chartRequestFor(pmvPpdIso, back), chart.axes);
    expect(spec.layout.y.title).toContain(q.v.label);
    expect(spec.traces).toEqual(alone.traces);
    expect(markersOf(spec)[0].y).toBe(0.4);
    expect(relativeAirSpeedOf(back, pmvPpdIso)).toBe(relativeAirSpeedOf(kept, pmvPpdIso));

    const drawn = psychrometricSpec(chartRequestFor(pmvPpdIso, kept, unitSystem.si, uncorrected));
    expect(drawn.traces).toEqual(psychrometricSpec(chartRequestFor(pmvPpdIso, back)).traces);
    expect(drawn.traces).toEqual(psychrometricSpec(chartRequestFor(pmvPpdIso, kept)).traces);
  });

  it("has its comfort zones scanned on the relative air speed the model is given, in either mode", () => {
    const kept = psychrometricSpec(chartRequestFor(pmvPpdIso, entered, unitSystem.si, corrected));
    const converted = psychrometricSpec(chartRequestFor(pmvPpdIso, withAirSpeedMode(entered, airSpeedMode.relativeAirSpeed, pmvPpdIso)));
    const uncorrected = psychrometricSpec(chartRequestFor(pmvPpdIso, entered));
    expect(kept.traces).toEqual(converted.traces);
    expect(converted.traces).toEqual(uncorrected.traces);
  });
});

/** The same, for the clothing entry group, on both PMV models: each corrects by its own standard's rule. */
describe.each([pmvPpdIso, pmvPpdAshrae])("a slot in another clothing entry mode than the session's, on $info.label", (model) => {
  const entered = enteredSlotFor(model, { clo: 1, met: 2 });
  const corrected = entryModesWithClothing(clothingMode.dynamicClothingInsulation);
  const clothingAxes = { x: q.tdb, y: q.clo };

  it("is marked on the session's clothing axis, at the dynamic clothing insulation the model was given", () => {
    const spec = dynamicSpec(chartRequestForSlots(model, [defaultSlot(model), entered], unitSystem.si, corrected), clothingAxes);
    const alone = dynamicSpec(chartRequestFor(model, withClothingMode(entered, clothingMode.dynamicClothingInsulation, model)), clothingAxes);
    expect(spec.layout.y.title).toContain(q.clo_dynamic.label);
    expect(markersOf(spec)[1].y).toBe(dynamicClothingInsulationOf(entered, model));
    expect(markersOf(spec)[1].y).toBe(markersOf(alone)[0].y);
  });

  it("has its comfort zones scanned on the dynamic clothing insulation the model is given, in either mode", () => {
    const kept = psychrometricSpec(chartRequestFor(model, entered, unitSystem.si, corrected));
    const converted = psychrometricSpec(chartRequestFor(model, withClothingMode(entered, clothingMode.dynamicClothingInsulation, model)));
    const uncorrected = psychrometricSpec(chartRequestFor(model, entered));
    expect(kept.traces).toEqual(converted.traces);
    expect(converted.traces).toEqual(uncorrected.traces);
    // Not the zones of the number entered: those are of 1 clo given to the model as it is.
    const uncorrectedNumber = psychrometricSpec(chartRequestFor(model, enteredSlotFor(model, { clo_dynamic: 1, met: 2 })));
    expect(zoneFillsOf(uncorrected).map(shapeOf)).not.toEqual(zoneFillsOf(uncorrectedNumber).map(shapeOf));
  });

  // Back inverts the correction (ADR-0002 decision 54 as revised a third
  // time), so a slot kept in dynamic clothing entry is drawn at the dynamic
  // clothing insulation its run was given: marked at the clothing insulation
  // that gives it, its zones where they were.
  it("is drawn in a clothing-insulation session at the dynamic clothing insulation its run was given", () => {
    const kept = withClothingMode(entered, clothingMode.dynamicClothingInsulation, model);
    const back = withClothingMode(kept, clothingMode.clothingInsulation, model);
    const uncorrected = entryModesWithClothing(clothingMode.clothingInsulation);
    const spec = dynamicSpec(chartRequestFor(model, kept, unitSystem.si, uncorrected), clothingAxes);
    expect(spec.layout.y.title).toContain(q.clo.label);
    expect(spec.traces).toEqual(dynamicSpec(chartRequestFor(model, back), clothingAxes).traces);
    expect(markersOf(spec)[0].y).toBe(1);
    expect(dynamicClothingInsulationOf(back, model)).toBe(dynamicClothingInsulationOf(kept, model));

    const drawn = psychrometricSpec(chartRequestFor(model, kept, unitSystem.si, uncorrected));
    expect(drawn.traces).toEqual(psychrometricSpec(chartRequestFor(model, back)).traces);
    expect(drawn.traces).toEqual(psychrometricSpec(chartRequestFor(model, kept)).traces);
  });
});
