/**
 * The one catch around the library's call (ADR-0002 decision 90, rule 7, as
 * noted 2026-12-14): `tryRunOn` gives `null` for a run the library throws on,
 * and lets the app's own throws through, a read of a value the slot does not
 * hold and a throw while the slot is resolved. Shown on a declaration made for
 * the tests, whose `run` throws where a test says.
 */
import { describe, expect, it } from "vitest";
import { testModelFailingWhere } from "./failedRunTestModel";
import type { ModelDeclaration } from "./modelDeclaration";
import { runOn, tryRunOn } from "./modelRun";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities } from "./quantities";
import { scanWithoutClassifierTestModel } from "./scanWithoutClassifierTestModel";
import { defaultSlot, MissingValueError } from "./slot";

const q = quantities;

/** Fails at every input. */
const failing = testModelFailingWhere(() => true);

describe("tryRunOn", () => {
  it("gives the run's outputs where the library throws nothing", () => {
    const model = testModelFailingWhere(() => false);
    const slot = defaultSlot(model);

    expect(tryRunOn(slot, model, DEFAULT_ATMOSPHERIC_PRESSURE)).toEqual(runOn(slot, model, DEFAULT_ATMOSPHERIC_PRESSURE));
    expect(tryRunOn(slot, model, DEFAULT_ATMOSPHERIC_PRESSURE)).toEqual({ hi: 35, warnings: [] });
  });

  it("gives null for a run the library throws on, which runOn lets through", () => {
    const slot = defaultSlot(failing);

    expect(tryRunOn(slot, failing, DEFAULT_ATMOSPHERIC_PRESSURE)).toBeNull();
    expect(() => runOn(slot, failing, DEFAULT_ATMOSPHERIC_PRESSURE)).toThrow(RangeError);
  });

  it("gives null for a plain Error too, as the library's \"Max iterations exceeded\" is", () => {
    const model: ModelDeclaration = {
      ...scanWithoutClassifierTestModel,
      run: () => {
        throw new Error("Max iterations exceeded");
      },
    };

    expect(tryRunOn(defaultSlot(model), model, DEFAULT_ATMOSPHERIC_PRESSURE)).toBeNull();
  });

  it("throws on the app's own throw for an input the slot does not hold, read inside run", () => {
    // The metabolic rate is no input of the declaration, so no slot of it holds one.
    const model: ModelDeclaration = {
      ...scanWithoutClassifierTestModel,
      run: (inputs) => ({ hi: inputs.met, warnings: [] }),
    };

    const run = () => tryRunOn(defaultSlot(model), model, DEFAULT_ATMOSPHERIC_PRESSURE);

    expect(run).toThrow(MissingValueError);
    expect(run).toThrow(`Slot has no value for ${q.met.label}`);
  });

  it("throws on a throw while the slot is resolved, before the library is called", () => {
    // A slot with no humidity entry cannot be resolved for a model that takes a humidity.
    const slot = { ...defaultSlot(failing), humidity: undefined };

    expect(() => tryRunOn(slot, failing, DEFAULT_ATMOSPHERIC_PRESSURE)).toThrow("Slot has no humidity entry");
  });
});
