import { toLibraryInputs } from "$lib/core/libraryInputs";
import { adaptiveChartOf, requireAxisRange, type Range, type ZoneLimits } from "$lib/core/modelDeclaration";
import { enteredValue, withEntryModes } from "$lib/core/slot";
import { displayUnitFor } from "$lib/core/units";
import type { ChartRequest } from "./chartRequest";
import type { ChartSpec, LegendItem, PathPiece, PathTrace, Trace } from "./chartSpec";
import { hoverGridFor, zonePathsFor } from "./fieldPaint";
import { containsPoint } from "./polygon";
import type { TracedRegion } from "./regionTracer";
import { axisFor, labelFor, legendGroups, markerFor, zoneInkFor } from "./specParts";

/**
 * The adaptive chart of every slot of the request (ADR-0002 decisions 50 and
 * 62): the exact limit lines the model's `limits` source traces for each
 * slot (ADR §4.4), with no scan at all, on the chart's own declared axes in
 * every entry mode: nothing is mapped to an entry mode, and an operative axis
 * is marked at the slot's operative temperature in either mode (ADR-0002
 * decision 37). The zones are nested, largest first, so they are painted as
 * the psychrometric chart paints its own, by the painter of a zone traced
 * from a scan ({@link zonePathsFor}), never in the thermal-sensation palette:
 * each is a fill with no stroke over the region its two lines close, however
 * many slots are drawn (ADR-0002 decision 71), and the two lines stroked as
 * one path in the hue's zone line, so the sides that close the region at the
 * ends of the x range, where the chart stops and the model sets no limit, are
 * not drawn; where an upper line itself runs up an end ({@link ZoneLimits}),
 * its line is broken there (ADR-0002 decision 78 rule 4).
 * Neither reads the pointer, so a hover grid over the same `GRID × GRID`
 * field reads for them: both axis values, and the innermost zone of each slot
 * the cell is in. Laid in the one drawing order: every slot's fills, every
 * slot's lines, the hover grid, each slot's marker; no other chrome. A model
 * that declares no adaptive chart throws, naming it.
 */
export function adaptiveSpec(request: ChartRequest): ChartSpec {
  const { model, unitSystem, atmosphericPressure } = request;
  const chart = adaptiveChartOf(model);
  if (!chart) {
    throw new Error(`${model.info.label} declares no adaptive chart`);
  }
  const modes = request.entryModes;
  const { x, y } = chart.axes;
  const xRange = requireAxisRange(model, x);
  const yRange = requireAxisRange(model, y);
  const xUnit = displayUnitFor(x, unitSystem);
  const yUnit = displayUnitFor(y, unitSystem);
  /** A path's piece given in SI, converted to display units. */
  const displayed = (path: PathPiece): PathPiece => ({
    x: path.x.map((value) => xUnit.fromSi(value)),
    y: path.y.map((value) => yUnit.fromSi(value)),
  });

  const fills: PathTrace[] = [];
  const lines: PathTrace[] = [];
  /** Each slot's legend items, zones first, so the legend reads slot by slot. */
  const legendOfSlot = request.slots.map((): LegendItem[] => []);

  const zonesOfSlot = request.slots.map((charted) =>
    chart.limits({ inputs: toLibraryInputs(withEntryModes(charted.slot, modes, model), model, atmosphericPressure), xRange }),
  );
  /** Each slot's zones as traced regions in SI: what is painted and what the hover grid reads. */
  const regionsOfSlot = zonesOfSlot.map((zones) => zones.map((zone) => tracedRegionOf(zone, xRange)));
  request.slots.forEach((charted, position) => {
    const zones = zonesOfSlot[position];
    for (const [index, zone] of zones.entries()) {
      const ink = zoneInkFor(charted, zone.label, index, zones.length);
      const { rings, lines: limitLines } = regionsOfSlot[position][index];
      // Neither path captures the pointer, so the hover grid below reads for them.
      const paths = zonePathsFor({ rings: rings.map(displayed), lines: limitLines.map(displayed) }, ink);
      fills.push(paths.fill);
      lines.push(paths.line);
      legendOfSlot[position].push(ink.legendItem);
    }
  });
  const traces: Trace[] = [...fills, ...lines];
  traces.push(
    hoverGridFor({ quantity: x, range: xRange }, { quantity: y, range: yRange }, unitSystem, (cell) =>
      request.slots.flatMap((charted, position) =>
        innermostLabels(zonesOfSlot[position], regionsOfSlot[position], cell.x, cell.y).map((label) => labelFor(charted, label)),
      ),
    ),
  );

  request.slots.forEach((charted, position) => {
    const slot = withEntryModes(charted.slot, modes, model);
    const markerX = enteredValue(slot, x, model, atmosphericPressure);
    const markerY = enteredValue(slot, y, model, atmosphericPressure);
    if (markerX !== undefined && markerY !== undefined) {
      const marker = markerFor(charted, xUnit.fromSi(markerX), yUnit.fromSi(markerY));
      traces.push(marker.trace);
      legendOfSlot[position].push(marker.legendItem);
    }
  });

  return {
    traces,
    layout: { x: axisFor(x, xUnit, xRange), y: axisFor(y, yUnit, yRange) },
    // No chart items of its own: no isoline and no Band list.
    legend: legendGroups([], legendOfSlot),
    annotations: [],
    // Its zones are the library's lines, not regions traced over a scan, so no note says one is empty.
    notes: [],
  };
}

/** A vertex of a limit line, in SI. */
type LimitPoint = ZoneLimits["upper"][number];

/** `points` as a path's two coordinate lists. */
function coordinatesOf(points: readonly LimitPoint[]): PathPiece {
  return { x: points.map((point) => point.x), y: points.map((point) => point.y) };
}

/**
 * `points` as the pieces its line strokes: broken at every run between two
 * vertices on the same end of `xRange`, which is where the chart stops, not a
 * limit.
 */
function strokedPiecesOf(points: readonly LimitPoint[], xRange: Range): LimitPoint[][] {
  const pieces: LimitPoint[][] = [[]];
  points.forEach((point, index) => {
    const previous = points[index - 1];
    if (previous?.x === point.x && (point.x === xRange.min || point.x === xRange.max)) {
      pieces.push([]);
    }
    pieces[pieces.length - 1].push(point);
  });
  return pieces.filter((piece) => piece.length > 1);
}

/**
 * `zone` as a traced region in SI: one ring, closed as the deployed tool
 * closes it, the upper line out and the lower line back, the last vertex
 * joining the first; and the two lines to stroke, upper then lower, each
 * broken where it runs up an end of `xRange` ({@link strokedPiecesOf}). The
 * two closing sides are where the chart stops, not limits, so no line holds
 * them. The ring winds clockwise, against {@link TracedRegion.rings}; neither
 * the fill nor {@link containsPoint} reads the winding.
 */
function tracedRegionOf(zone: ZoneLimits, xRange: Range): TracedRegion {
  return {
    rings: [coordinatesOf([...zone.upper, ...[...zone.lower].reverse()])],
    lines: [...strokedPiecesOf(zone.upper, xRange), ...strokedPiecesOf(zone.lower, xRange)].map(coordinatesOf),
  };
}

/**
 * The label of the innermost zone whose traced rings hold the point: the
 * zones are nested and listed largest first, so the last one that holds it.
 * None outside every zone.
 */
function innermostLabels(zones: readonly ZoneLimits[], regions: readonly TracedRegion[], x: number, y: number): readonly string[] {
  return zones.filter((_, index) => regions[index].rings.some((ring) => containsPoint(ring, x, y))).slice(-1).map((zone) => zone.label);
}
