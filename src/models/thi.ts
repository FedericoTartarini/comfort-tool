import { DISCOMFORT_INDEX_INFO, thi as thiFunction, THI_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";
import { displayUnitFor } from "$lib/core/units";
import { unitSystem } from "$lib/core/unitSystem";

const q = quantities;

// The constant is `thi`, the model info's name (ADR-0002 decision 30), which is
// also the library function's name: the function is imported as `thiFunction`.
export const thi = {
  info: THI_INFO,
  // No standard: `THI_INFO.standards` is empty, so the model has no Standard
  // page and is reached through Explore alone.
  // `round_output: false`: `run` returns the unrounded number and the display
  // rounds, so the scanned surface is continuous. The function takes no
  // `units` and no `limit_inputs`.
  run: (inputs) => thiFunction({ tdb: inputs.tdb, rh: inputs.rh, round_output: false }),
  // Neither pythermalcomfort's docstring nor jsthermalcomfort's docs give an
  // example call; these are the first case of pythermalcomfort's
  // tests/test_thi.py, `thi(30, 70)`, which gives 81.4.
  inputs: [
    { quantity: q.tdb, value: 30 },
    { quantity: q.rh, value: 70 },
  ],
  // Both declared, because the info bounds neither. The frame is the
  // Discomfort Index's and the Humidex's, 15–45 °C by 0–100 %.
  axisRanges: [
    { quantity: q.tdb, min: 15, max: 45 },
    { quantity: q.rh, min: 0, max: 100 },
  ],
  table: [q.thi],
  // The library does not classify `thi`, and neither its docs nor
  // pythermalcomfort's name a threshold. The THI is the Discomfort Index's
  // formula on the Fahrenheit scale, so the default Edge is where that
  // classifier ends "No discomfort", 21 °C, in °F: 69.8 (ADR-0002 decision 94,
  // rule 2), converted by the app's own °F display unit.
  scan: {
    outputs: [
      {
        output: q.thi,
        defaultEdge: displayUnitFor(q.tdb, unitSystem.ip).fromSi(
          DISCOMFORT_INDEX_INFO.outputs.discomfort_condition.classifier.edges[0],
        ),
      },
    ],
  },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.rh } }],
} satisfies ModelDeclaration;
