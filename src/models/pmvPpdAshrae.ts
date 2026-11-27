import { pmv_ppd_ashrae, PMV_PPD_ASHRAE_INFO } from "jsthermalcomfort";
import { cloTout, customEnsemble, solarGain } from "$lib/core/calculators";
import { chartType } from "$lib/core/chartType";
import { intervalZone } from "$lib/core/comfortZones";
import type { ModelDeclaration, SwitchOption } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";
import { copy } from "$lib/text/copy";

const q = quantities;

// Off by default, the deployed CBE tool's default, where the library's own is
// on (Phase 4b spec, PMV (ASHRAE 55)'s declaration).
//
// The air-speed rule, which applies only with it off, follows the library, not
// the deployed tool (rewrite plan, Phase 4b item 1): up to three upper bounds
// on `vr`, at ISO 7726's air-speed-weighted operative temperature, applied
// only below 0.7 clo and 1.3 met, and shown on the entered `v`. The deployed
// tool checks the entered `v` against one bound clamped to 0.2–0.8 m/s, at
// `(tdb + tr) / 2`, at 0.7 clo and 1.3 met or below, where alone it offers the
// option. The difference is not ported.
const airSpeedControl: SwitchOption = {
  kind: "switch",
  key: "airspeed_control",
  label: "Occupants have local control of the air speed",
  default: false,
};

export const pmvPpdAshrae = {
  info: PMV_PPD_ASHRAE_INFO,
  // After the quantities and the option, the app's fixed policy, where it
  // differs from the library's defaults: no `wme`, since external work is not
  // an input of the app and the library's default, 0, is the one source
  // (ADR-0002 decision 93, rule 3); `limit_inputs: false`, since the app
  // gates entered values itself and reads the rows the run breaks off
  // `warnings`, the air-speed rule's among them; `round_output: false`, since
  // the charts trace the zone on a scan of this `pmv` and the display rounds. No `suppress_warnings`: the library takes no such key,
  // and puts what it would log on `warnings` as a notice row. No `units`: the
  // library's default is SI, and so is the boundary (ADR-0002 decision 1). No
  // `standard`: the library's default edition, the one its info lists first
  // (decision 86, rule 3).
  run: (inputs, options) =>
    pmv_ppd_ashrae({
      tdb: inputs.tdb,
      tr: inputs.tr,
      vr: inputs.vr,
      rh: inputs.rh,
      met: inputs.met,
      clo: inputs.clo,
      limit_inputs: false,
      round_output: false,
      airspeed_control: options(airSpeedControl),
    }),
  inputs: [
    { quantity: q.tdb, value: 25 },
    { quantity: q.tr, value: 25, calculators: [solarGain] },
    { quantity: q.v, value: 0.1 },
    { option: airSpeedControl },
    { quantity: q.rh, value: 50 },
    { quantity: q.met, value: 1.1 },
    { quantity: q.clo, value: 0.5, calculators: [customEnsemble, cloTout] },
  ],
  // Demonstration ranges. `rh` takes the deployed tool's, which holds every
  // value that may be entered; every other quantity but `hr` takes the range
  // that may be entered, an air speed and a clothing insulation being held to
  // the model's `vr` and `clo` rows in either entry mode (ADR-0002 decision 93,
  // rules 1 and 2). One exception, `hr`: the deployed tool's 30 g/kg, though
  // entry reaches the 48.9 g/kg of saturated air at 40 °C.
  axisRanges: [
    { quantity: q.tdb, min: 10, max: 40 },
    { quantity: q.tr, min: 10, max: 40 },
    { quantity: q.operative_tmp, min: 10, max: 40 },
    { quantity: q.hr, min: 0, max: 0.03 },
    { quantity: q.v, min: 0, max: 2 },
    { quantity: q.vr, min: 0, max: 2 },
    { quantity: q.rh, min: 0, max: 100 },
    { quantity: q.met, min: 1, max: 4 },
    { quantity: q.clo, min: 0, max: 1.5 },
    { quantity: q.clo_dynamic, min: 0, max: 1.5 },
  ],
  // `compliance` reads Yes or No, as Adaptive's acceptabilities do.
  table: [q.tsv, q.pmv, q.ppd, q.compliance],
  // The scanned number is `pmv`, cut by the same thermal-sensation bins the
  // kernel classifies `tsv` with: ISO's Edges, right-inclusive where ISO's
  // are not, so a PMV of exactly 0.5 is Neutral here. The zone is cut from
  // a scan of `run` itself, so of the cooling-effect PMV at the relative air speed
  // derived from the entered one. One zone, the interval `compliance` is read
  // against. Explore may paint `ppd` instead, which the library does not
  // classify: it starts on one band below 10 %, an Edge chosen in this file
  // and given by no standard (ADR-0002 decision 94, rule 2).
  scan: {
    outputs: [{ output: q.pmv, bands: q.tsv }, { output: q.ppd, defaultEdge: 10 }],
    comfortZones: [intervalZone(copy.comfortZone, PMV_PPD_ASHRAE_INFO.outputs.compliance.interval)],
  },
  charts: [{ type: chartType.psychrometric }, { type: chartType.dynamic, axes: { x: q.tdb, y: q.v } }],
} satisfies ModelDeclaration;
