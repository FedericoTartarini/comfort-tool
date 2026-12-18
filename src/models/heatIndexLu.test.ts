import { describe, expect, it } from "vitest";
import { heat_index_lu } from "jsthermalcomfort";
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
import { heatIndexLu } from "./heatIndexLu";

const q = quantities;
const heatIndexLuDefaults = () => runOn(defaultSlot(heatIndexLu), heatIndexLu, DEFAULT_ATMOSPHERIC_PRESSURE);

describe("Heat Index (Lu and Romps)", () => {
  it("starts at pythermalcomfort's example call, 25 °C and 50 %", () => {
    const slot = defaultSlot(heatIndexLu);
    expect(slot.values.get(q.tdb)).toBe(25);
    expect(relativeHumidityOf(slot, DEFAULT_ATMOSPHERIC_PRESSURE)).toBe(50);
  });

  it("asks for the air temperature and the humidity, and declares no option", () => {
    expect(declaredQuantitiesOf(heatIndexLu).map(({ quantity }) => quantity)).toEqual([q.tdb, q.rh]);
    expect(optionsOf(heatIndexLu)).toEqual([]);
  });

  it("gives the library's heat index at its defaults, at the shown precision", () => {
    // pythermalcomfort's `heat_index_lu(tdb=25, rh=50)` gives 25.0.
    const outputs = heatIndexLuDefaults();
    expect(outputNumber(outputs, q.hi)).toBe(heat_index_lu({ tdb: 25, rh: 50, round_output: false }).hi);
    expect(formatResultCell(heatIndexLu, outputs, q.hi, unitSystem.si, [])).toEqual({ kind: "text", text: "25 °C" });
  });

  it("lists the heat index alone in its table and scans it, with no stress category", () => {
    expect(heatIndexLu.table).toEqual([q.hi]);
    expect(scanOutputsOf(heatIndexLu)).toEqual([q.hi]);
  });

  it("paints its one default band below 27 °C on its Dynamic chart of tdb and rh, and leaves the warmer air unpainted", () => {
    const chart = dynamicChartOf(heatIndexLu);
    expect(chart?.axes).toEqual({ x: q.tdb, y: q.rh });
    expect(scanOutputOf(heatIndexLu, q.hi).defaultEdge).toBe(27);
    const request = chartRequestFor(heatIndexLu, defaultSlot(heatIndexLu));
    const bands = defaultBandListOf(heatIndexLu, q.hi);
    const spec = dynamicSpec({ ...request, output: q.hi, bands }, chart!.axes);
    const frame = dynamicScanFrameFor(heatIndexLu, q.hi, chart!.axes, request.entryModes, request.atmosphericPressure);
    const { values } = scannedField(frame, request.slots[0].slot);
    const region = regionOf(spec, bandFillsOf(spec)[0]);
    expect(region).toEqual(heldBetween(values, { upper: 27 }, false));
    expect(region.flat()).toContain(true);
    expect(region.flat()).toContain(false);
  });
});
