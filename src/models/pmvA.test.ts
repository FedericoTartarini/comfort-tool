/**
 * Adaptive PMV's own expected values (ADR-0002 decision 104): where it starts
 * and what the library gives there, what it scans and paints, and its pages.
 * What holds for every model is the registry-wide tests'.
 */
import { describe, expect, it } from "vitest";
import { clo_dynamic_iso, pmv_a, Standard, v_relative } from "jsthermalcomfort";
import { bandListUpTo } from "$lib/core/bands";
import {
  bandFillsOf,
  edgeLinesOf,
  regionOf,
  unflippedEdgeVertices,
} from "$lib/core/charts/chartTestPaths";
import { chartRequestFor } from "$lib/core/charts/chartTestRequests";
import { dynamicSpec } from "$lib/core/charts/dynamicChart";
import {
  dynamicChartOf,
  optionsOf,
  standardOf,
} from "$lib/core/modelDeclaration";
import { outputNumber, runOn } from "$lib/core/modelRun";
import { hasChartCardOn, page, pagesOf } from "$lib/core/page";
import {
  DEFAULT_ATMOSPHERIC_PRESSURE,
  quantities,
  type Quantity,
} from "$lib/core/quantities";
import { formatResultCell } from "$lib/core/resultCell";
import {
  defaultSlot,
  relativeHumidityOf,
  withEnteredValues,
} from "$lib/core/slot";
import { unitSystem } from "$lib/core/unitSystem";
import { modelChoicesOn } from "$lib/routes/routeModels";
import { registeredModels } from ".";
import { pmvA as model } from "./pmvA";

const q = quantities;
const atDefaults = () =>
  runOn(defaultSlot(model), model, DEFAULT_ATMOSPHERIC_PRESSURE);

/** pythermalcomfort's example: v = 0.1, met = 1.4, clo = 0.5, then `pmv_a(tdb=28, tr=28, vr=v_relative(v, met), rh=50, met, clo=clo_dynamic_iso(clo, met, v), a_coefficient=0.293)`. */
const example = {
  tdb: 28,
  tr: 28,
  v: 0.1,
  rh: 50,
  met: 1.4,
  clo: 0.5,
  a_coefficient: 0.293,
};

describe("Adaptive PMV's defaults", () => {
  it("are pythermalcomfort's example", () => {
    const slot = defaultSlot(model);
    for (const quantity of [q.tdb, q.tr, q.v, q.met, q.clo, q.a_coefficient]) {
      expect(slot.values.get(quantity), quantity.key).toBe(
        example[quantity.key as keyof typeof example],
      );
    }
    expect(relativeHumidityOf(slot, DEFAULT_ATMOSPHERIC_PRESSURE)).toBe(50);
  });

  it("declare no Option", () => {
    expect(optionsOf(model)).toEqual([]);
  });

  it("give the library's a_pmv of its example, 0.71, at the shown precision", () => {
    const { tdb, tr, v, rh, met, clo, a_coefficient } = example;
    const library = pmv_a({
      tdb,
      tr,
      vr: v_relative(v, met),
      rh,
      met,
      clo: clo_dynamic_iso(clo, met, v),
      a_coefficient,
    });
    expect(library.a_pmv).toBe(0.71);
    expect(outputNumber(atDefaults(), q.a_pmv)).toBe(library.a_pmv);
  });
});

describe("Adaptive PMV's Result table", () => {
  it("lists a_pmv, the model info's one output", () => {
    expect(model.table).toEqual([q.a_pmv]);
    expect(model.table.map(({ key }) => key)).toEqual(
      Object.keys(model.info.outputs),
    );
  });

  it("shows the library's 0.71", () => {
    expect(
      formatResultCell(model, atDefaults(), q.a_pmv, unitSystem.si, []),
    ).toEqual(expect.objectContaining({ text: "0.71" }));
  });
});

describe("Adaptive PMV's scan", () => {
  it("is a_pmv below one default Edge of 0.5, on one dynamic chart of tdb and the adaptive coefficient", () => {
    expect(model.scan.outputs).toEqual([{ output: q.a_pmv, defaultEdge: 0.5 }]);
    expect(dynamicChartOf(model)?.axes).toEqual({
      x: q.tdb,
      y: q.a_coefficient,
    });
  });

  it("paints one band below 0.5, which lies where the chart shows an a_pmv of 0.5", () => {
    const bands = bandListUpTo(0.5);
    const spec = dynamicSpec(
      { ...chartRequestFor(model, defaultSlot(model)), bands },
      { x: q.tdb, y: q.a_coefficient },
    );
    const [fill] = bandFillsOf(spec);
    const painted = regionOf(spec, fill).flat();
    expect(painted).toContain(true);
    expect(painted).toContain(false);
    const aPmvAt = (tdb: number, a_coefficient: number) =>
      outputNumber(
        runOn(
          withEnteredValues(
            defaultSlot(model),
            new Map<Quantity, number>([
              [q.tdb, tdb],
              [q.a_coefficient, a_coefficient],
            ]),
          ),
          model,
          DEFAULT_ATMOSPHERIC_PRESSURE,
        ),
        q.a_pmv,
      );
    expect(edgeLinesOf(spec).length).toBeGreaterThan(0);
    // Criterion 3d (ADR-0002 decision 96, rule 6): one bisection step to either side of each vertex, a_pmv crosses 0.5.
    expect(unflippedEdgeVertices(spec, bands, aPmvAt)).toEqual([[]]);
  });
});

describe("Adaptive PMV's pages", () => {
  it("are ISO 7730:2025's Standard page, with no Chart card, and Explore", () => {
    expect(standardOf(model)).toBe(Standard.iso_7730_2025);
    expect(pagesOf(model)).toEqual([page.standard, page.explore]);
    expect(hasChartCardOn(model, page.standard)).toBe(false);
    expect(hasChartCardOn(model, page.explore)).toBe(true);
  });

  it("put it in ISO 7730:2025's model select, after PMV (ISO 7730) and before Adjusted PMV with expectancy factor", () => {
    const names = registeredModels.map(({ info }) => info.name);
    expect(names.indexOf("pmv_a")).toBeGreaterThan(names.indexOf("pmv_ppd_iso"));
    expect(names.indexOf("pmv_a")).toBeLessThan(names.indexOf("pmv_e"));
    expect(modelChoicesOn({ page: page.standard, model }).flatMap((group) => group.models)).toContain(model);
  });
});
