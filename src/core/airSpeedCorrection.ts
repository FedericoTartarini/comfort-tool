/**
 * The air-speed correction of every standard: the rule that turns the air
 * speed a person enters into the relative air speed the standard's models take
 * as `vr` (ADR-0002 decision 54's note of 2026-12-18). One row per standard
 * whose rule is not the library's `v_relative`; a standard without a row, and
 * a model with no standard, add the activity's part by `v_relative`, as
 * ASHRAE 55 and ISO 7730 do. A standard's row lands here ahead of its first
 * model, as a clothing correction's lands in `core/clothingCorrection.ts`.
 */
import { Standard, v_relative, v_relative_inverse } from "jsthermalcomfort";
import type { StandardId } from "jsthermalcomfort";

/** One standard's rule and its inverse. */
export interface AirSpeedCorrection {
  /** The relative air speed for the air speed `v` at the metabolic rate `met`. */
  readonly correct: (v: number, met: number) => number;
  /** The air speed {@link AirSpeedCorrection.correct} turns into `vr`. */
  readonly invert: (vr: number, met: number) => number;
}

/** The activity's part, `0.3 × (met − 1)`, added above 1 met: the library's `v_relative`. */
const activityAdded: AirSpeedCorrection = { correct: v_relative, invert: v_relative_inverse };

/**
 * ISO 11079's: its air speed `va` is taken as entered, since the standard carries
 * the body's own movement in the walking speed, not in the air speed.
 */
const asEntered: AirSpeedCorrection = { correct: (v) => v, invert: (vr) => vr };

const airSpeedCorrections: ReadonlyMap<StandardId, AirSpeedCorrection> = new Map([[Standard.iso_11079_2007, asEntered]]);

/** The air-speed correction of `standard`: its row, else `v_relative`, also for no standard. */
export function airSpeedCorrectionFor(standard: StandardId | undefined): AirSpeedCorrection {
  return (standard === undefined ? undefined : airSpeedCorrections.get(standard)) ?? activityAdded;
}
