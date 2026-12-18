import { PMV_PPD_ASHRAE_INFO, pmv_athb, PMV_ATHB_INFO, v_relative_inverse } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";

const q = quantities;

// The constant is `pmvAthb`, camelCase of the model info's name (ADR-0002
// decision 30).
export const pmvAthb = {
  info: PMV_ATHB_INFO,
  // No standard: `PMV_ATHB_INFO.standards` is empty, so the model has no
  // Standard page and is reached through Explore alone. The model takes `vr`
  // and `met`, so the relative air speed is entered or derived from the air
  // speed as for PMV. `clo` is left to the library, whose default `false` has
  // it work the adapted clothing out from the running mean (ADR-0002 decision
  // 104, rule 4). The function takes no `limit_inputs`, no `round_output` and
  // no `units`: it rounds `athb_pmv` to 3 decimals itself, and the model is
  // run as it is (rule 9).
  run: (inputs) =>
    pmv_athb({
      tdb: inputs.tdb,
      tr: inputs.tr,
      vr: inputs.vr,
      rh: inputs.rh,
      met: inputs.met,
      t_running_mean: inputs.t_running_mean,
    }),
  // pythermalcomfort's own example call, `pmv_athb(tdb=25, tr=25, vr=0.1,
  // rh=50, met=1.2, t_running_mean=20)`. A declaration writes the air speed,
  // the default entry mode's quantity: the one the library's
  // `v_relative_inverse` gives for the example's relative air speed of 0.1 m/s.
  inputs: [
    { quantity: q.tdb, value: 25 },
    { quantity: q.tr, value: 25 },
    { quantity: q.v, value: v_relative_inverse(0.1, 1.2) },
    { quantity: q.rh, value: 50 },
    { quantity: q.met, value: 1.2 },
    { quantity: q.t_running_mean, value: 20 },
  ],
  // Every range declared; the info bounds none. The temperatures, air speeds
  // and `met` are ASHRAE 55's limits, as for PMV (ASHRAE 55); `rh` 0 to 100 %;
  // the running mean 10 to 33.5 °C, Adaptive (ASHRAE 55)'s applicability row.
  axisRanges: [
    { quantity: q.tdb, min: 10, max: 40 },
    { quantity: q.tr, min: 10, max: 40 },
    { quantity: q.operative_tmp, min: 10, max: 40 },
    { quantity: q.v, min: 0, max: 2 },
    { quantity: q.vr, min: 0, max: 2 },
    { quantity: q.rh, min: 0, max: 100 },
    { quantity: q.met, min: 1, max: 4 },
    { quantity: q.t_running_mean, min: 10, max: 33.5 },
  ],
  // Every output, in the info's order (ADR-0002 decision 104, rule 5).
  table: [q.athb_pmv],
  // `athb_pmv` is a PMV on the thermal sensation scale with no Classifier, so
  // it starts on one band below its default Edge (ADR-0002 decision 94, rule
  // 2). Neither jsthermalcomfort's nor pythermalcomfort's docs for `pmv_athb`
  // name a threshold; the Edge is 0.5, the upper bound of the PMV interval
  // within which PMV (ASHRAE 55) complies, read off the library.
  scan: { outputs: [{ output: q.athb_pmv, defaultEdge: PMV_PPD_ASHRAE_INFO.outputs.compliance.interval.max }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.t_running_mean, y: q.tdb } }],
} satisfies ModelDeclaration;
