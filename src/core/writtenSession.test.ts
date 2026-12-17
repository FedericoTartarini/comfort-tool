import { describe, expect, it } from "vitest";
import { registeredModels } from "$lib/models";
import { bandListOf, bandListUpTo } from "./bands";
import { classifierOf, dynamicChartOf } from "./modelDeclaration";
import { DEFAULT_ATMOSPHERIC_PRESSURE } from "./quantities";
import { defaultSlot } from "./slot";
import { unitSystem } from "./unitSystem";
import { defaultBandListOf, defaultChartSettings, defaultSession } from "./writtenSession";

describe("defaultSession", () => {
  it("is the model on its default slot alone, SI, default atmospheric pressure, Compare off, the palette colour at every position and its own chart settings with no Shown range, for every registered model", () => {
    for (const model of registeredModels) {
      const settings = {
        type: model.charts[0].type,
        axes: dynamicChartOf(model)?.axes ?? null,
        output: model.scan?.outputs[0].output ?? null,
        bandLists: new Map(),
        shownRanges: {},
      };
      expect(defaultChartSettings(model), model.info.label).toEqual(settings);
      expect(defaultSession(model), model.info.label).toEqual({
        model,
        unitSystem: unitSystem.si,
        atmosphericPressure: DEFAULT_ATMOSPHERIC_PRESSURE,
        compare: false,
        enabled: [false, false],
        slots: [defaultSlot(model), null, null],
        charts: new Map([[model, settings]]),
        slotColors: [null, null, null],
      });
    }
  });
});

describe("defaultBandListOf", () => {
  it("is, for each output a registered model's scan lists, a copy of its classified output's classifier, or one band up to its default Edge", () => {
    for (const model of registeredModels) {
      for (const scanned of model.scan?.outputs ?? []) {
        const expected = scanned.bands ? bandListOf(classifierOf(model.info, scanned.bands)) : bandListUpTo(scanned.defaultEdge);
        expect(defaultBandListOf(model, scanned.output), `${model.info.label}, ${scanned.output.label}`).toEqual(expected);
      }
    }
  });
});
