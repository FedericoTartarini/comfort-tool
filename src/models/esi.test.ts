import { describe, expect, it } from "vitest";
import { esi as esiFunction } from "jsthermalcomfort";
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
import { esi } from "./esi";

const q = quantities;
const esiDefaults = () => runOn(defaultSlot(esi), esi, DEFAULT_ATMOSPHERIC_PRESSURE);

describe("Environmental Stress Index", () => {
  it("starts at pythermalcomfort's example call, 30.2 °C, 42.2 % and 766 W/m²", () => {
    const slot = defaultSlot(esi);
    expect(slot.values.get(q.tdb)).toBe(30.2);
    expect(relativeHumidityOf(slot, DEFAULT_ATMOSPHERIC_PRESSURE)).toBeCloseTo(42.2, 9);
    expect(slot.values.get(q.sol_radiation_global)).toBe(766);
  });

  it("asks for the air temperature, the humidity and the global solar radiation, and declares no option", () => {
    expect(declaredQuantitiesOf(esi).map(({ quantity }) => quantity)).toEqual([q.tdb, q.rh, q.sol_radiation_global]);
    expect(optionsOf(esi)).toEqual([]);
  });

  it("gives the library's index at its defaults, at the shown precision", () => {
    // pythermalcomfort's `esi(tdb=30.2, rh=42.2, sol_radiation_global=766)` gives 26.2.
    const outputs = esiDefaults();
    expect(outputNumber(outputs, q.esi)).toBeCloseTo(
      esiFunction({ tdb: 30.2, rh: 42.2, sol_radiation_global: 766, round_output: false }).esi,
      9,
    );
    expect(formatResultCell(esi, outputs, q.esi, unitSystem.si, [])).toEqual({ kind: "text", text: "26.2" });
  });

  it("lists the index in its table and scans it", () => {
    expect(esi.table).toEqual([q.esi]);
    expect(scanOutputsOf(esi)).toEqual([q.esi]);
  });

  it("paints its one default band below 26.2 on its Dynamic chart of tdb and rh, and leaves the more stressful air unpainted", () => {
    const chart = dynamicChartOf(esi);
    expect(chart?.axes).toEqual({ x: q.tdb, y: q.rh });
    expect(scanOutputOf(esi, q.esi).defaultEdge).toBe(26.2);
    const request = chartRequestFor(esi, defaultSlot(esi));
    const bands = defaultBandListOf(esi, q.esi);
    const spec = dynamicSpec({ ...request, output: q.esi, bands }, chart!.axes);
    const frame = dynamicScanFrameFor(esi, q.esi, chart!.axes, request.entryModes, request.atmosphericPressure);
    const { values } = scannedField(frame, request.slots[0].slot);
    const region = regionOf(spec, bandFillsOf(spec)[0]);
    expect(region).toEqual(heldBetween(values, { upper: 26.2 }, false));
    expect(region.flat()).toContain(true);
    expect(region.flat()).toContain(false);
  });
});
