/**
 * Cooling Effect's own expected values (ADR-0002 decision 104): where it starts
 * and what the library gives there, what it scans and paints, and its pages.
 * What holds for every model is the registry-wide tests'.
 */
import { describe, expect, it } from "vitest";
import { cooling_effect, Standard } from "jsthermalcomfort";
import { bandListUpTo } from "$lib/core/bands";
import { bandFillsOf, regionOf } from "$lib/core/charts/chartTestPaths";
import { chartRequestFor } from "$lib/core/charts/chartTestRequests";
import { dynamicSpec } from "$lib/core/charts/dynamicChart";
import { dynamicChartOf, optionsOf, standardOf } from "$lib/core/modelDeclaration";
import { runOn } from "$lib/core/modelRun";
import { hasChartCardOn, page, pagesOf } from "$lib/core/page";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities } from "$lib/core/quantities";
import { formatResultCell } from "$lib/core/resultCell";
import { defaultSlot, relativeAirSpeedOf, relativeHumidityOf } from "$lib/core/slot";
import { unitSystem } from "$lib/core/unitSystem";
import { modelChoicesOn } from "$lib/routes/routeModels";
import { registeredModels } from ".";
import { coolingEffect as model } from "./coolingEffect";

const q = quantities;
const atDefaults = () => runOn(defaultSlot(model), model, DEFAULT_ATMOSPHERIC_PRESSURE);

/** pythermalcomfort's own example call, `cooling_effect(tdb=25, tr=25, vr=0.3, rh=50, met=1.2, clo=0.5)`. */
const example = { tdb: 25, tr: 25, vr: 0.3, rh: 50, met: 1.2, clo: 0.5 };

describe("Cooling Effect's defaults", () => {
  it("are pythermalcomfort's example call, the relative air speed of 0.3 m/s derived from the air speed entered", () => {
    const slot = defaultSlot(model);
    for (const quantity of [q.tdb, q.tr, q.met, q.clo]) {
      expect(slot.values.get(quantity), quantity.key).toBe(example[quantity.key as keyof typeof example]);
    }
    expect(relativeHumidityOf(slot, DEFAULT_ATMOSPHERIC_PRESSURE)).toBe(50);
    expect(relativeAirSpeedOf(slot, model)).toBeCloseTo(0.3, 12);
  });

  it("declare no Option", () => {
    expect(optionsOf(model)).toEqual([]);
  });

  it("give the library's outputs of its example call", () => {
    expect(atDefaults()).toEqual(cooling_effect(example));
  });
});

describe("Cooling Effect's Result table", () => {
  it("lists the cooling effect, the model info's one output", () => {
    expect(model.table).toEqual([q.ce]);
    expect(model.table.map(({ key }) => key)).toEqual(Object.keys(model.info.outputs));
  });

  it("shows the library's number of its example call, 1.68 °C, as 1.7 °C and 3 °F in IP with no 32 °F offset", () => {
    // jsthermalcomfort's docstring: `result.ce` is 1.68.
    const outputs = atDefaults();
    expect(formatResultCell(model, outputs, q.ce, unitSystem.si, [])).toEqual({ kind: "text", text: "1.7 °C" });
    expect(formatResultCell(model, outputs, q.ce, unitSystem.ip, [])).toEqual({ kind: "text", text: "3 °F" });
  });
});

describe("Cooling Effect's scan", () => {
  it("is the cooling effect below one default Edge of 1.68 °C, on one dynamic chart of tdb and v", () => {
    expect(model.scan.outputs).toEqual([{ output: q.ce, defaultEdge: 1.68 }]);
    expect(dynamicChartOf(model)?.axes).toEqual({ x: q.tdb, y: q.v });
  });

  it("paints its one Band over part of the chart at its defaults, so the default Edge lies on it", () => {
    const spec = dynamicSpec({ ...chartRequestFor(model, defaultSlot(model)), bands: bandListUpTo(1.68) }, { x: q.tdb, y: q.v });
    const [fill] = bandFillsOf(spec);
    const painted = regionOf(spec, fill).flat();
    expect(painted).toContain(true);
    expect(painted).toContain(false);
  });
});

describe("Cooling Effect's pages", () => {
  it("are ASHRAE 55:2023's Standard page, with no Chart card, and Explore", () => {
    expect(standardOf(model)).toBe(Standard.ashrae_55_2023);
    expect(pagesOf(model)).toEqual([page.standard, page.explore]);
    expect(hasChartCardOn(model, page.standard)).toBe(false);
    expect(hasChartCardOn(model, page.explore)).toBe(true);
  });

  it("put it in ASHRAE 55:2023's model select, after Ankle draft and before Solar gain on people", () => {
    const names = registeredModels.map(({ info }) => info.name);
    expect(names.indexOf("cooling_effect")).toBeGreaterThan(names.indexOf("ankle_draft"));
    expect(names.indexOf("cooling_effect")).toBeLessThan(names.indexOf("solar_gain"));
    expect(modelChoicesOn({ page: page.standard, model }).flatMap((group) => group.models)).toContain(model);
  });
});
