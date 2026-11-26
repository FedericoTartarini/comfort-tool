import { heat_index_rothfusz, HEAT_INDEX_ROTHFUSZ_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";

const q = quantities;

const dryBulbTemperatureMin = HEAT_INDEX_ROTHFUSZ_INFO.inputs.tdb?.applicability?.min;
if (dryBulbTemperatureMin === undefined) {
  throw new Error("HEAT_INDEX_ROTHFUSZ_INFO no longer bounds tdb from below");
}

export const heatIndexRothfusz = {
  info: HEAT_INDEX_ROTHFUSZ_INFO,
  // No standard: `HEAT_INDEX_ROTHFUSZ_INFO.standards` is empty. The Rothfusz
  // regression is not published by one, so the model has no Standard page and
  // is reached through Explore alone.
  // `round_output: false`: `run` returns the unrounded number and the display
  // rounds, so the scanned surface is continuous rather than quantised to
  // 0.1 °C. `limit_inputs: false`: the app gates entered values itself and
  // reads the rows the run breaks off `warnings`. The function takes no
  // `units`, and no `wme` or `standard`.
  run: (inputs) => heat_index_rothfusz({ tdb: inputs.tdb, rh: inputs.rh, round_output: false, limit_inputs: false }),
  inputs: [
    { quantity: q.tdb, value: 30 },
    { quantity: q.rh, value: 50 },
  ],
  // Both quantities declared, because the applicability fallback can answer for
  // neither: `rh` has no bound at all and `tdb`'s is `min`-only (ADR §4.4).
  // `tdb` starts at that minimum, 27 °C, because below it the regression does
  // not hold: at 20 °C and 100 % it answers 15 °C, colder than the air, and
  // Explore would paint bands from it (ADR-0002 decision 77 rule 4).
  axisRanges: [
    { quantity: q.tdb, min: dryBulbTemperatureMin, max: 50 },
    { quantity: q.rh, min: 0, max: 100 },
  ],
  table: [q.stress_category, q.hi],
  // The scanned number is `hi`, cut by the same stress-category bins the
  // kernel classifies `stress_category` with. No Comfort zones: the model has
  // no standard to draw a limit on it.
  scan: { outputs: [{ output: q.hi, bands: q.stress_category }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.rh } }],
} satisfies ModelDeclaration;
