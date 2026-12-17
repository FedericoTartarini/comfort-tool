import { adaptiveChartOf, requireAxisRange, type ModelDeclaration } from "$lib/core/modelDeclaration";
import { enteredValue, withEntryModes } from "$lib/core/slot";
import { displayUnitFor } from "$lib/core/units";
import type { ChartRequest } from "./chartRequest";
import { adaptiveZonesOf } from "./adaptiveZones";
import type { ChartSpec, LegendItem, PathPiece, PathTrace, Trace } from "./chartSpec";
import { hoverGridFor, zonePathsFor } from "./fieldPaint";
import { containsPoint } from "./polygon";
import type { TracedRegion } from "./regionTracer";
import type { Sweep } from "./scan";
import { drawnRange } from "./shownRanges";
import { axisFor, labelFor, legendGroups, markerFor, zoneInkFor } from "./specParts";

/**
 * The two axes `model`'s adaptive chart declares, each across its whole axis
 * range, what a Shown range is cut to (ADR-0002 decision 102). A model that
 * declares no adaptive chart throws, naming it.
 */
export function adaptiveAxesFor(model: ModelDeclaration): { readonly x: Sweep; readonly y: Sweep } {
  const chart = adaptiveChartOf(model);
  if (!chart) {
    throw new Error(`${model.info.label} declares no adaptive chart`);
  }
  const { x, y } = chart.axes;
  return { x: { quantity: x, range: requireAxisRange(model, x) }, y: { quantity: y, range: requireAxisRange(model, y) } };
}

/**
 * The adaptive chart of every slot of the request (ADR-0002 decisions 50 and
 * 62): the Comfort zones the chart declares, traced for each slot by
 * {@link adaptiveZonesOf} (decision 95 rule 6) with no scan at all, on the
 * chart's own declared axes in every entry mode: nothing is mapped to an
 * entry mode, and an operative axis
 * is marked at the slot's operative temperature in either mode (ADR-0002
 * decision 37). The zones are nested, largest first, so they are painted as
 * the psychrometric chart paints its own, by the painter of a zone traced
 * from a scan ({@link zonePathsFor}), never in the thermal-sensation palette:
 * each is a fill with no stroke over the region the tracer closes, however
 * many slots are drawn (ADR-0002 decision 71), and its limit lines stroked as
 * one path in the hue's zone line, none of them along an end of the x range,
 * where the chart stops and the model sets no limit (ADR-0002 decision 78
 * rule 4).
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
  const axesOfChart = adaptiveAxesFor(model);
  const x = axesOfChart.x.quantity;
  const y = axesOfChart.y.quantity;
  // A Shown range narrows the axes alone: the zones are traced from the model's limits, not over a scan (decision 102, rule 5).
  const xRange = drawnRange(axesOfChart.x.range, request.shownRanges?.x);
  const yRange = drawnRange(axesOfChart.y.range, request.shownRanges?.y);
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

  const zones = chart.comfortZones;
  /** Each slot's zones as traced regions in SI: what is painted and what the hover grid reads. */
  const regionsOfSlot = request.slots.map((charted) => adaptiveZonesOf(model, charted.slot, modes, atmosphericPressure));
  request.slots.forEach((charted, position) => {
    for (const [index, zone] of zones.entries()) {
      const ink = zoneInkFor(charted, zone.output.label, index, zones.length);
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
        innermostZoneIndices(regionsOfSlot[position], cell.x, cell.y).map((index) => labelFor(charted, zones[index].output.label)),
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
    // Its zones are traced from the model's limits, not over a scan, so no note says one is empty.
    notes: [],
  };
}

/**
 * The index of the innermost zone whose traced rings hold the point, alone in
 * the list: the zones are nested and listed largest first, so the last one
 * that holds it. None outside every zone.
 */
function innermostZoneIndices(regions: readonly TracedRegion[], x: number, y: number): readonly number[] {
  return regions.flatMap((region, index) => (region.rings.some((ring) => containsPoint(ring, x, y)) ? [index] : [])).slice(-1);
}
