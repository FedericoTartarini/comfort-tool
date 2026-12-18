/**
 * Adjusted PMV with expectancy factor's own expected values (ADR-0002
 * decision 104): where it starts and what the library gives there, what it
 * scans and paints, and its pages. What holds for every model is the
 * registry-wide tests'.
 */
import { describe, expect, it } from "vitest";
import { clo_dynamic_iso, pmv_e, Standard, v_relative } from "jsthermalcomfort";
import { bandListUpTo } from "$lib/core/bands";
import { bandFillsOf, edgeLinesOf, regionOf, unflippedEdgeVertices } from "$lib/core/charts/chartTestPaths";
import { chartRequestFor } from "$lib/core/charts/chartTestRequests";
import { dynamicSpec } from "$lib/core/charts/dynamicChart";
import { dynamicChartOf, optionsOf, standardOf } from "$lib/core/modelDeclaration";
import { outputNumber, runOn } from "$lib/core/modelRun";
import { hasChartCardOn, page, pagesOf } from "$lib/core/page";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities, type Quantity } from "$lib/core/quantities";
import { formatResultCell } from "$lib/core/resultCell";
import { defaultSlot, relativeHumidityOf, withEnteredValues } from "$lib/core/slot";
import { unitSystem } from "$lib/core/unitSystem";
import { modelChoicesOn } from "$lib/routes/routeModels";
import { registeredModels } from ".";
import { pmvE as model } from "./pmvE";

const q = quantities;
const atDefaults = () => runOn(defaultSlot(model), model, DEFAULT_ATMOSPHERIC_PRESSURE);

/** pythermalcomfort's example: v = 0.1, met = 1.4, clo = 0.5, then `pmv_e(tdb=28, tr=28, vr=v_relative(v, met), rh=50, met, clo=clo_dynamic_iso(clo, met, v), e_coefficient=0.6)`. */
const example = { tdb: 28, tr: 28, v: 0.1, rh: 50, met: 1.4, clo: 0.5, e_coefficient: 0.6 };

describe("Adjusted PMV with expectancy factor's defaults", () => {
  it("are pythermalcomfort's example", () => {
    const slot = defaultSlot(model);
    for (const quantity of [q.tdb, q.tr, q.v, q.met, q.clo, q.e_coefficient]) {
      expect(slot.values.get(quantity), quantity.key).toBe(example[quantity.key as keyof typeof example]);
    }
    expect(relativeHumidityOf(slot, DEFAULT_ATMOSPHERIC_PRESSURE)).toBe(50);
  });

  it("declare no Option", () => {
    expect(optionsOf(model)).toEqual([]);
  });

  it("give the library's e_pmv of its example, 0.48, at the shown precision", () => {
    const { tdb, tr, v, rh, met, clo, e_coefficient } = example;
    const library = pmv_e({
      tdb,
      tr,
      vr: v_relative(v, met),
      rh,
      met,
      clo: clo_dynamic_iso(clo, met, v),
      e_coefficient,
    });
    // pythermalcomfort's docstring prints 0.48 for its example.
    expect(library.e_pmv).toBe(0.48);
    expect(outputNumber(atDefaults(), q.e_pmv)).toBe(library.e_pmv);
  });
});

describe("Adjusted PMV with expectancy factor's Result table", () => {
  it("lists e_pmv, the model info's one output", () => {
    expect(model.table).toEqual([q.e_pmv]);
    expect(model.table.map(({ key }) => key)).toEqual(Object.keys(model.info.outputs));
  });

  it("shows the library's 0.48", () => {
    expect(formatResultCell(model, atDefaults(), q.e_pmv, unitSystem.si, [])).toEqual(
      expect.objectContaining({ text: "0.48" }),
    );
  });
});

describe("Adjusted PMV with expectancy factor's scan", () => {
  it("is e_pmv below one default Edge of 0.5, on one dynamic chart of tdb and the expectancy factor", () => {
    expect(model.scan.outputs).toEqual([{ output: q.e_pmv, defaultEdge: 0.5 }]);
    expect(dynamicChartOf(model)?.axes).toEqual({ x: q.tdb, y: q.e_coefficient });
  });

  it("paints one band below 0.5, which lies where the chart shows an e_pmv of 0.5", () => {
    const bands = bandListUpTo(0.5);
    const spec = dynamicSpec({ ...chartRequestFor(model, defaultSlot(model)), bands }, { x: q.tdb, y: q.e_coefficient });
    const [fill] = bandFillsOf(spec);
    const painted = regionOf(spec, fill).flat();
    expect(painted).toContain(true);
    expect(painted).toContain(false);
    const ePmvAt = (tdb: number, e_coefficient: number) =>
      outputNumber(
        runOn(
          withEnteredValues(defaultSlot(model), new Map<Quantity, number>([[q.tdb, tdb], [q.e_coefficient, e_coefficient]])),
          model,
          DEFAULT_ATMOSPHERIC_PRESSURE,
        ),
        q.e_pmv,
      );
    expect(edgeLinesOf(spec).length).toBeGreaterThan(0);
    // Criterion 3d (ADR-0002 decision 96, rule 6): one bisection step to either side of each vertex, e_pmv crosses 0.5.
    expect(unflippedEdgeVertices(spec, bands, ePmvAt)).toEqual([[]]);
  });
});

describe("Adjusted PMV with expectancy factor's pages", () => {
  it("are ISO 7730:2025's Standard page, with no Chart card, and Explore", () => {
    expect(standardOf(model)).toBe(Standard.iso_7730_2025);
    expect(pagesOf(model)).toEqual([page.standard, page.explore]);
    expect(hasChartCardOn(model, page.standard)).toBe(false);
    expect(hasChartCardOn(model, page.explore)).toBe(true);
  });

  it("put it in ISO 7730:2025's model select, after PMV (ISO 7730) and the ISO 7730 models before it", () => {
    const names = registeredModels.map(({ info }) => info.name);
    expect(names.indexOf("pmv_e")).toBeGreaterThan(names.indexOf("pmv_ppd_iso"));
    expect(names.indexOf("pmv_e")).toBeLessThan(names.indexOf("adaptive_en"));
    expect(modelChoicesOn({ page: page.standard, model }).flatMap((group) => group.models)).toContain(model);
  });
});
