import type { Bound } from "jsthermalcomfort";
import type { DisplayUnit } from "./units";

/** How a shown number is rounded: to at most `decimals`, to the nearest unless `down`. */
export interface Rounding {
  readonly decimals: number;
  readonly down?: boolean;
}

/**
 * The formatter's rounding unless it is given another: the nearest of two
 * decimals. Entered values, their bounds and the gate are always judged at it
 * (ADR-0002 decision 56).
 */
export const defaultRounding: Rounding = { decimals: 2 };

/** The steps the formatter keeps of one unit at its default decimals. */
const STEPS_PER_UNIT = 10 ** defaultRounding.decimals;

/**
 * The only number formatter in the app (ADR §4.6): at most two
 * decimals unless a result gives its own rounding (ADR-0002 decision 100),
 * trailing zeros stripped (`26.0 → "26"`, `78.80 → "78.8"`). Non-finite
 * values format as an empty string; the caller decides what to show instead.
 */
export function formatNumber(value: number, { decimals, down }: Rounding = defaultRounding): string {
  if (!Number.isFinite(value)) {
    return "";
  }
  const steps = 10 ** decimals;
  // The library's own rounding down of a risk level: its 1e-9 keeps 2.1999999999999997 at 2.2.
  const rounded = (down ? Math.floor((value + 1e-9) * steps) : Math.round(value * steps)) / steps;
  // `rounded === 0` is also true for -0, which would otherwise print "-0".
  return String(rounded === 0 ? 0 : rounded);
}

/**
 * Whether the SI `value` lies beyond the SI `bound` as a row would show both
 * in `unit` (ADR-0002 decision 56): each is rounded to the formatter's steps
 * in `unit`, and the steps are compared. A difference no row shows is not
 * beyond: under a maximum of 1.875, which reads 1.88, so do 1.8751 and 1.88.
 * The one comparison the gate, the run's violation rows and the bound's text
 * make, called with the quantity's SI display unit.
 */
export function isShownBeyond(value: number, bound: Bound, unit: DisplayUnit): boolean {
  const steps = shownSteps(value, unit);
  return (
    (bound.min !== undefined && steps < shownSteps(bound.min, unit)) || (bound.max !== undefined && steps > shownSteps(bound.max, unit))
  );
}

/** The direction of one shown step into a bound, from each of its ends. */
const inwardStep = { min: 1, max: -1 } as const;

/**
 * The SI `end` of a bound, the `side` it is, written in `unit` as a bound's
 * text shows it (ADR-0002 decision 56, rule 3): nearest, as any number is,
 * unless that number typed back would be stopped by {@link isShownBeyond} in
 * `judgedIn`, the quantity's SI display unit; then one shown step inward.
 * Only a `unit` whose step is coarser than `judgedIn`'s moves an end a row
 * shows as it is ("≤ 0.79 inHg" for 2700 Pa, whose nearest 0.8 is 2709 Pa,
 * 2.71 kPa); one step suffices, since it crosses the end.
 */
export function formatBoundEnd(end: number, side: keyof typeof inwardStep, unit: DisplayUnit, judgedIn: DisplayUnit): string {
  const nearest = shownSteps(end, unit);
  const typedBack = unit.toSi(nearest / STEPS_PER_UNIT);
  const steps = isShownBeyond(typedBack, { [side]: end }, judgedIn) ? nearest + inwardStep[side] : nearest;
  return formatNumber(steps / STEPS_PER_UNIT);
}

/** The SI `value` in `unit`, as the whole number of the formatter's steps a row shows. */
function shownSteps(value: number, unit: DisplayUnit): number {
  return Math.round(unit.fromSi(value) * STEPS_PER_UNIT);
}
