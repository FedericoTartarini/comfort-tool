/**
 * The tracer of the adaptive chart's Comfort zones (ADR-0002 decision 95 rule
 * 6): each zone the chart declares, as a region traced from a few runs of the
 * model, which the scanned charts' zone painter paints.
 */
import { ADAPTIVE_COOLING_EFFECT_ONSET } from "jsthermalcomfort";
import { adaptiveChartOf, requireAxisRange, type ChartAxes, type ModelDeclaration } from "$lib/core/modelDeclaration";
import { outputNumber, tryRunOn } from "$lib/core/modelRun";
import type { Quantity } from "$lib/core/quantities";
import { valueEntryGroups, withEnteredValues, withEntryModes, type Slot, type ValueEntryModes } from "$lib/core/slot";
import type { PathPiece } from "./chartSpec";
import type { TracedRegion } from "./regionTracer";

/** A vertex of a limit line, in SI along the chart's axes. */
interface Vertex {
  readonly x: number;
  readonly y: number;
}

/**
 * Each Comfort zone `model`'s adaptive chart declares, in its order, traced
 * for `slot` in SI over the chart's declared axis ranges. The model is
 * reached through its `run` alone, as a scan runs a cell: the slot converted
 * to `entryModes` but for the entry groups the chart's two axes are entered
 * in, the two axis values entered, and the model run. The y axis is the
 * operative temperature the onset below is a bound of, as on both registered
 * adaptive charts.
 *
 * The model is run at both ends of the x range twice: at the lowest y drawn,
 * below the onset of the cooling effect on every registered chart, for the
 * base limits, and at the onset, the library's
 * `ADAPTIVE_COOLING_EFFECT_ONSET`, for the shifted upper limits. A chart whose
 * y range starts at or above the onset has no base limit to draw, and both
 * runs give the shifted one. The lines are straight between the two ends, so
 * where one reaches the onset is interpolated along it.
 *
 * A zone's upper limit runs along the base line to where it reaches the
 * onset, back along the onset to where the shifted line reaches it, and along
 * the shifted line; where the shifted line is past the onset at the lowest x
 * already, back to that end and up it. Without a cooling effect it is the one
 * straight base line. The lower limit never shifts. The ring is the lower
 * limit out and the upper limit back, counter-clockwise; the lines are the
 * upper limit, broken where it runs up an end of the x range, and the lower
 * limit. No closing side at an end of the x range is a line: the chart stops
 * there, and the model sets no limit.
 *
 * Where one of the four runs fails, the library throwing on it (`tryRunOn`),
 * no limit line can be placed, so every zone of the slot is traced as nothing
 * and the chart draws none of them.
 *
 * Throws, naming the limit, where a run gives no value for it; and where a
 * zone's shifted line reaches the onset by the highest x and its base line
 * does not pass it, since the strip above the onset then touches the rest of
 * the zone nowhere, or at one point. Throws, naming the model, for a model
 * that declares no adaptive chart.
 */
export function adaptiveZonesOf(model: ModelDeclaration, slot: Slot, entryModes: ValueEntryModes, atmosphericPressure: number): TracedRegion[] {
  const chart = adaptiveChartOf(model);
  if (!chart) {
    throw new Error(`${model.info.label} declares no adaptive chart`);
  }
  const { axes } = chart;
  const { min: start, max: end } = requireAxisRange(model, axes.x);
  const onset = ADAPTIVE_COOLING_EFFECT_ONSET.to.applicability.min;
  const converted = withEntryModes(slot, modesEntering(axes, entryModes), model);
  /**
   * A reader of one run at (`x`, `y`): a limit's number, or a throw naming the limit where the run gives none.
   * `null` for a failed run, one the library threw on.
   */
  const limitReaderAt = (x: number, y: number) => {
    const outputs = tryRunOn(withEnteredValues(converted, new Map([[axes.x, x], [axes.y, y]])), model, atmosphericPressure);
    if (!outputs) {
      return null;
    }
    return (limit: Quantity): number => {
      const value = outputNumber(outputs, limit);
      if (Number.isNaN(value)) {
        throw new Error(`${model.info.label} gives no ${limit.label} at ${axes.x.label} ${x} and ${axes.y.label} ${y}`);
      }
      return value;
    };
  };
  const lowestY = requireAxisRange(model, axes.y).min;
  const [baseStart, baseEnd] = [limitReaderAt(start, lowestY), limitReaderAt(end, lowestY)];
  const [shiftedStart, shiftedEnd] = [limitReaderAt(start, onset), limitReaderAt(end, onset)];
  if (!baseStart || !baseEnd || !shiftedStart || !shiftedEnd) {
    return chart.comfortZones.map(() => ({ rings: [], lines: [] }));
  }
  /** The x where a straight line from `from` at the start to `to` at the end reaches the onset. */
  const onsetAlong = (from: number, to: number): number => start + ((onset - from) * (end - start)) / (to - from);

  const upperLimitOf = (upper: Quantity, output: Quantity): Vertex[] => {
    const base = [{ x: start, y: baseStart(upper) }, { x: end, y: baseEnd(upper) }];
    const shifted = [{ x: start, y: shiftedStart(upper) }, { x: end, y: shiftedEnd(upper) }];
    // No cooling effect at this air speed.
    if (shifted[0].y === base[0].y && shifted[1].y === base[1].y) return base;
    // Every limit at the onset or above: shifted end to end.
    if (base[0].y >= onset) return shifted;
    // The shifted line never reaches the onset, so there is no strip.
    if (shifted[1].y < onset) return base;
    if (base[1].y <= onset) {
      throw new Error(
        `${model.info.label}'s ${output.label} ends at ${axes.x.label} ${end} where its shifted ${upper.label} reaches ` +
          `${onset} and the base one does not, so the strip above it touches no other part of the zone`,
      );
    }
    const alongOnset =
      shifted[0].y > onset ? [{ x: start, y: onset }, shifted[0]] : [{ x: onsetAlong(shifted[0].y, shifted[1].y), y: onset }];
    return [base[0], { x: onsetAlong(base[0].y, base[1].y), y: onset }, ...alongOnset, shifted[1]];
  };

  return chart.comfortZones.map(({ output, lower, upper }) => {
    const upperLimit = upperLimitOf(upper, output);
    const lowerLimit = [{ x: start, y: baseStart(lower) }, { x: end, y: baseEnd(lower) }];
    return {
      rings: [pieceOf([...lowerLimit, ...[...upperLimit].reverse()])],
      lines: [...piecesBrokenAtEnds(upperLimit, start, end), lowerLimit].map(pieceOf),
    };
  });
}

/** `modes` but for each entry group one of whose modes enters an axis of `axes`, which is put in that mode. */
function modesEntering(axes: ChartAxes, modes: ValueEntryModes): ValueEntryModes {
  const entering = { ...modes };
  for (const group of valueEntryGroups) {
    const mode = group.modes.find((candidate) => candidate.panel.includes(axes.x) || candidate.panel.includes(axes.y));
    if (mode) {
      entering[group.name] = { mode };
    }
  }
  return entering;
}

/** `vertices` as the pieces a line strokes: broken at every run between two vertices on the same end, `start` or `end`. */
function piecesBrokenAtEnds(vertices: readonly Vertex[], start: number, end: number): Vertex[][] {
  const pieces: Vertex[][] = [[]];
  vertices.forEach((vertex, index) => {
    const previous = vertices[index - 1];
    if (previous?.x === vertex.x && (vertex.x === start || vertex.x === end)) {
      pieces.push([]);
    }
    pieces[pieces.length - 1].push(vertex);
  });
  return pieces.filter((piece) => piece.length > 1);
}

/** `vertices` as a path's two coordinate lists. */
function pieceOf(vertices: readonly Vertex[]): PathPiece {
  return { x: vertices.map((vertex) => vertex.x), y: vertices.map((vertex) => vertex.y) };
}
