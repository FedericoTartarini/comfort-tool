import { describe, expect, it } from "vitest";
import { registeredModels } from "$lib/models";
import { copy } from "$lib/text/copy";
import { enteredBound, formatBound, type Bound } from "./applicability";
import { axisRangeFor, choiceLabelOf, choiceValuesOf, declaredQuantitiesOf, optionsOf, type ModelDeclaration } from "./modelDeclaration";
import { modelReferenceOf } from "./modelReference";
import { formatNumber } from "./numberFormat";
import { DEFAULT_ATMOSPHERIC_PRESSURE, kindBounds, quantityFor } from "./quantities";
import { bandLabelOf } from "./resultCell";
import { defaultSlot } from "./slot";
import { displayUnitFor, valueWithUnit } from "./units";
import { unitSystem } from "./unitSystem";

// Registry-wide: every expectation is read from the registry, the model info or
// the module a block is derived through. A model's own numbers stay in its own
// test file.

/** Every applicability `model`'s info publishes on a numeric input. */
function publishedBoundsOf(model: ModelDeclaration): Bound[] {
  return Object.values(model.info.inputs).flatMap((field) => (field.kind === "numeric" && field.applicability ? [field.applicability] : []));
}

describe("modelReferenceOf", () => {
  it("gives every registered model a block under its model name and label, with one input row per quantity it declares, in panel order", () => {
    for (const model of registeredModels) {
      const block = modelReferenceOf(model, unitSystem.si);

      expect(block.id).toBe(model.info.name);
      expect(block.label).toBe(model.info.label);
      expect(block.inputs.map((row) => row.quantity)).toEqual(declaredQuantitiesOf(model).map((input) => input.quantity));
    }
  });

  it("writes each input's default as the value its declaration starts a slot from, and its bound as the applicability module's for that slot, each with the unit", () => {
    for (const system of Object.values(unitSystem)) {
      for (const model of registeredModels) {
        const slot = defaultSlot(model);
        const declared = declaredQuantitiesOf(model);
        modelReferenceOf(model, system).inputs.forEach((row, index) => {
          const unit = displayUnitFor(row.quantity, system);
          const bound = enteredBound(model, row.quantity, slot, DEFAULT_ATMOSPHERIC_PRESSURE);
          const name = `${model.info.name} ${row.quantity.key} ${system.id}`;

          expect(row.default, name).toBe(valueWithUnit(formatNumber(unit.fromSi(declared[index].value)), unit));
          expect(row.bound, name).toBe(bound && valueWithUnit(formatBound(bound, row.quantity, system), unit));
        });
      }
    }
  });

  it("names who sets each bound: the library where the model info publishes it, the app where the quantity's kind alone does, nobody where the input has none; the registry holds all three", () => {
    const sources = new Set<string>();
    for (const model of registeredModels) {
      const slot = defaultSlot(model);
      const published = publishedBoundsOf(model);
      for (const row of modelReferenceOf(model, unitSystem.si).inputs) {
        const bound = enteredBound(model, row.quantity, slot, DEFAULT_ATMOSPHERIC_PRESSURE);
        const ownRow = model.info.inputs[row.quantity.key];
        const name = `${model.info.name} ${row.quantity.key}`;
        sources.add(row.setBy);

        if (ownRow?.kind === "numeric" && ownRow.applicability) {
          expect(row.setBy, name).toBe("library");
        }
        if (row.setBy === "none") {
          expect(bound, name).toBeUndefined();
        } else if (row.setBy === "app") {
          expect(bound, name).toEqual(kindBounds[row.quantity.kind]);
        } else {
          // An end of the bound is an end the info publishes: the row's own, or the one its entry is held to.
          const ends = published.flatMap(({ min, max }) => [min, max]).filter((end) => end !== undefined);
          expect([bound?.min, bound?.max].some((end) => end !== undefined && ends.includes(end)), name).toBe(true);
        }
      }
    }
    expect([...sources].sort()).toEqual(["app", "library", "none"]);
  });

  it("lists each option the model declares, in panel order, with its label and its default as its control shows it", () => {
    for (const model of registeredModels) {
      const options = optionsOf(model);
      const rows = modelReferenceOf(model, unitSystem.si).options;

      expect(rows.map((row) => row.label)).toEqual(options.map((option) => option.label));
      options.forEach((option, index) => {
        const shown = option.kind === "switch" ? [copy.on, copy.off] : choiceValuesOf(model, option).map((value) => choiceLabelOf(option, value));
        expect(shown, `${model.info.name} ${option.key}`).toContain(rows[index].default);
      });
    }
  });

  it("gives one output row per output the model info publishes, in its order: the name, the unit in the unit system, and the bands' labels where the info gives the output a classifier", () => {
    for (const system of Object.values(unitSystem)) {
      for (const model of registeredModels) {
        const published = Object.entries(model.info.outputs);
        const rows = modelReferenceOf(model, system).outputs;

        expect(rows, model.info.name).toHaveLength(published.length);
        published.forEach(([key, field], index) => {
          const quantity = quantityFor(key);
          const name = `${model.info.name} ${key} ${system.id}`;
          // An output the quantities table has no row for is listed as the library names and states it.
          expect(rows[index].name, name).toBe(quantity?.label ?? key);
          expect(rows[index].unit, name).toBe(quantity ? displayUnitFor(quantity, system).symbol : (field.unit ?? ""));
          const labels = field.classifier?.labels ?? [];
          expect(rows[index].bands, name).toEqual(labels.map((label) => bandLabelOf(labels, label)));
        });
      }
    }
  });

  it("links every block to pythermalcomfort's models page at the anchor built from the model name", () => {
    for (const model of registeredModels) {
      const { name } = model.info;
      expect(modelReferenceOf(model, unitSystem.si).address).toBe(
        `https://pythermalcomfort.readthedocs.io/en/latest/documentation/models.html#pythermalcomfort.models.${name}.${name}`,
      );
    }
  });

  it("draws each input's bar from its bound and its default: over a bound with two ends, open at the end a bound lacks, where it has the axis range's number or, without an axis range, none, over the axis range of an input with no bound, and no bar where it has neither; the registry holds all six", () => {
    const shapes = new Set<string>();
    for (const model of registeredModels) {
      const slot = defaultSlot(model);
      const declared = declaredQuantitiesOf(model);
      modelReferenceOf(model, unitSystem.si).inputs.forEach((row, index) => {
        const unit = displayUnitFor(row.quantity, unitSystem.si);
        const shown = (value: number) => formatNumber(unit.fromSi(value));
        const defaultBetween = (min: number, max: number) =>
          expect.closeTo(Math.min(1, Math.max(0, (declared[index].value - min) / (max - min))), 9);
        const bound = enteredBound(model, row.quantity, slot, DEFAULT_ATMOSPHERIC_PRESSURE);
        const axis = axisRangeFor(model, row.quantity);
        const name = `${model.info.name} ${row.quantity.key}`;

        if (bound?.min !== undefined && bound.max !== undefined) {
          shapes.add("two ends");
          expect(row.bar, name).toEqual({ from: shown(bound.min), to: shown(bound.max), defaultAt: defaultBetween(bound.min, bound.max) });
        } else if (bound?.min !== undefined) {
          shapes.add(axis ? "one end, to the axis range's" : "one end, the other unnumbered");
          expect(row.bar, name).toEqual({
            from: shown(bound.min),
            to: axis && `${shown(axis.max)}+`,
            defaultAt: expect.any(Number),
            open: "max",
          });
          expect(row.bar?.defaultAt, name).toBeGreaterThanOrEqual(0);
          expect(row.bar?.defaultAt, name).toBeLessThanOrEqual(1);
        } else if (bound?.max !== undefined) {
          shapes.add("open below");
          expect(row.bar, name).toMatchObject({ from: axis && `<${shown(axis.min)}`, to: shown(bound.max), open: "min" });
        } else if (axis) {
          shapes.add("axis range");
          expect(row.bar, name).toEqual({ from: shown(axis.min), to: shown(axis.max), defaultAt: defaultBetween(axis.min, axis.max) });
        } else {
          shapes.add("none");
          expect(row.bar, name).toBeUndefined();
        }
      });
    }
    expect([...shapes].sort()).toEqual(["axis range", "none", "one end, the other unnumbered", "one end, to the axis range's", "open below", "two ends"]);
  });

  it("in IP units writes a temperature row's default, bound and bar ends as the formatter writes them in °F", () => {
    const inFahrenheit = (celsius: number) => formatNumber((celsius * 9) / 5 + 32);
    let rowsRead = 0;
    for (const model of registeredModels) {
      const slot = defaultSlot(model);
      const declared = declaredQuantitiesOf(model);
      modelReferenceOf(model, unitSystem.ip).inputs.forEach((row, index) => {
        const bound = enteredBound(model, row.quantity, slot, DEFAULT_ATMOSPHERIC_PRESSURE);
        if (row.quantity.kind !== "temperature" || bound?.min === undefined || bound.max === undefined) {
          return;
        }
        rowsRead += 1;
        const name = `${model.info.name} ${row.quantity.key}`;
        expect(row.default, name).toBe(`${inFahrenheit(declared[index].value)} °F`);
        expect(row.bound, name).toBe(`${inFahrenheit(bound.min)} – ${inFahrenheit(bound.max)} °F`);
        expect(row.bar, name).toMatchObject({ from: inFahrenheit(bound.min), to: inFahrenheit(bound.max) });
      });
    }
    expect(rowsRead).toBeGreaterThan(0);
  });
});
