import { describe, expect, it } from "vitest";
import { ADAPTIVE_ASHRAE_INFO, ADAPTIVE_COOLING_EFFECT_ONSET, adaptive_ashrae, operative_tmp } from "jsthermalcomfort";
import { chartColors } from "$lib/core/bandPalette";
import { enteredSlotFor } from "$lib/core/declarationTestSlots";
import { inputsReader } from "$lib/core/libraryInputs";
import { adaptiveChartOf, requireAxisRange, type LibraryInputs, type ModelDeclaration } from "$lib/core/modelDeclaration";
import { outputNumber, outputValue, runOn } from "$lib/core/modelRun";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities, type Quantity } from "$lib/core/quantities";
import { defaultSlot, withEnteredValues, type Slot } from "$lib/core/slot";
import { unitSystem } from "$lib/core/unitSystem";
import { registeredModels } from "$lib/models";
import { adaptiveAshrae } from "$lib/models/adaptiveAshrae";
import { pmvPpdIso } from "$lib/models/pmvPpdIso";
import { adaptiveSpec } from "./adaptiveChart";
import { adaptiveZonesOf } from "./adaptiveZones";
import type { ChartRequest } from "./chartRequest";
import type { ChartSpec, HoverGridTrace, PathTrace, PointTrace, Trace } from "./chartSpec";
import { onlyPieceOf, zoneFillsOf, zoneLinesOf } from "./chartTestPaths";
import { chartRequestFor, chartRequestForSlots } from "./chartTestRequests";
import { containsPoint } from "./polygon";
import { psychrometricSpec } from "./psychrometricChart";
import { labelFor } from "./specParts";

const q = quantities;

/**
 * Adaptive (ASHRAE 55)'s declaration with a stand-in `run` that gives
 * `limits` at every running mean and operative temperature, and answers each
 * acceptability true between them.
 */
function standIn(limits: (inputs: LibraryInputs) => Record<80 | 90, readonly [number, number]>): ModelDeclaration {
  return {
    ...adaptiveAshrae,
    run: (inputs) => {
      const { 80: [low80, up80], 90: [low90, up90] } = limits(inputs);
      const operative = (inputs.tdb + inputs.tr) / 2;
      const outputs = {
        tmp_cmf_80_low: low80,
        tmp_cmf_80_up: up80,
        tmp_cmf_90_low: low90,
        tmp_cmf_90_up: up90,
        acceptability_80: low80 <= operative && operative <= up80,
        acceptability_90: low90 <= operative && operative <= up90,
        warnings: [],
      };
      return outputs;
    },
  };
}

/** The stand-in with straight limits that follow the running mean, the 90 % one inside the 80 % one. */
const model = standIn(({ t_running_mean }) => ({ 80: [t_running_mean, t_running_mean + 10], 90: [t_running_mean + 1, t_running_mean + 9] }));

const slot = defaultSlot(model);

/** Adaptive's own air speed, which every slot here keeps. */
const { v } = inputsReader(slot.values);

/** The model's range for `quantity`, as the layout writes a range. */
function rangeOf(quantity: Quantity): [number, number] {
  const { min, max } = requireAxisRange(model, quantity);
  return [min, max];
}

/** The zones the tracer traces for `request`'s slot `position`. */
function tracedZonesOf(request: ChartRequest, position = 0) {
  return adaptiveZonesOf(request.model, request.slots[position]!.slot, request.entryModes, request.atmosphericPressure);
}

function markerOf(spec: ChartSpec): PointTrace | undefined {
  return spec.traces.find((trace): trace is PointTrace => trace.kind === "point");
}

function hoverGridOf(spec: ChartSpec): HoverGridTrace {
  const trace = spec.traces.find((candidate): candidate is HoverGridTrace => candidate.kind === "hoverGrid");
  if (!trace) {
    throw new Error("spec has no hover grid");
  }
  return trace;
}

/** The adaptive chart's zone fills: its filled paths. */
function fillsOf(spec: ChartSpec): PathTrace[] {
  return spec.traces.filter((trace): trace is PathTrace => trace.kind === "path" && trace.fill !== undefined);
}

/** Its limit lines: its stroked paths, which fill nothing. */
function linesOf(spec: ChartSpec): PathTrace[] {
  return spec.traces.filter((trace): trace is PathTrace => trace.kind === "path" && trace.fill === undefined);
}

function rgbaOf(color: string | undefined): { rgb: string; alpha: number } {
  const match = /^rgba\((\d+, \d+, \d+), ([\d.]+)\)$/.exec(color ?? "");
  if (!match) {
    throw new Error(`${color} is not an rgba() fill`);
  }
  return { rgb: match[1], alpha: Number(match[2]) };
}

describe("the adaptive chart of a stand-in model", () => {
  const request = chartRequestFor(model, slot);

  /** Dry-bulb and mean radiant apart, so their operative temperature is not either one. */
  const apart: Slot = withEnteredValues(slot, new Map<Quantity, number>([
    [q.tdb, 24],
    [q.tr, 30],
  ]));

  it("fills and strokes the zones the tracer traces off the model's run, with no grid scan", () => {
    const spec = adaptiveSpec(request);
    const [zone80] = tracedZonesOf(request);
    const [fill] = fillsOf(spec);
    const [line] = linesOf(spec);
    expect(fill?.label).toBe(q.acceptability_80.label);
    expect(fill?.pieces).toEqual(zone80?.rings);
    expect(line?.pieces).toEqual(zone80?.lines);
    const [min, max] = rangeOf(q.t_running_mean);
    // The stand-in's 80 % zone: from the running mean to 10 °C above it.
    expect(onlyPieceOf(fill)).toEqual({ x: [min, max, max, min], y: [min, max, max + 10, min + 10] });
  });

  it("carries every zone into the one legend, ahead of the slot marker, in the slot's one group", () => {
    const spec = adaptiveSpec(request);
    expect(spec.legend.map((group) => group.map((item) => item.label))).toEqual([[q.acceptability_80.label, q.acceptability_90.label, "Input"]]);
  });

  it("names and paints each compared slot's zones and marker in that slot's own colour", () => {
    const zones = adaptiveChartOf(model)!.comfortZones;
    const compared = chartRequestForSlots(model, [slot, apart, enteredSlotFor(model, { v: 0.9 })]);
    const spec = adaptiveSpec(compared);
    const fills = fillsOf(spec);
    expect(fills.map((fill) => fill.label)).toEqual(compared.slots.flatMap((charted) => zones.map((zone) => labelFor(charted, zone.output.label))));
    const huesOfSlot = [0, 1, 2].map((position) => new Set(fills.slice(zones.length * position, zones.length * (position + 1)).map((fill) => rgbaOf(fill.fill).rgb)));
    expect(huesOfSlot.map((hues) => hues.size)).toEqual([1, 1, 1]);
    expect(new Set(huesOfSlot.flatMap((hues) => [...hues])).size).toBe(3);
    const markers = spec.traces.filter((trace): trace is PointTrace => trace.kind === "point");
    expect(new Set(markers.map((marker) => marker.color)).size).toBe(3);
  });

  it("stays on its declared operative axis under separate entry, where the dynamic chart would map it to tdb", () => {
    const spec = adaptiveSpec(chartRequestFor(model, apart));
    expect(spec.layout.y.title).toContain(q.operative_tmp.label);
    expect(spec.layout.y.range).toEqual(rangeOf(q.operative_tmp));
    expect(spec.layout.x.title).toContain(q.t_running_mean.label);
  });

  it("keeps its y axis on the plot's left (ADR-0002 decision 89, rule 7)", () => {
    expect(adaptiveSpec(request).layout.y.side).not.toBe("right");
  });

  it("stays on its declared axes under operative entry", () => {
    const spec = adaptiveSpec(chartRequestFor(model, enteredSlotFor(model, { operative_tmp: 26 })));
    expect(spec.layout.x.title).toContain(q.t_running_mean.label);
    expect(spec.layout.y.title).toContain(q.operative_tmp.label);
  });

  it("marks the library's operative_tmp by the method of the model's standard under separate entry, and the other axis as entered", () => {
    // At 0.6 m/s ASHRAE 55 weighs the air temperature by 0.6, so the marker
    // leaves the plain mean 27 the deployed chart puts it at.
    const moving = withEnteredValues(apart, new Map([[q.v, 0.6]]));
    const marker = markerOf(adaptiveSpec(chartRequestFor(model, moving)));
    expect(marker?.y).toBe(operative_tmp(24, 30, 0.6, "ashrae"));
    expect(marker?.y).not.toBeCloseTo(27, 1);
    expect(marker?.x).toBe(slot.values.get(q.t_running_mean));
  });

  it("marks the entered operative temperature under operative entry", () => {
    const marker = markerOf(adaptiveSpec(chartRequestFor(model, enteredSlotFor(model, { operative_tmp: 26 }))));
    expect(marker?.y).toBe(26);
    expect(marker?.x).toBe(slot.values.get(q.t_running_mean));
  });

  it("converts the fill, the lines and the marker to the displayed unit", () => {
    const spec = adaptiveSpec(chartRequestFor(model, apart, unitSystem.ip));
    const [fill] = fillsOf(spec);
    const [line] = linesOf(spec);
    const region = onlyPieceOf(fill);
    const lowerLine = line?.pieces[1];
    // 10 and 33.5 °C of running mean are 50 and 92.3 °F, and so is the lower limit along them.
    expect(region.x[0]).toBeCloseTo(50, 10);
    expect(region.x[1]).toBeCloseTo(92.3, 10);
    expect(lowerLine?.x[1]).toBeCloseTo(92.3, 10);
    expect(region.y[0]).toBeCloseTo(50, 10);
    expect(lowerLine?.y[1]).toBeCloseTo(92.3, 10);
    const marker = markerOf(spec);
    expect(marker?.x).toBeCloseTo(77, 10);
    expect(marker?.y).toBeCloseTo((operative_tmp(24, 30, v, "ashrae") * 9) / 5 + 32, 10);
    expect(spec.layout.x.title).toContain("°F");
  });

  it("throws, naming it, when the model's run reads a quantity the slot does not hold", () => {
    const readsMissing = standIn((inputs) => ({ 80: [inputs.met, 30], 90: [20, 25] }));
    expect(() => adaptiveSpec(chartRequestFor(readsMissing, slot))).toThrow(q.met.label);
  });

  it("throws, naming the model, for a model that declares no adaptive chart", () => {
    expect(() => adaptiveSpec(chartRequestFor(pmvPpdIso, slot))).toThrow(pmvPpdIso.info.label);
  });
});

const adaptiveRequest = chartRequestFor(adaptiveAshrae, defaultSlot(adaptiveAshrae));

/** Adaptive's own air speed, at which `adaptiveRequest` draws. */
const { v: defaultAirSpeed } = inputsReader(defaultSlot(adaptiveAshrae).values);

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

/** Adaptive at its defaults but `v`, slot 1. */
function adaptiveAt(airSpeed: number): Slot {
  return enteredSlotFor(adaptiveAshrae, { v: airSpeed });
}

/** Whether a piece of `path` has a segment with both ends at `x`: a side running down it. */
function runsDownAt(path: PathTrace, x: number): boolean {
  return path.pieces.some((piece) => piece.x.some((value, index) => index > 0 && value === x && piece.x[index - 1] === x));
}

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

/** Which layer of the one drawing order a trace is laid in: a fill, an outline, or its own kind. */
function layerOf(trace: Trace): string {
  if (trace.kind === "path") {
    return trace.fill === undefined ? "outline" : "fill";
  }
  return trace.kind;
}

describe("Adaptive's acceptability zones", () => {
  // Nested Comfort zones on the Standard page, painted as the psychrometric
  // chart paints its own (ADR-0002 decision 37's note of 2026-09-28), each
  // a fill between its two limit lines and the two lines stroked as one path (decision 62).
  const spec = adaptiveSpec(adaptiveRequest);
  const fills = fillsOf(spec);
  const lines = linesOf(spec);
  const psychrometric = psychrometricSpec(chartRequestFor(pmvPpdIso, defaultSlot(pmvPpdIso)));
  const psychrometricFills = zoneFillsOf(psychrometric);
  const psychrometricLines = zoneLinesOf(psychrometric);
  const { min, max } = requireAxisRange(adaptiveAshrae, q.t_running_mean);

  it("gives each zone one fill of no stroke, over the ring the tracer closes", () => {
    expect(fills.map((fill) => ({ label: fill.label, width: fill.width }))).toEqual([
      { label: q.acceptability_80.label, width: 0 },
      { label: q.acceptability_90.label, width: 0 },
    ]);
    expect(fills.map((fill) => fill.pieces)).toEqual(tracedZonesOf(adaptiveRequest).map((zone) => zone.rings));
  });

  it("strokes each zone's upper and lower limit as the open pieces of one path, the tracer's own", () => {
    expect(lines.map((line) => ({ label: line.label, pieces: line.pieces }))).toEqual(
      tracedZonesOf(adaptiveRequest).map((zone, index) => ({ label: fills[index]?.label, pieces: zone.lines })),
    );
  });

  it.each([0, defaultAirSpeed])("strokes no side down either end of the running means at %s m/s, where the fill closes", (airSpeed) => {
    const drawn = adaptiveSpec(chartRequestFor(adaptiveAshrae, adaptiveAt(airSpeed)));
    for (const line of linesOf(drawn)) {
      expect(line.pieces).toHaveLength(2);
      for (const { x } of line.pieces) {
        expect(x[0]).toBe(min);
        expect(x[x.length - 1]).toBe(max);
      }
      expect(runsDownAt(line, min) || runsDownAt(line, max)).toBe(false);
    }
    for (const fill of fillsOf(drawn)) {
      expect(runsDownAt(fill, max)).toBe(true);
    }
  });

  it("fills both, largest first, in the psychrometric zones' one hue, opacity rising inwards", () => {
    const rgbas = fills.map((fill) => rgbaOf(fill.fill));
    const hue = rgbaOf(psychrometricFills[0]?.color).rgb;
    expect(rgbas.map((fill) => fill.rgb)).toEqual([hue, hue]);
    expect(rgbas[0]?.alpha).toBeGreaterThan(0);
    expect(rgbas[1]?.alpha).toBeGreaterThan(rgbas[0]?.alpha ?? Infinity);
    // The innermost zone keeps the fill a lone zone has, on either chart.
    expect(rgbas[1]?.alpha).toBeCloseTo(rgbaOf(psychrometricFills[psychrometricFills.length - 1]?.color).alpha, 12);
  });

  it("strokes the four limit lines, two paths of two pieces, in the psychrometric chart's zone line", () => {
    const line = { color: psychrometricLines[0]?.color, width: psychrometricLines[0]?.width };
    expect(lines.map((path) => ({ color: path.color, width: path.width }))).toEqual([line, line]);
    expect(lines.map((path) => path.pieces.length)).toEqual([2, 2]);
    expect(line.width).toBe(chartColors.zoneLineWidth);
  });

  it("gives each zone a legend swatch in its own fill, then the slot", () => {
    expect(spec.legend).toEqual([
      [
        ...fills.map((fill) => ({ label: fill.label, swatch: "fill", color: fill.fill })),
        expect.objectContaining({ label: "Input", swatch: "marker" }),
      ],
    ]);
  });

  it.each([1, 3])("lays every fill, then every outline, then the hover grid, then the markers, for %s slot(s)", (count) => {
    const slots = [defaultSlot(adaptiveAshrae), adaptiveAt(0.9), adaptiveAt(1.2)].slice(0, count);
    const layers = adaptiveSpec(chartRequestForSlots(adaptiveAshrae, slots)).traces.map(layerOf);
    expect(layers).toEqual([
      ...Array(2 * count).fill("fill"),
      ...Array(2 * count).fill("outline"),
      "hoverGrid",
      ...Array(count).fill("point"),
    ]);
  });
});

describe("the adaptive chart's hover grid", () => {
  // Two nested strips of operative temperature, whatever the running mean, largest first.
  const strips = standIn(() => ({ 80: [13.6, 34], 90: [19, 31] }));
  const request = chartRequestFor(strips, defaultSlot(strips));

  // The field is running mean 10–33.5 °C and operative temperature 10–40 °C,
  // 51 samples each: column 25 is 21.75 °C, and row 25 is 25 °C, row 10
  // 16 °C, row 5 13 °C.
  it("reads both axis values and the innermost zone the cell is in", () => {
    const grid = hoverGridOf(adaptiveSpec(request));
    expect(grid.hoverText[25][25]).toEqual([
      `${q.t_running_mean.label}: 21.75 °C`,
      "Operative temperature: 25 °C",
      q.acceptability_90.label,
    ]);
    expect(grid.hoverText[10][25][2]).toBe(q.acceptability_80.label);
  });

  it("names a zone at a cell on its limit line, the model's limits being inclusive", () => {
    // Row 15 is 19 °C, the inner strip's lower limit; row 40 is 34 °C, the outer one's upper.
    const grid = hoverGridOf(adaptiveSpec(request));
    expect(grid.hoverText[15][25][2]).toBe(q.acceptability_90.label);
    expect(grid.hoverText[40][25][2]).toBe(q.acceptability_80.label);
  });

  it("reads only the axis values outside every zone", () => {
    const grid = hoverGridOf(adaptiveSpec(request));
    expect(grid.hoverText[5][25]).toEqual([`${q.t_running_mean.label}: 21.75 °C`, "Operative temperature: 13 °C"]);
  });

  it("reads the axis values in the displayed unit, at the displayed grid", () => {
    const grid = hoverGridOf(adaptiveSpec({ ...request, unitSystem: unitSystem.ip }));
    expect(grid.x[25]).toBeCloseTo(71.15, 10);
    expect(grid.y[25]).toBeCloseTo(77, 10);
    expect(grid.hoverText[25][25]).toEqual([
      `${q.t_running_mean.label}: 71.15 °F`,
      "Operative temperature: 77 °F",
      q.acceptability_90.label,
    ]);
  });

  it("is the only trace that reads the pointer: the fills, the lines and the marker do not", () => {
    const spec = adaptiveSpec(request);
    expect(spec.traces.filter((trace) => trace.hover !== "off")).toEqual([hoverGridOf(spec)]);
  });

  it("names both of Adaptive's acceptability zones somewhere on the field", () => {
    const grid = hoverGridOf(adaptiveSpec(adaptiveRequest));
    const named = new Set(grid.hoverText.flat().map((readout) => readout[2]));
    expect(named).toEqual(new Set([undefined, q.acceptability_80.label, q.acceptability_90.label]));
  });
});

/**
 * The registered models that declare an adaptive chart, each at every air
 * speed the cooling effect steps at and one below them.
 */
const adaptiveModelsAtAirSpeeds = registeredModels
  .filter((registered) => adaptiveChartOf(registered))
  .flatMap((registered) => [0.3, 0.6, 0.9, 1.2].map((airSpeed) => [registered.info.label, airSpeed, registered] as const));

describe("every model that declares an adaptive chart", () => {
  it("is some", () => {
    expect(adaptiveModelsAtAirSpeeds.map(([label]) => label)).toContain(adaptiveAshrae.info.label);
  });

  it.each(adaptiveModelsAtAirSpeeds)(
    "%s holds, over every cell at %s m/s, each Comfort zone exactly where its run answers that zone's output true",
    (_, airSpeed, registered) => {
      const zones = adaptiveChartOf(registered)!.comfortZones;
      const { x, y } = adaptiveChartOf(registered)!.axes;
      const at = enteredSlotFor(registered, { v: airSpeed });
      const spec = adaptiveSpec(chartRequestFor(registered, at));
      const fills = fillsOf(spec);
      const grid = hoverGridOf(spec);
      const cells = grid.y.flatMap((yValue, row) =>
        grid.x.map((xValue, column) => ({ x: xValue, y: yValue, named: grid.hoverText[row]?.[column]?.[2] })),
      );
      /**
       * The zones whose fill holds `cell` where the model's run there does not
       * answer the zone's output true, or the other way round. A cell within
       * 1e-9 of the zone's own lower or upper limit passes either way: there
       * the library's operative temperature of `tdb = tr` comes back off by
       * float noise, which no display shows.
       */
      const disagreementsAt = (cell: (typeof cells)[number]) => {
        const slotAt = enteredSlotFor(registered, { v: airSpeed, operative_tmp: cell.y });
        const outputs = runOn(withEnteredValues(slotAt, new Map([[x, cell.x], [y, cell.y]])), registered, DEFAULT_ATMOSPHERIC_PRESSURE);
        return zones.flatMap((zone, index) => {
          const held = containsPoint(onlyPieceOf(fills[index]), cell.x, cell.y);
          const answered = outputValue(outputs, zone.output) === true;
          const onItsLimit = [zone.lower, zone.upper].some((limit) => Math.abs(outputNumber(outputs, limit) - cell.y) < 1e-9);
          return held === answered || onItsLimit ? [] : [{ x: cell.x, y: cell.y, zone: zone.output.label, held, answered }];
        });
      };
      expect(cells.flatMap(disagreementsAt)).toEqual([]);
      expect(new Set(cells.map((cell) => cell.named))).toEqual(new Set([undefined, ...zones.map((zone) => zone.output.label)]));
    },
  );

  it.each(adaptiveModelsAtAirSpeeds)(
    "%s traces, at %s m/s, every limit that lies below the onset in still air at an end of the x range at its still-air value",
    (_, airSpeed, registered) => {
      const chart = adaptiveChartOf(registered)!;
      const { x, y } = chart.axes;
      const onset = ADAPTIVE_COOLING_EFFECT_ONSET.to.applicability.min;
      const { min: lowestY } = requireAxisRange(registered, y);
      const traced = tracedZonesOf(chartRequestFor(registered, enteredSlotFor(registered, { v: airSpeed })));
      const stillAt = (end: number) =>
        runOn(
          withEnteredValues(enteredSlotFor(registered, { v: 0, operative_tmp: lowestY }), new Map([[x, end], [y, lowestY]])),
          registered,
          DEFAULT_ATMOSPHERIC_PRESSURE,
        );
      const { min, max } = requireAxisRange(registered, x);
      const missing = [min, max].flatMap((end) => {
        const still = stillAt(end);
        return chart.comfortZones.flatMap((zone, index) => {
          const vertices = traced[index]!.lines.flatMap((piece) => piece.x.map((vertexX, vertex) => [vertexX, piece.y[vertex]]));
          return [zone.lower, zone.upper]
            .map((limit) => ({ zone: zone.output.label, limit: limit.label, end, still: outputNumber(still, limit) }))
            .filter(({ still: value }) => value < onset && !vertices.some(([vertexX, vertexY]) => vertexX === end && vertexY === value));
        });
      });
      expect(missing).toEqual([]);
    },
  );
});

describe("Adaptive's chart against adaptive_ashrae", () => {
  it("marks the audit's example inside the 80 % band the table answers Yes for", () => {
    // A running mean of 11 °C, 25.5 °C and 0.6 m/s: the 80 % base line is at
    // 24.71 °C there, the shifted one at 25.91 °C.
    const entered = enteredSlotFor(adaptiveAshrae, { tdb: 25.5, tr: 25.5, t_running_mean: 11, v: 0.6 });
    const spec = adaptiveSpec(chartRequestFor(adaptiveAshrae, entered));
    const marker = markerOf(spec);
    const [fill80, fill90] = fillsOf(spec);
    expect({ x: marker?.x, y: marker?.y }).toEqual({ x: 11, y: 25.5 });
    expect(adaptiveAshrae.run(inputsReader(entered.values)).acceptability_80).toBe(true);
    expect(containsPoint(onlyPieceOf(fill80), 11, 25.5)).toBe(true);
    expect(containsPoint(onlyPieceOf(fill90), 11, 25.5)).toBe(false);
  });

  it("traces each compared slot's bands at its own air speed, strip included", () => {
    const airSpeeds = [0.3, 1.2];
    const request = chartRequestForSlots(adaptiveAshrae, airSpeeds.map(adaptiveAt));
    const spec = adaptiveSpec(request);
    expect(fillsOf(spec).map((fill) => fill.pieces)).toEqual(
      airSpeeds.flatMap((_, position) => tracedZonesOf(request, position).map((zone) => zone.rings)),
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
