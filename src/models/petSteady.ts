import { pet_steady, PET_STEADY_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ChoiceOption, ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";
import { copy } from "$lib/text/copy";

const q = quantities;

// The library's `position` and `sex`, their values the info's `allowed` lists
// and their defaults the info's, sitting and male.
const position: ChoiceOption<(typeof PET_STEADY_INFO.inputs.position.allowed)[number]> = {
  kind: "choice",
  key: "position",
  label: copy.posture,
  default: PET_STEADY_INFO.inputs.position.default,
};
const sex: ChoiceOption<(typeof PET_STEADY_INFO.inputs.sex.allowed)[number]> = {
  kind: "choice",
  key: "sex",
  label: copy.sex,
  default: PET_STEADY_INFO.inputs.sex.default,
};

// The constant is `petSteady`, camelCase of the model info's name (ADR-0002
// decision 30).
export const petSteady = {
  info: PET_STEADY_INFO,
  // No standard: `PET_STEADY_INFO.standards` is empty, so the model is reached
  // through Explore alone. `position` and `sex` are the Slot's; `p_atm` is the
  // session's atmospheric pressure (ADR-0002 decision 49), handed over in the
  // hPa the info gives it. `age`, `weight`, `height` and `wme` are left to the
  // library's defaults. The function takes neither `round_output` nor
  // `limit_inputs`: it rounds `pet` to 2 decimals with no switch, so the scan
  // steps at that rounding (decision 104, rule 9).
  run: (inputs, options) =>
    pet_steady({
      tdb: inputs.tdb,
      tr: inputs.tr,
      v: inputs.v,
      rh: inputs.rh,
      met: inputs.met,
      clo: inputs.clo,
      p_atm: inputs.p_atm,
      position: options(position),
      sex: options(sex),
    }),
  // pythermalcomfort's own example call, `pet_steady(tdb=25, tr=25, v=0.1,
  // rh=50, met=1.2, clo=0.5)`.
  inputs: [
    { quantity: q.tdb, value: 25 },
    { quantity: q.tr, value: 25 },
    { quantity: q.v, value: 0.1 },
    { quantity: q.rh, value: 50 },
    { quantity: q.met, value: 1.2 },
    { quantity: q.clo, value: 0.5 },
    { option: position },
    { option: sex },
  ],
  // The info bounds no input, so every axis is declared, chosen in this file
  // for an outdoor index: temperatures from -10 to 50 °C, over which PET at
  // the other defaults runs from about 4 °C to 45 °C, the span of the PET
  // scale below; the relative humidity 0 to 100 %. `clo` starts at 0.1, since
  // the library throws "float division by zero" at 0 clo.
  axisRanges: [
    { quantity: q.tdb, min: -10, max: 50 },
    { quantity: q.operative_tmp, min: -10, max: 50 },
    { quantity: q.tr, min: -10, max: 50 },
    { quantity: q.v, min: 0, max: 5 },
    { quantity: q.rh, min: 0, max: 100 },
    { quantity: q.met, min: 0.8, max: 4 },
    { quantity: q.clo, min: 0.1, max: 2 },
  ],
  table: [q.pet],
  // PET has no Classifier, so it starts on one band below its default Edge
  // (ADR-0002 decision 94, rule 2). Neither a standard nor pythermalcomfort's
  // documentation names a PET threshold; 23 °C is chosen in this file, the
  // upper end of "comfortable, no thermal stress" (18–23 °C) on the PET scale
  // of Matzarakis, Mayer and Iziomon (1999), Int J Biometeorol 43:76–84.
  scan: { outputs: [{ output: q.pet, defaultEdge: 23 }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.rh } }],
} satisfies ModelDeclaration;
