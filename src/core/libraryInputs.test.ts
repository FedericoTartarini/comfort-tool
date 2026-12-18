import { describe, expect, it } from "vitest";
import { clo_dynamic_ashrae, clo_dynamic_iso, v_relative } from "jsthermalcomfort";
import { registeredModels } from "$lib/models";
import { pmvPpdAshrae } from "$lib/models/pmvPpdAshrae";
import { pmvPpdIso } from "$lib/models/pmvPpdIso";
import { enteredBound, entryVerdict, formatBound, type Bound } from "./applicability";
import { enteredSlotFor } from "./declarationTestSlots";
import { humidityMode, type HumidityMode } from "./entryModes";
import { inputsReader, optionsReader, resolveQuantities, toLibraryInputs } from "./libraryInputs";
import { hasHumidityGroup, requireAxisRange, type ModelDeclaration, type OptionSpec } from "./modelDeclaration";
import { runOn } from "./modelRun";
import { DEFAULT_ATMOSPHERIC_PRESSURE, kindBounds, quantities, quantityFor, type Quantity } from "./quantities";
import { scanWithoutClassifierTestModel } from "./scanWithoutClassifierTestModel";
import { relativeHumidityOf, defaultSlot, dryBulbTemperatureOf, withEnteredValues, withHumidityMode, type Slot } from "./slot";
import { displayUnitFor, libraryUnitConversion } from "./units";
import { unitSystem, type UnitSystem } from "./unitSystem";

const q = quantities;

/** PMV (ISO 7730)'s own defaults, which the slots below start from. */
const { tdb, v, met } = inputsReader(defaultSlot(pmvPpdIso).values);
const rh = relativeHumidityOf(defaultSlot(pmvPpdIso), DEFAULT_ATMOSPHERIC_PRESSURE);

describe("resolveQuantities", () => {
  it("resolves exactly the quantities the PMV wrapper takes, in SI", () => {
    const resolved = resolveQuantities(defaultSlot(pmvPpdIso), pmvPpdIso, DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(new Set(resolved.keys())).toEqual(new Set([q.tdb, q.tr, q.vr, q.rh, q.met, q.clo]));
    expect(resolved.get(q.rh)).toBe(rh);
  });

  it("derives vr with the library's v_relative when the model asks for it", () => {
    const resolved = resolveQuantities(defaultSlot(pmvPpdIso), pmvPpdIso, DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(resolved.get(q.vr)).toBe(v_relative(v, met));
    expect(resolved.get(q.vr)).toBeGreaterThan(v);
  });

  it("adds the activity's part to the air speed for a model under ASHRAE 55 or ISO 7730", () => {
    // 0.1 + 0.3 × (1.2 − 1) and 0.4 + 0.3 × (2 − 1).
    expect(resolveQuantities(enteredSlotFor(pmvPpdAshrae, { v: 0.1, met: 1.2 }), pmvPpdAshrae, DEFAULT_ATMOSPHERIC_PRESSURE).get(q.vr)).toBe(0.16);
    expect(resolveQuantities(enteredSlotFor(pmvPpdIso, { v: 0.4, met: 2 }), pmvPpdIso, DEFAULT_ATMOSPHERIC_PRESSURE).get(q.vr)).toBe(0.7);
  });

  it("hands over the entered vr unchanged under relative air speed entry, and derives nothing", () => {
    const resolved = resolveQuantities(enteredSlotFor(pmvPpdIso, { vr: 0.3, met: 2 }), pmvPpdIso, DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(resolved.get(q.vr)).toBe(0.3);
    expect(resolved.has(q.v)).toBe(false);
  });

  it("gives PMV (ISO 7730) the clothing corrected by ISO 7730's rule, under the library's key for it", () => {
    for (const entered of [{}, { v: 0.4, met: 2, clo: 1 }]) {
      const slot = enteredSlotFor(pmvPpdIso, entered);
      const inputs = inputsReader(slot.values);
      const resolved = resolveQuantities(slot, pmvPpdIso, DEFAULT_ATMOSPHERIC_PRESSURE);
      expect(resolved.get(q.clo)).toBe(clo_dynamic_iso(inputs.clo, inputs.met, inputs.v));
      expect(resolved.get(q.clo)).not.toBe(inputs.clo);
      expect(resolved.has(q.clo_dynamic)).toBe(false);
    }
  });

  it("gives PMV (ASHRAE 55) the clothing corrected by ASHRAE 55's rule above 1.2 met, and as entered at or below it", () => {
    const active = resolveQuantities(enteredSlotFor(pmvPpdAshrae, { met: 2, clo: 1 }), pmvPpdAshrae, DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(active.get(q.clo)).toBe(clo_dynamic_ashrae(1, 2));
    expect(active.get(q.clo)).toBe(0.8);
    for (const met of [1, 1.1, 1.2]) {
      const resting = resolveQuantities(enteredSlotFor(pmvPpdAshrae, { met, clo: 1 }), pmvPpdAshrae, DEFAULT_ATMOSPHERIC_PRESSURE);
      expect(resting.get(q.clo), `${met} met`).toBe(1);
    }
  });

  it("hands over the entered dynamic clothing insulation unchanged under dynamic clothing entry, and derives nothing", () => {
    for (const model of [pmvPpdIso, pmvPpdAshrae]) {
      const resolved = resolveQuantities(enteredSlotFor(model, { clo_dynamic: 0.9, met: 2 }), model, DEFAULT_ATMOSPHERIC_PRESSURE);
      expect(resolved.get(q.clo), model.info.label).toBe(0.9);
      expect(resolved.has(q.clo_dynamic), model.info.label).toBe(false);
    }
  });

  it("passes the clothing through untouched for a model whose standard has no correction", () => {
    const uncorrected = { ...pmvPpdIso, info: { ...pmvPpdIso.info, standards: [] } };
    const resolved = resolveQuantities(enteredSlotFor(pmvPpdIso, { met: 2, clo: 1 }), uncorrected, DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(resolved.get(q.clo)).toBe(1);
  });

  it("passes v through untouched when the model does not", () => {
    const inputs = Object.fromEntries(Object.entries(pmvPpdIso.info.inputs).filter(([key]) => key !== q.vr.key));
    const withoutRelative = { ...pmvPpdIso, info: { ...pmvPpdIso.info, inputs } };
    const resolved = resolveQuantities(defaultSlot(pmvPpdIso), withoutRelative, DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(resolved.get(q.v)).toBe(v);
    expect(resolved.has(q.vr)).toBe(false);
  });

  it("expands operative temperature to tdb = tr", () => {
    const resolved = resolveQuantities(enteredSlotFor(pmvPpdIso, { operative_tmp: 24 }), pmvPpdIso, DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(resolved.get(q.tdb)).toBe(24);
    expect(resolved.get(q.tr)).toBe(24);
    expect(resolved.has(q.operative_tmp)).toBe(false);
  });

  // ADR §7's acceptance item 9 asks for all five representations. The
  // library's `psy_ta_rh` rounds none of them, so each round-trips exactly.
  it("derives rh from every humidity representation, at the slot's dry-bulb temperature", () => {
    for (const mode of Object.values(humidityMode)) {
      const slot: Slot = { ...defaultSlot(pmvPpdIso), humidity: { mode, value: mode.fromRelativeHumidity(rh, tdb, DEFAULT_ATMOSPHERIC_PRESSURE) } };
      const resolved = resolveQuantities(slot, pmvPpdIso, DEFAULT_ATMOSPHERIC_PRESSURE);
      expect(resolved.get(q.rh), mode.id).toBeCloseTo(rh, 9);
      // Only the library's own rh reaches the call; the entered representation does not.
      expect(resolved.has(mode.quantity), mode.id).toBe(mode.quantity === q.rh);
    }
  });

  it("resolves no rh for a model whose inputs do not name it", () => {
    const withoutHumidity = { ...pmvPpdIso, inputs: pmvPpdIso.inputs.filter((input) => input.quantity !== q.rh) };
    expect(resolveQuantities(defaultSlot(pmvPpdIso), withoutHumidity, DEFAULT_ATMOSPHERIC_PRESSURE).has(q.rh)).toBe(false);
  });

  it("does not expand an operative entry for a model without separate temperatures", () => {
    const withoutTemperatures = {
      ...pmvPpdIso,
      inputs: pmvPpdIso.inputs.filter((input) => input.quantity !== q.tdb && input.quantity !== q.tr),
    };
    const resolved = resolveQuantities(enteredSlotFor(pmvPpdIso, { operative_tmp: 24 }), withoutTemperatures, DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(resolved.has(q.tdb)).toBe(false);
    expect(resolved.has(q.tr)).toBe(false);
    expect(resolved.get(q.operative_tmp)).toBe(24);
  });
});

/** How far apart the dry-bulb temperatures the tests below walk a model's axis range by are, in °C. */
const DRY_BULB_STEP = 0.5;
/** Far past either end of any humidity entry's bound, in the SI unit of whichever quantity is entered. */
const FAR_PAST_AN_END = 1e6;
/** Relative humidity's bound by its kind, which `relativeHumidityOf` reads; a model's own row is the gate's alone. */
const relativeHumidity = kindBounds[q.rh.kind] as Required<Bound>;

/**
 * `model`'s default slot at each dry-bulb temperature of its axis range, with
 * its humidity re-expressed in `mode` there, as an entry-mode change leaves it.
 */
function slotsAcrossDryBulb(model: ModelDeclaration, mode: HumidityMode): { tdb: number; slot: Slot }[] {
  const defaults = defaultSlot(model);
  const range = requireAxisRange(model, q.tdb);
  const slots: { tdb: number; slot: Slot }[] = [];
  for (let tdb = range.min; tdb <= range.max; tdb += DRY_BULB_STEP) {
    slots.push({ tdb, slot: withHumidityMode(withEnteredValues(defaults, new Map([[q.tdb, tdb]])), mode, DEFAULT_ATMOSPHERIC_PRESSURE) });
  }
  return slots;
}

/** Each end of `bound` as its text under the box shows it in `system`, typed back: in SI, in the order written. */
function shownEnds(bound: Bound, quantity: Quantity, system: UnitSystem): number[] {
  const unit = displayUnitFor(quantity, system);
  return (formatBound(bound, quantity, system).match(/-?\d+(\.\d+)?/g) ?? []).map((end) => unit.toSi(Number(end)));
}

/**
 * What committing `value` for `quantity` leaves of `slot`, as the session
 * writes the gate's verdict: the value as it is, or the end it is cut to.
 */
function committed(slot: Slot, model: ModelDeclaration, quantity: Quantity, value: number): { kind: "written" | "cut"; slot: Slot } {
  const verdict = entryVerdict(slot, model, DEFAULT_ATMOSPHERIC_PRESSURE, quantity, value);
  if (verdict.kind === "refused") {
    throw new Error(`${model.info.label} refuses ${value} for ${quantity.label}`);
  }
  const written = verdict.kind === "cut" ? verdict.value : value;
  return { kind: verdict.kind, slot: withEnteredValues(slot, new Map([[quantity, written]])) };
}

// Humidex, Heat Index (Schoen) and the sports heat stress risk throw for a relative humidity outside 0 to 100
// by any amount, and an entry the gate accepts converts back to a little more: 3.17 kPa at 25 °C is 100.02 %
// (ADR-0002 decision 56's note of 2026-12-17). Every model with a humidity is walked, since the rule names none.
describe.each(registeredModels.filter(hasHumidityGroup))("resolveQuantities, on a humidity entry at its bound's end, for $info.label", (model) => {
  // A failure here asks for a change to `relativeHumidityOf`, not to this test: it reads the kind's bound alone, so
  // the end a narrower row shows, typed back, would be reported as outside that row.
  it("has no relative-humidity row narrower than the kind's bound, which relativeHumidityOf does not read", () => {
    const slot = withHumidityMode(defaultSlot(model), humidityMode.relativeHumidity, DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(enteredBound(model, q.rh, slot, DEFAULT_ATMOSPHERIC_PRESSURE)).toEqual(relativeHumidity);
  });

  /** Expects the run of `slot` to be given a relative humidity within its bound, and to return. */
  function expectRunWithinBound(slot: Slot, label: string): void {
    const given = resolveQuantities(slot, model, DEFAULT_ATMOSPHERIC_PRESSURE).get(q.rh);
    expect(given, label).toBeGreaterThanOrEqual(relativeHumidity.min);
    expect(given, label).toBeLessThanOrEqual(relativeHumidity.max);
    expect(() => runOn(slot, model, DEFAULT_ATMOSPHERIC_PRESSURE), label).not.toThrow();
  }

  it.each(Object.values(humidityMode))("runs each end the bound's text shows, typed back, in $id entry", (mode) => {
    for (const { tdb, slot } of slotsAcrossDryBulb(model, mode)) {
      const bound = enteredBound(model, mode.quantity, slot, DEFAULT_ATMOSPHERIC_PRESSURE);
      expect(bound, `${tdb} °C`).toBeDefined();
      for (const system of [unitSystem.si, unitSystem.ip]) {
        for (const end of shownEnds(bound!, mode.quantity, system)) {
          const typed = committed(slot, model, mode.quantity, end);
          const label = `${end} at ${tdb} °C, typed in ${system.id}`;
          expect(typed.kind, label).toBe("written");
          expectRunWithinBound(typed.slot, label);
        }
      }
    }
  });

  it.each(Object.values(humidityMode))("runs a value far past either end, cut to that end, in $id entry", (mode) => {
    for (const { tdb, slot } of slotsAcrossDryBulb(model, mode)) {
      const bound = enteredBound(model, mode.quantity, slot, DEFAULT_ATMOSPHERIC_PRESSURE);
      const farPast = [
        ...(bound?.min === undefined ? [] : [bound.min - FAR_PAST_AN_END]),
        ...(bound?.max === undefined ? [] : [bound.max + FAR_PAST_AN_END]),
      ];
      expect(farPast.length, `${tdb} °C`).toBeGreaterThan(0);
      for (const value of farPast) {
        const cut = committed(slot, model, mode.quantity, value);
        const label = `${value} at ${tdb} °C`;
        expect(cut.kind, label).toBe("cut");
        expectRunWithinBound(cut.slot, label);
      }
    }
  });

  it("gives a supersaturated cell of a scan its true relative humidity, as a scan enters it (ADR-0002 decision 61)", () => {
    const defaults = defaultSlot(model);
    const beyond = relativeHumidity.max + 20;
    const sweptRelativeHumidity = withEnteredValues(defaults, new Map([[q.rh, beyond]]));
    expect(resolveQuantities(sweptRelativeHumidity, model, DEFAULT_ATMOSPHERIC_PRESSURE).get(q.rh)).toBe(beyond);
    // The psychrometric chart sweeps the humidity ratio: twice the bound's upper end is far above saturation.
    const tdb = dryBulbTemperatureOf(defaults);
    const upperEnd = humidityMode.humidityRatio.fromRelativeHumidity(relativeHumidity.max, tdb, DEFAULT_ATMOSPHERIC_PRESSURE);
    const sweptHumidityRatio = withEnteredValues(defaults, new Map([[q.hr, 2 * upperEnd]]));
    const given = resolveQuantities(sweptHumidityRatio, model, DEFAULT_ATMOSPHERIC_PRESSURE).get(q.rh);
    expect(given).toBe(humidityMode.humidityRatio.toRelativeHumidity(2 * upperEnd, tdb, DEFAULT_ATMOSPHERIC_PRESSURE));
    expect(given).toBeGreaterThan(beyond);
  });
});

describe("toLibraryInputs", () => {
  it("runs the declared model to finite outputs end to end", () => {
    const outputs = pmvPpdIso.run(toLibraryInputs(defaultSlot(pmvPpdIso), pmvPpdIso, DEFAULT_ATMOSPHERIC_PRESSURE));
    expect(Number.isFinite(outputs.pmv)).toBe(true);
    expect(outputs.tsv).toBeDefined();
  });
});

/**
 * The keys of `model`'s info the app hands over in another unit than it holds
 * their quantity in, each converted by `toLibraryUnits`. Throws, naming the
 * unit, for a numeric key whose unit the app does not know.
 */
function convertedKeysOf(model: ModelDeclaration): string[] {
  return Object.entries(model.info.inputs).flatMap(([key, row]) => {
    const quantity = quantityFor(key);
    if (!quantity || row.kind !== "numeric") return [];
    return libraryUnitConversion(quantity, row.unit)(1) === 1 ? [] : [key];
  });
}

describe("the units of the library's inputs (ADR-0002 decision 104, rule 6)", () => {
  it("are each one the app knows, for every registered model", () => {
    for (const model of registeredModels) {
      expect(() => convertedKeysOf(model), model.info.name).not.toThrow();
    }
  });

  it("fail the check for a unit the app does not know", () => {
    const inputs = scanWithoutClassifierTestModel.info.inputs;
    const inTorr = {
      ...scanWithoutClassifierTestModel,
      info: { ...scanWithoutClassifierTestModel.info, inputs: { ...inputs, tdb: { ...inputs.tdb, unit: "torr" } } },
    } satisfies ModelDeclaration;
    expect(() => convertedKeysOf(inTorr)).toThrow("torr");
  });

  it("are converted where the info bounds no applicability on the key, so the gate reads no bound in another unit than the Slot's", () => {
    const converted = registeredModels.flatMap((model) => convertedKeysOf(model).map((key) => ({ model, key })));
    expect(converted.length).toBeGreaterThan(0);
    for (const { model, key } of converted) {
      const row = model.info.inputs[key];
      expect(row?.kind === "numeric" && row.applicability, `${model.info.name} ${key}`).toBeFalsy();
    }
  });
});

describe("inputsReader", () => {
  it("answers each quantity under its own key", () => {
    const resolved = new Map<Quantity, number>([
      [q.tdb, 25],
      [q.rh, 50],
    ]);
    const inputs = inputsReader(resolved);
    expect([inputs.rh, inputs.tdb, inputs.rh]).toEqual([50, 25, 50]);
  });

  it("throws naming the quantity the map does not carry, rather than answering undefined", () => {
    const inputs = inputsReader(resolveQuantities(defaultSlot(pmvPpdIso), pmvPpdIso, DEFAULT_ATMOSPHERIC_PRESSURE));
    expect(() => inputs.wme).toThrow(`Slot has no value for ${q.wme.label}`);
  });
});

describe("optionsReader", () => {
  const control: OptionSpec = { kind: "switch", key: "airspeed_control", label: "Occupants control the air speed", default: false };

  it("answers what the map holds for the option, not its default", () => {
    expect(optionsReader(new Map([[control, true]]))(control)).toBe(true);
  });

  it("throws naming the option the map does not carry, rather than answering undefined", () => {
    expect(() => optionsReader(new Map())(control)).toThrow(`Slot has no value for ${control.label}`);
  });
});
