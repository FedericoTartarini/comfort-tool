import { v_relative_inverse, vertical_tmp_grad_ppd, VERTICAL_TMP_GRAD_PPD_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";

const q = quantities;

// The constant is `verticalTmpGradPpd`, camelCase of the model info's name
// (ADR-0002 decision 30).
export const verticalTmpGradPpd = {
  info: VERTICAL_TMP_GRAD_PPD_INFO,
  // Standard: ASHRAE 55:2023, the one `VERTICAL_TMP_GRAD_PPD_INFO.standards`
  // lists, so the clothing insulation is corrected as for PMV (ASHRAE 55); the
  // model takes `vr` and `met`, so the relative air speed is entered or
  // derived from the air speed. `round_output: false`: `run` returns the
  // unrounded number and the display rounds. `limit_inputs: false`: the app
  // gates entered values itself and reads the rows the run breaks off
  // `warnings`. The function takes no `units`.
  run: (inputs) =>
    vertical_tmp_grad_ppd({
      tdb: inputs.tdb,
      tr: inputs.tr,
      vr: inputs.vr,
      rh: inputs.rh,
      met: inputs.met,
      clo: inputs.clo,
      vertical_tmp_grad: inputs.vertical_tmp_grad,
      limit_inputs: false,
      round_output: false,
    }),
  // pythermalcomfort's own example call, `vertical_tmp_grad_ppd(tdb=25, tr=25,
  // vr=0.1, rh=50, met=1.2, clo=0.5, vertical_tmp_grad=7)`. A declaration
  // writes the air speed, the default entry mode's quantity: the one the
  // library's `v_relative_inverse` gives for the example's relative air speed
  // of 0.1 m/s, 0.04 m/s.
  inputs: [
    { quantity: q.tdb, value: 25 },
    { quantity: q.tr, value: 25 },
    { quantity: q.v, value: v_relative_inverse(0.1, 1.2) },
    { quantity: q.rh, value: 50 },
    { quantity: q.met, value: 1.2 },
    { quantity: q.clo, value: 0.5 },
    { quantity: q.vertical_tmp_grad, value: 7 },
  ],
  // Every range declared. The temperatures, `met` and both clothing
  // insulations are the model's applicability rows, ASHRAE 55's (the library's
  // `ASHRAE_55_LIMITS`), as PMV (ASHRAE 55)'s are; `hr` and `rh` are PMV
  // (ASHRAE 55)'s. The air speed runs to ASHRAE 55-2023's still-air limit for
  // this model, 0.1 m/s (Section 5.3.5.4, as the library's docstring cites it);
  // the relative air speed to the library's `v_relative` of 0.1 m/s at 4 met,
  // 1 m/s, the most it accepts. The gradient's 0 to 10 °C/m, around the
  // example's 7, is chosen in this file.
  axisRanges: [
    { quantity: q.tdb, min: 10, max: 40 },
    { quantity: q.tr, min: 10, max: 40 },
    { quantity: q.operative_tmp, min: 10, max: 40 },
    { quantity: q.hr, min: 0, max: 0.03 },
    { quantity: q.v, min: 0, max: 0.1 },
    { quantity: q.vr, min: 0, max: 1 },
    { quantity: q.rh, min: 0, max: 100 },
    { quantity: q.met, min: 1, max: 4 },
    { quantity: q.clo, min: 0, max: 1.5 },
    { quantity: q.clo_dynamic, min: 0, max: 1.5 },
    { quantity: q.vertical_tmp_grad, min: 0, max: 10 },
  ],
  // Every output, in the info's order (ADR-0002 decision 104, rule 5).
  table: [q.ppd_vg, q.acceptability],
  // `ppd_vg` has no Classifier, so it starts on one band below its default
  // Edge (ADR-0002 decision 94, rule 2): 5 %, the PPD at or below which the
  // library answers `acceptability` true, ASHRAE 55-2023's limit for the
  // vertical gradient as the library's docstring cites it. ASHRAE 55 draws no
  // Comfort zone for it, so the Standard page has no Chart card (decision 93,
  // rule 9).
  scan: { outputs: [{ output: q.ppd_vg, defaultEdge: 5 }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.vertical_tmp_grad } }],
} satisfies ModelDeclaration;
