import { describe, expect, it } from "vitest";
import { at as atFunction } from "jsthermalcomfort";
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
import { at } from "./at";

const q = quantities;
const atDefaults = () => runOn(defaultSlot(at), at, DEFAULT_ATMOSPHERIC_PRESSURE);

describe("Apparent Temperature", () => {
  it("starts at pythermalcomfort's example call, 25 °C, 30 % and 0.1 m/s", () => {
    const slot = defaultSlot(at);
    expect(slot.values.get(q.tdb)).toBe(25);
    expect(relativeHumidityOf(slot, DEFAULT_ATMOSPHERIC_PRESSURE)).toBe(30);
    expect(slot.values.get(q.v)).toBe(0.1);
  });

  it("asks for the air temperature, the humidity and the wind speed, and declares no option", () => {
    expect(declaredQuantitiesOf(at).map(({ quantity }) => quantity)).toEqual([q.tdb, q.rh, q.v]);
    expect(optionsOf(at)).toEqual([]);
  });

  it("gives the library's apparent temperature at its defaults, at the shown precision", () => {
    // pythermalcomfort's `at(tdb=25, rh=30, v=0.1)` gives 24.1.
    const outputs = atDefaults();
    expect(outputNumber(outputs, q.at)).toBe(atFunction({ tdb: 25, rh: 30, v: 0.1, round_output: false }).at);
    expect(formatResultCell(at, outputs, q.at, unitSystem.si, [])).toEqual({ kind: "text", text: "24.1 °C" });
  });

  it("lists the apparent temperature in its table and scans it", () => {
    expect(at.table).toEqual([q.at]);
    expect(scanOutputsOf(at)).toEqual([q.at]);
  });

  it("paints its one default band below 27 °C on its Dynamic chart of tdb and rh, and leaves the warmer air unpainted", () => {
    const chart = dynamicChartOf(at);
    expect(chart?.axes).toEqual({ x: q.tdb, y: q.rh });
    expect(scanOutputOf(at, q.at).defaultEdge).toBe(27);
    const request = chartRequestFor(at, defaultSlot(at));
    const bands = defaultBandListOf(at, q.at);
    const spec = dynamicSpec({ ...request, output: q.at, bands }, chart!.axes);
    const frame = dynamicScanFrameFor(at, q.at, chart!.axes, request.entryModes, request.atmosphericPressure);
    const { values } = scannedField(frame, request.slots[0].slot);
    const region = regionOf(spec, bandFillsOf(spec)[0]);
    expect(region).toEqual(heldBetween(values, { upper: 27 }, false));
    expect(region.flat()).toContain(true);
    expect(region.flat()).toContain(false);
  });
});
