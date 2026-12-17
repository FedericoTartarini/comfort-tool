import type { BandList } from "$lib/core/bands";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import type { Quantity } from "$lib/core/quantities";
import type { Slot, ValueEntryModes } from "$lib/core/slot";
import type { SlotAppearance } from "$lib/core/slotAppearance";
import type { UnitSystem } from "$lib/core/unitSystem";
import type { ShownRanges } from "./shownRanges";

/**
 * One slot the chart is drawn of: its inputs, and the label and hue its
 * position gives it.
 */
export interface ChartedSlot extends SlotAppearance {
  readonly slot: Slot;
}

/**
 * What every spec builder is asked to draw (ADR-0002 decision 50): the slots,
 * in slot order, beside what they share. The selected axes are the dynamic
 * chart's alone. Kept apart from `chartSpec.ts`, which holds only what the
 * chart component reads.
 */
export interface ChartRequest {
  readonly model: ModelDeclaration;
  readonly slots: readonly ChartedSlot[];
  readonly unitSystem: UnitSystem;
  /**
   * The session's entry modes, which the axes are resolved from (ADR-0002
   * decision 51). No slot decides them: a slot kept in another mode is
   * converted into them by `withEntryModes`, the entry-mode change's own
   * conversion.
   */
  readonly entryModes: ValueEntryModes;
  /** The atmospheric pressure the slots are resolved at, in Pa (ADR-0002 decision 49). */
  readonly atmosphericPressure: number;
  /**
   * The output the scanned charts scan (ADR-0002 decision 94, rule 1): the one
   * Explore paints, or the first the model's scan lists, which Standard's
   * Comfort zones are cut from; `null` for a model that scans nothing.
   */
  readonly output: Quantity | null;
  /**
   * What the chart paints (ADR-0002 decision 58): this Band list over
   * {@link output}, or the model's Comfort zones for `null`. A builder knows
   * no page; the state layer hands the list and its output on Explore alone.
   */
  readonly bands: BandList | null;
  /**
   * The part of each axis range the chart shows (ADR-0002 decision 102): a
   * builder draws and scans an axis across its Shown range here, cut to the
   * axis range, and across its whole axis range where it has none or the
   * request has no member.
   */
  readonly shownRanges?: ShownRanges;
}
