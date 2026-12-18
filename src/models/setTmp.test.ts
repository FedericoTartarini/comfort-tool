/**
 * Standard Effective Temperature's own expected values (ADR-0002 decision
 * 104): where it starts and what the library gives there, its posture, the
 * session's atmospheric pressure it is given, and what it scans and paints.
 * What holds for every model is the registry-wide tests'.
 */
import { describe, expect, it } from "vitest";
import { set_tmp, SET_TMP_INFO } from "jsthermalcomfort";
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
import { setTmp as model } from "./setTmp";

const q = quantities;
const position = declaredChoice(model);
const example = { tdb: 25, tr: 25, v: 0.1, rh: 50, met: 1.2, clo: 0.5 };
const atDefaults = (atmosphericPressure = DEFAULT_ATMOSPHERIC_PRESSURE) => runOn(defaultSlot(model), model, atmosphericPressure);

describe("Standard Effective Temperature's defaults", () => {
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

  it("give the library's SET of its example call, 24.3 °C, shown as the table's one column", () => {
    const outputs = atDefaults();
    expect(outputNumber(outputs, q.set)).toBeCloseTo(set_tmp({ ...example, round_output: false }).set as number, 9);
    expect(set_tmp(example).set).toBe(24.3);
    expect(model.table).toEqual([q.set]);
    expect(formatResultCell(model, outputs, q.set, unitSystem.si, [])).toEqual({ kind: "text", text: "24.3 °C" });
  });
});

describe("Standard Effective Temperature's posture", () => {
  it("is the one Option, offering the model info's `allowed` list under the key position", () => {
    expect(optionsOf(model)).toEqual([position]);
    expect(position.key).toBe("position");
    expect(choiceValuesOf(model, position)).toEqual(SET_TMP_INFO.inputs.position.allowed);
  });

  it("reaches the library under its key", () => {
    const sitting = runOn(withOption(defaultSlot(model), position, "sitting"), model, DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(outputNumber(sitting, q.set)).toBe(set_tmp({ ...example, position: "sitting", round_output: false }).set);
    expect(outputNumber(sitting, q.set)).not.toBe(outputNumber(atDefaults(), q.set));
  });
});

// ADR-0002 decision 49: a model whose info names `p_atm` is given the session's pressure, which no Declaration lists.
describe("Standard Effective Temperature's atmospheric pressure", () => {
  it("is the session's, not an entered input", () => {
    expect(declaredQuantitiesOf(model).map(({ quantity }) => quantity)).not.toContain(q.p_atm);
  });

  it("is the library's own default at the session's default", () => {
    expect(DEFAULT_ATMOSPHERIC_PRESSURE).toBe(SET_TMP_INFO.inputs.p_atm.default);
    expect(outputNumber(atDefaults(), q.set)).toBe(set_tmp({ ...example, round_output: false }).set);
  });

  it("changes SET when it changes: at 35 °C and 80 %, 36.5 °C at 101 325 Pa and 37.4 °C at 80 000 Pa", () => {
    const humid = withEnteredValues(defaultSlot(model), new Map<Quantity, number>([[q.tdb, 35], [q.rh, 80]]));
    const atSeaLevel = runOn(humid, model, DEFAULT_ATMOSPHERIC_PRESSURE);
    const higherUp = runOn(humid, model, 80000);
    expect(outputNumber(higherUp, q.set)).toBe(set_tmp({ ...example, tdb: 35, rh: 80, p_atm: 80000, round_output: false }).set);
    expect(formatResultCell(model, atSeaLevel, q.set, unitSystem.si, [])).toEqual({ kind: "text", text: "36.5 °C" });
    expect(formatResultCell(model, higherUp, q.set, unitSystem.si, [])).toEqual({ kind: "text", text: "37.4 °C" });
  });
});

describe("Standard Effective Temperature's scan", () => {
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
