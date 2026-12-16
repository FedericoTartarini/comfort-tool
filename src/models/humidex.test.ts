import { describe, expect, it } from "vitest";
import { HUMIDEX_INFO } from "jsthermalcomfort";
import { bandListOf } from "$lib/core/bands";
import { bandFillsOf, regionOf } from "$lib/core/charts/chartTestPaths";
import { chartRequestFor } from "$lib/core/charts/chartTestRequests";
import { dynamicSpec } from "$lib/core/charts/dynamicChart";
import { declaredChoice } from "$lib/core/declarationTestSlots";
import { humidityMode } from "$lib/core/entryModes";
import { choiceValuesOf, classifierOf, declaredQuantitiesOf, dynamicChartOf, optionsOf } from "$lib/core/modelDeclaration";
import { outputNumber, outputValue, runOn } from "$lib/core/modelRun";
import { palette } from "$lib/core/palette";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities } from "$lib/core/quantities";
import { formatResultCell } from "$lib/core/resultCell";
import { defaultSlot, relativeHumidityOf, withEnteredValues, withOption } from "$lib/core/slot";
import { unitSystem } from "$lib/core/unitSystem";
import { humidex } from "./humidex";

const q = quantities;
const formula = declaredChoice(humidex);
const atDefaults = () => runOn(defaultSlot(humidex), humidex, DEFAULT_ATMOSPHERIC_PRESSURE);

describe("Humidex", () => {
  it("starts at pythermalcomfort's example call, 25 °C and 50 %, under the formula rana", () => {
    const slot = defaultSlot(humidex);
    expect(slot.values.get(q.tdb)).toBe(25);
    expect(relativeHumidityOf(slot, DEFAULT_ATMOSPHERIC_PRESSURE)).toBe(50);
    expect(slot.options.get(formula)).toBe("rana");
  });

  it("declares one option, the formula, and no input calculator", () => {
    expect(optionsOf(humidex)).toEqual([formula]);
    expect(declaredQuantitiesOf(humidex).filter((input) => input.calculators)).toEqual([]);
  });

  it("offers the formulas of the model info's `allowed` list, in the library's order", () => {
    expect(formula.key).toBe("model");
    expect(choiceValuesOf(humidex, formula)).toEqual(HUMIDEX_INFO.inputs.model.allowed);
  });

  it("gives the library's numbers at its defaults, at the shown precision", () => {
    // pythermalcomfort's `humidex(tdb=25, rh=50)` gives 28.2, "Little or no discomfort".
    const outputs = atDefaults();
    expect(outputNumber(outputs, q.humidex)).toBeCloseTo(28.23, 2);
    expect(outputValue(outputs, q.discomfort)).toBe("Little or no discomfort");
  });

  it("gives saturated air's humidex for the vapour pressure its bound's text shows at 25 °C, 3.17 kPa", () => {
    // 3.17 kPa converts back to 100.02 %, which the library's `humidex` throws for, so the run is given the
    // bound's end, 100 % (ADR-0002 decision 56's note of 2026-12-17). The library gives 37.01 at 25 °C and 100 %.
    const slot = withEnteredValues(defaultSlot(humidex), new Map([[q.pa, 3170]]));
    expect(humidityMode.vapourPressure.toRelativeHumidity(3170, 25, DEFAULT_ATMOSPHERIC_PRESSURE)).toBeGreaterThan(100);
    const saturated = withEnteredValues(defaultSlot(humidex), new Map([[q.rh, 100]]));
    const outputs = runOn(slot, humidex, DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(outputNumber(outputs, q.humidex)).toBe(outputNumber(runOn(saturated, humidex, DEFAULT_ATMOSPHERIC_PRESSURE), q.humidex));
    expect(outputNumber(outputs, q.humidex)).toBeCloseTo(37.01, 2);
  });

  it("shows the discomfort as a Band badge, then the humidex as a number", () => {
    expect(humidex.table).toEqual([q.discomfort, q.humidex]);
    const outputs = atDefaults();
    expect(formatResultCell(humidex, outputs, q.discomfort, unitSystem.si, [])).toEqual({
      kind: "band",
      label: "Little or no discomfort",
      colors: { fill: "#fed976", foreground: palette.foreground },
    });
    expect(formatResultCell(humidex, outputs, q.humidex, unitSystem.si, [])).toEqual({ kind: "text", text: "28.23 °C" });
  });

  it("shows the library's \"Heat stroke probable\" and a dash where masterson gives no number, at 25 °C and 0 %", () => {
    const slot = withOption(withEnteredValues(defaultSlot(humidex), new Map([[q.rh, 0]])), formula, "masterson");
    const outputs = runOn(slot, humidex, DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(outputValue(outputs, q.humidex)).toBeNull();
    expect(formatResultCell(humidex, outputs, q.discomfort, unitSystem.si, [])).toEqual({
      kind: "band",
      label: "Heat stroke probable",
      colors: { fill: "#b10026", foreground: "#ffffff" },
    });
    expect(formatResultCell(humidex, outputs, q.humidex, unitSystem.si, [])).toEqual({ kind: "text", text: "—" });
  });

  it("paints all six discomforts on its Dynamic chart of tdb and rh, under either formula", () => {
    const chart = dynamicChartOf(humidex);
    expect(chart?.axes).toEqual({ x: q.tdb, y: q.rh });
    const bands = bandListOf(classifierOf(humidex.info, q.discomfort));
    expect(bands.labels).toHaveLength(6);
    for (const value of choiceValuesOf(humidex, formula)) {
      const slot = withOption(defaultSlot(humidex), formula, value);
      const spec = dynamicSpec({ ...chartRequestFor(humidex, slot), bands }, chart!.axes);
      const fills = bandFillsOf(spec);
      expect(fills.map(({ label }) => label), value).toEqual(bands.labels);
      for (const fill of fills) {
        expect(regionOf(spec, fill).flat(), `${value}: ${fill.label} is painted somewhere`).toContain(true);
      }
    }
  });
});
