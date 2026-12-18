import { use_fans_heatwaves, USE_FANS_HEATWAVES_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ChoiceOption, ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";
import { copy } from "$lib/text/copy";

const q = quantities;

// The library's `position`, its values the info's `allowed` list and its
// default the info's, standing.
const position: ChoiceOption<(typeof USE_FANS_HEATWAVES_INFO.inputs.position.allowed)[number]> = {
  kind: "choice",
  key: "position",
  label: copy.posture,
  default: USE_FANS_HEATWAVES_INFO.inputs.position.default,
};

// The constant is `useFansHeatwaves`, camelCase of the model info's name
// (ADR-0002 decision 30).
export const useFansHeatwaves = {
  info: USE_FANS_HEATWAVES_INFO,
  // No standard: `USE_FANS_HEATWAVES_INFO.standards` is empty, so the model is
  // reached through Explore alone, and its clothing insulation is passed as
  // entered. `position` is the Slot's; `p_atm` is the session's atmospheric
  // pressure (ADR-0002 decision 49). `wme`, `body_surface_area`,
  // `max_skin_blood_flow` and `max_sweating` are left to the library's
  // defaults (decision 104, rule 4).
  run: (inputs, options) =>
    use_fans_heatwaves({
      tdb: inputs.tdb,
      tr: inputs.tr,
      v: inputs.v,
      rh: inputs.rh,
      met: inputs.met,
      clo: inputs.clo,
      p_atm: inputs.p_atm,
      position: options(position),
      limit_inputs: false,
      round_output: false,
    }),
  // pythermalcomfort's own example call, `use_fans_heatwaves(tdb=35, tr=35,
  // v=1.0, rh=50, met=1.2, clo=0.5)`.
  inputs: [
    { quantity: q.tdb, value: 35 },
    { quantity: q.tr, value: 35 },
    { quantity: q.v, value: 1 },
    { quantity: q.rh, value: 50 },
    { quantity: q.met, value: 1.2 },
    { quantity: q.clo, value: 0.5 },
    { option: position },
  ],
  // The info's applicability ranges, and the relative humidity 0 to 100 %. Over
  // 20–50 °C and 0–100 % the core temperature runs from about 36.8 °C to 39.7 °C
  // at the other defaults.
  axisRanges: [
    { quantity: q.tdb, min: 20, max: 50 },
    { quantity: q.operative_tmp, min: 20, max: 50 },
    { quantity: q.tr, min: 20, max: 50 },
    { quantity: q.v, min: 0.1, max: 4.5 },
    { quantity: q.rh, min: 0, max: 100 },
    { quantity: q.met, min: 0.7, max: 2 },
    { quantity: q.clo, min: 0, max: 1 },
  ],
  // Five of the sixteen outputs, named by decision 104 rule 5: whether heat
  // strain is predicted, by which of its three limits, and the core temperature.
  table: [q.heat_strain, q.heat_strain_blood_flow, q.heat_strain_w, q.heat_strain_sweating, q.t_core],
  // The core temperature has no Classifier, so it starts on one band below its
  // default Edge (ADR-0002 decision 94, rule 2). Neither the info nor
  // pythermalcomfort's documentation names a core-temperature threshold for
  // this model; 38 °C is chosen in this file, the rectal temperature at which
  // the library's `phs` ends `d_lim_t_re` (jsthermalcomfort
  // `src/models/phs.ts:972`), the Edge PHS's own scan starts on.
  scan: { outputs: [{ output: q.t_core, defaultEdge: 38 }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.rh } }],
} satisfies ModelDeclaration;
