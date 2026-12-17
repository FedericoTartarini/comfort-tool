/**
 * The Shown range (ADR-0002 decision 101): the part of each axis range a
 * person chose to show, by typing it in the Chart settings dialog or by
 * zooming. Held in SI, as every number is (decision 56), and always drawn cut
 * to the axis range, so no chart shows past what its model applies to.
 */
import type { Range } from "$lib/core/modelDeclaration";
import type { DisplayUnit } from "$lib/core/units";

/** The Shown range of each axis of one chart, in SI; an axis with none shows its whole axis range. */
export interface ShownRanges {
  readonly x?: Range;
  readonly y?: Range;
}

/** The axes a Shown range is keyed by. */
export type ChartAxis = keyof ShownRanges;

/** Both axes, x first. */
export const chartAxes = ["x", "y"] as const satisfies readonly ChartAxis[];

/** No Shown range on either axis: what a chart starts on. */
export const noShownRanges: ShownRanges = {};

/** `range` cut to `bound`, or `undefined` where nothing of it is left. */
export function cutTo(range: Range, bound: Range): Range | undefined {
  const min = Math.max(range.min, bound.min);
  const max = Math.min(range.max, bound.max);
  return min < max ? { min, max } : undefined;
}

/**
 * The range an axis draws: its Shown range `shown` cut to its `axisRange`, or
 * the whole axis range where none is set or the cut leaves nothing, as a
 * humidity-ratio axis shortened by a higher atmospheric pressure may.
 */
export function drawnRange(axisRange: Range, shown: Range | undefined): Range {
  return (shown && cutTo(shown, axisRange)) ?? axisRange;
}

/**
 * The Shown range a person's choice of `range` on an axis whose axis range is
 * `axisRange` sets: `range` cut to the axis range, and none where the cut
 * leaves nothing or leaves the whole axis range, which is what showing no
 * Shown range already draws. So a range dragged past an axis's end, or a
 * dialog's fields left on the axis range's ends, sets nothing.
 */
export function shownRangeFor(range: Range, axisRange: Range): Range | undefined {
  const cut = cutTo(range, axisRange);
  return cut && (cut.min > axisRange.min || cut.max < axisRange.max) ? cut : undefined;
}

/**
 * `range` moved back inside `bound` with its width kept, as a pan past an
 * axis range's end is (ADR-0002 decision 101, rule 3): a window that ran
 * past one end starts or ends there instead, and one wider than `bound`, as a
 * zoom out leaves, is `bound` itself.
 */
export function movedInside(range: Range, bound: Range): Range {
  const width = Math.min(range.max - range.min, bound.max - bound.min);
  if (range.min < bound.min) {
    return { min: bound.min, max: bound.min + width };
  }
  if (range.max > bound.max) {
    return { min: bound.max - width, max: bound.max };
  }
  return range;
}

/** Whether `one` and `other` set the same Shown range on every axis. */
export function areSameShownRanges(one: ShownRanges, other: ShownRanges): boolean {
  const same = (a: Range | undefined, b: Range | undefined) => a?.min === b?.min && a?.max === b?.max;
  return same(one.x, other.x) && same(one.y, other.y);
}

/**
 * The SI range a zoom or a pan left an axis showing, `window` its two ends in
 * `unit` as the plot reports them, either way round, on the unit's input
 * steps, so the dialog then reads `15` and not `15.2371` (ADR-0002 decision
 * 101, rule 3): each end rounded outward, or to its nearest step where the
 * window is whole steps wide, as a pan of a window on the steps leaves it, so
 * a pan keeps the width. The caller moves it inside the axis range
 * ({@link movedInside}) and sets it ({@link shownRangeFor}).
 */
export function zoomedRange(window: readonly [number, number], unit: DisplayUnit): Range {
  const [low, high] = window[0] <= window[1] ? window : [window[1], window[0]];
  const steps = (high - low) / unit.step;
  const isPanned = Math.abs(steps - Math.round(steps)) < 1e-6;
  return {
    min: unit.toSi(toStep(low, unit.step, isPanned ? Math.round : Math.floor)),
    max: unit.toSi(toStep(high, unit.step, isPanned ? Math.round : Math.ceil)),
  };
}

/** `value` moved to a whole number of `step`s by `round`, written at the step's own decimals, so 0.1 × 150 is 15 and not 15.000000000000002. */
function toStep(value: number, step: number, round: (steps: number) => number): number {
  if (step <= 0) {
    return value;
  }
  // A value a hair off a whole step, as a float division leaves one, is that step.
  const steps = round(Number((value / step).toFixed(6)));
  const decimals = (String(step).split(".")[1] ?? "").length;
  return Number((steps * step).toFixed(decimals));
}

/**
 * What a zoom, a pan or a double click on the plot left it showing: the
 * window of each axis it moved, its two ends in display units either way
 * round, or `"reset"` for a double click, which returns the chart to its
 * whole axis ranges (ADR-0002 decision 101, rule 3).
 */
export type PlotZoom = { readonly x?: readonly [number, number]; readonly y?: readonly [number, number] } | "reset";
