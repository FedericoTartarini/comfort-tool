import { describe, expect, it } from "vitest";
import { net as netFunction } from "jsthermalcomfort";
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
import { net } from "./net";

const q = quantities;
const netDefaults = () => runOn(defaultSlot(net), net, DEFAULT_ATMOSPHERIC_PRESSURE);

describe("Normal Effective Temperature", () => {
  it("starts at pythermalcomfort's example call, 37 °C, 100 % and 0.1 m/s", () => {
    const slot = defaultSlot(net);
    expect(slot.values.get(q.tdb)).toBe(37);
    expect(relativeHumidityOf(slot, DEFAULT_ATMOSPHERIC_PRESSURE)).toBe(100);
    expect(slot.values.get(q.v)).toBe(0.1);
  });

  it("asks for the air temperature, the humidity and the wind speed, and declares no option", () => {
    expect(declaredQuantitiesOf(net).map(({ quantity }) => quantity)).toEqual([q.tdb, q.rh, q.v]);
    expect(optionsOf(net)).toEqual([]);
  });

  it("gives the library's normal effective temperature at its defaults, at the shown precision", () => {
    // pythermalcomfort's `net(tdb=37, rh=100, v=0.1)` gives 37.0.
    const outputs = netDefaults();
    expect(outputNumber(outputs, q.net)).toBe(netFunction({ tdb: 37, rh: 100, v: 0.1, round_output: false }).net);
    expect(formatResultCell(net, outputs, q.net, unitSystem.si, [])).toEqual({ kind: "text", text: "37 °C" });
  });

  it("lists the normal effective temperature in its table and scans it", () => {
    expect(net.table).toEqual([q.net]);
    expect(scanOutputsOf(net)).toEqual([q.net]);
  });

  it("paints its one default band below 23 °C on its Dynamic chart of tdb and rh, and leaves the hotter air unpainted", () => {
    const chart = dynamicChartOf(net);
    expect(chart?.axes).toEqual({ x: q.tdb, y: q.rh });
    expect(scanOutputOf(net, q.net).defaultEdge).toBe(23);
    const request = chartRequestFor(net, defaultSlot(net));
    const bands = defaultBandListOf(net, q.net);
    const spec = dynamicSpec({ ...request, output: q.net, bands }, chart!.axes);
    const frame = dynamicScanFrameFor(net, q.net, chart!.axes, request.entryModes, request.atmosphericPressure);
    const { values } = scannedField(frame, request.slots[0].slot);
    const region = regionOf(spec, bandFillsOf(spec)[0]);
    expect(region).toEqual(heldBetween(values, { upper: 23 }, false));
    expect(region.flat()).toContain(true);
    expect(region.flat()).toContain(false);
  });
});
