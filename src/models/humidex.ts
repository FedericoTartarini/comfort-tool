import { humidex as humidexFunction, HUMIDEX_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ChoiceOption, ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";
import { copy } from "$lib/text/copy";

const q = quantities;

// The library's `model` input: the formula, `rana` or `masterson`, its values
// the info's `allowed` list and its default the info's.
const formula: ChoiceOption<(typeof HUMIDEX_INFO.inputs.model.allowed)[number]> = {
  kind: "choice",
  key: "model",
  label: copy.formula,
  default: HUMIDEX_INFO.inputs.model.default,
};

// The constant is `humidex`, camelCase of the model info's name (ADR-0002
// decision 30), which is also the library function's name: the function is
// imported as `humidexFunction`.
export const humidex = {
  info: HUMIDEX_INFO,
  // No standard: `HUMIDEX_INFO.standards` is empty, so the model has no
  // Standard page and is reached through Explore alone.
  // `model` is the Slot's. `round_output: false`: `run` returns the unrounded
  // number and the display rounds, so the scanned surface is continuous. The
  // function takes no `units` and no `limit_inputs`.
  run: (inputs, options) => humidexFunction({ tdb: inputs.tdb, rh: inputs.rh, model: options(formula), round_output: false }),
  // pythermalcomfort's own example call, `humidex(tdb=25, rh=50)`.
  inputs: [
    { quantity: q.tdb, value: 25 },
    { quantity: q.rh, value: 50 },
    { option: formula },
  ],
  // Both declared, because the info bounds neither input (ADR §4.4): the
  // Discomfort Index's ranges. Over 15–45 °C and 0–100 % the humidex runs from
  // about 9 °C to past 92 °C under either formula, so all six discomforts,
  // from below 30 °C to above 54 °C, are painted.
  axisRanges: [
    { quantity: q.tdb, min: 15, max: 45 },
    { quantity: q.rh, min: 0, max: 100 },
  ],
  table: [q.discomfort, q.humidex],
  // The scanned number is `humidex`, cut by the library's Classifier of
  // `discomfort` into six bands. No Comfort zones: the model has no standard
  // to draw a limit on it.
  scan: { outputs: [{ output: q.humidex, bands: q.discomfort }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.rh } }],
} satisfies ModelDeclaration;
