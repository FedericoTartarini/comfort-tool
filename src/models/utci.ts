import { utci as utciFunction, UTCI_INFO } from "jsthermalcomfort";
import { chartType } from "$lib/core/chartType";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities } from "$lib/core/quantities";

const q = quantities;

const dryBulbTemperatureBound = UTCI_INFO.inputs.tdb.applicability;
if (dryBulbTemperatureBound.min === undefined || dryBulbTemperatureBound.max === undefined) {
  throw new Error("UTCI_INFO no longer bounds tdb on both sides");
}

// The constant is `utci`, camelCase of the model info's name (ADR-0002
// decision 30), which is also the library function's name: the function is
// imported as `utciFunction`.
export const utci = {
  info: UTCI_INFO,
  // No standard: `UTCI_INFO.standards` is empty, so the model has no Standard
  // page and is reached through Explore alone, under "Other".
  // `round_output: false`: `run` returns the unrounded number and the display
  // rounds, so the scanned surface is continuous rather than quantised to
  // 0.1 °C. `limit_inputs: false`: the app gates entered values itself and
  // reads the rows the run breaks off `warnings`. No `units`: the library's
  // default is SI.
  run: (inputs) =>
    utciFunction({ tdb: inputs.tdb, tr: inputs.tr, v: inputs.v, rh: inputs.rh, limit_inputs: false, round_output: false }),
  // pythermalcomfort's own example call, `utci(tdb=25, tr=25, v=1.0, rh=50)`.
  inputs: [
    { quantity: q.tdb, value: 25 },
    { quantity: q.tr, value: 25 },
    { quantity: q.v, value: 1 },
    { quantity: q.rh, value: 50 },
  ],
  // `tdb`, `v` and `rh` are drawn over their rows in `UTCI_INFO`, the
  // fallback (ADR-0002 decision 5). `tr` has no row, its bound being the
  // derived `tr - tdb`, and `operative_tmp`, the `tdb` axis under operative
  // entry, is a quantity the model info does not name: both are drawn over
  // `tdb`'s row.
  axisRanges: [
    { quantity: q.tr, min: dryBulbTemperatureBound.min, max: dryBulbTemperatureBound.max },
    { quantity: q.operative_tmp, min: dryBulbTemperatureBound.min, max: dryBulbTemperatureBound.max },
  ],
  table: [q.stress_category, q.utci],
  // The scanned number is `utci`, cut by the same stress-category bins the
  // library classifies `stress_category` with. No Comfort zones: the model
  // has no standard to draw a limit on it.
  scan: { output: q.utci, bands: q.stress_category },
  charts: [{ type: chartType.dynamic, axes: { x: q.tdb, y: q.v } }],
} satisfies ModelDeclaration;
