/**
 * A declaration made for the tests: a scan that names its numeric output and
 * a default Edge, no classified output (ADR-0002 decision 94, rule 2), as
 * PHS does. It borrows Heat Index (Rothfusz)'s model info for its inputs, and
 * its `run` is a stub, not the library's: the Heat Index is the dry-bulb
 * temperature plus a tenth of the relative humidity, a plane a test can read
 * Edges off exactly, 35 °C at the defaults and the default Edge there too.
 * Registered nowhere.
 */
import { HEAT_INDEX_ROTHFUSZ_INFO } from "jsthermalcomfort";
import { chartType } from "./chartType";
import type { ModelDeclaration } from "./modelDeclaration";
import { quantities } from "./quantities";

const q = quantities;

export const scanWithoutClassifierTestModel = {
  info: HEAT_INDEX_ROTHFUSZ_INFO,
  run: (inputs) => {
    const outputs = { hi: inputs.tdb + inputs.rh / 10, warnings: [] };
    return outputs;
  },
  inputs: [
    { quantity: q.tdb, value: 30 },
    { quantity: q.rh, value: 50 },
  ],
  axisRanges: [
    { quantity: q.tdb, min: 27, max: 50 },
    { quantity: q.rh, min: 0, max: 100 },
  ],
  table: [q.hi],
  scan: { outputs: [{ output: q.hi, defaultEdge: 35 }] },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.rh } }],
} satisfies ModelDeclaration;
