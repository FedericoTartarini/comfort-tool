import { describe, expect, it } from "vitest";
import { Standard } from "jsthermalcomfort";
import { adaptiveAshrae } from "$lib/models/adaptiveAshrae";
import { heatIndexRothfusz } from "$lib/models/heatIndexRothfusz";
import { pmvPpdAshrae } from "$lib/models/pmvPpdAshrae";
import { pmvPpdIso } from "$lib/models/pmvPpdIso";
import { registeredModels } from "$lib/models";
import { standardOf } from "./modelDeclaration";
import { hasChartCardOn, page, pagesOf } from "./page";
import { scanWithoutClassifierTestModel } from "./scanWithoutClassifierTestModel";

describe("pagesOf", () => {
  it("gives every registered model Explore, Standard to a model with a standard, and Time-series to none", () => {
    for (const model of registeredModels) {
      const expected = standardOf(model) === undefined ? [page.explore] : [page.standard, page.explore];
      expect(pagesOf(model), model.info.label).toEqual(expected);
    }
  });

  it("gives a declaration that writes `timeSeries: true` Time-series, after its other pages", () => {
    const fixture = { ...heatIndexRothfusz, timeSeries: true } as const;
    expect(pagesOf(fixture)).toEqual([page.explore, page.timeSeries]);
  });
});

describe("hasChartCardOn", () => {
  it("gives a Standard page a Chart card where a chart paints a Comfort zone or the adaptive chart's zones", () => {
    expect(hasChartCardOn(pmvPpdAshrae, page.standard)).toBe(true);
    expect(hasChartCardOn(pmvPpdIso, page.standard)).toBe(true);
    expect(hasChartCardOn(adaptiveAshrae, page.standard)).toBe(true);
  });

  it("gives a Standard page no Chart card where the model's scan has no Comfort zone and no adaptive chart is drawn", () => {
    const withStandard = { ...scanWithoutClassifierTestModel, info: { ...scanWithoutClassifierTestModel.info, standards: [Standard.iso_7933_2023] } };
    expect(hasChartCardOn(withStandard, page.standard)).toBe(false);
  });

  it("gives Explore a Chart card for every model, the one without a Comfort zone included", () => {
    for (const model of [...registeredModels, scanWithoutClassifierTestModel]) {
      expect(hasChartCardOn(model, page.explore), model.info.label).toBe(true);
    }
  });
});
