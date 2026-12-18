import { esi as esiFunction, ESI_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";

const q = quantities;

// The constant is `esi`, the model info's name (ADR-0002 decision 30), which is
// also the library function's name: the function is imported as `esiFunction`.
export const esi = {
  info: ESI_INFO,
  // No standard: `ESI_INFO.standards` is empty, so the model has no Standard
  // page and is reached through Explore alone.
  // `round_output: false`: `run` returns the unrounded number and the display
  // rounds, so the scanned surface is continuous. The function takes no
  // `units` and no `limit_inputs`.
  run: (inputs) =>
    esiFunction({
      tdb: inputs.tdb,
      rh: inputs.rh,
      sol_radiation_global: inputs.sol_radiation_global,
      round_output: false,
    }),
  // pythermalcomfort's own example call,
  // `esi(tdb=30.2, rh=42.2, sol_radiation_global=766)`.
  inputs: [
    { quantity: q.tdb, value: 30.2 },
    { quantity: q.rh, value: 42.2 },
    { quantity: q.sol_radiation_global, value: 766 },
  ],
  // All three declared, because the info bounds none of them. The temperature
  // and humidity frame is the Humidex's and the Apparent Temperature's,
  // 15–45 °C by 0–100 %; the global solar radiation runs from night to a
  // clear midday sun, 0–1200 W/m².
  axisRanges: [
    { quantity: q.tdb, min: 15, max: 45 },
    { quantity: q.rh, min: 0, max: 100 },
    { quantity: q.sol_radiation_global, min: 0, max: 1200 },
  ],
  table: [q.esi],
  // The library does not classify `esi`, so it starts on one band below its
  // default Edge (ADR-0002 decision 94, rule 2). 26.2 is a placeholder chosen
  // in this file, the example call's output in pythermalcomfort's docstring:
  // no standard or pythermalcomfort source names a threshold.
  scan: { outputs: [{ output: q.esi, defaultEdge: 26.2 }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.rh } }],
} satisfies ModelDeclaration;
