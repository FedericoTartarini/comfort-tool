import { cooling_effect, COOLING_EFFECT_INFO, v_relative_inverse } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";

const q = quantities;

export const coolingEffect = {
  info: COOLING_EFFECT_INFO,
  // Standard: ASHRAE 55:2023, the one `COOLING_EFFECT_INFO.standards` lists.
  // The model takes `vr` and `met`, so the relative air speed is entered or
  // derived from the air speed as for PMV. The function takes neither
  // `limit_inputs` nor `round_output`: it rounds `ce` to 2 decimals with no
  // switch, so it is run as it is (ADR-0002 decision 104, rule 9). `wme` is
  // left to the library's default, 0, and `units` to its default, SI.
  run: (inputs) =>
    cooling_effect({
      tdb: inputs.tdb,
      tr: inputs.tr,
      vr: inputs.vr,
      rh: inputs.rh,
      met: inputs.met,
      clo: inputs.clo,
    }),
  // pythermalcomfort's own example call, `cooling_effect(tdb=25, tr=25,
  // vr=0.3, rh=50, met=1.2, clo=0.5)`. A declaration writes the air speed, the
  // default entry mode's quantity: the one the library's `v_relative_inverse`
  // gives for the example's relative air speed of 0.3 m/s.
  inputs: [
    { quantity: q.tdb, value: 25 },
    { quantity: q.tr, value: 25 },
    { quantity: q.v, value: v_relative_inverse(0.3, 1.2) },
    { quantity: q.rh, value: 50 },
    { quantity: q.met, value: 1.2 },
    { quantity: q.clo, value: 0.5 },
  ],
  // Every range declared. The info gives no row, so the temperatures, air
  // speeds, `met` and `clo` take the library's `ASHRAE_55_LIMITS`, as the other
  // ASHRAE 55 models do, and the dynamic clothing insulation is held to
  // `clo`'s; `rh` 0 to 100 %.
  axisRanges: [
    { quantity: q.tdb, min: 10, max: 40 },
    { quantity: q.tr, min: 10, max: 40 },
    { quantity: q.operative_tmp, min: 10, max: 40 },
    { quantity: q.v, min: 0, max: 2 },
    { quantity: q.vr, min: 0, max: 2 },
    { quantity: q.rh, min: 0, max: 100 },
    { quantity: q.met, min: 1, max: 4 },
    { quantity: q.clo, min: 0, max: 1.5 },
    { quantity: q.clo_dynamic, min: 0, max: 1.5 },
  ],
  // Every output, in the info's order (ADR-0002 decision 104, rule 5).
  table: [q.ce],
  // `ce` is unclassified, so it starts on one band below its default Edge
  // (ADR-0002 decision 94, rule 2). 1.68 °C is a placeholder chosen in this
  // file, the example call's output in jsthermalcomfort's and pythermalcomfort's
  // docstrings: no standard or pythermalcomfort source names a threshold. The
  // model declares no Comfort zone, so the Standard page has no Chart card
  // (decision 93, rule 9).
  scan: { outputs: [{ output: q.ce, defaultEdge: 1.68 }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.v } }],
} satisfies ModelDeclaration;
