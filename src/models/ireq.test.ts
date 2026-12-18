/**
 * Required Clothing Insulation (IREQ)'s own expected values (ADR-0002 decision
 * 104): where it starts and what the library gives there, the text its
 * duration limited exposure reads, what it scans and paints, and its pages.
 * What holds for every model is the registry-wide tests'.
 */
import { describe, expect, it } from "vitest";
import { ireq, Standard } from "jsthermalcomfort";
import { bandListUpTo } from "$lib/core/bands";
import { bandFillsOf, regionOf } from "$lib/core/charts/chartTestPaths";
import { chartRequestFor } from "$lib/core/charts/chartTestRequests";
import { dynamicSpec } from "$lib/core/charts/dynamicChart";
import { airSpeedMode } from "$lib/core/entryModes";
import { dynamicChartOf, optionsOf, standardOf } from "$lib/core/modelDeclaration";
import { outputValue, runOn } from "$lib/core/modelRun";
import { hasChartCardOn, page, pagesOf } from "$lib/core/page";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities, type Quantity } from "$lib/core/quantities";
import { toLibraryInputs } from "$lib/core/libraryInputs";
import { formatResultCell } from "$lib/core/resultCell";
import { defaultSlot, relativeHumidityOf, withAirSpeedMode, withEnteredValues } from "$lib/core/slot";
import { unitSystem } from "$lib/core/unitSystem";
import { modelChoicesOn } from "$lib/routes/routeModels";
import { registeredModels } from ".";
import { ireq as model } from "./ireq";
import { pmvPpdIso } from "./pmvPpdIso";

const q = quantities;
const atDefaults = () => runOn(defaultSlot(model), model, DEFAULT_ATMOSPHERIC_PRESSURE);

/** pythermalcomfort's own example call, `ireq(tdb=-15, tr=-15, vr=2, rh=55, met=175/58.15, clo=2.8, p=50, walk_sp=1.1)`. */
const example = { tdb: -15, tr: -15, vr: 2, rh: 55, met: 175 / 58.15, clo: 2.8, p: 50, walk_sp: 1.1 };

describe("IREQ's defaults", () => {
  it("are pythermalcomfort's example call, its air speed of 2 m/s entered as it is", () => {
    const slot = defaultSlot(model);
    for (const quantity of [q.tdb, q.tr, q.met, q.clo, q.p, q.walk_sp]) {
      expect(slot.values.get(quantity), quantity.key).toBe(example[quantity.key as keyof typeof example]);
    }
    expect(relativeHumidityOf(slot, DEFAULT_ATMOSPHERIC_PRESSURE)).toBe(55);
    expect(slot.values.get(q.v)).toBe(2);
  });

  it("give the library the air speed entered as its vr, whatever the metabolic rate", () => {
    // ISO 11079 carries the body's own movement in the walking speed, not in the air speed.
    for (const met of [1, 175 / 58.15, 4]) {
      const slot = withEnteredValues(defaultSlot(model), new Map([[q.met, met]]));
      expect(toLibraryInputs(slot, model, DEFAULT_ATMOSPHERIC_PRESSURE).vr, `${met} met`).toBe(2);
    }
  });

  it("switch into relative air speed entry and back with the air speed unchanged, whatever the metabolic rate", () => {
    for (const met of [1, 175 / 58.15, 4]) {
      const slot = withEnteredValues(defaultSlot(model), new Map([[q.met, met]]));
      const relative = withAirSpeedMode(slot, airSpeedMode.relativeAirSpeed, model);
      expect(relative.values.get(q.vr), `${met} met`).toBe(2);
      expect(withAirSpeedMode(relative, airSpeedMode.airSpeed, model).values.get(q.v), `${met} met`).toBe(2);
    }
  });

  it("give the air speed a slot keeps from another model as it is, where PMV adds the activity's", () => {
    const slot = withEnteredValues(defaultSlot(model), new Map<Quantity, number>([[q.v, 0.4], [q.met, 2]]));
    expect(toLibraryInputs(slot, model, DEFAULT_ATMOSPHERIC_PRESSURE).vr).toBe(0.4);
    expect(toLibraryInputs(slot, pmvPpdIso, DEFAULT_ATMOSPHERIC_PRESSURE).vr).toBe(0.7);
  });

  it("declare no Option", () => {
    expect(optionsOf(model)).toEqual([]);
  });

  it("give the library's six outputs of its example call, unrounded", () => {
    expect(atDefaults()).toEqual(ireq({ ...example, limit_inputs: false, round_output: false }));
  });
});

describe("IREQ's Result table", () => {
  it("lists all six outputs in the model info's order", () => {
    expect(model.table).toEqual([q.ireq_min, q.ireq_neutral, q.icl_min, q.icl_neutral, q.dle_min, q.dle_neutral]);
    expect(model.table.map(({ key }) => key)).toEqual(Object.keys(model.info.outputs));
  });

  it("shows the library's rounded numbers of its example call, and its text where the clothing is enough", () => {
    // pythermalcomfort's docstring: `ireq_min` 1.6 and `dle_min` "more than 8"; the library's `round_output` gives
    // the other three insulations 1.9, 2.2 and 2.6 clo.
    const outputs = atDefaults();
    expect(model.table.map((quantity) => formatResultCell(model, outputs, quantity, unitSystem.si, []))).toEqual([
      { kind: "text", text: "1.6 clo" },
      { kind: "text", text: "1.9 clo" },
      { kind: "text", text: "2.2 clo" },
      { kind: "text", text: "2.6 clo" },
      { kind: "text", text: "more than 8" },
      { kind: "text", text: "more than 8" },
    ]);
  });

  it("shows the duration limited exposure in hours where the clothing is not enough", () => {
    // At 1 clo the library gives 0.33 h and 0.24 h.
    const outputs = runOn(withEnteredValues(defaultSlot(model), new Map([[q.clo, 1]])), model, DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(outputValue(outputs, q.dle_min)).toBeCloseTo(0.333, 3);
    expect(formatResultCell(model, outputs, q.dle_min, unitSystem.si, [])).toEqual({ kind: "text", text: "0.3 h" });
    expect(formatResultCell(model, outputs, q.dle_neutral, unitSystem.ip, [])).toEqual({ kind: "text", text: "0.2 h" });
  });
});

describe("IREQ's scan", () => {
  it("is the minimal required clothing insulation below one default Edge, on one dynamic chart of tdb and clo", () => {
    expect(model.scan.outputs).toEqual([{ output: q.ireq_min, defaultEdge: 1.6 }]);
    expect(dynamicChartOf(model)?.axes).toEqual({ x: q.tdb, y: q.clo });
  });

  it("paints its one Band over part of the chart at its defaults, so the default Edge lies on it", () => {
    const spec = dynamicSpec({ ...chartRequestFor(model, defaultSlot(model)), bands: bandListUpTo(1.6) }, { x: q.tdb, y: q.clo });
    const [fill] = bandFillsOf(spec);
    const painted = regionOf(spec, fill).flat();
    expect(painted).toContain(true);
    expect(painted).toContain(false);
  });
});

describe("IREQ's pages", () => {
  it("are ISO 11079:2007's Standard page, with no Chart card, and Explore", () => {
    expect(standardOf(model)).toBe(Standard.iso_11079_2007);
    expect(pagesOf(model)).toEqual([page.standard, page.explore]);
    expect(hasChartCardOn(model, page.standard)).toBe(false);
    expect(hasChartCardOn(model, page.explore)).toBe(true);
  });

  it("put it in ISO 11079:2007's model select, its only model", () => {
    expect(registeredModels).toContain(model);
    expect(modelChoicesOn({ page: page.standard, model }).map((group) => group.models)).toEqual([[model]]);
  });
});
