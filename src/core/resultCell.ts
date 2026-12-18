import type { ModelOutputs } from "jsthermalcomfort";
import { copy } from "$lib/text/copy";
import type { ViolationRow } from "./applicability";
import { colorForBand, foregroundOn } from "./bandPalette";
import type { ModelDeclaration } from "./modelDeclaration";
import { outputValue } from "./modelRun";
import type { Quantity } from "./quantities";
import { displayUnitFor, numberWithUnit, resultRoundingOf } from "./units";
import type { UnitSystem } from "./unitSystem";

/** A Band badge's fill and the foreground that reads on it. */
interface BadgeColors {
  readonly fill: string;
  readonly foreground: string;
}

/**
 * One cell of the results table: text, or a Band badge (GLOSSARY.md) holding
 * what its band reads ({@link bandLabelOf}), and its colours, `undefined` for a
 * band its palette leaves unpainted, ISO 7730's "none", which the table
 * outlines. A text's `answer` says whether a yes-or-no output's Yes or No is
 * the favourable answer, which the table colours it by: a Yes is, unless its
 * quantity says otherwise (ADR-0002 decision 98, rule 1; decision 104, rule
 * 8). A dash, a number and any other text have none.
 */
export type ResultCell =
  | { readonly kind: "text"; readonly text: string; readonly answer?: "favourable" | "unfavourable" }
  | { readonly kind: "band"; readonly label: string; readonly colors: BadgeColors | undefined };

/**
 * What the results table shows for `quantity`, one column of `model`'s table:
 * a classified output's category as a Band badge, read against the output's
 * own classifier in the model info and filled from its palette (ADR-0002
 * decision 85, rules 2 and 3); a boolean as "Yes" or "No", the same in both
 * unit systems, saying whether it is the favourable answer; a text as the library writes it
 * (ADR-0002 decision 104, rule 7); a finite number in its display unit; a
 * dash for anything else, a `null`, the library's no value, a NaN or a
 * category its classifier does not name among them. `violations` are the
 * rows the outputs show broken: while there is one, a boolean reads
 * the dash too, as pythermalcomfort's NaN under its own gate (ADR-0002
 * decision 77, rule 2), which the row's bounds icon explains (decision 85,
 * rule 5); a Band badge stays.
 */
export function formatResultCell(
  model: ModelDeclaration,
  outputs: ModelOutputs | null,
  quantity: Quantity,
  system: UnitSystem,
  violations: readonly ViolationRow[],
): ResultCell {
  const value = outputs ? outputValue(outputs, quantity) : undefined;
  const classifier = model.info.outputs[quantity.key]?.classifier;
  if (classifier) {
    // `labels` holds strings; a `null`, a NaN or a boolean is no label, and so the dash.
    if (typeof value !== "string" || !classifier.labels.includes(value)) {
      return textCell(copy.notAvailable);
    }
    const fill = colorForBand(classifier, value);
    return {
      kind: "band",
      label: bandLabelOf(classifier.labels, value),
      colors: fill === undefined ? undefined : { fill, foreground: foregroundOn(fill) },
    };
  }
  if (typeof value === "boolean") {
    if (violations.length > 0) {
      return textCell(copy.notAvailable);
    }
    const favourable = quantity.unfavourableYes ? !value : value;
    return { kind: "text", text: value ? copy.yes : copy.no, answer: favourable ? "favourable" : "unfavourable" };
  }
  if (typeof value === "string") {
    return textCell(value);
  }
  if (typeof value !== "number") {
    return textCell(copy.notAvailable);
  }
  return textCell(numberWithUnit(value, displayUnitFor(quantity, system), resultRoundingOf(quantity)));
}

/**
 * The library's name for the open-ended bin past a classifier's last category,
 * ISO 7730's past category IV (`comfortZones.ts`).
 */
const OUTSIDE_LAST_CATEGORY = "none";

/**
 * What a Band badge reads for `label`: the label as the library writes it,
 * except the bin past the last category, which reads as outside the category
 * before it, "Outside IV" (ADR-0002 decision 103, rule 5).
 */
export function bandLabelOf(labels: readonly string[], label: string): string {
  const last = labels.length - 1;
  return label === OUTSIDE_LAST_CATEGORY && last > 0 && label === labels[last] ? copy.outsideCategory(labels[last - 1]) : label;
}

function textCell(text: string): ResultCell {
  return { kind: "text", text };
}
