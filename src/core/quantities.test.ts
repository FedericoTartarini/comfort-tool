import { describe, expect, it, vi } from "vitest";
import * as jsthermalcomfort from "jsthermalcomfort";
import {
  ADAPTIVE_ASHRAE_INFO,
  ADAPTIVE_EN_INFO,
  CLO_TOUT_INFO,
  DISCOMFORT_INDEX_INFO,
  HEAT_INDEX_ROTHFUSZ_INFO,
  PHS_INFO,
  PMV_PPD_ASHRAE_INFO,
  SOLAR_GAIN_INFO,
  SPORTS_HEAT_STRESS_RISK_INFO,
  UTCI_INFO,
} from "jsthermalcomfort";
import type { ModelInfo, ModelOutputs } from "jsthermalcomfort";
import { registeredModels } from "$lib/models";
import type { ModelDeclaration } from "./modelDeclaration";
import { toLibraryUnits, inputsReader, optionsReader, resolveQuantities } from "./libraryInputs";
import { outputValue, runOn } from "./modelRun";
import { formatNumber } from "./numberFormat";
import { DEFAULT_ATMOSPHERIC_PRESSURE, kindBounds, quantities, quantityFor, type Quantity, type QuantityKind } from "./quantities";
import { defaultSlot } from "./slot";
import { displayUnitFor, resultRoundingOf, unconvertedUnitFor } from "./units";
import { unitSystem } from "./unitSystem";

/** The arguments of the last call of each library function, by export name. */
const lastCalls = vi.hoisted(() => new Map<string, readonly unknown[]>());

// Every function the package exports, wrapped to record its arguments and
// otherwise unchanged, as `modelDeclarationCall.test.ts` wraps them: a
// declaration's `run` calls the wrapper, which tells which inputs it passes.
vi.mock("jsthermalcomfort", async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  return Object.fromEntries(
    Object.entries(actual).map(([name, value]) => {
      if (typeof value !== "function") {
        return [name, value];
      }
      const original = value as (...args: unknown[]) => unknown;
      return [
        name,
        (...args: unknown[]) => {
          lastCalls.set(name, args);
          return original(...args);
        },
      ];
    }),
  );
});

/**
 * Quantities no `_INFO` key names. An entry mode or a derivation names the
 * temperature and humidity representations the app converts to the library's
 * own inputs before calling it (ADR-0002 decisions 2 and 15); `clo_dynamic` is the
 * clothing insulation entered already corrected, where a model info names
 * `clo` alone (ADR-0002 decision 54).
 */
const appOwnedQuantities = new Set(["operative_tmp", "hr", "dew_point_tmp", "wet_bulb_tmp", "clo_dynamic"]);

/** The keys `info` names a quantity by: its numeric inputs, its outputs and its derived checks. */
function infoKeysOf(info: ModelInfo): string[] {
  const numericInputs = Object.entries(info.inputs).filter(([, field]) => field.kind === "numeric");
  return [...numericInputs.map(([key]) => key), ...Object.keys(info.outputs), ...Object.keys(info.derived ?? {})];
}

/**
 * Keys the input calculators' model infos name that the table has no row for
 * (ADR-0002 decision 75). `floor_reflectance`: the solar-gain dialog does not
 * ask it, the library's default being the standard's fixed value.
 * `clo_tout`: the predicted clothing insulation is shown on the row it
 * writes, `clo`.
 */
const calculatorKeysWithoutRow = new Set(["floor_reflectance", "clo_tout"]);

const tableKeys = Object.keys(quantities);

/**
 * The keys a registered model names a quantity by: the numeric inputs its
 * `run` passes the library at the model's defaults, the outputs its file
 * names (table and scan) and its info's derived checks. An input left to the
 * library's default needs no row (ADR-0002 decision 93 rule 12): PHS's
 * `weight` or `duration`, never passed, never reaches the app.
 */
function modelKeysOf(model: ModelDeclaration): string[] {
  lastCalls.delete(model.info.name);
  runOn(defaultSlot(model), model, DEFAULT_ATMOSPHERIC_PRESSURE);
  const passed = lastCalls.get(model.info.name)?.[0];
  if (typeof passed !== "object" || passed === null) {
    throw new Error(`${model.info.name}'s run did not call the library function it is named after with an inputs object`);
  }
  const numericInputs = Object.keys(passed).filter((key) => model.info.inputs[key]?.kind === "numeric");
  expect(numericInputs.length, model.info.name).toBeGreaterThan(0);
  const outputs = [...model.table, ...(model.scan?.outputs ?? []).map(({ output }) => output)].map((quantity) => quantity.key);
  return [...numericInputs, ...outputs, ...Object.keys(model.info.derived ?? {})];
}

describe("quantities table drift", () => {
  it("direction 1: has a row for every key a registered model passes, names or derives, and every input, output and derived key an input calculator's info names", () => {
    for (const model of registeredModels) {
      for (const key of modelKeysOf(model)) {
        expect(tableKeys, model.info.name).toContain(key);
      }
    }
    for (const info of [SOLAR_GAIN_INFO, CLO_TOUT_INFO]) {
      for (const key of infoKeysOf(info).filter((named) => !calculatorKeysWithoutRow.has(named))) {
        expect(tableKeys).toContain(key);
      }
    }
    // The check above cannot fail on an exemption the table has since gained a row for.
    for (const key of calculatorKeysWithoutRow) {
      expect(tableKeys, key).not.toContain(key);
    }
  });

  it("direction 2: every table key names a package `_INFO` field or an app-owned quantity", () => {
    const infoExports = Object.entries(jsthermalcomfort).filter(([name]) => name.endsWith("_INFO"));
    const infoNamedKeys = new Set(infoExports.flatMap(([, info]) => infoKeysOf(info as ModelInfo)));
    for (const key of tableKeys) {
      expect(infoNamedKeys.has(key) || appOwnedQuantities.has(key)).toBe(true);
    }
    // The check above cannot fail on an exemption a model info has since named.
    for (const key of appOwnedQuantities) {
      expect(infoNamedKeys.has(key), key).toBe(false);
    }
  });

  it("hi and stress_category are named by HEAT_INDEX_ROTHFUSZ_INFO", () => {
    expect(infoKeysOf(HEAT_INDEX_ROTHFUSZ_INFO)).toEqual(expect.arrayContaining(["hi", "stress_category"]));
  });

  it("utci is named by UTCI_INFO, a temperature", () => {
    expect(infoKeysOf(UTCI_INFO)).toContain("utci");
    expect(quantities.utci.key).toBe("utci");
    expect(quantities.utci.kind).toBe("temperature");
  });

  it("di and discomfort_condition are named by DISCOMFORT_INDEX_INFO, a temperature and a label", () => {
    expect(infoKeysOf(DISCOMFORT_INDEX_INFO)).toEqual(expect.arrayContaining(["di", "discomfort_condition"]));
    expect([quantities.di.key, quantities.di.kind, quantities.di.label]).toEqual(["di", "temperature", "Discomfort Index"]);
    expect([quantities.discomfort_condition.key, quantities.discomfort_condition.kind, quantities.discomfort_condition.label])
      .toEqual(["discomfort_condition", "label", "Discomfort condition"]);
  });

  it("humidex and discomfort are named by HUMIDEX_INFO, a temperature and a label", () => {
    expect(infoKeysOf(jsthermalcomfort.HUMIDEX_INFO)).toEqual(expect.arrayContaining(["humidex", "discomfort"]));
    expect([quantityFor("humidex")?.key, quantityFor("humidex")?.kind, quantityFor("humidex")?.label]).toEqual([
      "humidex",
      "temperature",
      "Humidex",
    ]);
    expect([quantityFor("discomfort")?.key, quantityFor("discomfort")?.kind, quantityFor("discomfort")?.label]).toEqual([
      "discomfort",
      "label",
      "Discomfort",
    ]);
  });

  it("\"tr - tdb\" is named by UTCI_INFO's derived rows, a temperature difference", () => {
    expect(Object.keys(UTCI_INFO.derived)).toContain("tr - tdb");
    expect(quantities["tr - tdb"].key).toBe("tr - tdb");
    expect(quantities["tr - tdb"].kind).toBe("temperatureDifference");
  });

  it("\"pa (kPa)\" is named by UTCI_INFO's derived rows, a vapour pressure, labelled as pa is", () => {
    expect(Object.keys(UTCI_INFO.derived)).toContain("pa (kPa)");
    expect(quantityFor("pa (kPa)")?.key).toBe("pa (kPa)");
    expect(quantityFor("pa (kPa)")?.kind).toBe("pressure");
    expect(quantityFor("pa (kPa)")?.label).toBe("Water vapour partial pressure");
  });

  it("PHS's table and its derived p_a are named by PHS_INFO, each of its kind and label", () => {
    const rows = {
      d_lim_t_re: ["duration", "Exposure limit for rectal temperature"],
      d_lim_loss_50: ["duration", "Exposure limit for water loss, 50% of population"],
      d_lim_loss_95: ["duration", "Exposure limit for water loss, 95% of population"],
      t_re: ["temperature", "Rectal temperature"],
      sweat_loss_g: ["mass", "Sweat loss"],
      p_a: ["pressure", "Water vapour partial pressure"],
    };
    expect([...Object.keys(PHS_INFO.outputs), ...Object.keys(PHS_INFO.derived)]).toEqual(expect.arrayContaining(Object.keys(rows)));
    for (const [key, [kind, label]] of Object.entries(rows)) {
      expect([quantityFor(key)?.key, quantityFor(key)?.kind, quantityFor(key)?.label], key).toEqual([key, kind, label]);
    }
  });

  it("PHS's core and skin temperatures, which its scan lists, are named by PHS_INFO's outputs, each a temperature", () => {
    expect(Object.keys(PHS_INFO.outputs)).toEqual(expect.arrayContaining(["t_cr", "t_sk"]));
    expect([quantityFor("t_cr")?.key, quantityFor("t_cr")?.kind, quantityFor("t_cr")?.label]).toEqual(["t_cr", "temperature", "Core temperature"]);
    expect([quantityFor("t_sk")?.key, quantityFor("t_sk")?.kind, quantityFor("t_sk")?.label]).toEqual(["t_sk", "temperature", "Skin temperature"]);
  });

  it("every output of PHS has a row, the four only Documentation lists too, in the unit PHS_INFO states", () => {
    const rows = {
      t_cr_eq: ["temperature", "Core temperature as a function of the metabolic rate"],
      t_sk_t_cr_wg: ["fraction", "Fraction of the body mass at the skin temperature"],
      sweat_rate_watt: ["irradiance", "Evaporative heat flux due to sweating"],
      evap_load_wm2_min: ["evaporativeLoad", "Accumulated evaporative load"],
    };
    for (const [key, [kind, label]] of Object.entries(rows)) {
      expect([quantityFor(key)?.key, quantityFor(key)?.kind, quantityFor(key)?.label], key).toEqual([key, kind, label]);
    }
    for (const [key, { unit }] of Object.entries(PHS_INFO.outputs)) {
      const quantity = quantityFor(key);
      expect(quantity && displayUnitFor(quantity, unitSystem.si).symbol, key).toBe(unit ?? "");
    }
  });

  it("Sports heat stress risk's outputs are named by SPORTS_HEAT_STRESS_RISK_INFO, each of its kind and label", () => {
    const rows = {
      risk_level_interpolated: ["riskLevel", "Risk level"],
      t_medium: ["temperature", "Threshold temperature for medium risk"],
      t_high: ["temperature", "Threshold temperature for high risk"],
      t_extreme: ["temperature", "Threshold temperature for extreme risk"],
      recommendation: ["label", "Recommendation"],
    };
    expect(Object.keys(SPORTS_HEAT_STRESS_RISK_INFO.outputs)).toEqual(expect.arrayContaining(Object.keys(rows)));
    for (const [key, [kind, label]] of Object.entries(rows)) {
      expect([quantityFor(key)?.key, quantityFor(key)?.kind, quantityFor(key)?.label], key).toEqual([key, kind, label]);
    }
  });

  it("PHS's derived met is the metabolic rate's row, its sentence in the library's W/m²", () => {
    expect(PHS_INFO.derived.met.unit).toBe("W/m²");
    expect(quantityFor("met")).toBe(quantities.met);
  });

  it("Adaptive's eight keys are named by ADAPTIVE_ASHRAE_INFO", () => {
    const adaptiveKeys = [
      "t_running_mean",
      "tmp_cmf",
      "tmp_cmf_80_low",
      "tmp_cmf_80_up",
      "tmp_cmf_90_low",
      "tmp_cmf_90_up",
      "acceptability_80",
      "acceptability_90",
    ];
    expect(tableKeys).toEqual(expect.arrayContaining(adaptiveKeys));
    expect(infoKeysOf(ADAPTIVE_ASHRAE_INFO)).toEqual(expect.arrayContaining(adaptiveKeys));
  });

  it("Adaptive (EN 16798-1)'s nine keys are named by ADAPTIVE_EN_INFO: six temperature limits and three flags, labelled by category", () => {
    const rows = [
      [quantities.tmp_cmf_cat_i_low, "tmp_cmf_cat_i_low", "temperature", "Category I lower limit"],
      [quantities.tmp_cmf_cat_i_up, "tmp_cmf_cat_i_up", "temperature", "Category I upper limit"],
      [quantities.tmp_cmf_cat_ii_low, "tmp_cmf_cat_ii_low", "temperature", "Category II lower limit"],
      [quantities.tmp_cmf_cat_ii_up, "tmp_cmf_cat_ii_up", "temperature", "Category II upper limit"],
      [quantities.tmp_cmf_cat_iii_low, "tmp_cmf_cat_iii_low", "temperature", "Category III lower limit"],
      [quantities.tmp_cmf_cat_iii_up, "tmp_cmf_cat_iii_up", "temperature", "Category III upper limit"],
      [quantities.acceptability_cat_i, "acceptability_cat_i", "flag", "Category I acceptability"],
      [quantities.acceptability_cat_ii, "acceptability_cat_ii", "flag", "Category II acceptability"],
      [quantities.acceptability_cat_iii, "acceptability_cat_iii", "flag", "Category III acceptability"],
    ] as const;
    for (const [quantity, key, kind, label] of rows) {
      expect([quantity.key, quantity.kind, quantity.label]).toEqual([key, kind, label]);
    }
    expect(infoKeysOf(ADAPTIVE_EN_INFO)).toEqual(expect.arrayContaining(rows.map(([, key]) => key)));
  });

  it("compliance is named by PMV_PPD_ASHRAE_INFO", () => {
    expect(tableKeys).toContain("compliance");
    expect(infoKeysOf(PMV_PPD_ASHRAE_INFO)).toContain("compliance");
  });
});

describe("quantity labels", () => {
  it("labels stress_category 'Thermal stress category', which reads for UTCI's cold-to-heat range too", () => {
    expect(quantities.stress_category.label).toBe("Thermal stress category");
  });

  it("labels PMV and PPD by the standards' abbreviation, and compliance and category with no standard, which the page names through its model", () => {
    expect([quantities.pmv, quantities.ppd, quantities.compliance, quantities.category].map((quantity) => quantity.label))
      .toEqual(["PMV", "PPD", "Compliance", "Category"]);
  });
});

describe("a quantity's Wikipedia address", () => {
  it("is an https address on en.wikipedia.org, where a quantity has one", () => {
    const rows: readonly Quantity[] = Object.values(quantities);
    const addresses = rows.flatMap((quantity) => quantity.wikipediaAddress ?? []);
    // The loop below cannot pass on a table that holds no address.
    expect(addresses.length).toBeGreaterThan(0);
    for (const address of addresses) {
      const { protocol, hostname } = new URL(address);
      expect([protocol, hostname], address).toEqual(["https:", "en.wikipedia.org"]);
    }
  });
});

describe("dynamic clothing insulation", () => {
  it("is clo_dynamic, of the clothing insulation's kind and units, named apart from it", () => {
    const dynamic = quantities.clo_dynamic;
    expect(dynamic.key).toBe("clo_dynamic");
    expect(dynamic.kind).toBe(quantities.clo.kind);
    expect(dynamic.label).toBe("Dynamic clothing insulation");
    for (const system of Object.values(unitSystem)) {
      expect(displayUnitFor(dynamic, system)).toBe(displayUnitFor(quantities.clo, system));
    }
  });
});

describe("atmospheric pressure", () => {
  it("is p_atm, of its own kind, in kPa and inHg, stepped by 0.1 kPa and 0.01 inHg, bounded 30 000 to 110 000 Pa", () => {
    const atmosphericPressure = quantities.p_atm;
    expect(atmosphericPressure.key).toBe("p_atm");
    expect(atmosphericPressure.kind).toBe("atmosphericPressure");
    const kilopascals = displayUnitFor(atmosphericPressure, unitSystem.si);
    const inchesOfMercury = displayUnitFor(atmosphericPressure, unitSystem.ip);
    expect([kilopascals.symbol, kilopascals.step]).toEqual(["kPa", 0.1]);
    expect([inchesOfMercury.symbol, inchesOfMercury.step]).toEqual(["inHg", 0.01]);
    expect(kindBounds[atmosphericPressure.kind]).toEqual({ min: 30000, max: 110000 });
  });

  it("defaults to 101 325 Pa", () => {
    expect(DEFAULT_ATMOSPHERIC_PRESSURE).toBe(101325);
  });

  it("leaves the pressure kind to vapour pressure, in kPa", () => {
    expect(quantities.pa.kind).toBe("pressure");
    expect(displayUnitFor(quantities.pa, unitSystem.si).symbol).toBe("kPa");
  });
});

describe("the input calculators' quantities", () => {
  it("are ten rows, each under its key and of its kind", () => {
    const kinds = {
      tout: "temperature",
      sol_altitude: "angle",
      sharp: "angle",
      sol_radiation_dir: "irradiance",
      erf: "irradiance",
      sol_transmittance: "fraction",
      f_svv: "fraction",
      f_bes: "fraction",
      asw: "fraction",
      delta_mrt: "temperatureDifference",
    };
    for (const [key, kind] of Object.entries(kinds)) {
      expect([quantityFor(key)?.key, quantityFor(key)?.kind], key).toEqual([key, kind]);
    }
  });

  it("label the solar ones in the deployed tool's words, less their bounds and symbols", () => {
    expect([
      quantities.sol_altitude,
      quantities.sharp,
      quantities.sol_radiation_dir,
      quantities.sol_transmittance,
      quantities.f_svv,
      quantities.f_bes,
      quantities.asw,
      quantities.erf,
      quantities.delta_mrt,
    ].map((quantity) => quantity.label)).toEqual([
      "Solar altitude above horizon",
      "Solar horizontal angle relative to front of person (SHARP)",
      "Direct beam (normal) solar radiation",
      "Total solar transmittance",
      "Sky vault view fraction",
      "Fraction of body exposed to sun",
      "Average shortwave absorptivity",
      "ERF",
      "Mean radiant temperature delta",
    ]);
  });

  it("show an angle in degrees in both systems, stepped by 1", () => {
    for (const system of Object.values(unitSystem)) {
      const degrees = displayUnitFor(quantities.sol_altitude, system);
      expect([degrees.symbol, degrees.step, degrees.fromSi(45)]).toEqual(["°", 1, 45]);
    }
  });

  it("show an irradiance in W/m² in both systems, stepped by 10", () => {
    for (const system of Object.values(unitSystem)) {
      const wattsPerSquareMetre = displayUnitFor(quantities.sol_radiation_dir, system);
      expect([wattsPerSquareMetre.symbol, wattsPerSquareMetre.step, wattsPerSquareMetre.fromSi(900)]).toEqual(["W/m²", 10, 900]);
    }
  });

  it("show a fraction with no symbol in both systems, stepped by 0.01", () => {
    for (const system of Object.values(unitSystem)) {
      const fraction = displayUnitFor(quantities.asw, system);
      expect([fraction.symbol, fraction.step, fraction.fromSi(0.7)]).toEqual(["", 0.01, 0.7]);
    }
  });
});

describe("kind bounds", () => {
  it("bound a percentage 0 to 100 and a fraction 0 to 1, by definition", () => {
    expect(kindBounds.percentage).toEqual({ min: 0, max: 100 });
    expect(kindBounds.fraction).toEqual({ min: 0, max: 1 });
  });
});

describe("the decimals a result shows", () => {
  // ADR-0002 decision 100: a result shows the decimals the library's own
  // `round_output` rounds it to. A model calls its function with the switch off
  // and the display rounds, so the two lists of decimals are written apart;
  // this test keeps them in step. The library rounds one quantity to different
  // decimals in different models (`set`: two in `two_nodes_gagge`, one in
  // `set_tmp`), and a result's decimals stay one table by kind, so the test
  // compares at the coarser of the app's and the library's precision (decision
  // 100's note of 2026-12-18, decision 104 rule 9). It fails when the two
  // disagree at that precision, or when a kind's entry is finer than the
  // library rounds every output of that kind. Each input is moved off its
  // default by a different fraction of a thousandth: the defaults give exact
  // ties (an adaptive limit of 22.05 °C), which the library rounds to the even
  // neighbour and the formatter up, and the test is of the decimals, not of
  // ties.
  it("agree with the library's own `round_output` at the coarser precision, for every number a registered model's table or scan shows", () => {
    const library = jsthermalcomfort as unknown as Record<string, (inputs: object) => ModelOutputs>;
    // The decimals a library number is written with: its precision, or less where it ends in a zero.
    const decimalsOf = (value: number) => [0, 1, 2, 3, 4, 5, 6].find((decimals) => Number(value.toFixed(decimals)) === value) ?? 7;
    // Per kind, the most decimals a number the app shows has, and a number the library gives.
    const finestByKind = new Map<string, { app: number; library: number }>();
    let compared = 0;
    for (const model of registeredModels) {
      const slot = defaultSlot(model);
      const offTies = new Map(
        [...resolveQuantities(slot, model, DEFAULT_ATMOSPHERIC_PRESSURE)].map(([quantity, value], index) => [quantity, value + (index + 1) * 0.00037]),
      );
      lastCalls.delete(model.info.name);
      const unrounded = model.run(inputsReader(toLibraryUnits(offTies, model)), optionsReader(slot.options));
      const passed = lastCalls.get(model.info.name)?.[0] as Readonly<Record<string, unknown>> | undefined;
      // A function with no switch rounds as it always does, and the app shows what it returns.
      if (passed?.round_output !== false) continue;
      const rounded = library[model.info.name]({ ...passed, round_output: true });
      const shown = [...model.table, ...(model.scan?.outputs ?? []).map(({ output }) => output)];
      for (const quantity of shown) {
        const value = outputValue(unrounded, quantity);
        if (typeof value !== "number") continue;
        // The rounding counts in the SI display unit and the library rounds in the unit the app holds: one count only where the two units are one.
        expect(displayUnitFor(quantity, unitSystem.si).fromSi(1), `${model.info.name}: ${quantity.key} is shown in another unit than it is held in`).toBe(1);
        const libraryValue = outputValue(rounded, quantity) as number;
        const libraryDecimals = decimalsOf(libraryValue);
        const app = resultRoundingOf(quantity);
        const coarser = Math.min(app.decimals, libraryDecimals);
        // Within half a step of the coarser precision: where the library's number is the finer, rounding it again may meet a tie the run did not.
        const apart = Math.abs(Number(formatNumber(value, { ...app, decimals: coarser })) - libraryValue);
        expect(apart, `${model.info.name}: ${quantity.key}`).toBeLessThanOrEqual(0.5 * 10 ** -coarser + 1e-9);
        const finest = finestByKind.get(quantity.kind) ?? { app: 0, library: 0 };
        finestByKind.set(quantity.kind, {
          app: Math.max(finest.app, decimalsOf(Number(formatNumber(value, app)))),
          library: Math.max(finest.library, libraryDecimals),
        });
        compared += 1;
      }
    }
    // An entry finer than the library rounds every output of its kind shows a digit the library never gives.
    for (const [kind, finest] of finestByKind) {
      expect(finest.app, `${kind}: shown to more decimals than the library gives any output of it`).toBeLessThanOrEqual(finest.library);
    }
    // A registry whose models all lost the switch would pass vacuously.
    expect(compared).toBeGreaterThan(10);
  });
});

describe("the remaining models' quantities (ADR-0002 decision 104)", () => {
  const modelInfos = Object.entries(jsthermalcomfort).filter(([name]) => name.endsWith("_INFO")).map(([, info]) => info as ModelInfo);

  /** The unit every model info that names `key`, as an input or an output, gives it: `null` for none. */
  function infoUnitsOf(key: string): (string | null)[] {
    return modelInfos
      .flatMap((info) => [info.inputs[key], info.outputs[key]])
      .filter((field) => field !== undefined)
      .map((field) => (field as { unit?: string | null }).unit ?? null);
  }

  /**
   * Each row is under its key, of its kind and label, and held in the unit
   * every model info naming it gives it: read off the infos, not assumed.
   */
  function expectRows(rows: Readonly<Record<string, readonly [QuantityKind, string]>>): void {
    for (const [key, [kind, label]] of Object.entries(rows)) {
      const quantity = quantityFor(key);
      expect([quantity?.key, quantity?.kind, quantity?.label], key).toEqual([key, kind, label]);
      const units = infoUnitsOf(key);
      expect(units.length, `${key} is named by no model info`).toBeGreaterThan(0);
      for (const unit of units) {
        if (quantity === undefined) continue;
        if (unit === null) {
          expect(displayUnitFor(quantity, unitSystem.si).symbol, `${key} has a unit no info gives it`).toBe("");
        } else {
          expect(unconvertedUnitFor(quantity, unit), `${key} is held in another unit than an info's ${unit}`).toBeUndefined();
        }
      }
    }
  }

  it("ankle draft's: the air speed at the ankles, its PPD and its acceptability", () => {
    expectRows({
      v_ankle: ["airSpeed", "Air speed at 0.1 m above the floor"],
      ppd_ad: ["percentage", "PPD with ankle draft"],
      acceptability: ["flag", "Acceptability"],
    });
  });

  it("the vertical air temperature gradient's: the gradient and its PPD", () => {
    expectRows({
      vertical_tmp_grad: ["temperatureGradient", "Vertical temperature gradient"],
      ppd_vg: ["percentage", "PPD with vertical temperature gradient"],
    });
  });

  it("the cooling effect's: a temperature difference", () => {
    expectRows({
      ce: ["temperatureDifference", "Cooling effect"],
    });
  });

  it("the adaptive PMV's: its coefficient and its PMV", () => {
    expectRows({
      a_coefficient: ["coefficient", "Adaptive coefficient"],
      a_pmv: ["thermalSensation", "Adaptive PMV"],
    });
  });

  it("the PMV with expectancy factor's: the factor and its PMV", () => {
    expectRows({
      e_coefficient: ["coefficient", "Expectancy factor"],
      e_pmv: ["thermalSensation", "Adjusted PMV with expectancy factor"],
    });
  });

  it("WBGT's: the natural wet-bulb and globe temperatures, and WBGT", () => {
    expectRows({
      twb: ["temperature", "Natural wet-bulb temperature"],
      tg: ["temperature", "Globe temperature"],
      wbgt: ["temperature", "Wet Bulb Globe Temperature"],
    });
  });

  it("IREQ's: the clothing's air permeability, the walking speed, and its six outputs", () => {
    expectRows({
      p: ["airPermeability", "Air permeability of clothing"],
      walk_sp: ["airSpeed", "Walking speed"],
      ireq_min: ["clothingInsulation", "Minimal required clothing insulation"],
      ireq_neutral: ["clothingInsulation", "Neutral required clothing insulation"],
      icl_min: ["clothingInsulation", "Minimal intrinsic clothing insulation"],
      icl_neutral: ["clothingInsulation", "Neutral intrinsic clothing insulation"],
      dle_min: ["durationInHours", "Duration limited exposure for the minimal criterion"],
      dle_neutral: ["durationInHours", "Duration limited exposure for the neutral criterion"],
    });
  });

  it("the apparent temperature's", () => {
    expectRows({
      at: ["temperature", "Apparent temperature"],
    });
  });

  it("the environmental stress index's: the global solar radiation and the index", () => {
    expectRows({
      sol_radiation_global: ["irradiance", "Global solar radiation"],
      esi: ["index", "Environmental Stress Index"],
    });
  });

  it("the normal effective temperature's", () => {
    expectRows({
      net: ["temperature", "Normal Effective Temperature"],
    });
  });

  it("the temperature-humidity index's", () => {
    expectRows({
      thi: ["index", "Temperature-Humidity Index"],
    });
  });

  it("the wind chill index's: a heat loss in W/m²", () => {
    expectRows({
      wci: ["irradiance", "Wind Chill Index"],
    });
  });

  it("the wind chill temperature's", () => {
    expectRows({
      wct: ["temperature", "Wind Chill Temperature"],
    });
  });

  it("the adaptive thermal heat balance PMV's", () => {
    expectRows({
      athb_pmv: ["thermalSensation", "Adaptive thermal heat balance PMV"],
    });
  });

  it("PET's", () => {
    expectRows({
      pet: ["temperature", "Physiological Equivalent Temperature"],
    });
  });

  it("SET's, which the two-node model names too", () => {
    expectRows({
      set: ["temperature", "Standard Effective Temperature"],
    });
  });

  it("the two-node model's table: ET, the core and skin temperatures and the discomfort", () => {
    expectRows({
      et: ["temperature", "New Effective Temperature"],
      t_core: ["temperature", "Core temperature"],
      t_skin: ["temperature", "Skin temperature"],
      disc: ["thermalSensation", "Thermal discomfort"],
    });
  });

  it("the use of fans during heatwaves': whether heat strain is predicted, and by which mechanism", () => {
    expectRows({
      heat_strain: ["flag", "Heat strain"],
      heat_strain_blood_flow: ["flag", "Heat strain: skin blood flow"],
      heat_strain_w: ["flag", "Heat strain: skin wettedness"],
      heat_strain_sweating: ["flag", "Heat strain: sweating"],
    });
  });

  it("the four heat strains alone say their Yes is the unfavourable answer (ADR-0002 decision 104, rule 8)", () => {
    const unfavourableYes = Object.values(quantities).filter((quantity: Quantity) => quantity.unfavourableYes);
    expect(unfavourableYes).toEqual([quantities.heat_strain, quantities.heat_strain_blood_flow, quantities.heat_strain_w, quantities.heat_strain_sweating]);
  });
});
