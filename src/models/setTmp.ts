import { set_tmp, SET_TMP_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ChoiceOption, ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";
import { copy } from "$lib/text/copy";

const q = quantities;

// The library's `position`, its values the info's `allowed` list and its
// default the info's, standing.
const position: ChoiceOption<(typeof SET_TMP_INFO.inputs.position.allowed)[number]> = {
  kind: "choice",
  key: "position",
  label: copy.posture,
  default: SET_TMP_INFO.inputs.position.default,
};

// The constant is `setTmp`, camelCase of the model info's name (ADR-0002
// decision 30).
export const setTmp = {
  info: SET_TMP_INFO,
  // No standard: `SET_TMP_INFO.standards` is empty, so the model is reached
  // through Explore alone, and its clothing insulation is passed as entered.
  // `position` is the Slot's; `p_atm` is the session's atmospheric pressure
  // (ADR-0002 decision 49). `round_output: false`: `run` returns the unrounded
  // number and the display rounds. `wme` and `body_surface_area` are left to
  // the library's defaults; `calculate_ce` too, so `set` is never replaced by
  // the cooling effect's shortcut. The function takes no `limit_inputs`.
  run: (inputs, options) =>
    set_tmp({
      tdb: inputs.tdb,
      tr: inputs.tr,
      v: inputs.v,
      rh: inputs.rh,
      met: inputs.met,
      clo: inputs.clo,
      p_atm: inputs.p_atm,
      position: options(position),
      round_output: false,
    }),
  // pythermalcomfort's own example call, `set_tmp(tdb=25, tr=25, v=0.1, rh=50,
  // met=1.2, clo=0.5)`.
  inputs: [
    { quantity: q.tdb, value: 25 },
    { quantity: q.tr, value: 25 },
    { quantity: q.v, value: 0.1 },
    { quantity: q.rh, value: 50 },
    { quantity: q.met, value: 1.2 },
    { quantity: q.clo, value: 0.5 },
    { option: position },
  ],
  // The info bounds no input, so every axis is declared: the ranges outside
  // which pythermalcomfort's `set_tmp` used to return NaN, ASHRAE 55 Table
  // 7-1's (`pythermalcomfort/models/set_tmp.py:70-72`, at `48b8be6`), and the
  // relative humidity 0 to 100 %. Over 10–40 °C and 0–100 % SET runs from
  // about 16.6 °C to 43 °C at the other defaults.
  axisRanges: [
    { quantity: q.tdb, min: 10, max: 40 },
    { quantity: q.operative_tmp, min: 10, max: 40 },
    { quantity: q.tr, min: 10, max: 40 },
    { quantity: q.v, min: 0, max: 2 },
    { quantity: q.rh, min: 0, max: 100 },
    { quantity: q.met, min: 1, max: 4 },
    { quantity: q.clo, min: 0, max: 1.5 },
  ],
  table: [q.set],
  // SET has no Classifier, so it starts on one band below its default Edge
  // (ADR-0002 decision 94, rule 2). Neither a standard nor pythermalcomfort's
  // documentation names a SET threshold; 25.6 °C is chosen in this file, the
  // upper end of the SET range commonly cited as comfortable after Gagge et
  // al. (1986).
  scan: { outputs: [{ output: q.set, defaultEdge: 25.6 }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.rh } }],
} satisfies ModelDeclaration;
