/**
 * Solar gain on people's own expected values (ADR-0002 decision 104): where it
 * starts and what the library gives there, its posture, what it scans and
 * paints, and its pages. What holds for every model is the registry-wide tests'.
 */
import { describe, expect, it } from "vitest";
import { solar_gain, SOLAR_GAIN_INFO, Standard } from "jsthermalcomfort";
import { bandListUpTo } from "$lib/core/bands";
import { bandFillsOf, regionOf } from "$lib/core/charts/chartTestPaths";
import { chartRequestFor } from "$lib/core/charts/chartTestRequests";
import { dynamicSpec } from "$lib/core/charts/dynamicChart";
import { declaredChoice } from "$lib/core/declarationTestSlots";
import { choiceValuesOf, declaredQuantitiesOf, dynamicChartOf, optionsOf, standardOf } from "$lib/core/modelDeclaration";
import { outputNumber, runOn } from "$lib/core/modelRun";
import { hasChartCardOn, page, pagesOf } from "$lib/core/page";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities } from "$lib/core/quantities";
import { formatResultCell } from "$lib/core/resultCell";
import { defaultSlot, withOption } from "$lib/core/slot";
import { unitSystem } from "$lib/core/unitSystem";
import { modelChoicesOn } from "$lib/routes/routeModels";
import { registeredModels } from ".";
import { solarGain as model } from "./solarGain";

const q = quantities;
const posture = declaredChoice(model);
const atDefaults = () => runOn(defaultSlot(model), model, DEFAULT_ATMOSPHERIC_PRESSURE);

/** pythermalcomfort's own example call, `solar_gain(sol_altitude=0, sharp=120, sol_radiation_dir=800, sol_transmittance=0.5, f_svv=0.5, f_bes=0.5, asw=0.7, posture="sitting")`. */
const example = { sol_altitude: 0, sharp: 120, sol_radiation_dir: 800, sol_transmittance: 0.5, f_svv: 0.5, f_bes: 0.5, asw: 0.7 };

describe("Solar gain on people's defaults", () => {
  it("are pythermalcomfort's example call, sitting", () => {
    expect(declaredQuantitiesOf(model).map(({ quantity, value }) => [quantity.key, value])).toEqual(Object.entries(example));
    expect(defaultSlot(model).options.get(posture)).toBe("sitting");
  });

  it("give the library's outputs of its example call", () => {
    expect(atDefaults()).toEqual(solar_gain({ ...example, posture: "sitting", round_output: false }));
  });
});

describe("Solar gain on people's posture", () => {
  it("is the one Option, offering the model info's `allowed` list under the key posture", () => {
    expect(optionsOf(model)).toEqual([posture]);
    expect(posture.key).toBe("posture");
    expect(choiceValuesOf(model, posture)).toEqual(SOLAR_GAIN_INFO.inputs.posture.allowed);
  });

  it("reaches the library under its key", () => {
    const standing = runOn(withOption(defaultSlot(model), posture, "standing"), model, DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(outputNumber(standing, q.erf)).toBe(solar_gain({ ...example, posture: "standing", round_output: false }).erf);
    expect(outputNumber(standing, q.erf)).not.toBe(outputNumber(atDefaults(), q.erf));
  });
});

describe("Solar gain on people's Result table", () => {
  it("lists the ERF and the mean radiant temperature delta, in the model info's order", () => {
    expect(model.table).toEqual([q.erf, q.delta_mrt]);
    expect(model.table.map(({ key }) => key)).toEqual(Object.keys(model.info.outputs));
  });

  it("shows the library's numbers of its example call: 43.3 W/m² and 10.4 °C", () => {
    // jsthermalcomfort's docstring: `erf` 43.3, `delta_mrt` 10.4.
    const outputs = atDefaults();
    expect(model.table.map((quantity) => formatResultCell(model, outputs, quantity, unitSystem.si, []))).toEqual([
      { kind: "text", text: "43.3 W/m²" },
      { kind: "text", text: "10.4 °C" },
    ]);
  });
});

describe("Solar gain on people's scan", () => {
  it("is the ERF below one default Edge of 43.3 W/m², on one dynamic chart of sharp and sol_altitude", () => {
    expect(model.scan.outputs).toEqual([{ output: q.erf, defaultEdge: 43.3 }]);
    expect(dynamicChartOf(model)?.axes).toEqual({ x: q.sharp, y: q.sol_altitude });
  });

  it("paints its one Band over part of the chart at its defaults, so the default Edge lies on it", () => {
    const spec = dynamicSpec({ ...chartRequestFor(model, defaultSlot(model)), bands: bandListUpTo(43.3) }, { x: q.sharp, y: q.sol_altitude });
    const [fill] = bandFillsOf(spec);
    const painted = regionOf(spec, fill).flat();
    expect(painted).toContain(true);
    expect(painted).toContain(false);
  });
});

describe("Solar gain on people's pages", () => {
  it("are ASHRAE 55:2023's Standard page, with no Chart card, and Explore", () => {
    expect(standardOf(model)).toBe(Standard.ashrae_55_2023);
    expect(pagesOf(model)).toEqual([page.standard, page.explore]);
    expect(hasChartCardOn(model, page.standard)).toBe(false);
    expect(hasChartCardOn(model, page.explore)).toBe(true);
  });

  it("put it in ASHRAE 55:2023's model select, after Cooling Effect and before Vertical air temperature gradient, by the library's model list", () => {
    const names = registeredModels.map(({ info }) => info.name);
    expect(names.indexOf("solar_gain")).toBeGreaterThan(names.indexOf("cooling_effect"));
    expect(names.indexOf("solar_gain")).toBeLessThan(names.indexOf("vertical_tmp_grad_ppd"));
    expect(modelChoicesOn({ page: page.standard, model }).flatMap((group) => group.models)).toContain(model);
  });
});
