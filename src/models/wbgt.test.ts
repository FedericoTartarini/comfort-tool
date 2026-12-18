/**
 * Wet Bulb Globe Temperature (WBGT)'s own expected values (ADR-0002 decision
 * 104): where it starts and what the library gives there, its solar-load
 * switch and the air temperature it always passes, what it scans and paints,
 * and its pages. What holds for every model is the registry-wide tests'.
 */
import { describe, expect, it, vi } from "vitest";
import { Standard, wbgt, WBGT_INFO } from "jsthermalcomfort";
import { bandListUpTo } from "$lib/core/bands";
import { bandFillsOf, edgeLinesOf, regionOf } from "$lib/core/charts/chartTestPaths";
import { chartRequestFor } from "$lib/core/charts/chartTestRequests";
import { dynamicSpec } from "$lib/core/charts/dynamicChart";
import { chartType } from "$lib/core/chartType";
import { declaredSwitch } from "$lib/core/declarationTestSlots";
import { declaredQuantitiesOf, optionsOf, standardOf } from "$lib/core/modelDeclaration";
import { outputNumber, runOn } from "$lib/core/modelRun";
import { hasChartCardOn, page, pagesOf } from "$lib/core/page";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities, type Quantity } from "$lib/core/quantities";
import { formatResultCell } from "$lib/core/resultCell";
import { defaultSlot, withEnteredValues, withOption } from "$lib/core/slot";
import { unitSystem } from "$lib/core/unitSystem";
import { modelChoicesOn } from "$lib/routes/routeModels";
import { registeredModels } from ".";
import { wbgt as model } from "./wbgt";

// Records the inputs the library's `wbgt` is last handed, so a test can see `tdb` reach it where the formula ignores it.
const calls = vi.hoisted(() => ({ last: undefined as unknown }));
vi.mock("jsthermalcomfort", async (importOriginal) => {
  const actual = await importOriginal<typeof import("jsthermalcomfort")>();
  return {
    ...actual,
    wbgt: (inputs: Parameters<typeof actual.wbgt>[0]) => {
      calls.last = inputs;
      return actual.wbgt(inputs);
    },
  };
});

const q = quantities;
const solarLoad = declaredSwitch(model);
/** pythermalcomfort's example calls, `wbgt(twb=25, tg=32)` and `wbgt(twb=25, tg=32, tdb=20, with_solar_load=True)`. */
const example = { twb: 25, tg: 32, tdb: 20 };
const atDefaults = () => runOn(defaultSlot(model), model, DEFAULT_ATMOSPHERIC_PRESSURE);
const withSolarLoad = (slot = defaultSlot(model)) => runOn(withOption(slot, solarLoad, true), model, DEFAULT_ATMOSPHERIC_PRESSURE);

describe("WBGT's defaults", () => {
  it("are pythermalcomfort's example calls: 25 °C and 32 °C, and 20 °C from the solar-load call", () => {
    expect(declaredQuantitiesOf(model).map(({ quantity, value }) => [quantity, value])).toEqual([
      [q.twb, 25],
      [q.tg, 32],
      [q.tdb, 20],
    ]);
  });

  it("give the library's WBGT of its example call, 27.1 °C, the table's one column", () => {
    const outputs = atDefaults();
    expect(outputNumber(outputs, q.wbgt)).toBe(wbgt({ ...example, round_output: false }).wbgt);
    expect(wbgt({ twb: 25, tg: 32 }).wbgt).toBe(27.1);
    expect(model.table).toEqual([q.wbgt]);
    expect(formatResultCell(model, outputs, q.wbgt, unitSystem.si, [])).toEqual({ kind: "text", text: "27.1 °C" });
  });
});

describe("WBGT's solar load", () => {
  it("is the one Option, a switch under the key with_solar_load, off as the library's default is", () => {
    expect(optionsOf(model)).toEqual([solarLoad]);
    expect(solarLoad.key).toBe("with_solar_load");
    expect(solarLoad.default).toBe(WBGT_INFO.inputs.with_solar_load.default);
    expect(defaultSlot(model).options.get(solarLoad)).toBe(false);
  });

  it("reaches the library under its key: on, the example's 25.9 °C, which differs from the 27.1 °C off", () => {
    const outputs = withSolarLoad();
    expect(outputNumber(outputs, q.wbgt)).toBe(wbgt({ ...example, with_solar_load: true, round_output: false }).wbgt);
    expect(formatResultCell(model, outputs, q.wbgt, unitSystem.si, [])).toEqual({ kind: "text", text: "25.9 °C" });
    expect(outputNumber(outputs, q.wbgt)).not.toBe(outputNumber(atDefaults(), q.wbgt));
  });
});

// ADR-0002 decision 104, rule 4: `tdb` is entered although the library defaults it, and passed whether the switch is on or off.
describe("WBGT's air temperature", () => {
  const warmer = withEnteredValues(defaultSlot(model), new Map<Quantity, number>([[q.tdb, 30]]));

  it("is entered although the library defaults it", () => {
    expect(WBGT_INFO.inputs.tdb.default).toBeNull();
    expect(declaredQuantitiesOf(model).map(({ quantity }) => quantity)).toContain(q.tdb);
  });

  it("reaches the library with the solar load on, and moves the result", () => {
    const outputs = withSolarLoad(warmer);
    expect(calls.last).toMatchObject({ tdb: 30, with_solar_load: true });
    expect(outputNumber(outputs, q.wbgt)).toBe(wbgt({ ...example, tdb: 30, with_solar_load: true, round_output: false }).wbgt);
    expect(outputNumber(outputs, q.wbgt)).not.toBe(outputNumber(withSolarLoad(), q.wbgt));
  });

  it("reaches the library with the solar load off, where the formula does not read it", () => {
    const outputs = runOn(warmer, model, DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(calls.last).toMatchObject({ tdb: 30, with_solar_load: false });
    expect(outputNumber(outputs, q.wbgt)).toBe(wbgt({ ...example, tdb: 30, round_output: false }).wbgt);
  });
});

describe("WBGT's scan", () => {
  it("is WBGT below 27.1 °C, on one dynamic chart of twb and tg, every axis the panel offers declared", () => {
    expect(model.scan.outputs).toEqual([{ output: q.wbgt, defaultEdge: 27.1 }]);
    expect(model.charts).toEqual([{ type: chartType.dynamic, axes: { x: q.twb, y: q.tg } }]);
    expect(model.axisRanges.map(({ quantity }) => quantity)).toEqual(expect.arrayContaining([q.twb, q.tg, q.tdb]));
  });

  it("paints one band below 27.1 °C, whose edge lies where the chart shows WBGT at 27.1 °C", () => {
    const spec = dynamicSpec({ ...chartRequestFor(model, defaultSlot(model)), bands: bandListUpTo(27.1) }, { x: q.twb, y: q.tg });
    const [fill] = bandFillsOf(spec);
    const region = regionOf(spec, fill).flat();
    expect(region).toContain(true);
    expect(region).toContain(false);
    const vertices = edgeLinesOf(spec)[0].pieces.flatMap((piece) => piece.x.map((twb, vertex) => [twb, piece.y[vertex]] as const));
    expect(vertices.length).toBeGreaterThan(0);
    for (const [twb, tg] of vertices) {
      const at = runOn(withEnteredValues(defaultSlot(model), new Map<Quantity, number>([[q.twb, twb], [q.tg, tg]])), model, DEFAULT_ATMOSPHERIC_PRESSURE);
      expect(outputNumber(at, q.wbgt), `${twb} °C, ${tg} °C`).toBeCloseTo(27.1, 1);
    }
  });
});

describe("WBGT's pages", () => {
  it("are ISO 7243:2017's Standard page, with no Chart card, and Explore", () => {
    expect(standardOf(model)).toBe(Standard.iso_7243_2017);
    expect(pagesOf(model)).toEqual([page.standard, page.explore]);
    expect(hasChartCardOn(model, page.standard)).toBe(false);
    expect(hasChartCardOn(model, page.explore)).toBe(true);
  });

  it("put it in ISO 7243:2017's model select, its only model", () => {
    expect(registeredModels).toContain(model);
    expect(modelChoicesOn({ page: page.standard, model }).map((group) => group.models)).toEqual([[model]]);
  });
});
