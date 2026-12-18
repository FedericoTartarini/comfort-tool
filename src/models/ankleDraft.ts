import { ankle_draft, ANKLE_DRAFT_INFO, v_relative_inverse } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";

const q = quantities;

export const ankleDraft = {
  info: ANKLE_DRAFT_INFO,
  // Standard: ASHRAE 55:2023, the one `ANKLE_DRAFT_INFO.standards` lists. The
  // model takes `vr` and `met`, so the relative air speed is entered or
  // derived from the air speed as for PMV. `limit_inputs: false`: the app
  // gates entered values itself and reads the rows the run breaks off
  // `warnings`. The function rounds `ppd_ad` to 1 decimal with no switch, so
  // it is run as it is (ADR-0002 decision 104, rule 9); it takes no `wme`, and
  // `units` is left to its default, SI.
  run: (inputs) =>
    ankle_draft({
      tdb: inputs.tdb,
      tr: inputs.tr,
      vr: inputs.vr,
      rh: inputs.rh,
      met: inputs.met,
      clo: inputs.clo,
      v_ankle: inputs.v_ankle,
      limit_inputs: false,
    }),
  // pythermalcomfort's own example call, `ankle_draft(tdb=25, tr=25, vr=0.1,
  // rh=50, met=1.2, clo=0.5, v_ankle=0.3)`. A declaration writes the air
  // speed, the default entry mode's quantity: the one the library's
  // `v_relative_inverse` gives for the example's relative air speed of 0.1 m/s.
  inputs: [
    { quantity: q.tdb, value: 25 },
    { quantity: q.tr, value: 25 },
    { quantity: q.v, value: v_relative_inverse(0.1, 1.2) },
    { quantity: q.rh, value: 50 },
    { quantity: q.met, value: 1.2 },
    { quantity: q.clo, value: 0.5 },
    { quantity: q.v_ankle, value: 0.3 },
  ],
  // Every range declared. The temperatures, `met` and `clo` are the info's
  // rows, ASHRAE 55's limits, and the dynamic clothing insulation is held to
  // `clo`'s; `rh` 0 to 100 %. The air speed runs to ASHRAE 55-2023's still-air
  // limit for this model, 0.1 m/s (Section 5.3.5.3, as the library's docstring
  // cites it); the relative air speed to the library's `v_relative` of 0.1 m/s
  // at 4 met, 1 m/s, the most it accepts. `v_ankle` has no row: 0 to 1 m/s is
  // chosen in this file, wide enough to hold the 20 % Edge (about 0.4 m/s at a
  // neutral PMV).
  axisRanges: [
    { quantity: q.tdb, min: 10, max: 40 },
    { quantity: q.tr, min: 10, max: 40 },
    { quantity: q.operative_tmp, min: 10, max: 40 },
    { quantity: q.v, min: 0, max: 0.1 },
    { quantity: q.vr, min: 0, max: 1 },
    { quantity: q.rh, min: 0, max: 100 },
    { quantity: q.met, min: 1, max: 4 },
    { quantity: q.clo, min: 0, max: 1.5 },
    { quantity: q.clo_dynamic, min: 0, max: 1.5 },
    { quantity: q.v_ankle, min: 0, max: 1 },
  ],
  // Every output, in the info's order (ADR-0002 decision 104, rule 5).
  table: [q.ppd_ad, q.acceptability],
  // `ppd_ad` is unclassified, so it starts on one band below its default Edge
  // (ADR-0002 decision 94, rule 2): 20 %, the PPD the library cuts
  // `acceptability` at (`ppd_val <= 20` in its `ankle_draft`, after ASHRAE 55).
  // The model declares no Comfort zone, so the Standard page has no Chart card
  // (decision 93, rule 9).
  scan: { outputs: [{ output: q.ppd_ad, defaultEdge: 20 }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.v_ankle } }],
} satisfies ModelDeclaration;
