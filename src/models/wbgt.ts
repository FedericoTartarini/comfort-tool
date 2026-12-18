import { wbgt as wbgtFunction, WBGT_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ModelDeclaration, SwitchOption } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";

const q = quantities;

// The library's `with_solar_load`, off by default as the info's is: on, the
// outdoor formula weighs the air temperature in (ISO 7243:2017 Formula 2).
const solarLoad: SwitchOption = {
  kind: "switch",
  key: "with_solar_load",
  label: "Globe exposed to direct solar radiation",
  default: WBGT_INFO.inputs.with_solar_load.default,
};

// The constant is `wbgt`, camelCase of the model info's name (ADR-0002
// decision 30), which is also the library function's name: the function is
// imported as `wbgtFunction`.
export const wbgt = {
  info: WBGT_INFO,
  // Standard: ISO 7243:2017, the one `WBGT_INFO.standards` lists. `tdb` is
  // entered and passed whether the solar load is on or off, though the
  // library defaults it and reads it only with the solar load on (ADR-0002
  // decision 104, rule 4). `round_output: false`: `run` returns the unrounded
  // number and the display rounds. The function takes no `limit_inputs` and
  // no `units`.
  run: (inputs, options) =>
    wbgtFunction({
      twb: inputs.twb,
      tg: inputs.tg,
      tdb: inputs.tdb,
      with_solar_load: options(solarLoad),
      round_output: false,
    }),
  // pythermalcomfort's own example call, `wbgt(twb=25, tg=32)`. It gives no
  // `tdb`; 20 °C is the docstring's second example call's,
  // `wbgt(twb=25, tg=32, tdb=20, with_solar_load=True)`.
  inputs: [
    { quantity: q.twb, value: 25 },
    { quantity: q.tg, value: 32 },
    { quantity: q.tdb, value: 20 },
    { option: solarLoad },
  ],
  // The info bounds no input, so every axis is chosen in this file, around the
  // example call: natural wet-bulb 10 to 40 °C, globe 10 to 70 °C, air 10 to
  // 50 °C. Over them WBGT runs from 10 °C to 49 °C with the solar load off.
  axisRanges: [
    { quantity: q.twb, min: 10, max: 40 },
    { quantity: q.tg, min: 10, max: 70 },
    { quantity: q.tdb, min: 10, max: 50 },
  ],
  table: [q.wbgt],
  // WBGT has no Classifier, so it starts on one band below its default Edge
  // (ADR-0002 decision 94, rule 2). 28 °C is ISO 7243:2017's reference value
  // (Annex A, Table A.1) for an acclimatised person at metabolic rate class 2
  // (300 W); the reference values per class 0-4 are 33/30/28/26/25 °C. The
  // class is chosen in this file because the chart has no metabolic rate. ISO
  // 7243 draws no Comfort zone, so the Standard page has no Chart card
  // (decision 93, rule 9).
  scan: { outputs: [{ output: q.wbgt, defaultEdge: 28 }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.twb, y: q.tg } }],
} satisfies ModelDeclaration;
