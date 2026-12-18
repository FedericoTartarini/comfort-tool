/**
 * Physiological Equivalent Temperature's own expected values (ADR-0002
 * decision 104): where it starts and what the library gives there, its
 * posture and sex, the session's atmospheric pressure it is given in hPa, and
 * what it scans and paints. What holds for every model is the registry-wide
 * tests'.
 */
import { describe, expect, it } from "vitest";
import { pet_steady, PET_STEADY_INFO } from "jsthermalcomfort";
import { bandListUpTo } from "$lib/core/bands";
import { bandFillsOf, edgeLinesOf, regionOf } from "$lib/core/charts/chartTestPaths";
import { chartRequestFor } from "$lib/core/charts/chartTestRequests";
import { dynamicSpec } from "$lib/core/charts/dynamicChart";
import { chartType } from "$lib/core/chartType";
import { choiceValuesOf, declaredQuantitiesOf, optionsOf, standardOf, type ChoiceOption } from "$lib/core/modelDeclaration";
import { outputNumber, runOn } from "$lib/core/modelRun";
import { page, pagesOf } from "$lib/core/page";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities, type Quantity } from "$lib/core/quantities";
import { formatResultCell } from "$lib/core/resultCell";
import { defaultSlot, withEnteredValues, withOption } from "$lib/core/slot";
import { unitSystem } from "$lib/core/unitSystem";
import { petSteady as model } from "./petSteady";

const q = quantities;
const [position, sex] = optionsOf(model) as ChoiceOption[];
const example = { tdb: 25, tr: 25, v: 0.1, rh: 50, met: 1.2, clo: 0.5 };
const atDefaults = () => runOn(defaultSlot(model), model, DEFAULT_ATMOSPHERIC_PRESSURE);

describe("PET's defaults", () => {
  it("are pythermalcomfort's example call: 25 °C, 25 °C, 0.1 m/s, 50 %, 1.2 met and 0.5 clo, sitting, male", () => {
    expect(declaredQuantitiesOf(model).map(({ quantity, value }) => [quantity, value])).toEqual([
      [q.tdb, 25],
      [q.tr, 25],
      [q.v, 0.1],
      [q.rh, 50],
      [q.met, 1.2],
      [q.clo, 0.5],
    ]);
    expect(defaultSlot(model).options.get(position)).toBe("sitting");
    expect(defaultSlot(model).options.get(sex)).toBe("male");
  });

  it("give the library's PET of its example call, 24.67 °C, shown as the table's one column", () => {
    const outputs = atDefaults();
    expect(outputNumber(outputs, q.pet)).toBe(24.67);
    expect(outputNumber(outputs, q.pet)).toBe(pet_steady(example).pet);
    expect(model.table).toEqual([q.pet]);
    expect(formatResultCell(model, outputs, q.pet, unitSystem.si, [])).toEqual({ kind: "text", text: "24.7 °C" });
  });
});

describe("PET's Options", () => {
  it("are posture and sex, each offering the model info's `allowed` list under its key", () => {
    expect(optionsOf(model).map((option) => [option.kind, option.key])).toEqual([
      ["choice", "position"],
      ["choice", "sex"],
    ]);
    expect(choiceValuesOf(model, position)).toEqual(PET_STEADY_INFO.inputs.position.allowed);
    expect(choiceValuesOf(model, sex)).toEqual(PET_STEADY_INFO.inputs.sex.allowed);
  });

  it("label the sex option \"Sex\"", () => {
    expect(sex.label).toBe("Sex");
  });

  it("reach the library under their keys: 24.79 °C standing under forced convection, 24.69 °C female", () => {
    const forced = runOn(withOption(defaultSlot(model), position, "standing, forced convection"), model, DEFAULT_ATMOSPHERIC_PRESSURE);
    const female = runOn(withOption(defaultSlot(model), sex, "female"), model, DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(outputNumber(forced, q.pet)).toBe(24.79);
    expect(outputNumber(forced, q.pet)).toBe(pet_steady({ ...example, position: "standing, forced convection" }).pet);
    expect(outputNumber(female, q.pet)).toBe(24.69);
    expect(outputNumber(female, q.pet)).toBe(pet_steady({ ...example, sex: "female" }).pet);
  });
});

// ADR-0002 decisions 49 and 104 rule 6: the session's pressure, held in Pa, reaches `pet_steady` in hPa.
describe("PET's atmospheric pressure", () => {
  it("is the session's, not an entered input", () => {
    expect(declaredQuantitiesOf(model).map(({ quantity }) => quantity)).not.toContain(q.p_atm);
  });

  it("is the library's own default, 1013.25 hPa, at the session's default", () => {
    expect(PET_STEADY_INFO.inputs.p_atm.default).toBe(1013.25);
    expect(DEFAULT_ATMOSPHERIC_PRESSURE).toBe(101325);
    expect(outputNumber(atDefaults(), q.pet)).toBe(pet_steady({ ...example, p_atm: 1013.25 }).pet);
  });

  it("changes PET when it changes: at 35 °C and 80 %, 35.1 °C at 101 325 Pa and 34.7 °C at 80 000 Pa, the library's at 800 hPa", () => {
    const humid = withEnteredValues(defaultSlot(model), new Map<Quantity, number>([[q.tdb, 35], [q.rh, 80]]));
    const atSeaLevel = runOn(humid, model, DEFAULT_ATMOSPHERIC_PRESSURE);
    const higherUp = runOn(humid, model, 80000);
    expect(outputNumber(higherUp, q.pet)).toBe(pet_steady({ ...example, tdb: 35, rh: 80, p_atm: 800 }).pet);
    expect(formatResultCell(model, atSeaLevel, q.pet, unitSystem.si, [])).toEqual({ kind: "text", text: "35.1 °C" });
    expect(formatResultCell(model, higherUp, q.pet, unitSystem.si, [])).toEqual({ kind: "text", text: "34.7 °C" });
  });
});

describe("PET's scan", () => {
  it("is PET, on one dynamic chart of tdb and rh, every axis the panel offers declared", () => {
    expect(model.scan.outputs).toEqual([{ output: q.pet, defaultEdge: 23 }]);
    expect(model.charts).toEqual([{ type: chartType.dynamic, axes: { x: q.tdb, y: q.rh } }]);
    expect(model.axisRanges.map(({ quantity }) => quantity)).toEqual(
      expect.arrayContaining([q.tdb, q.operative_tmp, q.tr, q.v, q.rh, q.met, q.clo]),
    );
  });

  it("paints one band below 23 °C, which lies where the chart shows PET at 23 °C", () => {
    const bands = bandListUpTo(23);
    const spec = dynamicSpec({ ...chartRequestFor(model, defaultSlot(model)), bands }, { x: q.tdb, y: q.rh });
    const [fill] = bandFillsOf(spec);
    const region = regionOf(spec, fill).flat();
    expect(region).toContain(true);
    expect(region).toContain(false);
    expect(edgeLinesOf(spec)).toHaveLength(1);
    const petAt = (tdb: number, rh: number) =>
      outputNumber(runOn(withEnteredValues(defaultSlot(model), new Map<Quantity, number>([[q.tdb, tdb], [q.rh, rh]])), model, DEFAULT_ATMOSPHERIC_PRESSURE), q.pet);
    const vertices = edgeLinesOf(spec)[0].pieces.flatMap((piece) => piece.x.map((tdb, vertex) => [tdb, piece.y[vertex]] as const));
    expect(vertices.length).toBeGreaterThan(0);
    for (const [tdb, rh] of vertices) {
      expect(petAt(tdb, rh), `${tdb} °C, ${rh} %`).toBeCloseTo(23, 1);
    }
  });

  it("is on Explore alone, the model having no standard", () => {
    expect(standardOf(model)).toBeUndefined();
    expect(pagesOf(model)).toEqual([page.explore]);
  });
});
