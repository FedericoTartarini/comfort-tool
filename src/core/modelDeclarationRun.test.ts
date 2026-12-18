/**
 * What every registered declaration's `run` returns, in the two ways the
 * compiler cannot see: the bands a model's scan declares have to cut its
 * output into the category the run itself returned (ADR-0002 decision 27), and
 * the table's first number column has to come back unrounded (decisions 35
 * and 38), wherever the library function takes a rounding switch. How it calls its library function is the sibling
 * `modelDeclarationCall.test.ts`'s.
 *
 * What a declaration says about itself — its library name, its standard, the
 * axis range a chart reads off it — is the sibling `modelDeclaration.test.ts`'s.
 */
import { describe, expect, it } from "vitest";
import { classifyFromBins, DISCOMFORT_INDEX_INFO, pmv_ppd_iso, type ClassifierBins } from "jsthermalcomfort";
import { registeredModels } from "$lib/models";
import { phs } from "$lib/models/phs";
import { pmvPpdIso } from "$lib/models/pmvPpdIso";
import { chartType } from "./chartType";
import {
  adaptiveChartOf,
  classifierOf,
  dynamicChartOf,
  requireAxisRange,
  type ChartAxes,
  type LibraryInputs,
  type ModelDeclaration,
  type Range,
  type ScanOutput,
  type ScanOutputWithoutClassifier,
} from "./modelDeclaration";
import { outputValue, runOn } from "./modelRun";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities, type Quantity } from "./quantities";
import { defaultSlot, withEnteredValues, type Slot } from "./slot";

/**
 * The ISO declaration scanning nothing, its one chart the adaptive chart, as
 * Adaptive's is: the model names no output and no bands, so only the table
 * says which number `run` must return unrounded.
 */
const isoWithAdaptiveChart = {
  ...pmvPpdIso,
  scan: undefined,
  charts: [{ type: chartType.adaptive, axes: { x: quantities.tdb, y: quantities.v }, comfortZones: [] }],
} satisfies ModelDeclaration;

/** The axes of `model`'s chart that has some: its dynamic chart's, else its adaptive chart's. */
function chartAxesOf(model: ModelDeclaration): ChartAxes | undefined {
  return (dynamicChartOf(model) ?? adaptiveChartOf(model))?.axes;
}

/**
 * The chart's x axis, as both of the tests below walk it: the model's own
 * declared defaults, the range the axis is drawn over, the slot at a position
 * along it, and the run's value for a quantity there.
 */
function alongTheXAxis(model: ModelDeclaration, axes: ChartAxes) {
  const defaults = defaultSlot(model);
  const axis = axes.x;
  const at = (position: number) => withEnteredValues(defaults, new Map([[axis, position]]));
  return {
    defaults,
    range: requireAxisRange(model, axis),
    at,
    valueAt: (position: number, quantity: Quantity) => {
      return outputValue(runOn(at(position), model, DEFAULT_ATMOSPHERIC_PRESSURE), quantity);
    },
  };
}

/** The narrowest bracket on `range` whose output straddles `edge`; nothing when it never does. */
function bracketAcross(outputAt: (position: number) => number, range: Range, edge: number): [number, number] | undefined {
  const rising = outputAt(range.max) > outputAt(range.min);
  const past = (position: number) => (rising ? outputAt(position) >= edge : outputAt(position) <= edge);
  if (past(range.min) || !past(range.max)) {
    return undefined;
  }
  let low = range.min;
  let high = range.max;
  // 40 halvings of any axis this app draws leave the pair within ~1e-11 of the
  // crossing: close enough that only bands that are not the kernel's can put
  // the two ends in different categories.
  for (let step = 0; step < 40; step++) {
    const middle = (low + high) / 2;
    if (past(middle)) {
      high = middle;
    } else {
      low = middle;
    }
  }
  return [low, high];
}

/**
 * The declaration's defaults, and inputs either side of every Edge of a
 * scanned output's bands the dynamic chart's x axis can reach. Bands that are not the kernel's own disagree at both: at
 * the defaults when they are the wrong bins altogether, and within a hair of
 * an Edge when only one cut is misplaced, which is why the rest of the probes
 * go there.
 */
function driftProbes(model: ModelDeclaration, axes: ChartAxes, scanned: ScanOutput, classifier: ClassifierBins): Slot[] {
  const { defaults, range, at, valueAt } = alongTheXAxis(model, axes);
  const outputAt = (position: number) => Number(valueAt(position, scanned.output));

  const probes = [defaults];
  for (const edge of classifier.edges) {
    const bracket = bracketAcross(outputAt, range, edge);
    if (bracket) {
      probes.push(at(bracket[0]), at(bracket[1]));
    }
  }
  return probes;
}

/**
 * Whether `model`'s library function takes a rounding switch. A function
 * without one rounds its output itself, as pythermalcomfort's does, and the
 * app follows the library: its output comes back rounded, and its Explore
 * scan runs on the rounded value (the user's ruling of 2026-11-24 on ticket
 * 07 of round 2's remaining items).
 */
function takesRoundingSwitch(model: ModelDeclaration): boolean {
  return model.info.inputs.round_output !== undefined;
}

/**
 * The coarsest rounding step the library applies to an output it rounds:
 * every rounded output is rounded to 1 or 2 decimals (see
 * {@link ROUNDED_GRID_PER_UNIT}).
 */
const COARSEST_ROUNDING_STEP = 0.1;

/**
 * Asserts that each scanned output's bands cut the run's output where the
 * run itself does, at every probe. A function with no rounding switch
 * classifies its unrounded output and returns the rounded one, so for it a
 * probe within one rounding step of an Edge may fall in the band either side.
 */
function expectBandsToBinAsRunDoes(model: ModelDeclaration): void {
  const chart = dynamicChartOf(model);
  if (!chart) return;
  // A model that scans nothing, or an output the library does not classify, declares no bands to check.
  for (const scanned of model.scan?.outputs ?? []) {
    if (!scanned.bands) continue;
    const classifier = classifierOf(model.info, scanned.bands);
    const probes = driftProbes(model, chart.axes, scanned, classifier);
    // A model whose Edges the axis cannot reach would pass vacuously.
    expect(probes.length, `${model.info.label} ${scanned.output.label}`).toBeGreaterThan(1);
    for (const slot of probes) {
      const outputs = runOn(slot, model, DEFAULT_ATMOSPHERIC_PRESSURE);
      const value = outputValue(outputs, scanned.output);
      expect(typeof value, `${model.info.label} ${scanned.output.label}`).toBe("number");
      const nearAnEdge = classifier.edges.some((edge) => Math.abs(Number(value) - edge) <= COARSEST_ROUNDING_STEP);
      if (!takesRoundingSwitch(model) && nearAnEdge) continue;
      expect(classifyFromBins(Number(value), classifier), `${model.info.label} at ${scanned.output.label} ${String(value)}`).toBe(
        outputValue(outputs, scanned.bands),
      );
    }
  }
}

describe("the scan's declared bands", () => {
  it("bin each scanned output into the category the run itself returned, for every registered model", () => {
    for (const model of registeredModels) {
      expectBandsToBinAsRunDoes(model);
    }
  });

  it("are not looked for on a model that scans nothing", () => {
    const neverRun = {
      ...isoWithAdaptiveChart,
      run: () => {
        throw new Error("a chart with no bands was probed");
      },
    } satisfies ModelDeclaration;
    expect(() => expectBandsToBinAsRunDoes(neverRun)).not.toThrow();
  });
});

/** Positions sampled along each of the dynamic chart's axes, endpoints included, for {@link expectDefaultEdgesOnTheChart}. */
const SAMPLES_PER_AXIS = 11;

/**
 * Asserts that each default Edge `model`'s scan declares lies strictly inside
 * its output's range over the dynamic chart's declared axes, every other
 * input at the model's default Slot (ADR-0002 decision 94, rule 2), sampled on
 * a grid of both axes: the one default band then paints part of the chart and
 * leaves part of it, and its Edge is drawn.
 */
function expectDefaultEdgesOnTheChart(model: ModelDeclaration): void {
  const outputs: readonly ScanOutput[] = model.scan?.outputs ?? [];
  const withoutClassifier = outputs.filter((scanned): scanned is ScanOutputWithoutClassifier => scanned.defaultEdge !== undefined);
  if (withoutClassifier.length === 0) return;
  const chart = dynamicChartOf(model);
  if (!chart) {
    throw new Error(`${model.info.label} declares a default Edge and no dynamic chart to paint it on`);
  }
  const defaults = defaultSlot(model);
  const along = (range: Range) =>
    Array.from({ length: SAMPLES_PER_AXIS }, (_, step) => range.min + ((range.max - range.min) * step) / (SAMPLES_PER_AXIS - 1));
  const runs = along(requireAxisRange(model, chart.axes.x)).flatMap((x) =>
    along(requireAxisRange(model, chart.axes.y)).map((y) =>
      runOn(withEnteredValues(defaults, new Map([[chart.axes.x, x], [chart.axes.y, y]])), model, DEFAULT_ATMOSPHERIC_PRESSURE),
    ),
  );
  for (const scanned of withoutClassifier) {
    const values = runs.map((outputs) => Number(outputValue(outputs, scanned.output))).filter(Number.isFinite);
    const [min, max] = [Math.min(...values), Math.max(...values)];
    const { defaultEdge } = scanned;
    const name = `${model.info.label}'s default Edge ${defaultEdge} for ${scanned.output.label}, over ${min} to ${max}`;
    expect(min < defaultEdge && defaultEdge < max, name).toBe(true);
  }
}

describe("the scan's default Edges", () => {
  it("lie inside their output's range over the model's declared axes at its default Slot, for every registered model", () => {
    const declared = registeredModels.flatMap((model) => model.scan?.outputs ?? []).filter((scanned) => scanned.defaultEdge !== undefined);
    expect(declared.length).toBeGreaterThan(0);
    for (const model of registeredModels) {
      expectDefaultEdgesOnTheChart(model);
    }
  });

  it("fail the check for an Edge the chart does not reach", () => {
    const offTheChart = {
      ...phs,
      info: { ...phs.info, label: "PHS at 100 °C" },
      scan: { outputs: [{ output: quantities.t_re, defaultEdge: 100 }] },
    } satisfies ModelDeclaration;
    expect(() => expectDefaultEdgesOnTheChart(offTheChart)).toThrow("PHS at 100 °C");
  });
});

/**
 * The grid a rounded output lands on, as the multiplier that makes it
 * integral. Nothing in the library rounds finer than 2 decimals — `pmv` under
 * `round_output` and the switchless `ce`, `pet` and `clo_tout` round to 2,
 * everything else to 1 — so 0.01 catches every rounding the library applies,
 * and an unrounded output lands on it only by accident. Checked against the
 * library on 2026-09-22; a coarser grid would let a 2-decimal kernel through.
 */
const ROUNDED_GRID_PER_UNIT = 100;

/** Positions sampled along the axis, endpoints included. Enough of them that no unrounded output lands on the grid at every one. */
const SAMPLES_ALONG_THE_AXIS = 25;

/**
 * The first column of `model`'s table whose output is a number: a classified
 * output's category leads the table (ADR-0002 decision 85, rule 1), and a
 * label or a flag has no decimals to round.
 */
function firstNumberColumn(model: ModelDeclaration): Quantity | undefined {
  return model.table.find((column) => column.kind !== "label" && column.kind !== "flag");
}

/**
 * How many of `quantity`'s values, sampled along the x axis `axes` has
 * ({@link chartAxesOf}), carry more decimals than any rounding the library
 * applies would leave. The table's first number column by default
 * ({@link firstNumberColumn}), because every model declares one, whatever its
 * chart scans or draws, and what the table shows is what must be unrounded
 * (ADR-0002 decision 38); each output the scan lists beside it, which every
 * scanned chart draws its regions from (decision 61). A count over the whole sample rather
 * than an assertion per value: an unrounded kernel still returns a value on
 * the grid now and then, and one such value says nothing.
 */
function unroundedSampleCount(
  model: ModelDeclaration,
  axes: ChartAxes,
  quantity: Quantity | undefined = firstNumberColumn(model),
): number {
  const { range, valueAt } = alongTheXAxis(model, axes);
  if (!quantity) {
    throw new Error(`${model.info.label} declares no number column in its table`);
  }
  // A kernel out of its domain returns NaN, which is off no grid and on every
  // one; left to the comparison below it would read as rounding. Heat Index
  // returns NaN below 27 °C unless the call turns `limit_inputs` off, so the
  // next model would fail this test with the wrong reason printed. A column
  // that is a label or a flag has no decimals to check.
  const finite = (position: number) => {
    const value = valueAt(position, quantity);
    if (typeof value !== "number" || !Number.isFinite(value)) {
      throw new Error(`${model.info.label} returns ${String(value)} for ${quantity.label} at ${axes.x.label} ${position}`);
    }
    return value;
  };
  const positions = Array.from(
    { length: SAMPLES_ALONG_THE_AXIS },
    (_, step) => range.min + ((range.max - range.min) * step) / (SAMPLES_ALONG_THE_AXIS - 1),
  );
  return positions.filter((position) => {
    const scaled = finite(position) * ROUNDED_GRID_PER_UNIT;
    // A double carries ~1e-12 of resolution at the magnitudes these outputs
    // scale to, so a gap this much wider than that is the output's own
    // decimals and not the error of the multiplication.
    return Math.abs(scaled - Math.round(scaled)) > 1e-6;
  }).length;
}

/**
 * The ISO declaration with its rounding switch under the test's control. The
 * call is written out rather than wrapped, because rounding cannot be added to
 * `run`'s outputs after the fact; only the switch differs between the two halves
 * of the proof below.
 */
function isoRounding(round_output: boolean) {
  return {
    ...pmvPpdIso,
    run: (inputs: LibraryInputs) =>
      pmv_ppd_iso({
        tdb: inputs.tdb,
        tr: inputs.tr,
        vr: inputs.vr,
        rh: inputs.rh,
        met: inputs.met,
        clo: inputs.clo,
        limit_inputs: false,
        round_output,
      }),
  } satisfies ModelDeclaration;
}

describe("run's numbers", () => {
  it("come back unrounded in the table's number columns and the scan's outputs, for every registered model whose function takes a rounding switch", () => {
    for (const model of registeredModels.filter(takesRoundingSwitch)) {
      const axes = chartAxesOf(model);
      if (!axes) continue;
      // The rounding switch is written by hand in each declaration's call,
      // under whatever name the library function gives it, so nothing but this
      // stops the next author from leaving it on (ADR-0002 decisions 18 and
      // 35). What it costs is silent: within half a rounding step of an Edge
      // the chart's band and the table's category disagree, and the dynamic
      // chart's surface becomes a staircase. The one switch rounds every
      // column, so the columns are counted together: PHS's first number
      // column, an exposure limit, is whole minutes unrounded, the step its
      // kernel counts time in (`jsthermalcomfort` `lib/esm/models/phs.js`).
      // A column the info says may hold text, as IREQ's duration limited
      // exposures, is left out: its text has no decimals.
      const numberColumns = model.table.filter(
        (column) => column.kind !== "label" && column.kind !== "flag" && model.info.outputs[column.key]?.kind === "numeric",
      );
      const unrounded = numberColumns.reduce((count, column) => count + unroundedSampleCount(model, axes, column), 0);
      expect(unrounded, `${model.info.label} number columns`).toBeGreaterThan(0);
      for (const { output } of model.scan?.outputs ?? []) {
        expect(unroundedSampleCount(model, axes, output), `${model.info.label} scan output ${output.label}`).toBeGreaterThan(0);
      }
    }
  });

  it("are exempt only where the model info names no rounding switch, as the Discomfort Index's does not", () => {
    expect(takesRoundingSwitch(pmvPpdIso)).toBe(true);
    expect(takesRoundingSwitch({ ...pmvPpdIso, info: DISCOMFORT_INDEX_INFO })).toBe(false);
  });

  it("are asserted by a test a rounding kernel fails", () => {
    // `round_output: true` in the real ISO declaration would fail the registry
    // test above, as `isoRounding(true)`'s zero count shows here. The drift
    // test would fail with it too, but only because ISO's Edges sit on the
    // 0.01 grid `round_output` rounds to; on Heat Index it stays green
    // (ADR-0002 decision 35). `driftProbes` bisects on whatever `run` returns,
    // so a rounded output can simply move the bracket onto a rounding step
    // where both ends agree.
    const chart = dynamicChartOf(pmvPpdIso);
    if (!chart) throw new Error("PMV (ISO 7730) declares a dynamic chart");
    expect(unroundedSampleCount(isoRounding(true), chart.axes)).toBe(0);
    expect(unroundedSampleCount(isoRounding(false), chart.axes)).toBeGreaterThan(0);
  });

  it("are asserted for a model whose chart is adaptive, which scans no output", () => {
    const axes = chartAxesOf(isoWithAdaptiveChart);
    if (!axes) throw new Error("the fixture declares an adaptive chart");
    expect(unroundedSampleCount(isoWithAdaptiveChart, axes)).toBeGreaterThan(0);
  });
});
