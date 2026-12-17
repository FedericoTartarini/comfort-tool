import { toast } from "svelte-sonner";
import { boundSentence, violationSentence, type OutOfRangeRow, type Verdict, type ViolationRow } from "$lib/core/applicability";
import type { Quantity } from "$lib/core/quantities";
import { displayUnitFor, numberWithUnit } from "$lib/core/units";
import type { UnitSystem } from "$lib/core/unitSystem";
import type { Toast } from "$lib/state/openSession";
import type { SlotPosition } from "$lib/state/session.svelte";
import { copy } from "$lib/text/copy";

const toastText: Record<Toast, string> = {
  linkRefused: copy.linkRefusedToast,
  copyRefused: copy.copyRefusedToast,
  imageFailed: copy.imageFailedToast,
  valuesCut: copy.valuesCutToast,
};

/**
 * Raise the toast `id` (ADR-0002 decision 84, rule 7), held by the app's one
 * toaster at the top right until its close button closes it. `id` is the
 * toast's Sonner id, so the same toast raised again replaces itself rather
 * than stacking a second.
 */
export function raiseToast(id: Toast): void {
  toast(toastText[id], { id });
}

/** The box a value was committed in: its quantity, and its slot's label while the slots are named. */
export interface CommittedBox {
  readonly quantity: Quantity;
  readonly slotLabel?: string;
}

/**
 * Tell the person what committing the SI `value` in `box` did, by its
 * `verdict` (ADR-0002 decision 84, rules 2 and 7, and its note of
 * 2026-10-28): nothing for a value written as it is, nor for a cut, which
 * the box shows at the bound's end over the bound; for a refusal, the bound
 * each row would break at it, under `slotLabelOf` its slot's label. Each toast
 * stands until it is closed, a later commit's beside it.
 */
export function raiseVerdict<Row extends OutOfRangeRow>(
  verdict: Verdict<Row>,
  box: CommittedBox,
  value: number,
  unitSystem: UnitSystem,
  slotLabelOf: (row: Row) => string | undefined = () => undefined,
): void {
  if (verdict.kind !== "refused") {
    return;
  }
  const subject = box.slotLabel ? copy.slotControl(box.quantity.label, box.slotLabel) : box.quantity.label;
  const unit = displayUnitFor(box.quantity, unitSystem);
  const reasons = verdict.rows.map((row) => {
    const sentence = boundSentence(row.quantity, row.bound, unitSystem);
    const slotLabel = slotLabelOf(row);
    return slotLabel ? copy.slotNote(slotLabel, sentence) : sentence;
  });
  toast(copy.refusedToast(subject, numberWithUnit(value, unit), reasons));
}

/**
 * Tell the person that the run of the slot at `position` broke a bound it did
 * not break before (ADR-0002 decision 84, rule 8): every bound it breaks now,
 * `rows`, under `slotLabel` its slot's label. The slot's toast replaces its
 * earlier one, which named fewer. It is a warning in the warning's tint and
 * amber, the result row's triangle as its icon (ADR-0002 decision 101, rule 2).
 */
export function raiseBoundsBroken(
  position: SlotPosition,
  rows: readonly ViolationRow[],
  unitSystem: UnitSystem,
  slotLabel?: string,
): void {
  raiseRunToast(position, copy.boundsBrokenToast(rows.map((row) => violationSentence(row, unitSystem))), slotLabel);
}

/**
 * Tell the person that the run of the slot at `position` failed, the library
 * throwing on its inputs, where its run before did not (ADR-0002 decision 90,
 * rule 7, as noted 2026-12-14), under `slotLabel` its slot's label. The words
 * are the ones its result row's icon is named by.
 */
export function raiseRunFailed(position: SlotPosition, slotLabel?: string): void {
  raiseRunToast(position, copy.runFailed, slotLabel);
}

/** A slot has one toast about its run, so one saying it was calculated never stands beside one saying it could not be. */
function raiseRunToast(position: SlotPosition, text: string, slotLabel?: string): void {
  toast.warning(slotLabel ? copy.slotNote(slotLabel, text) : text, { id: `run-${position}`, richColors: true });
}

/** Close every toast standing, as the session they speak of is replaced. */
export function closeToasts(): void {
  toast.dismiss();
}
