import { describe, expect, it } from "vitest";
import { wci as wciFunction } from "jsthermalcomfort";
import { bandFillsOf, heldBetween, regionOf } from "$lib/core/charts/chartTestPaths";
import { chartRequestFor } from "$lib/core/charts/chartTestRequests";
import { dynamicScanFrameFor, dynamicSpec } from "$lib/core/charts/dynamicChart";
import { scannedField } from "$lib/core/charts/scan";
import { declaredQuantitiesOf, dynamicChartOf, optionsOf, scanOutputOf, scanOutputsOf } from "$lib/core/modelDeclaration";
import { outputNumber, runOn } from "$lib/core/modelRun";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities } from "$lib/core/quantities";
import { formatResultCell } from "$lib/core/resultCell";
import { defaultSlot } from "$lib/core/slot";
import { unitSystem } from "$lib/core/unitSystem";
import { defaultBandListOf } from "$lib/core/writtenSession";
import { wci } from "./wci";

const q = quantities;
const atDefaults = () => runOn(defaultSlot(wci), wci, DEFAULT_ATMOSPHERIC_PRESSURE);

describe("Wind Chill Index", () => {
  it("starts at pythermalcomfort's example call, -5 °C and 5.5 m/s", () => {
    const slot = defaultSlot(wci);
    expect(slot.values.get(q.tdb)).toBe(-5);
    expect(slot.values.get(q.v)).toBe(5.5);
  });

  it("asks for the air temperature and the wind speed, and declares no option", () => {
    expect(declaredQuantitiesOf(wci).map(({ quantity }) => quantity)).toEqual([q.tdb, q.v]);
    expect(optionsOf(wci)).toEqual([]);
  });

  it("gives the library's wind chill index at its defaults, at the shown precision", () => {
    // pythermalcomfort's `wci(tdb=-5, v=5.5)` gives 1255.2.
    const outputs = atDefaults();
    expect(outputNumber(outputs, q.wci)).toBe(wciFunction({ tdb: -5, v: 5.5, round_output: false }).wci);
    expect(formatResultCell(wci, outputs, q.wci, unitSystem.si, [])).toEqual({ kind: "text", text: "1255.2 W/m²" });
  });

  it("lists the wind chill index in its table and scans it", () => {
    expect(wci.table).toEqual([q.wci]);
    expect(scanOutputsOf(wci)).toEqual([q.wci]);
  });

  it("paints its one default band below 1600 W/m² on its Dynamic chart of tdb and v, and leaves the colder, windier air unpainted", () => {
    const chart = dynamicChartOf(wci);
    expect(chart?.axes).toEqual({ x: q.tdb, y: q.v });
    expect(scanOutputOf(wci, q.wci).defaultEdge).toBe(1600);
    const request = chartRequestFor(wci, defaultSlot(wci));
    const bands = defaultBandListOf(wci, q.wci);
    const spec = dynamicSpec({ ...request, output: q.wci, bands }, chart!.axes);
    const frame = dynamicScanFrameFor(wci, q.wci, chart!.axes, request.entryModes, request.atmosphericPressure);
    const { values } = scannedField(frame, request.slots[0].slot);
    const region = regionOf(spec, bandFillsOf(spec)[0]);
    expect(region).toEqual(heldBetween(values, { upper: 1600 }, false));
    expect(region.flat()).toContain(true);
    expect(region.flat()).toContain(false);
  });
});
