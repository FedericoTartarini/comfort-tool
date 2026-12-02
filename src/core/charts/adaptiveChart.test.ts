import { describe, expect, it } from "vitest";
import { ADAPTIVE_ASHRAE_INFO, adaptive_ashrae, operative_tmp } from "jsthermalcomfort";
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
import { adaptiveEn } from "$lib/models/adaptiveEn";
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

/** Whether a piece of `path` has a segment with both ends at `y`: a run along it. */
function runsAlongAt(path: PathTrace, y: number): boolean {
  return path.pieces.some((piece) => piece.y.some((value, index) => index > 0 && value === y && piece.y[index - 1] === y));
}

/** The vertices of `path` at `x`, by their y, piece by piece. */
function verticesAt(path: PathTrace, x: number): number[] {
  return path.pieces.flatMap((piece) => piece.x.flatMap((value, index) => (value === x ? [piece.y[index]] : [])));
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

  it("strokes no run up the lowest end at 0.9 m/s, where the strip reaches it, breaking each upper limit there", () => {
    // The shifted lines are past 25 °C there already, so the strip reaches
    // the end and the fill closes up it from 25 °C to the shifted limit: the
    // chart's end, not a limit (ADR-0002 decision 78 rule 4).
    const drawn = adaptiveSpec(chartRequestFor(adaptiveAshrae, adaptiveAt(0.9)));
    for (const line of linesOf(drawn)) {
      // The upper limit broken in two at the lowest end, then the lower limit whole.
      expect(line.pieces).toHaveLength(3);
      expect(runsDownAt(line, min) || runsDownAt(line, max)).toBe(false);
      // The base upper limit, 25 °C, the shifted upper limit and the lower limit.
      const [base, onset, shifted, lower] = verticesAt(line, min);
      expect(onset).toBe(25);
      expect(lower! < base! && base! < onset && onset < shifted!).toBe(true);
    }
  });

  it("strokes each upper limit back along 25 °C at 0.9 m/s, and straight in still air", () => {
    const moving = linesOf(adaptiveSpec(chartRequestFor(adaptiveAshrae, adaptiveAt(0.9))));
    expect(moving.map((line) => line.pieces.map((piece) => piece.x.length))).toEqual([[3, 2, 2], [3, 2, 2]]);
    expect(moving.every((line) => runsAlongAt(line, 25))).toBe(true);
    const still = linesOf(adaptiveSpec(chartRequestFor(adaptiveAshrae, adaptiveAt(0))));
    expect(still.map((line) => line.pieces.map((piece) => piece.x.length))).toEqual([[2, 2], [2, 2]]);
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
    "%s names, over every cell at %s m/s, the innermost Comfort zone whose output its run answers true",
    (_, airSpeed, registered) => {
      const zones = adaptiveChartOf(registered)!.comfortZones;
      const { x, y } = adaptiveChartOf(registered)!.axes;
      const at = enteredSlotFor(registered, { v: airSpeed });
      const grid = hoverGridOf(adaptiveSpec(chartRequestFor(registered, at)));
      const cells = grid.y.flatMap((yValue, row) =>
        grid.x.map((xValue, column) => ({ x: xValue, y: yValue, named: grid.hoverText[row]?.[column]?.[2] })),
      );
      /**
       * Whether the model's run at `cell` answers the innermost zone it is
       * named for. A cell within 1e-9 of a limit passes either way: there the
       * library's operative temperature of `tdb = tr` comes back off by float
       * noise, which no display shows.
       */
      const agreesAt = (cell: (typeof cells)[number]): boolean => {
        const slotAt = enteredSlotFor(registered, { v: airSpeed, operative_tmp: cell.y });
        const outputs = runOn(withEnteredValues(slotAt, new Map([[x, cell.x], [y, cell.y]])), registered, DEFAULT_ATMOSPHERIC_PRESSURE);
        const answered = zones.filter((zone) => outputValue(outputs, zone.output) === true).map((zone) => zone.output.label).slice(-1)[0];
        const onALimit = zones.some((zone) => [zone.lower, zone.upper].some((limit) => Math.abs(outputNumber(outputs, limit) - cell.y) < 1e-9));
        return answered === cell.named || onALimit;
      };
      expect(cells.filter((cell) => !agreesAt(cell))).toEqual([]);
      expect(new Set(cells.map((cell) => cell.named))).toEqual(new Set([undefined, ...zones.map((zone) => zone.output.label)]));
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

describe("Adaptive (EN 16798-1)'s chart", () => {
  const request = chartRequestFor(adaptiveEn, defaultSlot(adaptiveEn));
  /** The three categories' labels, outermost first. */
  const categories = [q.acceptability_cat_iii.label, q.acceptability_cat_ii.label, q.acceptability_cat_i.label];
  /** Three slots at the defaults but air speed, the last two with a cooling effect. */
  const comparedSlots = [defaultSlot(adaptiveEn), enteredSlotFor(adaptiveEn, { v: 0.9 }), enteredSlotFor(adaptiveEn, { v: 1.2 })];

  it("draws the running mean over its row, 10 to 30 °C, against the operative temperature over 10 to 40 °C", () => {
    const spec = adaptiveSpec(request);
    expect(spec.layout.x.range).toEqual([10, 30]);
    expect(spec.layout.y.range).toEqual([10, 40]);
  });

  it.each([1, 3])("draws three nested zones per slot, category III outermost, for %s slot(s)", (count) => {
    const compared = chartRequestForSlots(adaptiveEn, comparedSlots.slice(0, count));
    const fills = fillsOf(adaptiveSpec(compared));
    expect(fills.map((fill) => fill.label)).toEqual(
      compared.slots.flatMap((charted) => categories.map((label) => labelFor(charted, label))),
    );
    compared.slots.forEach((_, position) => {
      const [outer, middle, inner] = fills.slice(3 * position, 3 * position + 3).map(onlyPieceOf);
      for (const [within, around] of [
        [inner, middle],
        [middle, outer],
      ] as const) {
        // Moved off the two ends, where every zone closes on the same running mean.
        const escaped = within.x
          .map((x, index) => ({ x: Math.min(Math.max(x, 10 + 1e-6), 30 - 1e-6), y: within.y[index] ?? NaN }))
          .filter((point) => !containsPoint(around, point.x, point.y));
        expect(escaped).toEqual([]);
      }
    });
  });

  it("paints each compared slot's zones and marker in that slot's own colour", () => {
    const spec = adaptiveSpec(chartRequestForSlots(adaptiveEn, comparedSlots));
    const fills = fillsOf(spec);
    const huesOfSlot = [0, 1, 2].map((position) => new Set(fills.slice(3 * position, 3 * position + 3).map((fill) => rgbaOf(fill.fill).rgb)));
    expect(huesOfSlot.map((hues) => hues.size)).toEqual([1, 1, 1]);
    expect(new Set(huesOfSlot.flatMap((hues) => [...hues])).size).toBe(3);
    const markers = spec.traces.filter((trace): trace is PointTrace => trace.kind === "point");
    expect(new Set(markers.map((marker) => marker.color)).size).toBe(3);
  });

  it("marks separate entry at the library's ISO 7726 operative temperature, the one adaptive_en reads", () => {
    const entered = enteredSlotFor(adaptiveEn, { tdb: 24, tr: 28, t_running_mean: 20, v: 0.3 });
    const marker = markerOf(adaptiveSpec(chartRequestFor(adaptiveEn, entered)));
    expect(marker?.x).toBe(20);
    expect(marker?.y).toBeCloseTo(operative_tmp(24, 28, 0.3, "ISO"), 12);
  });
});
