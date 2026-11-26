import { heat_index_schoen, HEAT_INDEX_SCHOEN_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";

const q = quantities;

export const heatIndexSchoen = {
  info: HEAT_INDEX_SCHOEN_INFO,
  // No standard: `HEAT_INDEX_SCHOEN_INFO.standards` is empty, so the model has
  // no Standard page and is reached through Explore alone.
  // `round_output: false`: `run` returns the unrounded number and the display
  // rounds, so the scanned surface is continuous rather than quantised to
  // 0.1 °C. The function takes no `limit_inputs`, no `units` and no `wme`.
  run: (inputs) => heat_index_schoen({ tdb: inputs.tdb, rh: inputs.rh, round_output: false }),
  inputs: [
    { quantity: q.tdb, value: 30 },
    { quantity: q.rh, value: 50 },
  ],
  // Both quantities declared, because the model info bounds neither. The frame
  // is Heat Index (Rothfusz)'s, 27 to 50 °C by 0 to 100 %, so the two Heat
  // Index charts read alike.
  axisRanges: [
    { quantity: q.tdb, min: 27, max: 50 },
    { quantity: q.rh, min: 0, max: 100 },
  ],
  table: [q.stress_category, q.hi],
  // The scanned number is `hi`, cut by the stress-category bins the kernel
  // classifies `stress_category` with, the object Heat Index (Rothfusz) uses.
  // No Comfort zones: the model has no standard to draw a limit on it.
  scan: { outputs: [{ output: q.hi, bands: q.stress_category }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.rh } }],
} satisfies ModelDeclaration;
