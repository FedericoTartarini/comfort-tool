import { net as netFunction, NET_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";

const q = quantities;

// The constant is `net`, the model info's name (ADR-0002 decision 30), which is
// also the library function's name: the function is imported as `netFunction`.
export const net = {
  info: NET_INFO,
  // No standard: `NET_INFO.standards` is empty, so the model has no Standard
  // page and is reached through Explore alone.
  // `round_output: false`: `run` returns the unrounded number and the display
  // rounds, so the scanned surface is continuous. The function takes no
  // `units` and no `limit_inputs`.
  run: (inputs) => netFunction({ tdb: inputs.tdb, rh: inputs.rh, v: inputs.v, round_output: false }),
  // pythermalcomfort's own example call, `net(tdb=37, rh=100, v=0.1)`.
  inputs: [
    { quantity: q.tdb, value: 37 },
    { quantity: q.rh, value: 100 },
    { quantity: q.v, value: 0.1 },
  ],
  // All three declared, because the info bounds none of them. The temperature
  // and humidity frame is the Humidex's and the Apparent Temperature's,
  // 15–45 °C by 0–100 %, so the humidity indices read alike; the wind runs to
  // 10 m/s.
  axisRanges: [
    { quantity: q.tdb, min: 15, max: 45 },
    { quantity: q.rh, min: 0, max: 100 },
    { quantity: q.v, min: 0, max: 10 },
  ],
  table: [q.net],
  // The library does not classify `net`, so it starts on one band below its
  // default Edge (ADR-0002 decision 94, rule 2): 23 °C, the upper end of
  // "21-23 = comfortable" in central Europe's thresholds after Blazejczyk 2012,
  // as pythermalcomfort's docstring (`models/net.py:28-30`, commit 48b8be6) and
  // jsthermalcomfort's (`src/models/net.ts:50-52`) give them.
  scan: { outputs: [{ output: q.net, defaultEdge: 23 }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.rh } }],
} satisfies ModelDeclaration;
