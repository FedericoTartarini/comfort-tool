import { discomfort_index, DISCOMFORT_INDEX_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";

const q = quantities;

export const discomfortIndex = {
  info: DISCOMFORT_INDEX_INFO,
  // No standard: `DISCOMFORT_INDEX_INFO.standards` is empty, so the model has
  // no Standard page and is reached through Explore alone.
  // The function takes `tdb` and `rh` alone: no `units`, `round_output` or
  // `limit_inputs`. It rounds `di` to 0.1 °C itself, so the scanned surface
  // steps by that much.
  run: (inputs) => discomfort_index({ tdb: inputs.tdb, rh: inputs.rh }),
  // The Heat Index models' starting values.
  inputs: [
    { quantity: q.tdb, value: 30 },
    { quantity: q.rh, value: 50 },
  ],
  // Both declared, because the info bounds neither input (ADR §4.4). Over
  // 15–45 °C and 0–100 % the index runs from below 21 °C to past 32 °C, so all
  // six conditions are painted.
  axisRanges: [
    { quantity: q.tdb, min: 15, max: 45 },
    { quantity: q.rh, min: 0, max: 100 },
  ],
  table: [q.discomfort_condition, q.di],
  // The scanned number is `di`, cut by the six bins the library classifies
  // `discomfort_condition` with. No Comfort zones: the model has no standard
  // to draw a limit on it.
  scan: { outputs: [{ output: q.di, bands: q.discomfort_condition }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.rh } }],
} satisfies ModelDeclaration;
