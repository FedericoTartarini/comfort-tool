/**
 * Criterion 3d (ADR-0002 decision 96, rule 6), read off the registry: on every
 * registered model's scanned charts, every vertex of a traced Comfort zone or
 * Band that lies on a grid line has a run one bisection step to one side that
 * is a member and a run one step to the other side that is not. Each chart is
 * drawn of the model's default slot, its Comfort zones as the Standard page
 * asks for them and each output's default Band list as Explore paints it.
 */
import { describe, expect, it } from "vitest";
import { rangeRowsOf } from "$lib/core/applicability";
import type { BandList } from "$lib/core/bands";
import { dynamicChartOf, psychrometricChartOf, scanOutputsOf, type ModelDeclaration } from "$lib/core/modelDeclaration";
import { outputNumber } from "$lib/core/modelRun";
import type { Quantity } from "$lib/core/quantities";
import { defaultSlot } from "$lib/core/slot";
import { defaultBandListOf } from "$lib/core/writtenSession";
import { registeredModels } from "$lib/models";
import type { ChartRequest } from "./chartRequest";
import type { ChartSpec, PathTrace } from "./chartSpec";
import { bandFillsOf, edgeLinesOf, isBetween, runAtDisplayed, unflippedVertices, zoneFillsOf, zoneLinesOf } from "./chartTestPaths";
import { chartRequestFor } from "./chartTestRequests";
import { dynamicScanFrameFor, dynamicSpec } from "./dynamicChart";
import { psychrometricScanFrameFor, psychrometricSpec } from "./psychrometricChart";
import { comfortZonesOf, type ScanFrame } from "./scan";

/** A scanned chart a model declares: its name, its frame for an output, and its spec of a request. */
interface ScannedChart {
  readonly name: string;
  readonly frameFor: (request: ChartRequest, output: Quantity) => ScanFrame;
  readonly specOf: (request: ChartRequest) => ChartSpec;
}

/** The scanned charts `model` declares. */
function scannedChartsOf(model: ModelDeclaration): ScannedChart[] {
  const dynamic = dynamicChartOf(model);
  return [
    ...(dynamic
      ? [{
          name: "dynamic",
          frameFor: (request: ChartRequest, output: Quantity) =>
            dynamicScanFrameFor(model, output, dynamic.axes, request.entryModes, request.atmosphericPressure),
          specOf: (request: ChartRequest) => dynamicSpec(request, dynamic.axes),
        }]
      : []),
    ...(psychrometricChartOf(model)
      ? [{
          name: "psychrometric",
          frameFor: (request: ChartRequest, output: Quantity) =>
            psychrometricScanFrameFor(model, output, request.entryModes, request.atmosphericPressure),
          specOf: psychrometricSpec,
        }]
      : []),
  ];
}

/** Each of `spec`'s Band fills and Edge lines, with whether a number lies in the region it bounds, painting `list`. */
function bandRegionsOf(spec: ChartSpec, list: BandList) {
  const fills = bandFillsOf(spec);
  const painted = list.labels.map((_, index) => index).filter((index) => list.colors[index] !== undefined);
  // Written again here rather than read from `fieldPaint.ts`, so the test does not take the painter's word for it.
  const topOf = (index: number) => {
    let top = index;
    while (list.colors[top + 1] !== undefined) {
      top += 1;
    }
    return top;
  };
  return [
    ...fills.map((fill, position) => {
      const index = painted[position];
      return { trace: fill, holds: isBetween({ lower: list.edges[index - 1], upper: list.edges[topOf(index)] }, list.right) };
    }),
    ...edgeLinesOf(spec).map((line, index) => ({ trace: line, holds: isBetween({ upper: list.edges[index] }, list.right) })),
  ];
}

const cases = registeredModels.flatMap((model) =>
  scannedChartsOf(model).map((chart) => ({ label: `${model.info.label}'s ${chart.name} chart`, model, chart })),
);

describe("criterion 3d: every region's boundary is a flip of membership on the run", () => {
  it("covers some scanned chart", () => {
    expect(cases.length).toBeGreaterThan(0);
  });

  it.each(cases)(
    "$label",
    ({ model, chart }) => {
      const request = chartRequestFor(model, defaultSlot(model));
      const slot = request.slots[0].slot;
      const failures: string[] = [];
      let vertices = 0;
      const check = (spec: ChartSpec, label: string, trace: Pick<PathTrace, "pieces">, isMember: (x: number, y: number) => boolean) => {
        vertices += trace.pieces.reduce((count, piece) => count + piece.x.length, 0);
        failures.push(...unflippedVertices(spec, trace, isMember).map((vertex) => `${label} at ${vertex}`));
      };

      // The Comfort zones, cut from the first output the scan lists.
      const [first] = scanOutputsOf(model);
      const standard = chart.specOf(request);
      const runAt = runAtDisplayed(chart.frameFor(request, first), slot, request.unitSystem);
      const zones = comfortZonesOf(model);
      const zoneTraces = [zoneFillsOf(standard), zoneLinesOf(standard)];
      for (const traces of zoneTraces) {
        traces.forEach((trace, position) => {
          const { limit, inclusive } = zones[position];
          check(standard, String(trace.label), trace, (x, y) => {
            const outputs = runAt(x, y);
            const value = outputNumber(outputs, first);
            const within = inclusive ? Math.abs(value) <= limit : Math.abs(value) < limit;
            return rangeRowsOf(outputs).length === 0 && Number.isFinite(value) && within;
          });
        });
      }

      // Each output's default Band list.
      for (const output of scanOutputsOf(model)) {
        const bands = defaultBandListOf(model, output);
        const spec = chart.specOf({ ...request, output, bands });
        const numberAt = runAtDisplayed(chart.frameFor(request, output), slot, request.unitSystem);
        for (const { trace, holds } of bandRegionsOf(spec, bands)) {
          check(spec, `${output.key}'s ${trace.label}`, trace, (x, y) => holds(outputNumber(numberAt(x, y), output)));
        }
      }

      expect(vertices, "vertices checked").toBeGreaterThan(0);
      expect(failures).toEqual([]);
    },
    60_000,
  );
});
