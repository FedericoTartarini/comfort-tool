import { wci as wciFunction, WCI_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";

const q = quantities;

// The constant is `wci`, the model info's name (ADR-0002 decision 30), which is
// also the library function's name: the function is imported as `wciFunction`.
export const wci = {
  info: WCI_INFO,
  // No standard: `WCI_INFO.standards` is empty, so the model is reached through
  // Explore alone. `v` is in m/s, as the info gives it. `round_output: false`:
  // the display rounds. The function takes no `units` and no `limit_inputs`.
  run: (inputs) => wciFunction({ tdb: inputs.tdb, v: inputs.v, round_output: false }),
  // pythermalcomfort's own example call, `wci(tdb=-5, v=5.5)`.
  inputs: [
    { quantity: q.tdb, value: -5 },
    { quantity: q.v, value: 5.5 },
  ],
  // The info bounds neither input, so both are declared. The air temperature
  // spans Wind Chill Temperature's -50 to 10 °C; the wind runs from calm to
  // 22 m/s, about the 80 km/h below which the library's docstring (after the
  // ASHRAE 2017 Handbook) says the index holds. Over it the index runs from
  // about 280 to 3400 W/m².
  axisRanges: [
    { quantity: q.tdb, min: -50, max: 10 },
    { quantity: q.v, min: 0, max: 22 },
  ],
  table: [q.wci],
  // No classified output, so the scan starts on one band below its default
  // Edge (ADR-0002 decision 94, rule 2). 1628 W/m² is where "Little danger
  // (WCI < 1400)" ends in the ASHRAE Handbook Fundamentals 2017 (IP), ch. 9,
  // Table 13 (handbook.ashrae.org/Handbooks/F17/IP/f17_ch09/f17_ch09_ip.aspx):
  // 1400 kcal/(h·m²) times the library's inline kcal-to-W factor 1.163
  // (jsthermalcomfort `src/models/wci.ts:83-84`, not exported). Neither the
  // library nor pythermalcomfort names a threshold.
  scan: { outputs: [{ output: q.wci, defaultEdge: 1628 }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.v } }],
} satisfies ModelDeclaration;
