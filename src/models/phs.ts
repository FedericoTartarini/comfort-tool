import { phs as phsFunction, PHS_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ChoiceOption, ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";
import { copy } from "$lib/text/copy";

const q = quantities;

const dryBulbTemperatureBound = PHS_INFO.inputs.tdb.applicability;

// The library gives `posture` no default; standing is pythermalcomfort's
// example call's and the deployed CBE tool's. Its values are the info's
// `allowed` list.
const posture: ChoiceOption<(typeof PHS_INFO.inputs.posture.allowed)[number]> = {
  kind: "choice",
  key: "posture",
  label: copy.posture,
  default: "standing",
};

// The constant is `phs`, camelCase of the model info's name (ADR-0002
// decision 30), which is also the library function's name: the function is
// imported as `phsFunction`.
export const phs = {
  info: PHS_INFO,
  // Standard: ISO 7933:2023, the first `PHS_INFO.standards` lists and the
  // library's default `standard`, which `run` leaves to it (ADR-0002 decision
  // 86, rule 3). ISO 7933 corrects no clothing, so the clothing insulation is
  // passed as entered.
  // `posture` is the Slot's. `round_output: false`: `run` returns the
  // unrounded numbers and the display rounds. `limit_inputs: false`: the app
  // gates entered values itself and reads the rows the run breaks off
  // `warnings`. Every other input, `duration` and the body's among them, is
  // left to the library's default; so is `units`, SI.
  run: (inputs, options) =>
    phsFunction({
      tdb: inputs.tdb,
      tr: inputs.tr,
      v: inputs.v,
      rh: inputs.rh,
      met: inputs.met,
      clo: inputs.clo,
      posture: options(posture),
      limit_inputs: false,
      round_output: false,
    }),
  // pythermalcomfort's own example call, `phs(tdb=40, tr=40, rh=33.85, v=0.3,
  // met=2.5, clo=0.5, posture="standing")`.
  inputs: [
    { quantity: q.tdb, value: 40 },
    { quantity: q.tr, value: 40 },
    { quantity: q.v, value: 0.3 },
    { quantity: q.rh, value: 33.85 },
    { quantity: q.met, value: 2.5 },
    { quantity: q.clo, value: 0.5 },
    { option: posture },
  ],
  // `tdb`, `v` and `clo` are drawn over their rows in `PHS_INFO`, the
  // fallback (ADR-0002 decision 5). The info gives `tr`, `rh` and `met` no
  // row, so each is declared: `tr` from `tdb`'s lower end to 60 °C, `rh` 0 to
  // 100 %, `met` 1 to 4 met, about 58 to 233 W/m², inside the derived `met`
  // row's 56 to 250 W/m². `operative_tmp`, the `tdb` axis under operative
  // entry, is a quantity the model info does not name, drawn over `tdb`'s row.
  axisRanges: [
    { quantity: q.tr, min: dryBulbTemperatureBound.min, max: 60 },
    { quantity: q.operative_tmp, min: dryBulbTemperatureBound.min, max: dryBulbTemperatureBound.max },
    { quantity: q.rh, min: 0, max: 100 },
    { quantity: q.met, min: 1, max: 4 },
  ],
  // ISO 7933's three maximum allowable exposure times, then the rectal
  // temperature and the sweat loss at the end of the library's 480-minute
  // exposure. No output is classified, so no category column leads.
  table: [q.d_lim_t_re, q.d_lim_loss_50, q.d_lim_loss_95, q.t_re, q.sweat_loss_g],
  // The rectal temperature first, then the core and the skin temperature,
  // which the table does not show: none has a classified output, so each
  // starts on one band, below its default Edge (ADR-0002 decision 94, rule 2).
  // The rectal temperature's 38 °C is the value at which the library's `phs`
  // ends `d_lim_t_re` (`lib/esm/models/phs.js:722` in jsthermalcomfort
  // 2.0.0-next.4); the core temperature's 38 °C and the skin temperature's
  // 36 °C are chosen in this file. ISO 7933 draws no Comfort zone, so the
  // Standard page has no Chart card (decision 93, rule 9).
  scan: {
    outputs: [
      { output: q.t_re, defaultEdge: 38 },
      { output: q.t_cr, defaultEdge: 38 },
      { output: q.t_sk, defaultEdge: 36 },
    ],
  },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.rh } }],
} satisfies ModelDeclaration;
