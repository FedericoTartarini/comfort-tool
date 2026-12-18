/**
 * Vertical air temperature gradient's own expected values (ADR-0002 decision
 * 104): where it starts and what the library gives there, what it scans and
 * paints, and its pages. What holds for every model is the registry-wide
 * tests'.
 */
import { describe, expect, it } from "vitest";
import { Standard, vertical_tmp_grad_ppd } from "jsthermalcomfort";
import { bandListUpTo } from "$lib/core/bands";
import { bandFillsOf, edgeLinesOf, regionOf, unflippedEdgeVertices } from "$lib/core/charts/chartTestPaths";
import { chartRequestFor } from "$lib/core/charts/chartTestRequests";
import { dynamicSpec } from "$lib/core/charts/dynamicChart";
import { dynamicChartOf, optionsOf, standardOf } from "$lib/core/modelDeclaration";
import { outputNumber, runOn } from "$lib/core/modelRun";
import { hasChartCardOn, page, pagesOf } from "$lib/core/page";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities, type Quantity } from "$lib/core/quantities";
import { formatResultCell } from "$lib/core/resultCell";
import { defaultSlot, relativeAirSpeedOf, relativeHumidityOf, withEnteredValues } from "$lib/core/slot";
import { unitSystem } from "$lib/core/unitSystem";
import { modelChoicesOn } from "$lib/routes/routeModels";
import { registeredModels } from ".";
import { verticalTmpGradPpd as model } from "./verticalTmpGradPpd";

const q = quantities;
const atDefaults = () => runOn(defaultSlot(model), model, DEFAULT_ATMOSPHERIC_PRESSURE);

/** pythermalcomfort's own example call, `vertical_tmp_grad_ppd(tdb=25, tr=25, vr=0.1, rh=50, met=1.2, clo=0.5, vertical_tmp_grad=7)`. */
const example = { tdb: 25, tr: 25, vr: 0.1, rh: 50, met: 1.2, clo: 0.5, vertical_tmp_grad: 7 };

describe("Vertical air temperature gradient's defaults", () => {
  it("are pythermalcomfort's example call, the relative air speed of 0.1 m/s derived from the air speed entered", () => {
    const slot = defaultSlot(model);
    for (const quantity of [q.tdb, q.tr, q.met, q.clo, q.vertical_tmp_grad]) {
      expect(slot.values.get(quantity), quantity.key).toBe(example[quantity.key as keyof typeof example]);
    }
    expect(relativeHumidityOf(slot, DEFAULT_ATMOSPHERIC_PRESSURE)).toBe(50);
    expect(relativeAirSpeedOf(slot, model)).toBeCloseTo(0.1, 12);
  });

  it("declare no Option", () => {
    expect(optionsOf(model)).toEqual([]);
  });

  it("give the library's two outputs of its example call, unrounded", () => {
    expect(atDefaults()).toEqual(vertical_tmp_grad_ppd({ ...example, limit_inputs: false, round_output: false }));
  });
});

describe("Vertical air temperature gradient's Result table", () => {
  it("lists both outputs in the model info's order", () => {
    expect(model.table).toEqual([q.ppd_vg, q.acceptability]);
    expect(model.table.map(({ key }) => key)).toEqual(Object.keys(model.info.outputs));
  });

  it("shows the library's rounded PPD of its example call, 12.6 %, and No", () => {
    // pythermalcomfort's docstring: `ppd_vg` 12.6 and `acceptability` false.
    const outputs = atDefaults();
    expect(model.table.map((quantity) => formatResultCell(model, outputs, quantity, unitSystem.si, []))).toEqual([
      { kind: "text", text: "12.6 %" },
      expect.objectContaining({ text: "No" }),
    ]);
  });
});

describe("Vertical air temperature gradient's scan", () => {
  it("is the PPD below one default Edge of 5 %, on one dynamic chart of tdb and the gradient", () => {
    expect(model.scan.outputs).toEqual([{ output: q.ppd_vg, defaultEdge: 5 }]);
    expect(dynamicChartOf(model)?.axes).toEqual({ x: q.tdb, y: q.vertical_tmp_grad });
  });

  it("paints one band below 5 %, which lies where the chart shows a PPD of 5 %", () => {
    const bands = bandListUpTo(5);
    const spec = dynamicSpec({ ...chartRequestFor(model, defaultSlot(model)), bands }, { x: q.tdb, y: q.vertical_tmp_grad });
    const [fill] = bandFillsOf(spec);
    const painted = regionOf(spec, fill).flat();
    expect(painted).toContain(true);
    expect(painted).toContain(false);
    const ppdAt = (tdb: number, gradient: number) =>
      outputNumber(
        runOn(withEnteredValues(defaultSlot(model), new Map<Quantity, number>([[q.tdb, tdb], [q.vertical_tmp_grad, gradient]])), model, DEFAULT_ATMOSPHERIC_PRESSURE),
        q.ppd_vg,
      );
    const vertices = edgeLinesOf(spec).flatMap((line) => line.pieces.flatMap((piece) => piece.x.map((tdb, vertex) => [tdb, piece.y[vertex]] as const)));
    expect(vertices.length).toBeGreaterThan(0);
    // Criterion 3d (ADR-0002 decision 96, rule 6): one bisection step to either side of each vertex, the PPD crosses 5 %.
    expect(unflippedEdgeVertices(spec, bands, ppdAt)).toEqual([[]]);
  });
});

describe("Vertical air temperature gradient's pages", () => {
  it("are ASHRAE 55:2023's Standard page, with no Chart card, and Explore", () => {
    expect(standardOf(model)).toBe(Standard.ashrae_55_2023);
    expect(pagesOf(model)).toEqual([page.standard, page.explore]);
    expect(hasChartCardOn(model, page.standard)).toBe(false);
    expect(hasChartCardOn(model, page.explore)).toBe(true);
  });

  it("put it in ASHRAE 55:2023's model select", () => {
    expect(registeredModels).toContain(model);
    expect(modelChoicesOn({ page: page.standard, model }).flatMap((group) => group.models)).toContain(model);
  });
});
