/**
 * Ankle draft's own expected values (ADR-0002 decision 104): where it starts
 * and what the library gives there, what it scans and paints, and its pages.
 * What holds for every model is the registry-wide tests'.
 */
import { describe, expect, it } from "vitest";
import { ankle_draft, Standard } from "jsthermalcomfort";
import { bandListUpTo } from "$lib/core/bands";
import { bandFillsOf, regionOf } from "$lib/core/charts/chartTestPaths";
import { chartRequestFor } from "$lib/core/charts/chartTestRequests";
import { dynamicSpec } from "$lib/core/charts/dynamicChart";
import { axisRangeFor, dynamicChartOf, optionsOf, standardOf } from "$lib/core/modelDeclaration";
import { runOn } from "$lib/core/modelRun";
import { hasChartCardOn, page, pagesOf } from "$lib/core/page";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities } from "$lib/core/quantities";
import { formatResultCell } from "$lib/core/resultCell";
import { defaultSlot, relativeAirSpeedOf, relativeHumidityOf } from "$lib/core/slot";
import { unitSystem } from "$lib/core/unitSystem";
import { modelChoicesOn } from "$lib/routes/routeModels";
import { registeredModels } from ".";
import { ankleDraft as model } from "./ankleDraft";

const q = quantities;
const atDefaults = () => runOn(defaultSlot(model), model, DEFAULT_ATMOSPHERIC_PRESSURE);

/** pythermalcomfort's own example call, `ankle_draft(tdb=25, tr=25, vr=0.1, rh=50, met=1.2, clo=0.5, v_ankle=0.3)`. */
const example = { tdb: 25, tr: 25, vr: 0.1, rh: 50, met: 1.2, clo: 0.5, v_ankle: 0.3 };

describe("Ankle draft's defaults", () => {
  it("are pythermalcomfort's example call, the relative air speed of 0.1 m/s derived from the air speed entered", () => {
    const slot = defaultSlot(model);
    for (const quantity of [q.tdb, q.tr, q.met, q.clo, q.v_ankle]) {
      expect(slot.values.get(quantity), quantity.key).toBe(example[quantity.key as keyof typeof example]);
    }
    expect(relativeHumidityOf(slot, DEFAULT_ATMOSPHERIC_PRESSURE)).toBe(50);
    expect(relativeAirSpeedOf(slot, model)).toBeCloseTo(0.1, 12);
  });

  it("declare no Option", () => {
    expect(optionsOf(model)).toEqual([]);
  });

  it("give the library's outputs of its example call", () => {
    expect(atDefaults()).toEqual(ankle_draft({ ...example, limit_inputs: false }));
  });
});

describe("Ankle draft's Result table", () => {
  it("lists the PPD with ankle draft and its acceptability, in the model info's order", () => {
    expect(model.table).toEqual([q.ppd_ad, q.acceptability]);
    expect(model.table.map(({ key }) => key)).toEqual(Object.keys(model.info.outputs));
  });

  it("shows the library's numbers of its example call: 14.8 % and acceptable", () => {
    // jsthermalcomfort's docstring: `{ ppd_ad: 14.8, acceptability: true }`.
    const outputs = atDefaults();
    expect(model.table.map((quantity) => formatResultCell(model, outputs, quantity, unitSystem.si, []))).toEqual([
      { kind: "text", text: "14.8 %" },
      { kind: "text", text: "Yes", answer: "favourable" },
    ]);
  });
});

describe("Ankle draft's scan", () => {
  it("is the PPD with ankle draft below one default Edge of 20 %, on one dynamic chart of tdb and v_ankle", () => {
    expect(model.scan.outputs).toEqual([{ output: q.ppd_ad, defaultEdge: 20 }]);
    expect(dynamicChartOf(model)?.axes).toEqual({ x: q.tdb, y: q.v_ankle });
  });

  it("holds the air speed to the still-air 0.1 m/s and the relative air speed to 1 m/s, the most the library accepts", () => {
    expect(axisRangeFor(model, q.v)).toEqual({ min: 0, max: 0.1 });
    expect(axisRangeFor(model, q.vr)).toEqual({ min: 0, max: 1 });
    const vrWarnings = (vr: number, met: number) =>
      ankle_draft({ ...example, vr, met, limit_inputs: false }).warnings.filter((warning) => "key" in warning && warning.key === "vr");
    expect(vrWarnings(1, 4)).toEqual([]);
    expect(vrWarnings(1.01, 4)).not.toEqual([]);
  });

  it("paints its one Band over part of the chart at its defaults, so the default Edge lies on it", () => {
    const spec = dynamicSpec({ ...chartRequestFor(model, defaultSlot(model)), bands: bandListUpTo(20) }, { x: q.tdb, y: q.v_ankle });
    const [fill] = bandFillsOf(spec);
    const painted = regionOf(spec, fill).flat();
    expect(painted).toContain(true);
    expect(painted).toContain(false);
  });
});

describe("Ankle draft's pages", () => {
  it("are ASHRAE 55:2023's Standard page, with no Chart card, and Explore", () => {
    expect(standardOf(model)).toBe(Standard.ashrae_55_2023);
    expect(pagesOf(model)).toEqual([page.standard, page.explore]);
    expect(hasChartCardOn(model, page.standard)).toBe(false);
    expect(hasChartCardOn(model, page.explore)).toBe(true);
  });

  it("put it in ASHRAE 55:2023's model select, after Adaptive (ASHRAE 55) and before Cooling Effect", () => {
    const names = registeredModels.map(({ info }) => info.name);
    expect(names.indexOf("ankle_draft")).toBeGreaterThan(names.indexOf("adaptive_ashrae"));
    expect(names.indexOf("ankle_draft")).toBeLessThan(names.indexOf("cooling_effect"));
    expect(modelChoicesOn({ page: page.standard, model }).flatMap((group) => group.models)).toContain(model);
  });
});
