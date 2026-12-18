import { hr_to_rh, psy_ta_rh } from "jsthermalcomfort";
import { chartColors } from "$lib/core/bandPalette";
import { resolveQuantities } from "$lib/core/libraryInputs";
import { requireAxisRange, type ModelDeclaration, type Range } from "$lib/core/modelDeclaration";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities, type Quantity } from "$lib/core/quantities";
import { requireValue, withEntryModes, type ValueEntryModes } from "$lib/core/slot";
import { displayUnitFor, numberWithUnit } from "$lib/core/units";
import type { ChartRequest } from "./chartRequest";
import type { Annotation, ChartSpec, LegendItem, PathTrace, Trace } from "./chartSpec";
import { fieldPaintFor } from "./fieldPaint";
import { requireScannedOutput, type ScanFrame, type ScannedField, type Sweep } from "./scan";
import { drawnRange, noShownRanges, type ShownRanges } from "./shownRanges";
import { axisFor, legendGroups, markerFor, samples } from "./specParts";

const q = quantities;

/** Relative humidity of each isoline, [%]. The saturation line is the last one. */
const ISOLINE_STEP = 10;
/**
 * Relative humidity of each labelled isoline, [%]: every other one. Where the
 * isolines leave the top their ends leave room for a label every other
 * isoline at the plot's cap and at the Image's single column, not for one on
 * each.
 */
const LABEL_STEP = 2 * ISOLINE_STEP;
/**
 * Samples along each isoline, across the temperature range drawn. 121 over
 * 10–40 °C is one every 0.25 °C, finer than the CBE tool's one every 0.5 °C,
 * and a narrower Shown range samples finer still.
 */
const ISOLINE_SAMPLES = 121;

/**
 * The two axes of `model`'s psychrometric chart, each across its whole axis
 * range: the temperature entry mode's axis quantity — `tdb`, or
 * `operative_tmp` under operative entry — across its declared range, and the
 * humidity ratio across the range drawn at the atmospheric pressure. What a
 * Shown range is cut to (ADR-0002 decision 102).
 */
export function psychrometricAxesFor(
  model: ModelDeclaration,
  entryModes: ValueEntryModes,
  atmosphericPressure: number,
): { readonly x: Sweep; readonly y: Sweep } {
  const axis = entryModes.temperature.mode.axis;
  return {
    x: { quantity: axis, range: requireAxisRange(model, axis) },
    y: { quantity: q.hr, range: drawnHumidityRatioRange(requireAxisRange(model, q.hr), atmosphericPressure) },
  };
}

/**
 * The frame `model`'s psychrometric chart is scanned in (ADR-0002 decision
 * 61): `output`, one the model's scan lists, swept over the axes of
 * {@link psychrometricAxesFor}, each across its Shown range in `shown` where
 * it has one (decision 102, rule 5) and its whole axis range otherwise.
 * Sweeping `hr` puts each cell in the humidity-ratio entry mode, so the
 * slot's own conversion gives its relative humidity at the atmospheric
 * pressure and at the temperature the mode has. A cell above saturation is
 * run, at its true relative humidity above 100, because this scan sweeps the
 * humidity: only a scan that holds the slot's humidity entry leaves such a
 * cell without a number (decision 61's note of 2026-12-18, rule 3).
 */
export function psychrometricScanFrameFor(
  model: ModelDeclaration,
  output: Quantity,
  entryModes: ValueEntryModes,
  atmosphericPressure: number,
  shown: ShownRanges = noShownRanges,
): ScanFrame {
  const { x, y } = psychrometricAxesFor(model, entryModes, atmosphericPressure);
  return {
    model,
    output,
    x: { ...x, range: drawnRange(x.range, shown.x) },
    y: { ...y, range: drawnRange(y.range, shown.y) },
    entryModes,
    atmosphericPressure,
  };
}

/**
 * The psychrometric chart: relative-humidity isolines, the marker of every
 * slot of the request, and the paint of each slot's scan in
 * {@link psychrometricScanFrameFor}'s frame ({@link fieldPaintFor}), as the
 * dynamic chart paints its own (ADR-0002 decision 61): given a Band list
 * ({@link ChartRequest.bands}), the list over the first slot's scan; given
 * none, each slot's Comfort zones traced from its own scan, a lone slot
 * exactly as each of several (ADR-0002 decisions 50 and 71).
 * Either way one hover grid reads the temperature, the humidity ratio and
 * each slot's number, and with a list the band. `scans`, one per slot in the
 * request's order, are the slots' scans in that frame, handed over by a
 * caller that keeps them; without them every slot is scanned here.
 *
 * The x axis quantity is that of the temperature entry mode among
 * {@link ChartRequest.entryModes}: `tdb` when the two temperatures are entered
 * separately, `operative_tmp` under operative entry, where `tr` follows it in
 * every cell, which is the geometry the CBE tool's psychtop chart draws. The
 * drawn x range is the model's axis range for whichever temperature the mode
 * puts on x: declared, else its applicability bound (ADR-0002 decision 5),
 * narrowed to the request's Shown range where it has one (decision 102).
 *
 * The isolines, the scan and the marker are of the air at the request's
 * atmospheric pressure, and the humidity-ratio axis reaches as far as
 * {@link drawnHumidityRatioRange} says (ADR-0002 decision 49).
 *
 * A cell above saturation, `rh` > 100 at the atmospheric pressure, is air that
 * cannot exist: it is scanned and painted, the cover ({@link coverFor}) hides
 * it, and it reads "—" and no band. The cover sits over the paint and the
 * hover grid and under the saturation line and the markers, so a zone's or a
 * band's top edge is the saturation line itself (ADR-0002 decision 61). The
 * other isolines lie between the fills and the outlines, so only an outline
 * cuts one (decision 62).
 */
export function psychrometricSpec(request: ChartRequest, scans?: readonly ScannedField[]): ChartSpec {
  const { model, unitSystem, atmosphericPressure } = request;
  const axisQuantity = request.entryModes.temperature.mode.axis;
  const xUnit = displayUnitFor(axisQuantity, unitSystem);
  const humidityRatioUnit = displayUnitFor(q.hr, unitSystem);
  const relativeHumidityUnit = displayUnitFor(q.rh, unitSystem);
  const frame = psychrometricScanFrameFor(model, requireScannedOutput(request), request.entryModes, atmosphericPressure, request.shownRanges);
  const xRange = frame.x.range;
  const humidityRatioRange = frame.y.range;

  const paint = fieldPaintFor(request, frame, scans, (temperature, hr) => hr_to_rh(hr, temperature, atmosphericPressure) > 100);
  const annotations: Annotation[] = [];

  const temperatures = samples(xRange, ISOLINE_SAMPLES);
  /** The isolines below saturation, 10 to 90 %. */
  const isolines: PathTrace[] = [];
  let saturationLine: PathTrace | undefined;
  let cover: PathTrace | undefined;
  for (let rh = ISOLINE_STEP; rh <= 100; rh += ISOLINE_STEP) {
    const sampled = temperatures.map((temperature) => ({ temperature, hr: psy_ta_rh(temperature, rh, atmosphericPressure).hr }));
    // Cut the curve where it leaves the top of the viewport, so a label sits
    // on the last drawn point rather than off the plot.
    const curve = sampled.filter((point) => point.hr <= humidityRatioRange.max);
    const end = curve[curve.length - 1];
    if (!end) {
      continue;
    }
    const saturation = rh === 100;
    if (saturation) {
      const boundary = coverFor(sampled, xRange, humidityRatioRange);
      // Chrome with no label and no legend item: it reads nothing, so the
      // hover grid under it reads for the cell, "—" as it does above the line.
      cover = {
        kind: "path",
        pieces: [{ x: boundary.map((point) => xUnit.fromSi(point.temperature)), y: boundary.map((point) => humidityRatioUnit.fromSi(point.hr)) }],
        color: chartColors.plotBackground,
        width: 0,
        fill: chartColors.plotBackground,
        hover: "off",
      };
    }
    const relativeHumidityText = numberWithUnit(rh, relativeHumidityUnit);
    const isoline: PathTrace = {
      kind: "path",
      pieces: [{ x: curve.map((point) => xUnit.fromSi(point.temperature)), y: curve.map((point) => humidityRatioUnit.fromSi(point.hr)) }],
      color: saturation ? chartColors.saturationLine : chartColors.isoline,
      width: saturation ? chartColors.saturationLineWidth : chartColors.isolineWidth,
      // Chrome: the isolines carry the humidity reading in their label, not on
      // the pointer (ADR §4.4).
      hover: "off",
      label: `${q.rh.label} ${relativeHumidityText}`,
    };
    if (saturation) {
      saturationLine = isoline;
    } else {
      isolines.push(isoline);
    }
    // A Shown range may end the y axis above where an isoline leaves the plot, and no label is drawn off it.
    if (rh % LABEL_STEP === 0 && end.hr >= humidityRatioRange.min) {
      annotations.push({
        x: xUnit.fromSi(end.temperature),
        y: humidityRatioUnit.fromSi(end.hr),
        text: relativeHumidityText,
      });
    }
  }
  // The one drawing order (ADR-0002 decision 62); the function's comment says why.
  const traces: Trace[] = [...paint.fills, ...isolines, ...paint.outlines, paint.hoverGrid];
  if (cover) {
    traces.push(cover);
  }
  if (saturationLine) {
    traces.push(saturationLine);
  }

  // Each slot's legend items, its zones then its marker, so the legend reads slot by slot.
  const itemsOfSlot = request.slots.map((charted, position): LegendItem[] => {
    const resolved = resolveQuantities(withEntryModes(charted.slot, request.entryModes, model), model, atmosphericPressure);
    const tdb = requireValue(resolved, q.tdb);
    const marker = markerFor(
      charted,
      xUnit.fromSi(tdb),
      humidityRatioUnit.fromSi(psy_ta_rh(tdb, requireValue(resolved, q.rh), atmosphericPressure).hr),
    );
    traces.push(marker.trace);
    return [...paint.zoneLegendOfSlot[position], marker.legendItem];
  });
  const legend = legendGroups([{ label: q.rh.label, swatch: "line", color: chartColors.isoline }, ...paint.bandLegend], itemsOfSlot);

  return {
    traces,
    layout: {
      x: axisFor(axisQuantity, xUnit, xRange),
      // On the right, as the deployed tool draws it (ADR-0002 decision 89, rule 7).
      y: { ...axisFor(q.hr, humidityRatioUnit, humidityRatioRange), side: "right" },
    },
    legend,
    annotations,
    notes: paint.notes,
  };
}

/**
 * The humidity-ratio axis as drawn at `atmosphericPressure`. A declaration
 * writes its range at the default atmospheric pressure; the upper end is
 * scaled by the default over the atmospheric pressure, so a thinner air, which
 * holds more water per kilogram at the same relative humidity, gets a taller
 * axis and the declaration never mentions the atmospheric pressure (ADR-0002
 * decision 45, as amended 2026-09-29).
 */
function drawnHumidityRatioRange(declared: Range, atmosphericPressure: number): Range {
  return { ...declared, max: (declared.max * DEFAULT_ATMOSPHERIC_PRESSURE) / atmosphericPressure };
}

/** A point of the chart in SI: a temperature on the x axis and a humidity ratio. */
interface ChartPoint {
  readonly temperature: number;
  readonly hr: number;
}

/**
 * The boundary of the cover over the air above saturation, in SI (ADR-0002
 * decision 61): the saturation line as `saturation` samples it, from the
 * lowest temperature to where it leaves the top of `humidityRatioRange`,
 * interpolated there between its two samples, and closed through the plot's
 * top-left corner, so the left edge closes it. A line that never leaves the
 * top runs to the right edge and closes through the top-right corner first.
 * The cover hides whatever a scan paints above the line, so a band's or a
 * zone's top edge is the line itself.
 */
function coverFor(saturation: readonly ChartPoint[], xRange: Range, humidityRatioRange: Range): ChartPoint[] {
  const leaves = saturation.findIndex((point) => point.hr > humidityRatioRange.max);
  const topLeft = { temperature: xRange.min, hr: humidityRatioRange.max };
  if (leaves === -1) {
    return [...saturation, { temperature: xRange.max, hr: humidityRatioRange.max }, topLeft];
  }
  const below = saturation[leaves - 1];
  const above = saturation[leaves];
  const along = (humidityRatioRange.max - below.hr) / (above.hr - below.hr);
  return [...saturation.slice(0, leaves), { temperature: below.temperature + along * (above.temperature - below.temperature), hr: humidityRatioRange.max }, topLeft];
}
