/**
 * Adaptive thermal heat balance PMV's own expected values (ADR-0002 decision
 * 104): where it starts and what the library gives there, what it scans and
 * paints, and where it sits in the registry. What holds for every model is the
 * registry-wide tests'.
 */
import { describe, expect, it } from "vitest";
import { pmv_athb } from "jsthermalcomfort";
import { bandFillsOf, heldBetween, regionOf } from "$lib/core/charts/chartTestPaths";
import { chartRequestFor } from "$lib/core/charts/chartTestRequests";
import { dynamicScanFrameFor, dynamicSpec } from "$lib/core/charts/dynamicChart";
import { scannedField } from "$lib/core/charts/scan";
import { declaredQuantitiesOf, dynamicChartOf, optionsOf, scanOutputOf, scanOutputsOf } from "$lib/core/modelDeclaration";
import { runOn } from "$lib/core/modelRun";
import { page, pagesOf } from "$lib/core/page";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities } from "$lib/core/quantities";
import { formatResultCell } from "$lib/core/resultCell";
import { defaultSlot, relativeAirSpeedOf, relativeHumidityOf } from "$lib/core/slot";
import { unitSystem } from "$lib/core/unitSystem";
import { defaultBandListOf } from "$lib/core/writtenSession";
import { registeredModels } from ".";
import { net } from "./net";
import { pmvAthb as model } from "./pmvAthb";
import { setTmp } from "./setTmp";

const q = quantities;
const atDefaults = () => runOn(defaultSlot(model), model, DEFAULT_ATMOSPHERIC_PRESSURE);

/** pythermalcomfort's own example call, `pmv_athb(tdb=25, tr=25, vr=0.1, rh=50, met=1.2, t_running_mean=20)`. */
const example = { tdb: 25, tr: 25, vr: 0.1, rh: 50, met: 1.2, t_running_mean: 20 };

describe("Adaptive thermal heat balance PMV's defaults", () => {
  it("are pythermalcomfort's example call, the relative air speed of 0.1 m/s derived from the air speed entered", () => {
    const slot = defaultSlot(model);
    for (const quantity of [q.tdb, q.tr, q.met, q.t_running_mean]) {
      expect(slot.values.get(quantity), quantity.key).toBe(example[quantity.key as keyof typeof example]);
    }
    expect(relativeHumidityOf(slot, DEFAULT_ATMOSPHERIC_PRESSURE)).toBe(50);
    expect(relativeAirSpeedOf(slot, model)).toBeCloseTo(0.1, 12);
  });

  it("enter the air and radiant temperatures, the air speed, the humidity, the metabolic rate and the running mean, leave the clothing to the library and declare no Option", () => {
    expect(declaredQuantitiesOf(model).map(({ quantity }) => quantity)).toEqual([q.tdb, q.tr, q.v, q.rh, q.met, q.t_running_mean]);
    expect(optionsOf(model)).toEqual([]);
  });

  it("give the library's outputs of its example call", () => {
    expect(atDefaults()).toEqual(pmv_athb(example));
  });
});

describe("Adaptive thermal heat balance PMV's Result table", () => {
  it("lists athb_pmv, the model info's one output, and shows the library's 0.206 at the shown precision", () => {
    expect(model.table).toEqual([q.athb_pmv]);
    expect(model.table.map(({ key }) => key)).toEqual(Object.keys(model.info.outputs));
    // jsthermalcomfort's docstring: `results.athb_pmv` is 0.206.
    expect(formatResultCell(model, atDefaults(), q.athb_pmv, unitSystem.si, [])).toEqual({ kind: "text", text: "0.21" });
  });
});

describe("Adaptive thermal heat balance PMV's scan", () => {
  it("scans athb_pmv below one default Edge of 0.5, on one dynamic chart of the running mean and tdb", () => {
    expect(scanOutputsOf(model)).toEqual([q.athb_pmv]);
    expect(scanOutputOf(model, q.athb_pmv).defaultEdge).toBe(0.5);
    expect(dynamicChartOf(model)?.axes).toEqual({ x: q.t_running_mean, y: q.tdb });
  });

  it("paints its one default band where athb_pmv is at most 0.5, and leaves the warmer part unpainted", () => {
    const chart = dynamicChartOf(model)!;
    const request = chartRequestFor(model, defaultSlot(model));
    const spec = dynamicSpec({ ...request, output: q.athb_pmv, bands: defaultBandListOf(model, q.athb_pmv) }, chart.axes);
    const frame = dynamicScanFrameFor(model, q.athb_pmv, chart.axes, request.entryModes, request.atmosphericPressure);
    const { values } = scannedField(frame, request.slots[0].slot);
    const region = regionOf(spec, bandFillsOf(spec)[0]);
    expect(region).toEqual(heldBetween(values, { upper: 0.5 }, false));
    expect(region.flat()).toContain(true);
    expect(region.flat()).toContain(false);
  });
});

describe("Adaptive thermal heat balance PMV's place", () => {
  it("is Explore alone, among the models with no standard after the Normal Effective Temperature and before SET", () => {
    expect(pagesOf(model)).toEqual([page.explore]);
    const index = registeredModels.indexOf(model);
    expect(index).toBeGreaterThan(registeredModels.indexOf(net));
    expect(index).toBeLessThan(registeredModels.indexOf(setTmp));
  });
});
