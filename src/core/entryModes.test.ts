import { psy_ta_rh } from "jsthermalcomfort";
import { describe, expect, it } from "vitest";
import { DEW_POINT_LOWER_END, humidityMode } from "./entryModes";
import { formatNumber } from "./numberFormat";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities } from "./quantities";

describe("humidityMode", () => {
  it("names the library quantity each mode enters", () => {
    expect(humidityMode.relativeHumidity.quantity).toBe(quantities.rh);
    expect(humidityMode.humidityRatio.quantity).toBe(quantities.hr);
    expect(humidityMode.dewPoint.quantity).toBe(quantities.dew_point_tmp);
    expect(humidityMode.wetBulb.quantity).toBe(quantities.wet_bulb_tmp);
    expect(humidityMode.vapourPressure.quantity).toBe(quantities.pa);
  });

  it("enters humidity ratio in the library's kg/kg at full precision", () => {
    expect(humidityMode.humidityRatio.fromRelativeHumidity(50, 25, DEFAULT_ATMOSPHERIC_PRESSURE)).toBeCloseTo(0.0098815997472, 13);
  });

  it("is the identity under relative humidity entry", () => {
    expect(humidityMode.relativeHumidity.toRelativeHumidity(50, 25, DEFAULT_ATMOSPHERIC_PRESSURE)).toBe(50);
    expect(humidityMode.relativeHumidity.fromRelativeHumidity(50, 25, DEFAULT_ATMOSPHERIC_PRESSURE)).toBe(50);
  });

  // ADR-0002 decision 46's note of 2026-12-14.
  it("enters 0 %, which has no dew point, as the dew point's lower end of -100 °C, which reads back as 0 %", () => {
    const { dewPoint } = humidityMode;
    expect(DEW_POINT_LOWER_END).toBe(-100);
    expect(psy_ta_rh(25, 0).dew_point_tmp).toBeNaN();
    expect(dewPoint.fromRelativeHumidity(0, 25, DEFAULT_ATMOSPHERIC_PRESSURE)).toBe(DEW_POINT_LOWER_END);
    expect(formatNumber(dewPoint.toRelativeHumidity(DEW_POINT_LOWER_END, 25, DEFAULT_ATMOSPHERIC_PRESSURE))).toBe("0");
  });

  it("enters every other relative humidity as the library's dew point", () => {
    for (const rh of [0.001, 50, 100]) {
      expect(humidityMode.dewPoint.fromRelativeHumidity(rh, 25, DEFAULT_ATMOSPHERIC_PRESSURE), `${rh} %`).toBe(psy_ta_rh(25, rh).dew_point_tmp);
    }
  });

  it("converts every relative humidity from 0 to 100 into a finite number, in every mode", () => {
    for (const mode of Object.values(humidityMode)) {
      for (const rh of [0, 0.001, 50, 100]) {
        for (const tdb of [-40, 0, 25, 50]) {
          expect(Number.isFinite(mode.fromRelativeHumidity(rh, tdb, DEFAULT_ATMOSPHERIC_PRESSURE)), `${mode.id}, ${rh} % at ${tdb} °C`).toBe(true);
        }
      }
    }
  });
});
