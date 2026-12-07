import { adaptive_ashrae, ADAPTIVE_ASHRAE_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";

const q = quantities;

export const adaptiveAshrae = {
  info: ADAPTIVE_ASHRAE_INFO,
  // After the quantities, the app's fixed policy: `limit_inputs: false`, since
  // the app gates entered values itself and reads the rows the run breaks off
  // `warnings`; `round_output: false`, since the library rounds `tmp_cmf`
  // before deriving the limits and the answers from it, and the display
  // rounds. No `units`: the library's default is SI, and so is the boundary
  // (ADR-0002 decision 1). The function takes no `standard`.
  run: (inputs) =>
    adaptive_ashrae({
      tdb: inputs.tdb,
      tr: inputs.tr,
      t_running_mean: inputs.t_running_mean,
      v: inputs.v,
      limit_inputs: false,
      round_output: false,
    }),
  // The deployed CBE tool's order and defaults. No humidity: the model takes none.
  inputs: [
    { quantity: q.tdb, value: 25 },
    { quantity: q.tr, value: 25 },
    { quantity: q.t_running_mean, value: 25 },
    { quantity: q.v, value: 0.3 },
  ],
  // Demonstration ranges, each at least as wide as what may be entered: the
  // operative temperature over the 10–40 °C `tdb` and `tr` are entered within.
  // The running mean's axis is its applicability, which an undeclared quantity
  // falls back to (ADR-0002 decision 5). No other quantity carries an axis.
  axisRanges: [
    { quantity: q.operative_tmp, min: 10, max: 40 },
  ],
  // The two acceptabilities lead, the reading, as Yes or No; then the comfort
  // temperature and the limits around it (ADR-0002 decision 98, rule 3).
  // Adaptive classifies no output, so no category column leads (decision 85,
  // rule 1).
  table: [
    q.acceptability_80,
    q.acceptability_90,
    q.tmp_cmf,
    q.tmp_cmf_80_low,
    q.tmp_cmf_80_up,
    q.tmp_cmf_90_low,
    q.tmp_cmf_90_up,
  ],
  charts: [
    // On running mean × operative temperature in every entry mode. The marker
    // sits at the library's air-speed-weighted `operative_tmp` of dry-bulb and mean
    // radiant under separate entry (`slot.operativeTemperatureOf`), where the
    // run's two answers are read, and not at the plain mean the deployed tool
    // puts it at.
    //
    // The bands follow the library: each is the region where
    // `adaptive_ashrae` answers its acceptability true, whose upper limit is
    // shifted by the cooling effect wherever the operative temperature is
    // 25 °C or more. So at 0.6 m/s or more a band also holds the strip from
    // 25 °C up to its shifted limit where its base limit lies below 25 °C,
    // and a marker the table answers Yes for is inside its band. The deployed
    // tool steps each upper limit where its own base line reaches 25 °C
    // instead, and leaves that strip out (`comfort_tool` PR #90, `163abcd`,
    // `static/js/comfort-models.js`).
    {
      type: chartType.adaptive,
      axes: { x: q.t_running_mean, y: q.operative_tmp },
      comfortZones: [
        { output: q.acceptability_80, lower: q.tmp_cmf_80_low, upper: q.tmp_cmf_80_up },
        { output: q.acceptability_90, lower: q.tmp_cmf_90_low, upper: q.tmp_cmf_90_up },
      ],
    },
  ],
} satisfies ModelDeclaration;
