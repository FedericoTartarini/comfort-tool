import { solar_gain, SOLAR_GAIN_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ChoiceOption, ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";
import { copy } from "$lib/text/copy";

const q = quantities;

// The library's default, sitting, which is also pythermalcomfort's example
// call's. Its values are the info's `allowed` list.
const posture: ChoiceOption<(typeof SOLAR_GAIN_INFO.inputs.posture.allowed)[number]> = {
  kind: "choice",
  key: "posture",
  label: copy.posture,
  default: SOLAR_GAIN_INFO.inputs.posture.default,
};

export const solarGain = {
  info: SOLAR_GAIN_INFO,
  // Standard: ASHRAE 55:2023, the one `SOLAR_GAIN_INFO.standards` lists
  // (Normative Appendix C). `asw` is entered although the library defaults
  // it, as the solar gain Input calculator asks it (ADR-0002 decision 104,
  // rule 4); `floor_reflectance` is left to the library's 0.6, the standard's
  // fixed value. `round_output: false`: `run` returns the unrounded numbers
  // and the display rounds. The function takes no `limit_inputs` and no
  // `units`.
  run: (inputs, options) =>
    solar_gain({
      sol_altitude: inputs.sol_altitude,
      sharp: inputs.sharp,
      sol_radiation_dir: inputs.sol_radiation_dir,
      sol_transmittance: inputs.sol_transmittance,
      f_svv: inputs.f_svv,
      f_bes: inputs.f_bes,
      asw: inputs.asw,
      posture: options(posture),
      round_output: false,
    }),
  // pythermalcomfort's own example call, `solar_gain(sol_altitude=0,
  // sharp=120, sol_radiation_dir=800, sol_transmittance=0.5, f_svv=0.5,
  // f_bes=0.5, asw=0.7, posture="sitting")`.
  inputs: [
    { quantity: q.sol_altitude, value: 0 },
    { quantity: q.sharp, value: 120 },
    { quantity: q.sol_radiation_dir, value: 800 },
    { quantity: q.sol_transmittance, value: 0.5 },
    { quantity: q.f_svv, value: 0.5 },
    { quantity: q.f_bes, value: 0.5 },
    { quantity: q.asw, value: 0.7 },
    { option: posture },
  ],
  // Every range declared. The angles, the direct beam and the absorptivity
  // are the info's rows (ASHRAE 55 Table C-2's); the three fractions, which
  // the info gives no row, run 0 to 1, the range the library's docstring
  // states for each.
  axisRanges: [
    { quantity: q.sol_altitude, min: 0, max: 90 },
    { quantity: q.sharp, min: 0, max: 180 },
    { quantity: q.sol_radiation_dir, min: 200, max: 1000 },
    { quantity: q.sol_transmittance, min: 0, max: 1 },
    { quantity: q.f_svv, min: 0, max: 1 },
    { quantity: q.f_bes, min: 0, max: 1 },
    { quantity: q.asw, min: 0.2, max: 0.9 },
  ],
  // Every output, in the info's order (ADR-0002 decision 104, rule 5).
  table: [q.erf, q.delta_mrt],
  // `erf` is unclassified, so it starts on one band below its default Edge
  // (ADR-0002 decision 94, rule 2). 43.3 W/m² is a placeholder chosen in this
  // file, the example call's output in pythermalcomfort's docstring: no
  // standard or pythermalcomfort source names a threshold, ASHRAE 55's
  // Appendix C included. The model declares no Comfort zone, so the Standard
  // page has no Chart card (decision 93, rule 9). The chart is the sun's
  // position: SHARP across, the solar altitude up.
  scan: { outputs: [{ output: q.erf, defaultEdge: 43.3 }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.sharp, y: q.sol_altitude } }],
} satisfies ModelDeclaration;
