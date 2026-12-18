import { describe, expect, it } from "vitest";
import { wind_chill_temperature } from "jsthermalcomfort";
import { bandListUpTo } from "$lib/core/bands";
import { bandFillsOf, regionOf } from "$lib/core/charts/chartTestPaths";
import { chartRequestFor } from "$lib/core/charts/chartTestRequests";
import { dynamicSpec } from "$lib/core/charts/dynamicChart";
import { dynamicChartOf, optionsOf } from "$lib/core/modelDeclaration";
import { outputNumber, runOn } from "$lib/core/modelRun";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities } from "$lib/core/quantities";
import { formatResultCell } from "$lib/core/resultCell";
import { defaultSlot, withEnteredValues } from "$lib/core/slot";
import { unitSystem } from "$lib/core/unitSystem";
import { windChillTemperature } from "./windChillTemperature";

const q = quantities;
const atDefaults = () => runOn(defaultSlot(windChillTemperature), windChillTemperature, DEFAULT_ATMOSPHERIC_PRESSURE);

describe("Wind Chill Temperature", () => {
  it("starts at pythermalcomfort's example call, -5 °C and 5.5 km/h, held as m/s", () => {
    const slot = defaultSlot(windChillTemperature);
    expect(slot.values.get(q.tdb)).toBe(-5);
    expect((slot.values.get(q.v) ?? Number.NaN) * 3.6).toBeCloseTo(5.5, 12);
  });

  it("declares no option", () => {
    expect(optionsOf(windChillTemperature)).toEqual([]);
  });

  it("gives the library's number at its defaults, at the shown precision", () => {
    // pythermalcomfort's `wind_chill_temperature(tdb=-5, v=5.5)` gives -7.5.
    expect(outputNumber(atDefaults(), q.wct)).toBeCloseTo(-7.5, 1);
  });

  it("hands the library an entered 5 m/s as 18 km/h, and gives the library's result for 18 km/h", () => {
    const slot = withEnteredValues(defaultSlot(windChillTemperature), new Map([[q.v, 5]]));
    const expected = wind_chill_temperature({ tdb: -5, v: 18, round_output: false }).wct ?? Number.NaN;
    expect(outputNumber(runOn(slot, windChillTemperature, DEFAULT_ATMOSPHERIC_PRESSURE), q.wct)).toBeCloseTo(expected, 12);
    expect(expected).not.toBeCloseTo(wind_chill_temperature({ tdb: -5, v: 5, round_output: false }).wct ?? Number.NaN, 1);
  });

  it("shows the wind chill temperature in the table and scans it", () => {
    expect(windChillTemperature.table).toEqual([q.wct]);
    expect(windChillTemperature.scan.outputs.map(({ output }) => output)).toEqual([q.wct]);
    expect(formatResultCell(windChillTemperature, atDefaults(), q.wct, unitSystem.si, [])).toEqual({ kind: "text", text: "-7.5 °C" });
  });

  it("paints its one Band below the default Edge, -10 °C, on part of its Dynamic chart of tdb and v", () => {
    const chart = dynamicChartOf(windChillTemperature);
    expect(chart?.axes).toEqual({ x: q.tdb, y: q.v });
    const [scanned] = windChillTemperature.scan.outputs;
    expect(scanned.defaultEdge).toBe(-10);
    const spec = dynamicSpec({ ...chartRequestFor(windChillTemperature, defaultSlot(windChillTemperature)), bands: bandListUpTo(-10) }, chart!.axes);
    const [fill] = bandFillsOf(spec);
    const painted = regionOf(spec, fill!).flat();
    expect(painted).toContain(true);
    expect(painted).toContain(false);
  });
});
