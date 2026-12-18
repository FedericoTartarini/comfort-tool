import { ireq as ireqFunction, IREQ_INFO, met_to_w_m2, v_relative_inverse } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";

const q = quantities;

// pythermalcomfort's example call's metabolic rate, `175 / 58.15`: 175 W/m² in met.
const exampleMetabolicRate = 175 / met_to_w_m2;

// The constant is `ireq`, camelCase of the model info's name (ADR-0002
// decision 30), which is also the library function's name: the function is
// imported as `ireqFunction`.
export const ireq = {
  info: IREQ_INFO,
  // Standard: ISO 11079:2007, the one `IREQ_INFO.standards` lists. ISO 11079
  // has no clothing correction, so the clothing insulation is passed as
  // entered; the model takes `vr` and `met`, so the relative air speed is
  // entered or derived from the air speed as for PMV.
  // `round_output: false`: `run` returns the unrounded numbers and the display
  // rounds. `limit_inputs: false`: the app gates entered values itself and
  // reads the rows the run breaks off `warnings`. `wme` is left to the
  // library's default, 0; the function takes no `units`.
  run: (inputs) =>
    ireqFunction({
      tdb: inputs.tdb,
      tr: inputs.tr,
      vr: inputs.vr,
      rh: inputs.rh,
      met: inputs.met,
      clo: inputs.clo,
      p: inputs.p,
      walk_sp: inputs.walk_sp,
      limit_inputs: false,
      round_output: false,
    }),
  // pythermalcomfort's own example call, `ireq(tdb=-15, tr=-15, vr=2, rh=55,
  // met=175/58.15, clo=2.8, p=50, walk_sp=1.1)`. A declaration writes the air
  // speed, the default entry mode's quantity: the one the library's
  // `v_relative_inverse` gives for the example's relative air speed of 2 m/s.
  inputs: [
    { quantity: q.tdb, value: -15 },
    { quantity: q.tr, value: -15 },
    { quantity: q.v, value: v_relative_inverse(2, exampleMetabolicRate) },
    { quantity: q.rh, value: 55 },
    { quantity: q.met, value: exampleMetabolicRate },
    { quantity: q.clo, value: 2.8 },
    { quantity: q.p, value: 50 },
    { quantity: q.walk_sp, value: 1.1 },
  ],
  // Every range declared. The temperatures run from -40 °C to `tdb`'s row's
  // 10 °C; both air speeds are `vr`'s row, 0.4 to 18 m/s, which an entry of
  // either mode is held to. `met` 1 to 4 met, about 58 to 233 W/m², inside the
  // derived `met` row's 58 to 400 W/m²; `walk_sp` 0.6 m/s, about the lowest
  // ISO 11079 accepts at the example's 175 W/m² (0.61), to its row's 1.2 m/s,
  // so slot 3's Slot offset stays inside the row. `rh` 0 to 100 %, `clo` 0 to
  // 4 clo and `p` 1 to 100 l/(m² s), around the example's 50, are chosen in
  // this file.
  axisRanges: [
    { quantity: q.tdb, min: -40, max: 10 },
    { quantity: q.tr, min: -40, max: 10 },
    { quantity: q.operative_tmp, min: -40, max: 10 },
    { quantity: q.v, min: 0.4, max: 18 },
    { quantity: q.vr, min: 0.4, max: 18 },
    { quantity: q.rh, min: 0, max: 100 },
    { quantity: q.met, min: 1, max: 4 },
    { quantity: q.clo, min: 0, max: 4 },
    { quantity: q.p, min: 1, max: 100 },
    { quantity: q.walk_sp, min: 0.6, max: 1.2 },
  ],
  // Every output, in the info's order (ADR-0002 decision 104, rule 5). The
  // duration limited exposures read the library's text, "more than 8", where
  // the clothing is enough (rule 7).
  table: [q.ireq_min, q.ireq_neutral, q.icl_min, q.icl_neutral, q.dle_min, q.dle_neutral],
  // The first numeric output, unclassified, so it starts on one band below its
  // default Edge (ADR-0002 decision 94, rule 2). 1.6 clo is a placeholder
  // chosen in this file, the example call's `ireq_min` in pythermalcomfort's
  // docstring: no pythermalcomfort source names a threshold, and ISO 11079
  // compares IREQ with the clothing worn, not with a fixed value. ISO 11079
  // draws no Comfort zone, so the Standard page has no Chart card (decision
  // 93, rule 9).
  scan: { outputs: [{ output: q.ireq_min, defaultEdge: 1.6 }] },
  // `tdb` against the clothing worn. Not against the air speed: the library
  // solves `ireq_min` to a heat balance of 0.01 W/m² and the relative air speed
  // is rounded to 0.001 m/s, so along `v` the run is not monotone at the scan's
  // bisection step and a Band's boundary fails criterion 3d (ADR-0002 decision
  // 96, rule 6). Along `tdb` it is; `ireq_min` does not depend on `clo`.
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.clo } }],
} satisfies ModelDeclaration;
