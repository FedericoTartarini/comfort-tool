import { heat_index_lu, HEAT_INDEX_LU_INFO, HEAT_INDEX_ROTHFUSZ_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import { classifierOf, type ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";

const q = quantities;

export const heatIndexLu = {
  info: HEAT_INDEX_LU_INFO,
  // No standard: `HEAT_INDEX_LU_INFO.standards` is empty, so the model has no
  // Standard page and is reached through Explore alone.
  // `round_output: false`: `run` returns the unrounded number and the display
  // rounds, so the scanned surface is continuous. The function takes no
  // `units` and no `limit_inputs`.
  run: (inputs) => heat_index_lu({ tdb: inputs.tdb, rh: inputs.rh, round_output: false }),
  // pythermalcomfort's own example call, `heat_index_lu(tdb=25, rh=50)`.
  inputs: [
    { quantity: q.tdb, value: 25 },
    { quantity: q.rh, value: 50 },
  ],
  // Both declared, because the info bounds neither. The frame is the
  // Humidex's and the Discomfort Index's, 15–45 °C by 0–100 %, so the humidity
  // indices read alike.
  axisRanges: [
    { quantity: q.tdb, min: 15, max: 45 },
    { quantity: q.rh, min: 0, max: 100 },
  ],
  // `stress_category` is no column: the library always returns none for it
  // (ADR-0002 decision 104, rule 5).
  table: [q.hi],
  // The library does not classify this `hi`, and neither its docs nor
  // pythermalcomfort's name a threshold. Lu and Romps extend Steadman's heat
  // index, which the Rothfusz regression fits, so the default Edge is 27 °C,
  // where the Heat Index (Rothfusz) classifier ends "no risk" (ADR-0002
  // decision 94, rule 2).
  scan: { outputs: [{ output: q.hi, defaultEdge: classifierOf(HEAT_INDEX_ROTHFUSZ_INFO, q.stress_category).edges[0] }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.rh } }],
} satisfies ModelDeclaration;
