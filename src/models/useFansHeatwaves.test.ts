/**
 * Use of fans during heatwaves' own expected values (ADR-0002 decision 104):
 * where it starts and what the library gives there, its posture, the five of
 * its sixteen outputs the table shows, the heat strain it predicts as the
 * unfavourable Yes, and what it scans and paints. What holds for every model
 * is the registry-wide tests'.
 */
import { describe, expect, it } from "vitest";
import { use_fans_heatwaves, USE_FANS_HEATWAVES_INFO } from "jsthermalcomfort";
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
import { useFansHeatwaves as model } from "./useFansHeatwaves";

const q = quantities;
const position = declaredChoice(model);
/** pythermalcomfort's own example call, `use_fans_heatwaves(tdb=35, tr=35, v=1.0, rh=50, met=1.2, clo=0.5)`. */
const example = { tdb: 35, tr: 35, v: 1.0, rh: 50, met: 1.2, clo: 0.5 };
const unrounded = { ...example, limit_inputs: false, round_output: false };
const atDefaults = () => runOn(defaultSlot(model), model, DEFAULT_ATMOSPHERIC_PRESSURE);
const at = (entered: ReadonlyMap<Quantity, number>) => runOn(withEnteredValues(defaultSlot(model), entered), model, DEFAULT_ATMOSPHERIC_PRESSURE);

describe("Use of fans during heatwaves' defaults", () => {
  it("are pythermalcomfort's example call: 35 °C, 35 °C, 1 m/s, 50 %, 1.2 met and 0.5 clo, standing", () => {
    expect(declaredQuantitiesOf(model).map(({ quantity, value }) => [quantity, value])).toEqual([
      [q.tdb, 35],
      [q.tr, 35],
      [q.v, 1],
      [q.rh, 50],
      [q.met, 1.2],
      [q.clo, 0.5],
    ]);
    expect(defaultSlot(model).options.get(position)).toBe("standing");
  });

  it("give the library's sixteen outputs of its example call, unrounded", () => {
    expect(atDefaults()).toEqual(use_fans_heatwaves(unrounded));
  });
});

describe("Use of fans during heatwaves' Result table", () => {
  it("lists the heat strain, the three strains it is predicted by, and the core temperature, five of the sixteen outputs", () => {
    expect(model.table).toEqual([q.heat_strain, q.heat_strain_blood_flow, q.heat_strain_w, q.heat_strain_sweating, q.t_core]);
    expect(Object.keys(model.info.outputs)).toHaveLength(16);
  });

  it("shows the library's rounded values of its example call: no heat strain, the favourable answer, at 37 °C", () => {
    expect(use_fans_heatwaves(example).t_core).toBe(37);
    const outputs = atDefaults();
    const no = { kind: "text", text: "No", answer: "favourable" };
    expect(model.table.map((quantity) => formatResultCell(model, outputs, quantity, unitSystem.si, []))).toEqual([
      no,
      no,
      no,
      no,
      { kind: "text", text: "37 °C" },
    ]);
  });

  it("shows a predicted heat strain as Yes, the unfavourable answer, at 45 °C: by skin blood flow and skin wettedness, not sweating", () => {
    const outputs = at(new Map<Quantity, number>([[q.tdb, 45], [q.tr, 45]]));
    expect(use_fans_heatwaves({ ...example, tdb: 45, tr: 45 })).toMatchObject({
      heat_strain: true,
      heat_strain_blood_flow: true,
      heat_strain_w: true,
      heat_strain_sweating: false,
      t_core: 38.4,
    });
    const yes = { kind: "text", text: "Yes", answer: "unfavourable" };
    expect(model.table.map((quantity) => formatResultCell(model, outputs, quantity, unitSystem.si, []))).toEqual([
      yes,
      yes,
      yes,
      { kind: "text", text: "No", answer: "favourable" },
      { kind: "text", text: "38.4 °C" },
    ]);
  });
});

describe("Use of fans during heatwaves' posture", () => {
  it("is the one Option, offering the model info's `allowed` list under the key position", () => {
    expect(optionsOf(model)).toEqual([position]);
    expect(position.key).toBe("position");
    expect(choiceValuesOf(model, position)).toEqual(USE_FANS_HEATWAVES_INFO.inputs.position.allowed);
  });

  it("reaches the library under its key", () => {
    const sitting = runOn(withOption(defaultSlot(model), position, "sitting"), model, DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(outputNumber(sitting, q.t_core)).toBe(use_fans_heatwaves({ ...unrounded, position: "sitting" }).t_core);
    expect(outputNumber(sitting, q.t_core)).not.toBe(outputNumber(atDefaults(), q.t_core));
  });
});

// ADR-0002 decision 49: a model whose info names `p_atm` is given the session's pressure, which no Declaration lists.
describe("Use of fans during heatwaves' atmospheric pressure", () => {
  it("is the session's, not an entered input, and reaches the library", () => {
    expect(declaredQuantitiesOf(model).map(({ quantity }) => quantity)).not.toContain(q.p_atm);
    const higherUp = runOn(defaultSlot(model), model, 80000);
    expect(outputNumber(higherUp, q.t_core)).toBe(use_fans_heatwaves({ ...unrounded, p_atm: 80000 }).t_core);
  });
});

describe("Use of fans during heatwaves' scan", () => {
  it("is the core temperature below 38 °C, on one dynamic chart of tdb and rh, every axis the panel offers declared", () => {
    expect(model.scan.outputs).toEqual([{ output: q.t_core, defaultEdge: 38 }]);
    expect(model.charts).toEqual([{ type: chartType.dynamic, axes: { x: q.tdb, y: q.rh } }]);
    expect(model.axisRanges.map(({ quantity }) => quantity)).toEqual(
      expect.arrayContaining([q.tdb, q.operative_tmp, q.tr, q.v, q.rh, q.met, q.clo]),
    );
  });

  it("paints one band below 38 °C, which lies where the chart shows a core temperature of 38 °C", () => {
    const bands = bandListUpTo(38);
    const spec = dynamicSpec({ ...chartRequestFor(model, defaultSlot(model)), bands }, { x: q.tdb, y: q.rh });
    const [fill] = bandFillsOf(spec);
    const region = regionOf(spec, fill).flat();
    expect(region).toContain(true);
    expect(region).toContain(false);
    expect(edgeLinesOf(spec)).toHaveLength(1);
    const vertices = edgeLinesOf(spec)[0].pieces.flatMap((piece) => piece.x.map((tdb, vertex) => [tdb, piece.y[vertex]] as const));
    expect(vertices.length).toBeGreaterThan(0);
    for (const [tdb, rh] of vertices) {
      expect(outputNumber(at(new Map<Quantity, number>([[q.tdb, tdb], [q.rh, rh]])), q.t_core), `${tdb} °C, ${rh} %`).toBeCloseTo(38, 1);
    }
  });

  it("is on Explore alone, the model having no standard", () => {
    expect(standardOf(model)).toBeUndefined();
    expect(pagesOf(model)).toEqual([page.explore]);
  });
});
