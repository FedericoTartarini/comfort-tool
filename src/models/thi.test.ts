import { describe, expect, it } from "vitest";
import { DISCOMFORT_INDEX_INFO, thi as thiFunction, Units, units_converter } from "jsthermalcomfort";
import { bandFillsOf, heldBetween, regionOf } from "$lib/core/charts/chartTestPaths";
import { chartRequestFor } from "$lib/core/charts/chartTestRequests";
import { dynamicScanFrameFor, dynamicSpec } from "$lib/core/charts/dynamicChart";
import { scannedField } from "$lib/core/charts/scan";
import { declaredQuantitiesOf, dynamicChartOf, optionsOf, scanOutputOf, scanOutputsOf } from "$lib/core/modelDeclaration";
import { outputNumber, runOn } from "$lib/core/modelRun";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities } from "$lib/core/quantities";
import { formatResultCell } from "$lib/core/resultCell";
import { defaultSlot, relativeHumidityOf } from "$lib/core/slot";
import { unitSystem } from "$lib/core/unitSystem";
import { defaultBandListOf } from "$lib/core/writtenSession";
import { thi } from "./thi";

const q = quantities;
const thiDefaults = () => runOn(defaultSlot(thi), thi, DEFAULT_ATMOSPHERIC_PRESSURE);
// The Discomfort Index's "No discomfort" limit, 21 °C, in °F: 69.8.
const discomfortLimitInFahrenheit = units_converter(Units.SI, {
  tdb: DISCOMFORT_INDEX_INFO.outputs.discomfort_condition.classifier.edges[0],
}).tdb;

describe("Temperature-Humidity Index (THI)", () => {
  it("starts at pythermalcomfort's first test case, 30 °C and 70 %", () => {
    const slot = defaultSlot(thi);
    expect(slot.values.get(q.tdb)).toBe(30);
    expect(relativeHumidityOf(slot, DEFAULT_ATMOSPHERIC_PRESSURE)).toBe(70);
  });

  it("asks for the air temperature and the humidity, and declares no option", () => {
    expect(declaredQuantitiesOf(thi).map(({ quantity }) => quantity)).toEqual([q.tdb, q.rh]);
    expect(optionsOf(thi)).toEqual([]);
  });

  it("gives the library's index at its defaults, at the shown precision", () => {
    // pythermalcomfort's tests/test_thi.py: `thi(30, 70)` gives 81.4.
    const outputs = thiDefaults();
    expect(outputNumber(outputs, q.thi)).toBe(thiFunction({ tdb: 30, rh: 70, round_output: false }).thi);
    expect(formatResultCell(thi, outputs, q.thi, unitSystem.si, [])).toEqual({ kind: "text", text: "81.4" });
  });

  it("lists the index in its table and scans it", () => {
    expect(thi.table).toEqual([q.thi]);
    expect(scanOutputsOf(thi)).toEqual([q.thi]);
  });

  it("paints its one default band below 69.8 on its Dynamic chart of tdb and rh, and leaves the warmer air unpainted", () => {
    const chart = dynamicChartOf(thi);
    expect(chart?.axes).toEqual({ x: q.tdb, y: q.rh });
    expect(discomfortLimitInFahrenheit).toBe(69.8);
    expect(scanOutputOf(thi, q.thi).defaultEdge).toBe(discomfortLimitInFahrenheit);
    const request = chartRequestFor(thi, defaultSlot(thi));
    const bands = defaultBandListOf(thi, q.thi);
    const spec = dynamicSpec({ ...request, output: q.thi, bands }, chart!.axes);
    const frame = dynamicScanFrameFor(thi, q.thi, chart!.axes, request.entryModes, request.atmosphericPressure);
    const { values } = scannedField(frame, request.slots[0].slot);
    const region = regionOf(spec, bandFillsOf(spec)[0]);
    expect(region).toEqual(heldBetween(values, { upper: discomfortLimitInFahrenheit }, false));
    expect(region.flat()).toContain(true);
    expect(region.flat()).toContain(false);
  });
});
