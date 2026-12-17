import {
  axisRangeFor,
  requireAxisRange,
  type ChartAxes,
  type ModelDeclaration,
} from "$lib/core/modelDeclaration";
import type { Quantity } from "$lib/core/quantities";
import { enteredQuantities, enteredValue, underEntryModes, withEntryModes, type ValueEntryModes } from "$lib/core/slot";
import { displayUnitFor } from "$lib/core/units";
import type { ChartRequest } from "./chartRequest";
import type { ChartSpec, LegendItem, Trace } from "./chartSpec";
import { fieldPaintFor } from "./fieldPaint";
import { requireScannedOutput, type ScanFrame, type ScannedField, type Sweep } from "./scan";
import { drawnRange, noShownRanges, type ShownRanges } from "./shownRanges";
import { axisFor, legendGroups, markerFor } from "./specParts";

/**
 * The two axes of `model`'s dynamic chart: the picked `axes` resolved under
 * `modes` ({@link resolvedAxes}), each across its whole axis range, what a
 * Shown range is cut to (ADR-0002 decision 102).
 */
export function dynamicAxesFor(
  model: ModelDeclaration,
  axes: ChartAxes,
  modes: ValueEntryModes,
): { readonly x: Sweep; readonly y: Sweep } {
  const { x, y } = resolvedAxes(model, axes, modes);
  return { x: { quantity: x, range: requireAxisRange(model, x) }, y: { quantity: y, range: requireAxisRange(model, y) } };
}

/**
 * The frame `model`'s dynamic chart is scanned in: `output`, one the model's
 * scan lists, on the axes of {@link dynamicAxesFor}, each across its Shown
 * range in `shown` where it has one (decision 102, rule 5) and its declared
 * range otherwise.
 */
export function dynamicScanFrameFor(
  model: ModelDeclaration,
  output: Quantity,
  axes: ChartAxes,
  modes: ValueEntryModes,
  atmosphericPressure: number,
  shown: ShownRanges = noShownRanges,
): ScanFrame {
  const { x, y } = dynamicAxesFor(model, axes, modes);
  return {
    model,
    output,
    x: { ...x, range: drawnRange(x.range, shown.x) },
    y: { ...y, range: drawnRange(y.range, shown.y) },
    entryModes: modes,
    atmosphericPressure,
  };
}

/**
 * The dynamic chart of every slot of the request (ADR-0002 decision 50), on
 * the picked `axes` resolved under {@link ChartRequest.entryModes}, each
 * across the request's Shown range where it has one (ADR-0002 decision 102).
 *
 * It scans the request's output over `GRID × GRID` cells of two entered
 * quantities, once per slot, and paints it as the psychrometric chart paints
 * its own ({@link fieldPaintFor}): the Band list over the first slot's scan,
 * or each slot's Comfort zones traced from its own, with one hover grid
 * reading both axis values and every slot's number (ADR §4.4's hover rules),
 * every outline over every fill. Then each slot's marker; no other chrome.
 * `scans`, one per slot in the request's order, are the slots' scans in the
 * frame this chart is drawn in ({@link dynamicScanFrameFor}); a caller that
 * keeps them hands them over, and without them every slot is scanned here.
 */
export function dynamicSpec(request: ChartRequest, axes: ChartAxes, scans?: readonly ScannedField[]): ChartSpec {
  const { model, unitSystem, atmosphericPressure } = request;
  const modes = request.entryModes;
  const frame = dynamicScanFrameFor(model, requireScannedOutput(request), axes, modes, atmosphericPressure, request.shownRanges);
  const x = frame.x.quantity;
  const y = frame.y.quantity;
  const xRange = frame.x.range;
  const yRange = frame.y.range;
  const xUnit = displayUnitFor(x, unitSystem);
  const yUnit = displayUnitFor(y, unitSystem);

  const paint = fieldPaintFor(request, frame, scans);
  // The one drawing order (ADR-0002 decision 62), with no chrome: the fills, the outlines, the hover grid, the markers.
  const traces: Trace[] = [...paint.fills, ...paint.outlines, paint.hoverGrid];
  /** Each slot's legend items, zones first, so the legend reads slot by slot. */
  const legendOfSlot = paint.zoneLegendOfSlot.map((items): LegendItem[] => [...items]);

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
    legend: legendGroups(paint.bandLegend, legendOfSlot),
    annotations: [],
    notes: paint.notes,
  };
}

/**
 * The axes actually drawn. A remembered axis follows the entry modes
 * (`underEntryModes`), so switching to operative entry sweeps `operative_tmp`
 * rather than a `tdb` the slot no longer holds — and because that maps both
 * `tdb` and `tr` onto `operative_tmp`, a chart of one against the other would
 * collapse onto a single quantity. x === y is not a chart (ADR §4.4), so the
 * y axis moves to the next quantity that can carry one.
 */
export function resolvedAxes(model: ModelDeclaration, axes: ChartAxes, modes: ValueEntryModes): ChartAxes {
  const x = underEntryModes(axes.x, modes, model);
  const y = underEntryModes(axes.y, modes, model);
  if (y !== x) {
    return { x, y };
  }
  return { x, y: dynamicAxisQuantities(model, modes).find((quantity) => quantity !== x) ?? y };
}

/**
 * The quantities the axis picker offers on the dynamic chart: what the user
 * enters, minus anything with no axis range ({@link axisRangeFor}) — the
 * range is what the scan sweeps between.
 */
export function dynamicAxisQuantities(model: ModelDeclaration, modes: ValueEntryModes): Quantity[] {
  return enteredQuantities(model, modes).filter((quantity) => axisRangeFor(model, quantity) !== undefined);
}
