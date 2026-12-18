import { pmv_e, PMV_E_INFO, PMV_PPD_ISO_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";

const q = quantities;

// The constant is `pmvE`, camelCase of the model info's name (ADR-0002
// decision 30).
export const pmvE = {
  info: PMV_E_INFO,
  // Standard: ISO 7730:2025, the one `PMV_E_INFO.standards` lists, so the
  // clothing insulation is corrected as for PMV (ISO 7730); the model takes
  // `vr` and `met`, so the relative air speed is entered or derived from the
  // air speed. No `wme`: the library's default, 0, as for PMV (ISO 7730).
  // `limit_inputs: false`: the app gates entered values itself and reads the
  // rows the run breaks off `warnings`. The function takes no `round_output`:
  // it rounds `e_pmv` to 2 decimals itself (ADR-0002 decision 104, rule 9).
  // No `units`: the library's default is SI.
  run: (inputs) =>
    pmv_e({
      tdb: inputs.tdb,
      tr: inputs.tr,
      vr: inputs.vr,
      rh: inputs.rh,
      met: inputs.met,
      clo: inputs.clo,
      e_coefficient: inputs.e_coefficient,
      limit_inputs: false,
    }),
  // pythermalcomfort's own example: 28 °C air and radiant temperature, 50 %,
  // an air speed of 0.1 m/s, 1.4 met, 0.5 clo and `e_coefficient=0.6`; the
  // example derives `vr` and the dynamic clothing from them, as the app's
  // entry groups do.
  inputs: [
    { quantity: q.tdb, value: 28 },
    { quantity: q.tr, value: 28 },
    { quantity: q.v, value: 0.1 },
    { quantity: q.rh, value: 50 },
    { quantity: q.met, value: 1.4 },
    { quantity: q.clo, value: 0.5 },
    { quantity: q.e_coefficient, value: 0.6 },
  ],
  // Every range declared. All but the expectancy factor's are PMV (ISO
  // 7730)'s: `e_pmv` is that PMV scaled, on the same applicability rows. The
  // expectancy factor's 0.5 to 1, around the example's 0.6 and up to 1, where
  // `e_pmv` is the PMV unscaled, is chosen in this file; the library's info
  // gives it no applicability row.
  axisRanges: [
    { quantity: q.tdb, min: 10, max: 30 },
    { quantity: q.tr, min: 10, max: 40 },
    { quantity: q.operative_tmp, min: 10, max: 30 },
    { quantity: q.hr, min: 0, max: 0.03 },
    { quantity: q.v, min: 0, max: 1 },
    { quantity: q.vr, min: 0, max: 1 },
    { quantity: q.rh, min: 0, max: 100 },
    { quantity: q.met, min: 0.8, max: 4 },
    { quantity: q.clo, min: 0, max: 2 },
    { quantity: q.clo_dynamic, min: 0, max: 2 },
    { quantity: q.e_coefficient, min: 0.5, max: 1 },
  ],
  // Every output, in the info's order (ADR-0002 decision 104, rule 5).
  table: [q.e_pmv],
  // `e_pmv` has no Classifier, so it starts on one band below its default Edge
  // (ADR-0002 decision 94, rule 2): 0.5, the |PMV| bound of ISO 7730:2025's
  // category II, as the library's `PMV_PPD_ISO_INFO.outputs.category`
  // classifier cuts it. The model declares no Comfort zone, so the Standard
  // page has no Chart card (decision 93, rule 9).
  scan: { outputs: [{ output: q.e_pmv, defaultEdge: PMV_PPD_ISO_INFO.outputs.category.classifier.edges[1] }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.e_coefficient } }],
} satisfies ModelDeclaration;
