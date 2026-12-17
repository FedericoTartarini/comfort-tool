import { Sports, sports_heat_stress_risk, SPORTS_HEAT_STRESS_RISK_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ChoiceOption, ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";
import { copy } from "$lib/text/copy";

const q = quantities;

// The info gives `sport`, of kind `instance`, no `allowed` list: its values
// are the keys of the library's `Sports`, and the slot holds the key
// (ADR-0002 decision 94, rule 8).
const sport: ChoiceOption<keyof typeof Sports> = {
  kind: "choice",
  key: "sport",
  label: copy.sport,
  default: "RUNNING",
  values: Sports,
};

export const sportsHeatStressRisk = {
  info: SPORTS_HEAT_STRESS_RISK_INFO,
  // No standard: `SPORTS_HEAT_STRESS_RISK_INFO.standards` is empty, so the
  // model has no Standard page and is reached through Explore alone. The
  // function runs ISO 7933:2023's PHS model inside, which the library does
  // not list as the model's standard (jsthermalcomfort 2.0.0-next.6).
  // `sport` hands the library the `Sports` entry under the slot's key.
  // `round_output: false`: `run` returns the unrounded numbers and the display
  // rounds, so the scanned surface is continuous. The function takes no
  // `units` and no `limit_inputs`.
  run: (inputs, options) =>
    sports_heat_stress_risk({
      tdb: inputs.tdb,
      tr: inputs.tr,
      rh: inputs.rh,
      vr: inputs.vr,
      sport: Sports[options(sport)],
      round_output: false,
    }),
  // pythermalcomfort's own example call, `sports_heat_stress_risk(tdb=35,
  // tr=35, rh=40, vr=2.0, sport=Sports.RUNNING)`.
  inputs: [
    { quantity: q.tdb, value: 35 },
    { quantity: q.tr, value: 35 },
    { quantity: q.rh, value: 40 },
    { quantity: q.vr, value: 2 },
    { option: sport },
  ],
  // Every range declared, because the info bounds no input (ADR §4.4). Over
  // 15–45 °C and 0–100 % at the defaults the level runs from 1 to 4.9, so all
  // four recommendations are painted. `tr` reaches 70 °C, a sunlit field;
  // `operative_tmp`, the `tdb` axis under operative entry, is drawn over
  // `tdb`'s range.
  axisRanges: [
    { quantity: q.tdb, min: 15, max: 45 },
    { quantity: q.operative_tmp, min: 15, max: 45 },
    { quantity: q.tr, min: 15, max: 70 },
    { quantity: q.rh, min: 0, max: 100 },
    { quantity: q.vr, min: 0, max: 5 },
  ],
  table: [q.recommendation, q.risk_level_interpolated, q.t_medium, q.t_high, q.t_extreme],
  // The scanned number is the risk level, cut by the library's Classifier of
  // `recommendation` into four bands.
  scan: { outputs: [{ output: q.risk_level_interpolated, bands: q.recommendation }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.rh } }],
} satisfies ModelDeclaration;
