import { PHS_INFO } from "jsthermalcomfort";
import { describe, expect, it } from "vitest";
import { copy } from "$lib/text/copy";
import { humidityMode } from "./entryModes";
import { defaultRounding, formatNumber } from "./numberFormat";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities, type Quantity } from "./quantities";
import { displayUnitFor, labelWithUnit, libraryUnitConversion, numberInUnit, numberWithUnit, resultRoundingOf, textWithUnit, toHeldUnit, valueWithUnit } from "./units";
import { unitSystem } from "./unitSystem";

describe("displayUnitFor", () => {
  it("converts temperature between °C and °F", () => {
    const fahrenheit = displayUnitFor(quantities.tdb, unitSystem.ip);
    expect(fahrenheit.symbol).toBe("°F");
    expect(fahrenheit.fromSi(0)).toBeCloseTo(32);
    expect(fahrenheit.fromSi(100)).toBeCloseTo(212);
    expect(fahrenheit.toSi(212)).toBeCloseTo(100);
    expect(fahrenheit.toSi(-40)).toBeCloseTo(-40);
  });

  it("converts a temperature difference by the degree's size alone, with no 32 °F offset", () => {
    const celsius = displayUnitFor(quantities["tr - tdb"], unitSystem.si);
    expect([celsius.symbol, celsius.step, celsius.fromSi(70)]).toEqual(["°C", 0.1, 70]);
    const fahrenheit = displayUnitFor(quantities["tr - tdb"], unitSystem.ip);
    expect([fahrenheit.symbol, fahrenheit.step]).toEqual(["°F", 0.1]);
    expect(fahrenheit.fromSi(0)).toBe(0);
    expect(fahrenheit.fromSi(-30)).toBeCloseTo(-54);
    expect(fahrenheit.fromSi(70)).toBeCloseTo(126);
    expect(fahrenheit.toSi(126)).toBeCloseTo(70);
  });

  it("converts air speed between m/s and fpm, not the library's fps", () => {
    const feetPerMinute = displayUnitFor(quantities.v, unitSystem.ip);
    expect(feetPerMinute.symbol).toBe("fpm");
    expect(feetPerMinute.fromSi(1)).toBeCloseTo(196.85, 2);
    expect(feetPerMinute.toSi(196.850394)).toBeCloseTo(1, 6);
  });

  it("converts pressure from the library's pascals to kPa and inHg", () => {
    const kilopascals = displayUnitFor(quantities.pa, unitSystem.si);
    expect(kilopascals.symbol).toBe("kPa");
    expect(kilopascals.fromSi(2700)).toBe(2.7);
    expect(kilopascals.toSi(2.7)).toBeCloseTo(2700, 9);
    const inchesOfMercury = displayUnitFor(quantities.pa, unitSystem.ip);
    expect(inchesOfMercury.fromSi(101325)).toBeCloseTo(29.92, 2);
    expect(inchesOfMercury.toSi(29.92)).toBeCloseTo(101325, -1);
  });

  it("shows atmospheric pressure in kPa in SI, stepping by 0.1 and keeping 101325 Pa whole, and in inHg in IP", () => {
    const kilopascals = displayUnitFor(quantities.p_atm, unitSystem.si);
    expect([kilopascals.symbol, kilopascals.step]).toEqual(["kPa", 0.1]);
    expect(kilopascals.fromSi(101325)).toBe(101.325);
    expect(kilopascals.toSi(101.325)).toBe(101325);
    expect(formatNumber(kilopascals.fromSi(101325))).toBe("101.33");
    const inchesOfMercury = displayUnitFor(quantities.p_atm, unitSystem.ip);
    expect(inchesOfMercury.fromSi(101325)).toBeCloseTo(29.92, 2);
    expect(inchesOfMercury.toSi(29.92)).toBeCloseTo(101325, -1);
  });

  it("shows humidity ratio in g/kg, so 30, 50 and 70 % relative humidity at 25 °C read apart", () => {
    const gramsPerKilogram = displayUnitFor(quantities.hr, unitSystem.si);
    expect(gramsPerKilogram.symbol).toBe("g/kg");
    const shown = [30, 50, 70].map((rh) =>
      formatNumber(gramsPerKilogram.fromSi(humidityMode.humidityRatio.fromRelativeHumidity(rh, 25, DEFAULT_ATMOSPHERIC_PRESSURE))),
    );
    expect(shown).toEqual(["5.89", "9.88", "13.92"]);
    expect(gramsPerKilogram.toSi(9.88)).toBeCloseTo(0.00988, 12);
  });

  it("shows humidity ratio in the deployed tool's lb/klb in IP, the same number as g/kg", () => {
    const poundsPerKilopound = displayUnitFor(quantities.hr, unitSystem.ip);
    expect(poundsPerKilopound.symbol).toBe("lb/klb");
    expect(poundsPerKilopound.fromSi(0.00988)).toBeCloseTo(9.88, 12);
    expect(poundsPerKilopound.toSi(13.92)).toBeCloseTo(0.01392, 12);
    const stored = humidityMode.humidityRatio.fromRelativeHumidity(50, 25, DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(poundsPerKilopound.toSi(poundsPerKilopound.fromSi(stored))).toBeCloseTo(stored, 15);
  });

  it("is the identity in SI and for quantities that do not convert", () => {
    for (const quantity of [quantities.tdb, quantities.v, quantities.met, quantities.clo, quantities.rh]) {
      expect(displayUnitFor(quantity, unitSystem.si).fromSi(1.234)).toBe(1.234);
    }
    expect(displayUnitFor(quantities.met, unitSystem.ip).fromSi(1.1)).toBe(1.1);
    expect(displayUnitFor(quantities.rh, unitSystem.ip).symbol).toBe("%");
  });

  it("shows a duration in minutes and a mass in grams, the library's units, in both systems", () => {
    const duration: Quantity = { key: "a duration", kind: "duration", label: "A duration" };
    const mass: Quantity = { key: "a mass", kind: "mass", label: "A mass" };
    for (const system of Object.values(unitSystem)) {
      const minutes = displayUnitFor(duration, system);
      const grams = displayUnitFor(mass, system);
      expect([minutes.symbol, minutes.step, minutes.fromSi(480)]).toEqual(["min", 1, 480]);
      expect([grams.symbol, grams.step, grams.fromSi(5841.9)]).toEqual(["g", 1, 5841.9]);
    }
  });

  it("shows a risk level as the bare number, stepping by 0.1, in both systems", () => {
    const riskLevel: Quantity = { key: "a risk level", kind: "riskLevel", label: "A risk level" };
    for (const system of Object.values(unitSystem)) {
      const unit = displayUnitFor(riskLevel, system);
      expect([unit.symbol, unit.step, unit.fromSi(2.1), unit.toSi(2.1)]).toEqual(["", 0.1, 2.1, 2.1]);
    }
  });

  it("shows an evaporative load in the library's W·min/m², unconverted, in both systems", () => {
    for (const system of Object.values(unitSystem)) {
      const unit = displayUnitFor(quantities.evap_load_wm2_min, system);
      expect([unit.symbol, unit.fromSi(120), unit.toSi(120)]).toEqual([PHS_INFO.outputs.evap_load_wm2_min.unit, 120, 120]);
    }
  });

  it("round-trips without drift", () => {
    for (const quantity of Object.values(quantities)) {
      for (const system of Object.values(unitSystem)) {
        const unit = displayUnitFor(quantity, system);
        for (const value of [-40, 0, 0.1, 25.37, 1000]) {
          expect(unit.toSi(unit.fromSi(value))).toBeCloseTo(value, 10);
        }
      }
    }
  });

  it("takes the step from the displayed unit", () => {
    expect(displayUnitFor(quantities.v, unitSystem.si).step).toBe(0.05);
    expect(displayUnitFor(quantities.v, unitSystem.ip).step).toBe(10);
    expect(displayUnitFor(quantities.tdb, unitSystem.ip).step).toBe(0.1);
    // 1 g/kg is the deployed tool's input step of 0.001 kg/kg.
    expect(displayUnitFor(quantities.hr, unitSystem.si).step).toBe(1);
    expect(displayUnitFor(quantities.hr, unitSystem.ip).step).toBe(1);
  });
});

describe("labelWithUnit", () => {
  it("puts the display unit in brackets after the label", () => {
    expect(labelWithUnit(quantities.tdb, displayUnitFor(quantities.tdb, unitSystem.ip))).toBe("Dry-bulb air temperature (°F)");
  });

  it("is the bare label when the unit has no symbol", () => {
    expect(labelWithUnit(quantities.pmv, displayUnitFor(quantities.pmv, unitSystem.si))).toBe(quantities.pmv.label);
  });
});

describe("textWithUnit", () => {
  it("puts the unit in brackets after text that is no quantity's label, and leaves it bare without a symbol", () => {
    expect(textWithUnit("Mean radiant temperature before", displayUnitFor(quantities.tr, unitSystem.ip))).toBe("Mean radiant temperature before (°F)");
    expect(textWithUnit("Fraction", displayUnitFor(quantities.f_svv, unitSystem.si))).toBe("Fraction");
  });
});

describe("valueWithUnit", () => {
  it("puts the symbol after the value, a space between them", () => {
    expect(valueWithUnit("6.15", displayUnitFor(quantities.ppd, unitSystem.si))).toBe("6.15 %");
    expect(valueWithUnit("≤ 0.2", displayUnitFor(quantities.v, unitSystem.si))).toBe("≤ 0.2 m/s");
  });

  it("is the bare value when the unit has no symbol", () => {
    expect(valueWithUnit("0.5", displayUnitFor(quantities.pmv, unitSystem.si))).toBe("0.5");
  });
});

describe("numberInUnit", () => {
  it("converts the SI number to the display unit and formats it, with no symbol", () => {
    expect(numberInUnit(25, displayUnitFor(quantities.tdb, unitSystem.ip))).toBe("77");
  });

  it("is the dash for a value that is not a finite number", () => {
    expect(numberInUnit(Number.NaN, displayUnitFor(quantities.tdb, unitSystem.si))).toBe(copy.notAvailable);
  });
});

describe("numberWithUnit", () => {
  it("converts the SI number to the display unit, formats it and adds the symbol", () => {
    expect(numberWithUnit(25, displayUnitFor(quantities.tdb, unitSystem.si))).toBe("25 °C");
    expect(numberWithUnit(25, displayUnitFor(quantities.tdb, unitSystem.ip))).toBe("77 °F");
  });

  it("is the bare number when the unit has no symbol", () => {
    expect(numberWithUnit(0.126, displayUnitFor(quantities.pmv, unitSystem.si))).toBe("0.13");
  });

  it("is the dash for a value that is not a finite number", () => {
    const celsius = displayUnitFor(quantities.tdb, unitSystem.si);
    expect(numberWithUnit(Number.NaN, celsius)).toBe(copy.notAvailable);
    expect(numberWithUnit(Number.POSITIVE_INFINITY, celsius)).toBe(copy.notAvailable);
  });
});

describe("resultRoundingOf", () => {
  it("rounds a result as the library rounds its kind: to one decimal for a temperature, a percentage, a duration and a mass", () => {
    for (const quantity of [quantities.tmp_cmf, quantities.ppd, quantities.d_lim_t_re, quantities.sweat_loss_g]) {
      expect(resultRoundingOf(quantity), quantity.key).toEqual({ decimals: 1 });
    }
  });

  it("rounds a risk level down to one decimal, so a level just under a whole number does not read as it", () => {
    const { risk_level_interpolated } = quantities;
    expect(numberWithUnit(1.957, displayUnitFor(risk_level_interpolated, unitSystem.si), resultRoundingOf(risk_level_interpolated))).toBe("1.9");
  });

  it("keeps the formatter's two decimals for a kind with none of its own, PMV's among them", () => {
    expect(resultRoundingOf(quantities.pmv)).toBe(defaultRounding);
    expect(defaultRounding).toEqual({ decimals: 2 });
  });

  it("is what numberWithUnit formats to when it is passed, in either unit system", () => {
    const rounding = resultRoundingOf(quantities.ppd);
    expect(numberWithUnit(5.067, displayUnitFor(quantities.ppd, unitSystem.si), rounding)).toBe("5.1 %");
    expect(numberWithUnit(24.567, displayUnitFor(quantities.tmp_cmf, unitSystem.ip), resultRoundingOf(quantities.tmp_cmf))).toBe("76.2 °F");
  });
});

describe("the remaining models' kinds (ADR-0002 decision 104)", () => {
  /** A row of `kind`, to read its units before any quantity of it exists. */
  const of = (kind: Quantity["kind"]): Quantity => ({ key: `a ${kind}`, kind, label: `A ${kind}` });

  it("shows an air permeability in the library's l/(m² s) in both systems, stepped by 1: units_converter converts none", () => {
    for (const system of Object.values(unitSystem)) {
      const unit = displayUnitFor(of("airPermeability"), system);
      expect([unit.symbol, unit.step, unit.fromSi(8), unit.toSi(8)]).toEqual(["l/(m² s)", 1, 8, 8]);
    }
  });

  it("shows a temperature gradient in the library's °C/m in SI, stepped by 0.1", () => {
    const unit = displayUnitFor(of("temperatureGradient"), unitSystem.si);
    expect([unit.symbol, unit.step, unit.fromSi(4), unit.toSi(4)]).toEqual(["°C/m", 0.1, 4, 4]);
  });

  it("shows a temperature gradient in °F/ft in IP, as ASHRAE 55 and the deployed tool do, with no 32 °F offset", () => {
    const unit = displayUnitFor(of("temperatureGradient"), unitSystem.ip);
    expect([unit.symbol, unit.step]).toEqual(["°F/ft", 0.1]);
    // ASHRAE 55-2020 addendum a, §5.3.3.4: the limit 7.82 °C/m is written 4.29 °F/ft.
    expect(unit.fromSi(7.82)).toBeCloseTo(4.29, 2);
    expect(unit.fromSi(0)).toBe(0);
    expect(unit.toSi(unit.fromSi(3))).toBeCloseTo(3, 9);
  });

  it("shows a duration in hours, IREQ's, in the library's h in both systems, apart from the minutes of PHS's duration", () => {
    for (const system of Object.values(unitSystem)) {
      const unit = displayUnitFor(of("durationInHours"), system);
      expect([unit.symbol, unit.step, unit.fromSi(1.5), unit.toSi(1.5)]).toEqual(["h", 0.1, 1.5, 1.5]);
    }
  });

  it("rounds a duration in hours to one decimal, as `ireq` rounds `dle_min` and `dle_neutral`", () => {
    expect(resultRoundingOf(of("durationInHours"))).toEqual({ decimals: 1 });
  });

  it("shows a coefficient, `pmv_a`'s and `pmv_e`'s, as the bare number in both systems, stepped by 0.01", () => {
    for (const system of Object.values(unitSystem)) {
      const unit = displayUnitFor(of("coefficient"), system);
      expect([unit.symbol, unit.step, unit.fromSi(0.293), unit.toSi(0.293)]).toEqual(["", 0.01, 0.293, 0.293]);
    }
  });

  it("shows an index with no unit, ESI's and THI's, as the bare number in both systems, stepped by 0.1", () => {
    for (const system of Object.values(unitSystem)) {
      const unit = displayUnitFor(of("index"), system);
      expect([unit.symbol, unit.step, unit.fromSi(72.4), unit.toSi(72.4)]).toEqual(["", 0.1, 72.4, 72.4]);
    }
  });

  it("rounds an index to one decimal, as `esi` and `thi` round their outputs", () => {
    expect(resultRoundingOf(of("index"))).toEqual({ decimals: 1 });
  });

  it("rounds a clothing insulation result to one decimal, as `ireq` rounds its insulations", () => {
    expect(resultRoundingOf(of("clothingInsulation"))).toEqual({ decimals: 1 });
  });

  it("rounds an irradiance and a temperature difference to one decimal, as `solar_gain` rounds `erf` and `delta_mrt`", () => {
    expect(resultRoundingOf(of("irradiance"))).toEqual({ decimals: 1 });
    expect(resultRoundingOf(of("temperatureDifference"))).toEqual({ decimals: 1 });
  });
});

describe("libraryUnitConversion", () => {
  it("converts an air speed held in m/s to the km/h `wind_chill_temperature` takes `v` in", () => {
    expect(libraryUnitConversion(quantities.v, "km/h")(5)).toBeCloseTo(18, 12);
  });

  it("converts an atmospheric pressure held in Pa to the hPa `pet_steady` takes `p_atm` in", () => {
    expect(libraryUnitConversion(quantities.p_atm, "hPa")(DEFAULT_ATMOSPHERIC_PRESSURE)).toBeCloseTo(1013.25, 12);
  });

  it("hands over a value already in the unit the app holds it in, or with no unit, as it is", () => {
    expect(libraryUnitConversion(quantities.v, "m/s")(0.1)).toBe(0.1);
    expect(libraryUnitConversion(quantities.p_atm, "Pa")(DEFAULT_ATMOSPHERIC_PRESSURE)).toBe(DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(libraryUnitConversion(quantities.tdb, "°C")(25)).toBe(25);
    expect(libraryUnitConversion(quantities.rh, undefined)(50)).toBe(50);
  });

  it("throws for a unit it does not know, and for a known unit of another kind", () => {
    expect(() => libraryUnitConversion(quantities.v, "mph")).toThrow("mph");
    expect(() => libraryUnitConversion(quantities.tdb, "km/h")).toThrow("km/h");
  });
});

describe("toHeldUnit", () => {
  it("converts a value in the unit a model's info gives its key back to the unit the app holds it in: km/h to m/s, hPa to Pa", () => {
    expect(toHeldUnit(quantities.v, "km/h")(18)).toBeCloseTo(5, 12);
    expect(toHeldUnit(quantities.p_atm, "hPa")(1013.25)).toBeCloseTo(DEFAULT_ATMOSPHERIC_PRESSURE, 9);
  });

  it("hands over a value already in the held unit, or with no unit, as it is", () => {
    expect(toHeldUnit(quantities.v, "m/s")(0.1)).toBe(0.1);
    expect(toHeldUnit(quantities.rh, undefined)(50)).toBe(50);
  });

  it("throws as libraryUnitConversion does, for a unit it does not know or knows for another kind", () => {
    expect(() => toHeldUnit(quantities.v, "mph")).toThrow("mph");
    expect(() => toHeldUnit(quantities.tdb, "km/h")).toThrow("km/h");
  });
});
