import { adaptive_en, ADAPTIVE_EN_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";

const q = quantities;

export const adaptiveEn = {
  info: ADAPTIVE_EN_INFO,
  // After the quantities, the app's fixed policy, as Adaptive (ASHRAE 55)'s:
  // `limit_inputs: false`, since the app gates entered values itself and reads
  // the rows the run breaks off `warnings`; `round_output: false`, since the
  // display rounds. No `units`: the library's default is SI, and so is the
  // boundary (ADR-0002 decision 1). The function takes no `standard`.
  run: (inputs) =>
    adaptive_en({
      tdb: inputs.tdb,
      tr: inputs.tr,
      t_running_mean: inputs.t_running_mean,
      v: inputs.v,
      limit_inputs: false,
      round_output: false,
    }),
  // Adaptive (ASHRAE 55)'s order and defaults (ADR-0002 decision 93 rule 12).
  // No humidity: the model takes none.
  inputs: [
    { quantity: q.tdb, value: 25 },
    { quantity: q.tr, value: 25 },
    { quantity: q.t_running_mean, value: 25 },
    { quantity: q.v, value: 0.3 },
  ],
  // Adaptive (ASHRAE 55)'s operative range. The running mean's axis is its
  // applicability, 10–30 °C, which an undeclared quantity falls back to
  // (ADR-0002 decision 5). No other quantity carries an axis.
  axisRanges: [
    { quantity: q.operative_tmp, min: 10, max: 40 },
  ],
  // The three acceptabilities lead, the reading, as Yes or No; then the
  // comfort temperature and each category's lower and upper limit (ADR-0002
  // decision 98, rule 3). Adaptive classifies no output, so no category
  // column leads (decision 85, rule 1).
  table: [
    q.acceptability_cat_i,
    q.acceptability_cat_ii,
    q.acceptability_cat_iii,
    q.tmp_cmf,
    q.tmp_cmf_cat_i_low,
    q.tmp_cmf_cat_i_up,
    q.tmp_cmf_cat_ii_low,
    q.tmp_cmf_cat_ii_up,
    q.tmp_cmf_cat_iii_low,
    q.tmp_cmf_cat_iii_up,
  ],
  charts: [
    // On running mean × operative temperature in every entry mode, as
    // Adaptive (ASHRAE 55)'s. The marker sits at the library's ISO 7726
    // `operative_tmp` of dry-bulb and mean radiant under separate entry
    // (`slot.operativeTemperatureOf`), the one `adaptive_en` reads.
    //
    // The three categories are nested, category III outermost. Each is the
    // region where `adaptive_en` answers its acceptability true, whose upper
    // limit the cooling effect shifts wherever the operative temperature is
    // 25 °C or more, so at 0.6 m/s or more category I also holds the strip from
    // 25 °C up to its shifted limit where its base limit lies below 25 °C. The
    // deployed tool steps that limit at 12.73 °C instead
    // (`comfort_tool` `static/js/EN/adapt-chart-en.js`, `e809c96`).
    {
      type: chartType.adaptive,
      axes: { x: q.t_running_mean, y: q.operative_tmp },
      comfortZones: [
        { output: q.acceptability_cat_iii, lower: q.tmp_cmf_cat_iii_low, upper: q.tmp_cmf_cat_iii_up },
        { output: q.acceptability_cat_ii, lower: q.tmp_cmf_cat_ii_low, upper: q.tmp_cmf_cat_ii_up },
        { output: q.acceptability_cat_i, lower: q.tmp_cmf_cat_i_low, upper: q.tmp_cmf_cat_i_up },
      ],
    },
  ],
} satisfies ModelDeclaration;
