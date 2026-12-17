import { copy } from "$lib/text/copy";
import { palette } from "./palette";
import type { SlotPosition } from "./writtenSession";

/**
 * A slot's label and hue, which follow its position (ADR-0002 decision 50);
 * the label only while the session names its slots, which the session alone
 * decides. Given here once, the label's text read from `copy`, so the input
 * columns, the result table's rows, the legend, the chart's zones and
 * markers, the Input summary and the model-switch dialog's rows cannot
 * disagree about which slot is which.
 */

/**
 * The one `#rrggbb` hex a slot is drawn in: the Slot colour its position
 * chose on the Standard page, else the palette's for its position (ADR-0002
 * decision 66, rule 2, as amended by decision 102). Its marker, its zones'
 * outline and their fill are derived from it by the chart colours
 * (`chartColors` in `core/bandPalette.ts`).
 */
export type SlotHue = string;

export interface SlotAppearance {
  /** The slot's label while the session names its slots, and absent otherwise; whatever prints the slot prints this and decides nothing. */
  readonly label?: string;
  readonly hue: SlotHue;
}

/** The label each position gives its slot while the slots are named, as the slot buttons read it. */
export const slotLabels = [copy.slotLabel(0), copy.slotLabel(1), copy.slotLabel(2)] as const;

/** The palette's colour for each position, which a Slot colour starts on and its reset returns to. */
export function paletteHueOf(position: SlotPosition): SlotHue {
  return palette.slots[position];
}

/**
 * The appearance of the slot at `position`: its hue, the `chosen` Slot colour
 * where there is one and the palette's otherwise, and its label while `named`.
 */
export function slotAppearance(position: SlotPosition, named: boolean, chosen: string | null = null): SlotAppearance {
  const hue = chosen ?? paletteHueOf(position);
  return named ? { label: slotLabels[position], hue } : { hue };
}
