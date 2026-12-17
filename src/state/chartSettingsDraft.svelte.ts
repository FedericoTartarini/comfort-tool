import { nearestEnd } from "$lib/core/applicability";
import type { AxisSweeps } from "$lib/core/charts/axisSweeps";
import { chartAxes, drawnRange, type ChartAxis, type ShownRanges } from "$lib/core/charts/shownRanges";
import type { Range } from "$lib/core/modelDeclaration";
import { paletteHueOf } from "$lib/core/slotAppearance";
import type { SlotColors, SlotPosition } from "$lib/core/writtenSession";

/** Each axis's range as the dialog holds it: both ends always set, in SI. */
type DraftedRanges = { readonly [axis in ChartAxis]: Range };

/**
 * A copy of the chart's Shown ranges and the session's Slot colours, which the
 * Chart settings dialog edits (ADR-0002 decision 102, rules 1, 2 and 6). Each
 * axis starts on the range drawn, its Shown range or its whole axis range, and
 * each end is cut to the axis range as it is typed, so nothing can widen the
 * chart past its model's applicability; an axis whose From is not below its To
 * holds Apply back. The colours are those of the slots the dialog lists, the
 * Standard page's compared slots, and none on Explore. The chart never reads
 * the draft; Apply hands it to the session, and a draft dropped unapplied
 * changes nothing. Built by `Session.draftChartSettings`.
 */
export class ChartSettingsDraft {
  /** The chart's axes, each across its whole axis range, which the draft's ranges lie inside. */
  readonly sweeps: AxisSweeps;
  /** The slots whose colours the dialog lists, in slot order: none on Explore. */
  readonly positions: readonly SlotPosition[];
  readonly #write: (ranges: ShownRanges, colors: SlotColors) => void;
  // Replaced whole, never mutated, so `$state.raw`.
  #ranges: DraftedRanges;
  #colors: SlotColors;

  /** A draft of `shownRanges` on `sweeps` and of `colors` at `positions`, which Apply hands to `write`. */
  constructor(
    sweeps: AxisSweeps,
    shownRanges: ShownRanges,
    colors: SlotColors,
    positions: readonly SlotPosition[],
    write: (ranges: ShownRanges, colors: SlotColors) => void,
  ) {
    this.sweeps = sweeps;
    this.positions = positions;
    this.#write = write;
    this.#ranges = $state.raw({ x: drawnRange(sweeps.x.range, shownRanges.x), y: drawnRange(sweeps.y.range, shownRanges.y) });
    this.#colors = $state.raw(colors);
  }

  /** The range `axis` shows once applied, in SI. */
  rangeOf(axis: ChartAxis): Range {
    return this.#ranges[axis];
  }

  /** `axis`'s From (`min`) or To (`max`) set to `value` in SI, cut to the axis range as an entry is cut to its bound. */
  setEnd(axis: ChartAxis, end: keyof Range, value: number): void {
    this.#ranges = { ...this.#ranges, [axis]: { ...this.#ranges[axis], [end]: nearestEnd(value, this.sweeps[axis].range) } };
  }

  /** Whether `axis`'s From is below its To, without which it is no range to show. */
  rises(axis: ChartAxis): boolean {
    const { min, max } = this.#ranges[axis];
    return min < max;
  }

  /** Whether Apply may write the draft: every axis rises. */
  get canApply(): boolean {
    return chartAxes.every((axis) => this.rises(axis));
  }

  /** The colour the slot at `position` is drawn in once applied: its chosen one, else its palette colour. */
  colorOf(position: SlotPosition): string {
    return this.#colors[position] ?? paletteHueOf(position);
  }

  /** Whether the slot at `position` has a chosen colour, which its reset button returns to the palette's. */
  hasChosenColor(position: SlotPosition): boolean {
    return this.#colors[position] !== null;
  }

  /** The slot at `position` drawn in `color`, a `#rrggbb` colour, or its palette colour again for `null`. */
  setColor(position: SlotPosition, color: string | null): void {
    const [first, second, third] = this.#colors;
    this.#colors = position === 0 ? [color, second, third] : position === 1 ? [first, color, third] : [first, second, color];
  }

  /** Every axis on its whole axis range, and every listed slot on its palette colour (ADR-0002 decision 102, rule 1). */
  reset(): void {
    this.#ranges = { x: this.sweeps.x.range, y: this.sweeps.y.range };
    for (const position of this.positions) {
      this.setColor(position, null);
    }
  }

  /** The draft written to the session, where every axis rises; nothing otherwise. */
  apply(): void {
    if (this.canApply) {
      this.#write(this.#ranges, this.#colors);
    }
  }
}
