import { at as atFunction, AT_INFO, HEAT_INDEX_ROTHFUSZ_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import { classifierOf, type ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";

const q = quantities;

// The constant is `at`, the model info's name (ADR-0002 decision 30), which is
// also the library function's name: the function is imported as `atFunction`.
export const at = {
  info: AT_INFO,
  // No standard: `AT_INFO.standards` is empty, so the model has no Standard
  // page and is reached through Explore alone.
  // `q` is left to the library, whose default `null` gives the formula without
  // solar load. `round_output: false`: `run` returns the unrounded number and
  // the display rounds, so the scanned surface is continuous. The function
  // takes no `units` and no `limit_inputs`.
  run: (inputs) => atFunction({ tdb: inputs.tdb, rh: inputs.rh, v: inputs.v, round_output: false }),
  // pythermalcomfort's own example call, `at(tdb=25, rh=30, v=0.1)`.
  inputs: [
    { quantity: q.tdb, value: 25 },
    { quantity: q.rh, value: 30 },
    { quantity: q.v, value: 0.1 },
  ],
  // All three declared, because the info bounds none of them. The temperature
  // and humidity frame is the Humidex's and the Discomfort Index's, 15–45 °C
  // by 0–100 %, so the humidity indices read alike; the wind runs to 10 m/s.
  axisRanges: [
    { quantity: q.tdb, min: 15, max: 45 },
    { quantity: q.rh, min: 0, max: 100 },
    { quantity: q.v, min: 0, max: 10 },
  ],
  table: [q.at],
  // The library does not classify `at`, and neither its docs nor
  // pythermalcomfort's name a threshold. The default Edge is 27 °C, where the
  // Heat Index (Rothfusz) classifier, also a Steadman apparent temperature,
  // ends "no risk" (ADR-0002 decision 94, rule 2).
  scan: { outputs: [{ output: q.at, defaultEdge: classifierOf(HEAT_INDEX_ROTHFUSZ_INFO, q.stress_category).edges[0] }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.rh } }],
} satisfies ModelDeclaration;
