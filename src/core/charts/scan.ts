/**
 * A slot's scan: the grid every scanned chart sweeps, the frame a chart's
 * slots share and the field a slot's scan gives, read cell by cell off the
 * model's own runs, with each region's membership and boundary crossings,
 * a Comfort zone's or a Band's, found on those runs and on the few more a
 * boundary asks for.
 */
import type { ModelOutputs } from "jsthermalcomfort";
import { violationRows, type ViolationRow } from "$lib/core/applicability";
import { firstScanOutputOf, type ComfortZone, type ModelDeclaration, type Range } from "$lib/core/modelDeclaration";
import { outputNumber, rangeRowsOf, tryRunOn } from "$lib/core/modelRun";
import type { Quantity } from "$lib/core/quantities";
import { isAboveSaturation, isHumidityQuantity, withEnteredValues, withEntryModes, type Slot, type ValueEntryModes } from "$lib/core/slot";
import type { ChartRequest } from "./chartRequest";
import type { RegionGrid } from "./regionTracer";
import { samples } from "./specParts";

/**
 * One count for every axis, every model and both scanned charts: 51 points are
 * 50 intervals, so the SI steps are round (ADR-0002 decision 28).
 */
export const GRID = 51;

/**
 * How many times a grid line is halved where a region's boundary crosses it:
 * eight, so the crossing is placed to 1/256 of a cell (ADR-0002 decision 96,
 * rule 1).
 */
export const BISECTIONS = 8;

/** A quantity a scan sweeps, and the range, in SI, it is swept across. */
export interface Sweep {
  readonly quantity: Quantity;
  readonly range: Range;
}

/**
 * What every slot's scan on one chart shares (ADR-0002 decision 61): the
 * model and the output it scans, the two quantities swept, the entry modes
 * the slot is converted into, and the atmospheric pressure. A slot's scan is
 * a function of this and the slot alone, so the computation can keep one per
 * slot and an edit to one slot scans that slot and no other
 * (`state/compute.svelte.ts`). Each chart builds its own frame; the scan is
 * the same for both.
 */
export interface ScanFrame {
  readonly model: ModelDeclaration;
  readonly output: Quantity;
  readonly x: Sweep;
  readonly y: Sweep;
  readonly entryModes: ValueEntryModes;
  readonly atmosphericPressure: number;
}

/** One slot's scan of the `GRID × GRID` field, every table `[yIndex][xIndex]`. */
export interface ScannedField {
  /** The model's own number for the frame's output, in the output's SI unit: `NaN` for a cell without one ({@link scannedField}). */
  readonly values: readonly (readonly number[])[];
  /**
   * The Violations of each cell's run (`violationRows`), reported under the
   * frame's entry modes: none where the run broke no bound, failed, or was not
   * made, the cell being above saturation (decision 61's note of 2026-12-18). What a readout
   * says of a cell a Comfort zone leaves out for a broken bound (ADR-0002
   * decision 93, rule 4).
   */
  readonly violations: readonly (readonly (readonly ViolationRow[])[])[];
  /**
   * Each Comfort zone of the model, in {@link comfortZonesOf}'s order, as the
   * region tracer reads it, over the frame's samples in SI (ADR-0002 decision
   * 78, rule 1); none where the frame's output is not the first the model's
   * scan lists, which the zones are cut from (decision 94, rule 1). A run is a
   * member where it gives a finite number within the zone's limit and breaks no
   * bound, no row of its `warnings` (decision 77, rule 1). Between a member
   * grid point and a neighbour that is not, the boundary crosses where the runs
   * between them stop being members, bisected on the run itself (decision 96,
   * rule 1). A saddle cell's centre is run. Neither a limit's nor a bound's
   * value is read here: the bisection asks the run.
   */
  readonly zones: readonly RegionGrid[];
  /**
   * The region whose number is finite and `holds`, as the region tracer reads
   * it over the frame's samples in SI: a Band's fill or the region below its
   * Edge (ADR-0002 decision 78, rule 1). `holds` is asked of finite numbers
   * alone. The boundary is bisected on the run as a zone's is (decision 96,
   * rule 1), and a saddle cell's centre is run. Every run beyond the grid's is
   * made the first time any region asks for its point and kept with the scan,
   * so an edit to a Band list runs the model at its Edges' crossings and does
   * not scan the grid again (rule 3).
   */
  readonly regionWithin: (holds: (value: number) => boolean) => RegionGrid;
}

/**
 * The output `request`'s scanned chart scans ({@link ChartRequest.output}):
 * a request without one, for a model that scans nothing, is a bug in its
 * caller, so this throws, naming the model.
 */
export function requireScannedOutput(request: ChartRequest): Quantity {
  if (!request.output) {
    throw new Error(`${request.model.info.label}'s chart is scanned with no output to scan`);
  }
  return request.output;
}

/**
 * The Comfort zones a scanned chart draws of each slot's scan, largest
 * first: the model's scan's own (`core/comfortZones`), each where |PMV| is
 * inside its limit. None for a model whose scan declares none; a model
 * declaring the psychrometric chart has some, which a registry-wide test holds
 * (`core/modelDeclaration.test.ts`).
 */
export function comfortZonesOf(model: ModelDeclaration): readonly ComfortZone[] {
  return [...(model.scan?.comfortZones ?? [])].sort((a, b) => b.limit - a.limit);
}

/**
 * `slot` scanned in `frame`: converted into the frame's entry modes first, by
 * the entry-mode change's own conversion, so a slot entered in another mode
 * is swept on the quantities it would hold after that change; then each cell
 * entered over the two swept quantities, as the person enters a value, and
 * the model run. A swept humidity quantity puts the cell in that humidity's
 * entry mode, so the slot's own conversion gives the cell its relative
 * humidity and the scan converts nothing itself. A cell is run at most once:
 * one the model has no number for is `NaN`. A region's boundary runs the same
 * converted slot at points between the cells, where it bisects a crossing
 * and at a saddle cell's centre.
 *
 * A frame that sweeps no humidity quantity holds the slot's humidity entry
 * over the sweep, and a point where that entry is above saturation
 * (`isAboveSaturation`) is not run (ADR-0002 decision 61's note of
 * 2026-12-18, rules 1 and 2). A frame that sweeps a humidity runs every point,
 * those above saturation at their true relative humidity (rule 3).
 *
 * A point that is not run, and a failed run, one the library threw on
 * (`tryRunOn`), is a point with no number, at a cell and between cells alike:
 * `NaN`, not within bounds and with no Violation, so one such point costs the
 * chart that point and nothing else.
 */
export function scannedField(frame: ScanFrame, slot: Slot): ScannedField {
  const { model, output, x, y, atmosphericPressure } = frame;
  const converted = withEntryModes(slot, frame.entryModes, model);
  const holdsHumidity = !isHumidityQuantity(x.quantity) && !isHumidityQuantity(y.quantity);
  const outputsAt = (point: Point): ModelOutputs | null => {
    const cell = withEnteredValues(converted, new Map([
      [x.quantity, point.x],
      [y.quantity, point.y],
    ]));
    return holdsHumidity && isAboveSaturation(cell, atmosphericPressure) ? null : tryRunOn(cell, model, atmosphericPressure);
  };
  const readingOf = (outputs: ModelOutputs | null): Reading =>
    outputs
      ? { value: outputNumber(outputs, output), withinBounds: rangeRowsOf(outputs).length === 0 }
      : { value: Number.NaN, withinBounds: false };
  const run = (point: Point): Reading => readingOf(outputsAt(point));
  const grid = { x: samples(x.range, GRID), y: samples(y.range, GRID) };
  const cells = grid.y.map((yValue) => grid.x.map((xValue) => outputsAt({ x: xValue, y: yValue })));
  const readings = cells.map((row) => row.map(readingOf));
  const kept = keptRuns(run);
  return {
    values: readings.map((row) => row.map((reading) => reading.value)),
    violations: cells.map((row) => row.map((outputs) => (outputs ? violationRows(model, outputs, frame.entryModes) : []))),
    // The zones are cut from the scan's first output (ADR-0002 decision 94, rule 1): a scan of another has none.
    zones: output === firstScanOutputOf(model) ? comfortZonesOf(model).map((zone) => zoneGridOf(zone, grid, readings, kept)) : [],
    regionWithin: (holds) => regionGridOf(grid, readings, kept, ({ value }) => Number.isFinite(value) && holds(value)),
  };
}

interface Point {
  readonly x: number;
  readonly y: number;
}

/** A grid point by its indices. */
interface GridIndex {
  readonly i: number;
  readonly j: number;
}

/** The scan's samples along each axis, in SI. */
interface Samples {
  readonly x: readonly number[];
  readonly y: readonly number[];
}

/** What one run gives a region: the model's number, and whether the run broke no bound. */
interface Reading {
  readonly value: number;
  readonly withinBounds: boolean;
}

/** Whether a run lies where its model applies: a finite number, from a run that broke no bound. */
function isApplicable(reading: Reading): boolean {
  return reading.withinBounds && Number.isFinite(reading.value);
}

/** `run`, each point's reading kept, so the regions of a scan that ask for the same point run it once. */
function keptRuns(run: (point: Point) => Reading): (point: Point) => Reading {
  const kept = new Map<string, Reading>();
  return (point) => {
    const key = `${point.x} ${point.y}`;
    let reading = kept.get(key);
    if (reading === undefined) {
      reading = run(point);
      kept.set(key, reading);
    }
    return reading;
  };
}

/**
 * Where, from `from`, where `holds` is true, to `to`, where it is not, it
 * stops holding: the line halved {@link BISECTIONS} times, keeping the half
 * it changes in, and the middle of the last half given, as a fraction of the
 * way.
 */
function bisected(from: Point, to: Point, holds: (at: Point) => boolean): number {
  let [inside, outside] = [0, 1];
  for (let step = 0; step < BISECTIONS; step++) {
    const middle = (inside + outside) / 2;
    if (holds({ x: from.x + middle * (to.x - from.x), y: from.y + middle * (to.y - from.y) })) {
      inside = middle;
    } else {
      outside = middle;
    }
  }
  return (inside + outside) / 2;
}

/** `zone` over the scan's `readings` as the region tracer reads it ({@link ScannedField.zones}). */
function zoneGridOf(zone: ComfortZone, grid: Samples, readings: readonly (readonly Reading[])[], run: (point: Point) => Reading): RegionGrid {
  const withinLimit = (value: number) => (zone.inclusive ? Math.abs(value) <= zone.limit : Math.abs(value) < zone.limit);
  return regionGridOf(grid, readings, run, (reading) => isApplicable(reading) && withinLimit(reading.value));
}

/**
 * The region of `grid` whose points `isMember` reads off their runs, as the
 * region tracer reads it: each point's membership; between a member and a
 * neighbour that is not, where the runs between them stop being members,
 * bisected on `run` itself, as a fraction of the way from the lower; and in a
 * saddle cell, whether the run at its centre is a member.
 */
function regionGridOf(
  grid: Samples,
  readings: readonly (readonly Reading[])[],
  run: (point: Point) => Reading,
  isMember: (reading: Reading) => boolean,
): RegionGrid {
  const inside = readings.map((row) => row.map(isMember));
  const point = ({ i, j }: GridIndex): Point => ({ x: grid.x[i], y: grid.y[j] });
  /** The crossing between the neighbours `lower` and `upper`, as a fraction from `lower`, where one is a member and the other not. */
  const crossingBetween = (lower: GridIndex, upper: GridIndex): number | undefined => {
    if (inside[lower.j][lower.i] === inside[upper.j][upper.i]) {
      return undefined;
    }
    // Always from `lower`, so two regions that share this boundary run the same points.
    const lowerSide = inside[lower.j][lower.i];
    return bisected(point(lower), point(upper), (at) => isMember(run(at)) === lowerSide);
  };
  /** Whether the cell whose lower-left corner is (`i`, `j`) is a saddle: two diagonal corners members, the other two not. */
  const isSaddle = ({ i, j }: GridIndex) =>
    inside[j][i] === inside[j + 1][i + 1] && inside[j][i + 1] === inside[j + 1][i] && inside[j][i] !== inside[j][i + 1];
  const centreOf = (corner: GridIndex): Reading => {
    const [lower, upper] = [point(corner), point({ i: corner.i + 1, j: corner.j + 1 })];
    return run({ x: (lower.x + upper.x) / 2, y: (lower.y + upper.y) / 2 });
  };

  const columns = grid.x.length;
  const rows = grid.y.length;
  return {
    x: grid.x,
    y: grid.y,
    inside,
    across: inside.map((row, j) => row.map((_, i) => (i + 1 < columns ? crossingBetween({ i, j }, { i: i + 1, j }) : undefined))),
    up: inside.map((row, j) => row.map((_, i) => (j + 1 < rows ? crossingBetween({ i, j }, { i, j: j + 1 }) : undefined))),
    centre: inside.map((row, j) =>
      row.map((_, i) => (i + 1 < columns && j + 1 < rows && isSaddle({ i, j }) ? isMember(centreOf({ i, j })) : undefined)),
    ),
  };
}
