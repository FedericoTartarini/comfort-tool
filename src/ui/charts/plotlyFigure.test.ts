import { describe, expect, it } from "vitest";
import type { ChartSpec, PathTrace } from "$lib/core/charts/chartSpec";
import { leavesSpec, plotZoomOf, toPlotlyData } from "./plotlyFigure";

/** `traces` as a chart of nothing else. */
function chartOf(...traces: PathTrace[]): ChartSpec {
  const axis = { title: "", range: [0, 10] as const };
  return { traces, layout: { x: axis, y: axis }, legend: [], annotations: [], notes: [] };
}

describe("toPlotlyData", () => {
  it("draws a path of two rings, the inner wound opposite, as one filled scatter with the rings separated by null", () => {
    const outer = { x: [0, 10, 10, 0], y: [0, 0, 10, 10] };
    const hole = { x: [3, 3, 7, 7], y: [3, 7, 7, 3] };
    const fill: PathTrace = { kind: "path", pieces: [outer, hole], color: "#336699", width: 0, fill: "#336699", hover: "off" };
    const [drawn, ...rest] = toPlotlyData(chartOf(fill));
    expect(rest).toEqual([]);
    expect(drawn).toMatchObject({
      type: "scatter",
      fill: "toself",
      fillcolor: "#336699",
      x: [0, 10, 10, 0, null, 3, 3, 7, 7],
      y: [0, 0, 10, 10, null, 3, 7, 7, 3],
    });
  });

  it("draws a path of one piece as its own vertices, with no null", () => {
    const line: PathTrace = { kind: "path", pieces: [{ x: [0, 5], y: [1, 2] }], color: "#336699", width: 1, hover: "off" };
    expect(toPlotlyData(chartOf(line))[0]).toMatchObject({ type: "scatter", fill: "none", x: [0, 5], y: [1, 2] });
  });
});

describe("plotZoomOf", () => {
  it("reads a box zoom's window on both axes, as Plotly writes each end", () => {
    expect(plotZoomOf({ "xaxis.range[0]": 15.2, "xaxis.range[1]": 34.9, "yaxis.range[0]": 3, "yaxis.range[1]": 14 })).toEqual({
      x: [15.2, 34.9],
      y: [3, 14],
    });
  });

  it("reads a zoom along one axis, and a range written whole", () => {
    expect(plotZoomOf({ "xaxis.range[0]": 15, "xaxis.range[1]": 35 })).toEqual({ x: [15, 35] });
    expect(plotZoomOf({ "yaxis.range": [3, 14] })).toEqual({ y: [3, 14] });
  });

  it("reads an autoscale, a double click's or the Autoscale button's, as a reset", () => {
    expect(plotZoomOf({ "xaxis.autorange": true, "yaxis.autorange": true })).toBe("reset");
  });

  it("reads nothing in an event that moves no axis, as a resize", () => {
    expect(plotZoomOf({ autosize: true })).toBeNull();
    expect(plotZoomOf({ "xaxis.range[0]": 15 })).toBeNull();
  });
});

describe("leavesSpec", () => {
  it("is false for a window the spec draws, either way round, and true for any other or a reset", () => {
    const spec = chartOf();
    expect(leavesSpec({ x: [0, 10], y: [10, 0] }, spec)).toBe(false);
    expect(leavesSpec({ x: [-2, 8] }, spec)).toBe(true);
    expect(leavesSpec({ y: [0, 12] }, spec)).toBe(true);
    expect(leavesSpec("reset", spec)).toBe(true);
  });
});
