/**
 * The Gagge et al. two-node model's own expected values (ADR-0002 decision
 * 104): where it starts and what the library gives there, the five of its
 * eighteen outputs it shows, its posture, the session's atmospheric pressure
 * it is given, and what it scans and paints. What holds for every model is the
 * registry-wide tests'.
 */
import { describe, expect, it } from "vitest";
import { two_nodes_gagge, TWO_NODES_GAGGE_INFO } from "jsthermalcomfort";
import { bandListUpTo } from "$lib/core/bands";
import { bandFillsOf, edgeLinesOf, regionOf } from "$lib/core/charts/chartTestPaths";
import { chartRequestFor } from "$lib/core/charts/chartTestRequests";
import { dynamicSpec } from "$lib/core/charts/dynamicChart";
import { chartType } from "$lib/core/chartType";
import { declaredChoice } from "$lib/core/declarationTestSlots";
import { choiceValuesOf, declaredQuantitiesOf, optionsOf, standardOf } from "$lib/core/modelDeclaration";
import { outputNumber, runOn } from "$lib/core/modelRun";
import { page, pagesOf } from "$lib/core/page";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities, type Quantity } from "$lib/core/quantities";
import { formatResultCell } from "$lib/core/resultCell";
import { defaultSlot, withEnteredValues, withOption } from "$lib/core/slot";
import { unitSystem } from "$lib/core/unitSystem";
import { twoNodesGagge as model } from "./twoNodesGagge";

const q = quantities;
const position = declaredChoice(model);
const example = { tdb: 25, tr: 25, v: 0.1, rh: 50, clo: 0.5, met: 1.2 };
const atDefaults = (atmosphericPressure = DEFAULT_ATMOSPHERIC_PRESSURE) => runOn(defaultSlot(model), model, atmosphericPressure);
const shown = [q.set, q.et, q.t_core, q.t_skin, q.disc];

describe("the two-node model's defaults", () => {
  it("are pythermalcomfort's example call: 25 °C, 25 °C, 0.1 m/s, 50 %, 1.2 met and 0.5 clo, standing", () => {
    expect(declaredQuantitiesOf(model).map(({ quantity, value }) => [quantity, value])).toEqual([
      [q.tdb, 25],
      [q.tr, 25],
      [q.v, 0.1],
      [q.rh, 50],
      [q.met, 1.2],
      [q.clo, 0.5],
    ]);
    expect(defaultSlot(model).options.get(position)).toBe("standing");
  });

  it("give the library's outputs of its example call", () => {
    const outputs = atDefaults();
    const library = two_nodes_gagge({ ...example, round_output: false });
    for (const quantity of shown) {
      expect(outputNumber(outputs, quantity), quantity.key).toBeCloseTo(library[quantity.key] as number, 9);
    }
  });

  it("show SET, ET, the core and skin temperatures and DISC, five of its eighteen outputs, at the library's rounding", () => {
    expect(Object.keys(TWO_NODES_GAGGE_INFO.outputs)).toHaveLength(18);
    expect(model.table).toEqual(shown);
    const rounded = two_nodes_gagge(example);
    expect([rounded.set, rounded.et, rounded.t_core, rounded.t_skin, rounded.disc]).toEqual([24.31, 25, 36.86, 33.83, 0.27]);
    const outputs = atDefaults();
    expect(shown.map((quantity) => formatResultCell(model, outputs, quantity, unitSystem.si, []))).toEqual([
      { kind: "text", text: "24.3 °C" },
      { kind: "text", text: "25 °C" },
      { kind: "text", text: "36.9 °C" },
      { kind: "text", text: "33.8 °C" },
      { kind: "text", text: "0.27" },
    ]);
  });
});

describe("the two-node model's posture", () => {
  it("is the one Option, offering the model info's `allowed` list under the key position", () => {
    expect(optionsOf(model)).toEqual([position]);
    expect(position.key).toBe("position");
    expect(choiceValuesOf(model, position)).toEqual(TWO_NODES_GAGGE_INFO.inputs.position.allowed);
  });

  it("reaches the library under its key", () => {
    const sitting = runOn(withOption(defaultSlot(model), position, "sitting"), model, DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(outputNumber(sitting, q.set)).toBe(two_nodes_gagge({ ...example, position: "sitting", round_output: false }).set);
    expect(outputNumber(sitting, q.set)).not.toBe(outputNumber(atDefaults(), q.set));
  });
});

// ADR-0002 decision 49: a model whose info names `p_atm` is given the session's pressure, which no Declaration lists.
describe("the two-node model's atmospheric pressure", () => {
  it("is the session's, not an entered input", () => {
    expect(declaredQuantitiesOf(model).map(({ quantity }) => quantity)).not.toContain(q.p_atm);
  });

  it("is the library's own default at the session's default", () => {
    expect(DEFAULT_ATMOSPHERIC_PRESSURE).toBe(TWO_NODES_GAGGE_INFO.inputs.p_atm.default);
    expect(outputNumber(atDefaults(), q.set)).toBe(two_nodes_gagge({ ...example, round_output: false }).set);
  });

  it("changes SET when it changes: at 35 °C and 80 %, 36.5 °C at 101 325 Pa and 37.4 °C at 80 000 Pa", () => {
    const humid = withEnteredValues(defaultSlot(model), new Map<Quantity, number>([[q.tdb, 35], [q.rh, 80]]));
    const atSeaLevel = runOn(humid, model, DEFAULT_ATMOSPHERIC_PRESSURE);
    const higherUp = runOn(humid, model, 80000);
    expect(outputNumber(higherUp, q.set)).toBe(two_nodes_gagge({ ...example, tdb: 35, rh: 80, p_atm: 80000, round_output: false }).set);
    expect(formatResultCell(model, atSeaLevel, q.set, unitSystem.si, [])).toEqual({ kind: "text", text: "36.5 °C" });
    expect(formatResultCell(model, higherUp, q.set, unitSystem.si, [])).toEqual({ kind: "text", text: "37.4 °C" });
  });
});

describe("the two-node model's scan", () => {
  it("is SET, on one dynamic chart of tdb and rh, every axis the panel offers declared", () => {
    expect(model.scan.outputs).toEqual([{ output: q.set, defaultEdge: 25.6 }]);
    expect(model.charts).toEqual([{ type: chartType.dynamic, axes: { x: q.tdb, y: q.rh } }]);
    expect(model.axisRanges.map(({ quantity }) => quantity)).toEqual(
      expect.arrayContaining([q.tdb, q.operative_tmp, q.tr, q.v, q.rh, q.met, q.clo]),
    );
  });

  it("paints one band below 25.6 °C, which lies where the chart shows SET at 25.6 °C", () => {
    const bands = bandListUpTo(25.6);
    const spec = dynamicSpec({ ...chartRequestFor(model, defaultSlot(model)), bands }, { x: q.tdb, y: q.rh });
    const [fill] = bandFillsOf(spec);
    const region = regionOf(spec, fill).flat();
    expect(region).toContain(true);
    expect(region).toContain(false);
    expect(edgeLinesOf(spec)).toHaveLength(1);
    const setAt = (tdb: number, rh: number) =>
      outputNumber(runOn(withEnteredValues(defaultSlot(model), new Map<Quantity, number>([[q.tdb, tdb], [q.rh, rh]])), model, DEFAULT_ATMOSPHERIC_PRESSURE), q.set);
    const vertices = edgeLinesOf(spec)[0].pieces.flatMap((piece) => piece.x.map((tdb, vertex) => [tdb, piece.y[vertex]] as const));
    expect(vertices.length).toBeGreaterThan(0);
    for (const [tdb, rh] of vertices) {
      expect(setAt(tdb, rh), `${tdb} °C, ${rh} %`).toBeCloseTo(25.6, 1);
    }
  });

  it("is on Explore alone, the model having no standard", () => {
    expect(standardOf(model)).toBeUndefined();
    expect(pagesOf(model)).toEqual([page.explore]);
  });
});
