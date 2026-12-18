import { two_nodes_gagge, TWO_NODES_GAGGE_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ChoiceOption, ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";
import { copy } from "$lib/text/copy";

const q = quantities;

// The library's `position`, its values the info's `allowed` list and its
// default the info's, standing.
const position: ChoiceOption<(typeof TWO_NODES_GAGGE_INFO.inputs.position.allowed)[number]> = {
  kind: "choice",
  key: "position",
  label: copy.posture,
  default: TWO_NODES_GAGGE_INFO.inputs.position.default,
};

// The constant is `twoNodesGagge`, camelCase of the model info's name
// (ADR-0002 decision 30).
export const twoNodesGagge = {
  info: TWO_NODES_GAGGE_INFO,
  // No standard: `TWO_NODES_GAGGE_INFO.standards` is empty, so the model is
  // reached through Explore alone, and its clothing insulation is passed as
  // entered. `position` is the Slot's; `p_atm` is the session's atmospheric
  // pressure (ADR-0002 decision 49). `round_output: false`: `run` returns the
  // unrounded numbers and the display rounds. `wme`, `body_surface_area`,
  // `max_skin_blood_flow`, `max_sweating` and `w_max` are left to the
  // library's defaults; `calculate_ce` too, since with it the library returns
  // `set` alone. The function takes no `limit_inputs`.
  run: (inputs, options) =>
    two_nodes_gagge({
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
  // pythermalcomfort's own example call, `two_nodes_gagge(tdb=25, tr=25,
  // v=0.1, rh=50, clo=0.5, met=1.2)`.
  inputs: [
    { quantity: q.tdb, value: 25 },
    { quantity: q.tr, value: 25 },
    { quantity: q.v, value: 0.1 },
    { quantity: q.rh, value: 50 },
    { quantity: q.met, value: 1.2 },
    { quantity: q.clo, value: 0.5 },
    { option: position },
  ],
  // The info bounds no input, so every axis is declared, the ranges
  // `set_tmp`'s declaration takes for the same six inputs: the ASHRAE 55
  // Table 7-1 ranges outside which pythermalcomfort's `set_tmp` used to return
  // NaN (`pythermalcomfort/models/set_tmp.py:70-72`, at `48b8be6`), and the
  // relative humidity 0 to 100 %.
  axisRanges: [
    { quantity: q.tdb, min: 10, max: 40 },
    { quantity: q.operative_tmp, min: 10, max: 40 },
    { quantity: q.tr, min: 10, max: 40 },
    { quantity: q.v, min: 0, max: 2 },
    { quantity: q.rh, min: 0, max: 100 },
    { quantity: q.met, min: 1, max: 4 },
    { quantity: q.clo, min: 0, max: 1.5 },
  ],
  // Five of the eighteen outputs (ADR-0002 decision 104, rule 5).
  table: [q.set, q.et, q.t_core, q.t_skin, q.disc],
  // SET has no Classifier, so it starts on one band below its default Edge
  // (ADR-0002 decision 94, rule 2). Neither a standard nor pythermalcomfort's
  // documentation names a SET threshold; 25.6 °C is `set_tmp`'s Edge, chosen
  // in its file, so the same quantity starts on the same Band in both models.
  scan: { outputs: [{ output: q.set, defaultEdge: 25.6 }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.rh } }],
} satisfies ModelDeclaration;
