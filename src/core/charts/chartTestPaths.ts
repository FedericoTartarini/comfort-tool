/**
 * How a test reads a drawn path: a region by whether a point lies inside a
 * filled path by the rule Plotly fills it by, so a test asserts what a person
 * sees rather than how the region was found; a chart's Comfort zones by their
 * fills and lines; a Band's fill against the interval of the scanned number it
 * should hold; every traced line's or fill's vertex by criterion 3d, a flip of
 * membership on the runs one bisection step to either side of it; and a path
 * drawn in one piece by that piece.
 */
import type { ModelOutputs } from "jsthermalcomfort";
import { chartColors } from "$lib/core/bandPalette";
import { outputNumber, runOn } from "$lib/core/modelRun";
import { withEnteredValues, withEntryModes, type Slot } from "$lib/core/slot";
import { displayUnitFor } from "$lib/core/units";
import type { UnitSystem } from "$lib/core/unitSystem";
import type { ChartSpec, HoverGridTrace, PathPiece, PathTrace } from "./chartSpec";
import { BISECTIONS, type ScanFrame } from "./scan";

/** `spec`'s filled paths that carry a label, in drawing order. The cover above saturation has none. */
function namedFillsOf(spec: Pick<ChartSpec, "traces">): PathTrace[] {
  return spec.traces.filter((trace): trace is PathTrace => trace.kind === "path" && trace.fill !== undefined && trace.label !== undefined);
}

/** `spec`'s named fills that are no Band's, in drawing order: its Comfort zones' fills, or Adaptive's bands'. */
export function zoneFillsOf(spec: Pick<ChartSpec, "traces">): PathTrace[] {
  const bands = new Set(bandFillsOf(spec));
  return namedFillsOf(spec).filter((fill) => !bands.has(fill));
}

/** `spec`'s unfilled paths named as one of its {@link zoneFillsOf} is, in drawing order: each zone's line. */
export function zoneLinesOf(spec: Pick<ChartSpec, "traces">): PathTrace[] {
  const labels = new Set(zoneFillsOf(spec).map((fill) => fill.label));
  return spec.traces.filter((trace): trace is PathTrace => trace.kind === "path" && trace.fill === undefined && labels.has(trace.label));
}

/** `spec`'s Band fills, in drawing order: its named fills named as one of its {@link edgeLinesOf} is. */
export function bandFillsOf(spec: Pick<ChartSpec, "traces">): PathTrace[] {
  const labels = new Set(edgeLinesOf(spec).map((line) => line.label));
  return namedFillsOf(spec).filter((fill) => labels.has(fill.label));
}

/** `spec`'s Band Edges, in drawing order: the paths stroked in the band line. */
export function edgeLinesOf(spec: Pick<ChartSpec, "traces">): PathTrace[] {
  return spec.traces.filter((trace): trace is PathTrace => trace.kind === "path" && trace.fill === undefined && trace.color === chartColors.bandLine);
}

/** `trace`'s one piece; throws if there is no trace, or it has any other number of pieces. */
export function onlyPieceOf(trace: PathTrace | undefined): PathPiece {
  if (trace?.pieces.length !== 1) {
    throw new Error(`expected a path of one piece, got ${trace ? `${trace.pieces.length} pieces` : "no path"}`);
  }
  return trace.pieces[0];
}

/**
 * Whether (`x`, `y`) lies inside `trace`'s rings by the nonzero rule: the
 * rings wind about the point a number of times other than zero, counting a
 * counter-clockwise turn as one and a clockwise turn as minus one, so a ring
 * wound opposite to the ring around it is a hole. Plotly draws a filled
 * scatter with `fill-rule: nonzero` (measured on plotly.js 4.0.0,
 * `.scratch/chart-verification/evidence/scripts-01/holes.html`). A point on
 * a ring may fall either way, so a test asks of one off it.
 */
export function isInsideFill(trace: Pick<PathTrace, "pieces">, x: number, y: number): boolean {
  let winding = 0;
  for (const ring of trace.pieces) {
    const count = ring.x.length;
    for (let index = 0; index < count; index++) {
      const next = (index + 1) % count;
      const [x1, y1, x2, y2] = [ring.x[index], ring.y[index], ring.x[next], ring.y[next]];
      /** Positive where the point lies left of the edge from (x1, y1) to (x2, y2). */
      const side = (x2 - x1) * (y - y1) - (x - x1) * (y2 - y1);
      if (y1 <= y && y < y2 && side > 0) {
        winding += 1;
      } else if (y2 <= y && y < y1 && side < 0) {
        winding -= 1;
      }
    }
  }
  return winding !== 0;
}

/**
 * Whether each grid point (`x[i]`, `y[j]`) lies inside `trace`'s rings
 * ({@link isInsideFill}), `[j][i]`: the region a test reads at the points a
 * scan ran. A point on the grid's frame lies on any ring that runs along the
 * frame, so it is read a millionth of a step inside it.
 */
export function insideAtSamples(trace: Pick<PathTrace, "pieces">, x: readonly number[], y: readonly number[]): boolean[][] {
  const inward = (samples: readonly number[], index: number) => {
    const last = samples.length - 1;
    const nudge = 1e-6 * (samples[1] - samples[0]);
    return samples[index] + (index === 0 ? nudge : index === last ? -nudge : 0);
  };
  return y.map((_, j) => x.map((_, i) => isInsideFill(trace, inward(x, i), inward(y, j))));
}

/**
 * Every grid point of `spec`'s scan that `fill` holds ({@link insideAtSamples}),
 * `[yIndex][xIndex]`, read at the points of its hover grid, which lies over
 * the scan's grid in display units.
 */
export function regionOf(spec: Pick<ChartSpec, "traces">, fill: Pick<PathTrace, "pieces">): boolean[][] {
  const grid = hoverGridOf(spec);
  return insideAtSamples(fill, grid.x, grid.y);
}

export function hoverGridOf(spec: Pick<ChartSpec, "traces">): HoverGridTrace {
  const grid = spec.traces.find((trace): trace is HoverGridTrace => trace.kind === "hoverGrid");
  if (!grid) {
    throw new Error("spec has no hover grid");
  }
  return grid;
}

/**
 * The grid points whose scanned number `values[j][i]` lies from `lower` to
 * `upper`, or below `upper` without `lower`, as a Band list reads an interval:
 * right-inclusive (`right`) closes it at `upper`, left-inclusive at `lower`.
 * A point with no number lies in none.
 */
export function heldBetween(
  values: readonly (readonly number[])[],
  interval: { readonly lower?: number; readonly upper: number },
  right: boolean,
): boolean[][] {
  const holds = isBetween(interval, right);
  return values.map((row) => row.map(holds));
}

/** The test of whether a number lies in `interval` as {@link heldBetween} reads it; one that is not finite lies in none. */
export function isBetween({ lower, upper }: { readonly lower?: number; readonly upper: number }, right: boolean): (value: number) => boolean {
  const above = (value: number) => lower === undefined || (right ? value > lower : value >= lower);
  const below = (value: number) => (right ? value <= upper : value < upper);
  return (value) => Number.isFinite(value) && above(value) && below(value);
}

/** One bisection step of the cell between `samples`' first two, the last half the scan's bisection keeps (ADR-0002 decision 96). */
export function bisectionStepOf(samples: readonly number[]): number {
  return 2 ** -BISECTIONS * (samples[1] - samples[0]);
}

/**
 * `slot` run as `frame`'s scan runs a point: converted into the frame's entry
 * modes, then entered at (`x`, `y`), given in `system`'s display units of the
 * frame's two quantities, as a chart's hover grid and paths give them.
 */
export function runAtDisplayed(frame: ScanFrame, slot: Slot, system: UnitSystem): (x: number, y: number) => ModelOutputs {
  const converted = withEntryModes(slot, frame.entryModes, frame.model);
  const [xUnit, yUnit] = [displayUnitFor(frame.x.quantity, system), displayUnitFor(frame.y.quantity, system)];
  return (x, y) =>
    runOn(
      withEnteredValues(converted, new Map([[frame.x.quantity, xUnit.toSi(x)], [frame.y.quantity, yUnit.toSi(y)]])),
      frame.model,
      frame.atmosphericPressure,
    );
}

/** The number `frame`'s output takes on {@link runAtDisplayed}'s run at (`x`, `y`). */
export function numberAtDisplayed(frame: ScanFrame, slot: Slot, system: UnitSystem): (x: number, y: number) => number {
  const runAt = runAtDisplayed(frame, slot, system);
  return (x, y) => outputNumber(runAt(x, y), frame.output);
}

/**
 * Criterion 3d (ADR-0002 decision 96, rule 6) on one traced line or fill:
 * each vertex of `trace` that lies on a grid line of `spec`'s hover grid,
 * other than a grid point, should have a point one bisection step to one side
 * along that line that `isMember` holds and a point one step to the other that
 * it does not, a point past the plot's frame read on the frame, where the
 * model may not run. Returns the vertices that have not, each as `(x, y)`,
 * in `spec`'s display units; a vertex on no grid line is returned too.
 */
export function unflippedVertices(
  spec: Pick<ChartSpec, "traces">,
  trace: Pick<PathTrace, "pieces">,
  isMember: (x: number, y: number) => boolean,
): string[] {
  const { x, y } = hoverGridOf(spec);
  /** Whether `value` is one of `samples`, to a billionth of a step. */
  const isSample = (samples: readonly number[], value: number) =>
    samples.some((sample) => Math.abs(sample - value) <= 1e-9 * Math.abs(samples[1] - samples[0]));
  return trace.pieces.flatMap((piece) =>
    piece.x.flatMap((vertexX, index) => {
      const vertexY = piece.y[index];
      const [onColumn, onRow] = [isSample(x, vertexX), isSample(y, vertexY)];
      if (onColumn && onRow) {
        return [];
      }
      const along = onColumn ? y : x;
      const step = bisectionStepOf(along);
      const toFrame = (value: number) => Math.min(Math.max(value, along[0]), along[along.length - 1]);
      const isMemberAt = (offset: number) =>
        onColumn ? isMember(vertexX, toFrame(vertexY + offset)) : isMember(toFrame(vertexX + offset), vertexY);
      const sides = [isMemberAt(-step), isMemberAt(step)];
      return (onColumn || onRow) && sides[0] !== sides[1] ? [] : [`(${vertexX}, ${vertexY})`];
    }),
  );
}

/**
 * Criterion 3d on each of `spec`'s Edge lines ({@link edgeLinesOf}), the
 * line of band `index` against `list`'s Edge of that band: the line's
 * {@link unflippedVertices} where a member is a number `numberAt` gives at or
 * below that Edge, at the list's inclusivity. One list per line, each empty
 * where the line is drawn where the runs cross its Edge.
 */
export function unflippedEdgeVertices(
  spec: Pick<ChartSpec, "traces">,
  list: { readonly edges: readonly number[]; readonly right: boolean },
  numberAt: (x: number, y: number) => number,
): string[][] {
  return edgeLinesOf(spec).map((line, index) => {
    const below = isBetween({ upper: list.edges[index] }, list.right);
    return unflippedVertices(spec, line, (x, y) => below(numberAt(x, y)));
  });
}

/** A limit line's vertices, each `[x, y]`. */
export type Vertices = [number, number][];

/**
 * An adaptive chart's Comfort zone's two limits, read off the zone's line: the
 * upper limit as every piece but the last, joined in order, so a run up an
 * end of the x range the line leaves out is read back in; the lower limit as
 * the last piece.
 */
export function limitsOf(line: PathTrace): { upper: Vertices; lower: Vertices } {
  const verticesOf = (piece: PathPiece): Vertices => piece.x.map((x, index) => [x, piece.y[index]]);
  return { upper: line.pieces.slice(0, -1).flatMap(verticesOf), lower: verticesOf(line.pieces[line.pieces.length - 1]) };
}
