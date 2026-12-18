import { wind_chill_temperature, WIND_CHILL_TEMPERATURE_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";
import { toHeldUnit } from "$lib/core/units";

const q = quantities;

// The constant is `windChillTemperature`, camelCase of the model info's name
// (ADR-0002 decision 30).
export const windChillTemperature = {
  info: WIND_CHILL_TEMPERATURE_INFO,
  // No standard: `WIND_CHILL_TEMPERATURE_INFO.standards` is empty, so the model
  // is reached through Explore alone. `v` is held in m/s and reaches the
  // library in the km/h its info gives the key, converted where the library's
  // inputs are built (ADR-0002 decision 104, rule 6). `round_output: false`:
  // the display rounds. The function takes no `units` and no `limit_inputs`.
  run: (inputs) => wind_chill_temperature({ tdb: inputs.tdb, v: inputs.v, round_output: false }),
  // pythermalcomfort's own example call, `wind_chill_temperature(tdb=-5, v=5.5)`,
  // whose 5.5 km/h, the unit the info gives `v`, the Slot holds in m/s.
  inputs: [
    { quantity: q.tdb, value: -5 },
    { quantity: q.v, value: toHeldUnit(q.v, WIND_CHILL_TEMPERATURE_INFO.inputs.v.unit)(5.5) },
  ],
  // The info bounds neither input, so both are declared: the formula's own
  // span, air at or below 10 °C and wind above 4.8 km/h (the library's
  // docstring, after the NWS), down to -50 °C and up to 17 m/s, about the
  // 60 km/h where Environment Canada's chart ends. Over it the wind chill
  // temperature runs from about 10 °C to -78 °C.
  axisRanges: [
    { quantity: q.tdb, min: -50, max: 10 },
    { quantity: q.v, min: 1.5, max: 17 },
  ],
  table: [q.wct],
  // No classified output, so the scan starts on one band below its default
  // Edge (ADR-0002 decision 94, rule 2). -28 is where Environment Canada's
  // "High risk exposure" begins, "any exposed skin can freeze in 10 to 30
  // minutes" (canada.ca/en/services/environment/weather/severeweather/wind-chill-index.html,
  // read 2026-12-18). Neither the library nor pythermalcomfort names a threshold.
  scan: { outputs: [{ output: q.wct, defaultEdge: -28 }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.v } }],
} satisfies ModelDeclaration;
