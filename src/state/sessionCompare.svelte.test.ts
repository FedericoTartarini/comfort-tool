/**
 * Compare (ADR-0002 decisions 50 and 52): the session holds whether Compare is
 * on and which of slots 2 and 3 are enabled, and the computation is asked
 * about the compared slots, each with its own gate. Asserted at the seam the
 * other session tests use — a session in, its state and its computation out,
 * with no component and no router — and nothing flushes, for the reason
 * `compute.svelte.test.ts` gives.
 *
 * A compared slot's expected outputs are the ones a session holding that slot
 * alone gives, so no number here is written by hand.
 */
import { describe, expect, it } from "vitest";
import { chartColors } from "$lib/core/bandPalette";
import { customEnsemble, shownRow } from "$lib/core/calculators";
import type { ChartSpec, PathTrace, PointTrace } from "$lib/core/charts/chartSpec";
import { dynamicScanFrameFor } from "$lib/core/charts/dynamicChart";
import { psychrometricScanFrameFor } from "$lib/core/charts/psychrometricChart";
import { scannedField, type ScanFrame } from "$lib/core/charts/scan";
import { chartType } from "$lib/core/chartType";
import { airSpeedMode, clothingMode, humidityMode, temperatureMode } from "$lib/core/entryModes";
import { optionsOf, type LibraryInputs, type ModelDeclaration } from "$lib/core/modelDeclaration";
import { quantities, type Quantity } from "$lib/core/quantities";
import { page } from "$lib/core/page";
import { palette } from "$lib/core/palette";
import { entryModesOf, type ValueEntryModes } from "$lib/core/slot";
import { unitSystem } from "$lib/core/unitSystem";
import { adaptiveAshrae } from "$lib/models/adaptiveAshrae";
import { adaptiveEn } from "$lib/models/adaptiveEn";
import { heatIndexRothfusz } from "$lib/models/heatIndexRothfusz";
import { pmvPpdAshrae } from "$lib/models/pmvPpdAshrae";
import { pmvPpdIso } from "$lib/models/pmvPpdIso";
import { Computation } from "./compute.svelte";
import { Session, slotPositions, type SlotPosition } from "./session.svelte";
import {
  differenceFromSlot1,
  enterSlot1ValuesInOthers,
  expectEverySlotInSessionEntryModes,
  heldSlot,
  modelsWithStandardPage,
  outOfRangeQuantitiesAt,
  sessionComparingThreeSlots,
  shapeOf,
  shownDifferences,
  slotOffsetAtDefaults,
  withBounds,
} from "./sessionTestReaders";

const q = quantities;

/** The positions of the slots the computation is asked about, in the order they are given. */
function positionsAskedAbout(computation: Computation): SlotPosition[] {
  return computation.slots.map((slot) => slot.position);
}

/** The outputs a session holding only a slot entered with `entries` gives slot 1. */
function outputsAlone(entries: ReadonlyMap<Quantity, number>) {
  const session = new Session(pmvPpdIso);
  for (const [quantity, value] of entries) {
    session.slots[0].setEntered(quantity, value);
  }
  return new Computation(session).slots[0].outputs;
}

/** `pmvPpdIso`, counting every call the computation makes of it. */
function modelCountingRuns(): { model: ModelDeclaration; runs: () => number } {
  let runs = 0;
  const model = {
    ...pmvPpdIso,
    run: (inputs: LibraryInputs) => {
      runs += 1;
      return pmvPpdIso.run(inputs);
    },
  } satisfies ModelDeclaration;
  return { model, runs: () => runs };
}

describe("Compare in the session", () => {
  it("starts off, with slot 1 alone compared and slots 2 and 3 holding nothing", () => {
    const session = new Session(pmvPpdIso);
    const computation = new Computation(session);

    expect(session.compare).toBe(false);
    expect(session.slots[1]).toBeNull();
    expect(session.slots[2]).toBeNull();
    expect(positionsAskedAbout(computation)).toEqual([0]);
    expect(computation.slots[0].outputs).not.toBeNull();
  });

  it("enables slots 1 and 2 at the first switch-on, slot 2 holding what slot 1 holds, entry modes and options included, moved by its Slot offset", () => {
    const session = new Session(pmvPpdAshrae);
    const [option] = optionsOf(pmvPpdAshrae);
    session.slots[0].setOption(option, !option.default);
    session.setTemperatureMode(temperatureMode.operative);
    session.setHumidityMode(humidityMode.dewPoint);
    session.slots[0].setEntered(q.clo, 0.8);

    session.setCompare(true);

    expect(session.compare).toBe(true);
    expect(slotPositions.map((position) => session.isSlotEnabled(position))).toEqual([true, true, false]);
    expect(differenceFromSlot1(session, 1)).toEqual(
      shownDifferences([q.operative_tmp, 1.5], [q.v, 0.1], [q.met, 0.15], [q.clo, 0.075]),
    );
    expect(session.slots[2]).toBeNull();
    expect(positionsAskedAbout(new Computation(session))).toEqual([0, 1]);
  });

  it("keeps which slots were enabled and what each holds when Compare is switched off and on again", () => {
    const session = new Session(pmvPpdIso);
    session.setCompare(true);
    session.setSlotEnabled(1, false);
    session.setSlotEnabled(2, true);
    heldSlot(session, 2).setEntered(q.tdb, 22);
    const held = session.slots.map((slot) => (slot ? shapeOf(slot) : null));

    session.setCompare(false);
    expect(positionsAskedAbout(new Computation(session))).toEqual([0]);
    session.setCompare(true);

    expect(slotPositions.map((position) => session.isSlotEnabled(position))).toEqual([true, false, true]);
    expect(session.slots.map((slot) => (slot ? shapeOf(slot) : null))).toEqual(held);
    expect(positionsAskedAbout(new Computation(session))).toEqual([0, 2]);
  });

  it("compares slot 1 whatever else is enabled or off", () => {
    const session = new Session(pmvPpdIso);
    const computation = new Computation(session);

    session.setCompare(true);
    session.setSlotEnabled(1, false);
    expect(session.isSlotEnabled(0)).toBe(true);
    expect(positionsAskedAbout(computation)).toEqual([0]);

    session.setCompare(false);
    expect(session.isSlotEnabled(0)).toBe(true);
    expect(positionsAskedAbout(computation)).toEqual([0]);
  });

  it("gives a slot enabled again what it held, not a new copy of slot 1", () => {
    const session = new Session(pmvPpdIso);
    session.setCompare(true);
    heldSlot(session, 1).setEntered(q.tdb, 22);
    session.setSlotEnabled(1, false);
    session.slots[0].setEntered(q.tdb, 27);

    session.setSlotEnabled(1, true);

    expect(heldSlot(session, 1).values.get(q.tdb)).toBe(22);
  });

  it("starts slot 3, first enabled after slot 1 has changed, from what slot 1 holds then", () => {
    const session = new Session(pmvPpdIso);
    session.setCompare(true);
    session.slots[0].setEntered(q.tdb, 27);

    session.setSlotEnabled(2, true);

    // 27 °C moved by the Slot offset of two positions, a twentieth of the 10–30 °C axis each.
    expect(heldSlot(session, 2).values.get(q.tdb)).toBeCloseTo(29, 9);
    expect(heldSlot(session, 1).values.get(q.tdb)).not.toBe(28);
  });
});

// A slot first enabled starts from slot 1's values, each moved up by a part
// of its quantity's axis range per position past slot 1: one position for
// slot 2, two for slot 3 (GLOSSARY.md, **Slot offset**; ADR-0002 decision
// 89's revision of rule 8). The loop reads the registry and
// `slotOffsetAtDefaults` works each offset out from the model's own axis
// range, so a model registered under a standard is tested here with no edit.
describe("the Slot offsets of a slot first enabled", () => {
  // One model's offsets written by hand, so that the rule `slotOffsetAtDefaults`
  // states and the code's cannot go wrong together unseen. Each is a twentieth
  // of the axis range the model file declares: 1.5 °C of the dry bulb's 10 to 40 °C.
  it("move PMV / PPD (ASHRAE 55)'s dry-bulb air temperature by 1.5 °C for slot 2 and 3 °C for slot 3, and its other values by a twentieth of their axis ranges per position", () => {
    // The loop below would pass with no model in it, so one is named here.
    expect(modelsWithStandardPage).toContain(pmvPpdAshrae);
    const session = new Session(pmvPpdAshrae);

    session.setCompare(true);
    session.setSlotEnabled(2, true);

    expect(differenceFromSlot1(session, 1)).toEqual(shownDifferences([q.tdb, 1.5], [q.tr, 1.5], [q.v, 0.1], [q.met, 0.15], [q.clo, 0.075]));
    expect(differenceFromSlot1(session, 2)).toEqual(shownDifferences([q.tdb, 3], [q.tr, 3], [q.v, 0.2], [q.met, 0.3], [q.clo, 0.15]));
  });

  // A second hand pin, for the two branches the first does not reach: a range read from the library's
  // applicability bound (the running mean, 1 per position) and quantities with no range (tdb, tr, v), which stay.
  it("move Adaptive (EN 16798-1)'s running mean by 1 °C per position and leave its air and radiant temperatures and air speed where slot 1 has them", () => {
    expect(modelsWithStandardPage).toContain(adaptiveEn);
    const session = new Session(adaptiveEn);

    session.setCompare(true);
    session.setSlotEnabled(2, true);

    expect(differenceFromSlot1(session, 1)).toEqual(shownDifferences([q.t_running_mean, 1]));
    expect(differenceFromSlot1(session, 2)).toEqual(shownDifferences([q.t_running_mean, 2]));
  });

  for (const model of modelsWithStandardPage) {
    it(`give slot 2, at the first switch-on, slot 1's values each moved by the Slot offset of one position, the humidity, options and entry modes unchanged, on ${model.info.label}`, () => {
      const session = new Session(model);

      session.setCompare(true);

      expect(differenceFromSlot1(session, 1)).toEqual(slotOffsetAtDefaults(model, 1));
    });

    it(`give slot 3, enabled first, the Slot offset of two positions, on ${model.info.label}`, () => {
      const session = new Session(model);

      session.setSlotEnabled(2, true);

      expect(session.slots[1]).toBeNull();
      expect(differenceFromSlot1(session, 2)).toEqual(slotOffsetAtDefaults(model, 2));
    });

    it(`give slot 3 the Slot offset of two positions whatever slot 2 holds, on ${model.info.label}`, () => {
      const session = new Session(model);
      session.setCompare(true);
      heldSlot(session, 1).setEntered(q.tdb, 12);

      session.setSlotEnabled(2, true);

      expect(differenceFromSlot1(session, 2)).toEqual(slotOffsetAtDefaults(model, 2));
    });

    it(`add nothing to a slot disabled and enabled again, which holds what it held, on ${model.info.label}`, () => {
      const session = new Session(model);
      session.setCompare(true);
      heldSlot(session, 1).setEntered(q.tdb, 22);
      const held = shapeOf(heldSlot(session, 1));
      session.setSlotEnabled(1, false);

      session.setSlotEnabled(1, true);

      expect(shapeOf(heldSlot(session, 1))).toEqual(held);
    });
  }

  // The Slot offset per position of each mode's quantity, from the model file's axis range for it.
  it.each([
    { model: pmvPpdAshrae, mode: "operative", set: (session: Session) => session.setTemperatureMode(temperatureMode.operative), quantity: q.operative_tmp, perPosition: 1.5 },
    { model: pmvPpdIso, mode: "operative", set: (session: Session) => session.setTemperatureMode(temperatureMode.operative), quantity: q.operative_tmp, perPosition: 1 },
    { model: adaptiveAshrae, mode: "operative", set: (session: Session) => session.setTemperatureMode(temperatureMode.operative), quantity: q.operative_tmp, perPosition: 1.5 },
    { model: adaptiveEn, mode: "operative", set: (session: Session) => session.setTemperatureMode(temperatureMode.operative), quantity: q.operative_tmp, perPosition: 1.5 },
    { model: pmvPpdAshrae, mode: "dynamic clothing", set: (session: Session) => session.setClothingMode(clothingMode.dynamicClothingInsulation), quantity: q.clo_dynamic, perPosition: 0.075 },
    { model: pmvPpdIso, mode: "dynamic clothing", set: (session: Session) => session.setClothingMode(clothingMode.dynamicClothingInsulation), quantity: q.clo_dynamic, perPosition: 0.1 },
    { model: pmvPpdAshrae, mode: "relative air speed", set: (session: Session) => session.setAirSpeedMode(airSpeedMode.relativeAirSpeed), quantity: q.vr, perPosition: 0.1 },
    { model: pmvPpdIso, mode: "relative air speed", set: (session: Session) => session.setAirSpeedMode(airSpeedMode.relativeAirSpeed), quantity: q.vr, perPosition: 0.05 },
  ])("move the $mode entry mode's quantity of slot 3 by the Slot offset of two positions, on $model.info.label", ({ model, set, quantity, perPosition }) => {
    const session = new Session(model);
    set(session);

    session.setSlotEnabled(2, true);

    expect(differenceFromSlot1(session, 2).get(quantity)).toBeCloseTo(2 * perPosition, 2);
  });

  // That the cut raises no toast is the browser's to show: nothing is raised
  // from here (layout.behaviour.ts, "compared slots that start apart").
  for (const model of [pmvPpdAshrae, pmvPpdIso]) {
    it(`cut slot 3's metabolic rate to its bound where slot 1's stands at it, the other values moved, on ${model.info.label}`, () => {
      const max = model.info.inputs.met?.applicability?.max;
      if (max === undefined) {
        throw new Error(`${model.info.label} bounds no metabolic rate from above`);
      }
      const session = new Session(model);
      session.slots[0].setEntered(q.met, max);

      session.setSlotEnabled(2, true);

      expect(heldSlot(session, 2).values.get(q.met)).toBe(max);
      expect(differenceFromSlot1(session, 2)).toEqual(slotOffsetAtDefaults(model, 2, [q.met]));
    });

    // The model's row holds an entered clothing insulation and air speed (ADR-0002 decision 93, rule 1).
    it(`cut slot 3's clothing insulation and air speed to the model's rows where slot 1's stand at their ends, on ${model.info.label}`, () => {
      const clothing = model.info.inputs.clo?.applicability?.max;
      const airSpeed = model.info.inputs.vr?.applicability?.max;
      if (clothing === undefined || airSpeed === undefined) {
        throw new Error(`${model.info.label} bounds no clothing insulation or relative air speed from above`);
      }
      const session = new Session(model);
      session.slots[0].setEntered(q.clo, clothing);
      session.slots[0].setEntered(q.v, airSpeed);

      session.setSlotEnabled(2, true);

      expect(heldSlot(session, 2).values.get(q.clo)).toBe(clothing);
      expect(heldSlot(session, 2).values.get(q.v)).toBe(airSpeed);
      expect(differenceFromSlot1(session, 2)).toEqual(slotOffsetAtDefaults(model, 2, [q.clo, q.v]));
    });

    // A humidity entry's bound is relative humidity's converted at the dry
    // bulb, whose upper end rises with it: the move only widens it.
    it(`keep slot 3's humidity as slot 1's near saturation in the dew-point entry mode, on ${model.info.label}`, () => {
      const session = new Session(model);
      session.slots[0].setEntered(q.rh, 99);
      session.setHumidityMode(humidityMode.dewPoint);

      session.setSlotEnabled(2, true);

      expect(outOfRangeQuantitiesAt(session, 0)).toEqual([]);
      expect(differenceFromSlot1(session, 2)).toEqual(slotOffsetAtDefaults(model, 2));
    });

    it(`add nothing at a model switch with Compare on: each slot keeps its own values, on ${model.info.label}`, () => {
      const other = model === pmvPpdAshrae ? pmvPpdIso : pmvPpdAshrae;
      const session = sessionComparingThreeSlots(model);
      const before = session.slots.map((slot) => (slot ? [...slot.values] : null));

      session.requestModel(other);

      expect(session.model).toBe(other);
      expect(session.slots.map((slot) => (slot ? [...slot.values] : null))).toEqual(before);
    });

    // An entry-mode switch converts each slot as a session holding it alone
    // does ("the session's entry modes", below), so it moves nothing either.
    it(`add nothing at a change of unit system or an Apply, which writes its own row alone, on ${model.info.label}`, () => {
      const session = sessionComparingThreeSlots(model);
      const before = session.slots.map((slot) => (slot ? shapeOf(slot) : null));
      const outputs = customEnsemble.compute(["Men's underwear", "Long-sleeve dress shirt", "Thick trousers"]);
      const row = shownRow(heldSlot(session, 1), customEnsemble, outputs, model, session.atmosphericPressure);

      session.unitSystem = unitSystem.ip;
      session.applyCalculator(1, customEnsemble, outputs);

      const applied = new Map(before[1]!.values).set(row.quantity, row.after);
      expect(session.slots.map((slot) => (slot ? shapeOf(slot) : null))).toEqual([before[0], { ...before[1], values: applied }, before[2]]);
    });
  }
});

describe("the outputs of the compared slots", () => {
  it("give each compared slot its own outputs, the ones a session holding that slot alone gives", () => {
    const session = enterSlot1ValuesInOthers(sessionComparingThreeSlots(pmvPpdIso));
    const computation = new Computation(session);
    heldSlot(session, 1).setEntered(q.tdb, 22);
    heldSlot(session, 2).setEntered(q.clo, 1);

    expect(positionsAskedAbout(computation)).toEqual([0, 1, 2]);
    expect(computation.slots[0].outputs).toEqual(outputsAlone(new Map<Quantity, number>()));
    expect(computation.slots[1].outputs).toEqual(outputsAlone(new Map<Quantity, number>([[q.tdb, 22]])));
    expect(computation.slots[2].outputs).toEqual(outputsAlone(new Map<Quantity, number>([[q.clo, 1]])));
    expect(computation.slots[1].outputs).not.toEqual(computation.slots[0].outputs);
  });

  it("give a slot that is not compared no outputs, and do not run the model for it", () => {
    const { model, runs } = modelCountingRuns();
    const session = new Session(model);
    const computation = new Computation(session);
    session.setCompare(true);
    session.setSlotEnabled(1, false);
    void computation.slots.map((slot) => slot.outputs);
    const before = runs();

    heldSlot(session, 1).setEntered(q.tdb, 22);
    void computation.slots.map((slot) => slot.outputs);

    expect(positionsAskedAbout(computation)).toEqual([0]);
    expect(runs()).toBe(before);
  });

  it("each show the run of their own slot as it is, an out-of-range one's too, and name its quantities", () => {
    const session = new Session(pmvPpdIso);
    const computation = new Computation(session);
    session.setCompare(true);
    enterSlot1ValuesInOthers(session);

    // 35 °C is past ISO 7730's 30 °C, written past the commit's judgement.
    heldSlot(session, 1).setEntered(q.tdb, 35);
    session.slots[0].setEntered(q.tdb, 24);

    expect(outOfRangeQuantitiesAt(session, 1)).toEqual([q.tdb]);
    expect(computation.slots[1].outputs).toEqual(outputsAlone(new Map<Quantity, number>([[q.tdb, 35]])));
    expect(outOfRangeQuantitiesAt(session, 0)).toEqual([]);
    expect(computation.slots[0].outputs).toEqual(outputsAlone(new Map<Quantity, number>([[q.tdb, 24]])));
  });

  it("run the model once for an edit to one slot, for that slot", () => {
    const { model, runs } = modelCountingRuns();
    const session = new Session(model);
    const computation = new Computation(session);
    session.setCompare(true);
    session.setSlotEnabled(2, true);
    void computation.slots.map((slot) => slot.outputs);
    const first = computation.slots[0].outputs;
    const third = computation.slots[2].outputs;
    const before = runs();

    heldSlot(session, 1).setEntered(q.tdb, 22);
    void computation.slots.map((slot) => slot.outputs);

    expect(runs()).toBe(before + 1);
    expect(computation.slots[0].outputs).toBe(first);
    expect(computation.slots[2].outputs).toBe(third);
  });

  // A switch seeds every slot that holds values, so a compared slot holds
  // what the new model runs on: here PMV (ASHRAE 55)'s option.
  it("calculate every compared slot after a switch to a model they held nothing of", () => {
    const session = new Session(pmvPpdIso);
    const computation = new Computation(session);
    session.setCompare(true);
    enterSlot1ValuesInOthers(session);

    session.setModel(pmvPpdAshrae);

    expect(session.comparedPositions.map((position) => outOfRangeQuantitiesAt(session, position))).toEqual([[], []]);
    expect(computation.slots[1].outputs).toEqual(computation.slots[0].outputs);
  });
});

/** The zones slot `position`'s hue outlines on `chart`, in drawing order, as shapes a comparison can be made against. */
function zoneShapesOf(chart: ChartSpec | null, position: SlotPosition) {
  return (chart?.traces ?? [])
    .filter(
      (trace): trace is PathTrace =>
        trace.kind === "path" && trace.fill === undefined && trace.color === chartColors.zoneLine(palette.slots[position]),
    )
    .map((zone) => ({ pieces: zone.pieces }));
}

/** Where slot `position`'s marker is on `chart`, or `undefined` for none. */
function markerAt(chart: ChartSpec | null, position: SlotPosition) {
  const marker = chart?.traces.find(
    (trace): trace is PointTrace => trace.kind === "point" && trace.color === chartColors.marker(palette.slots[position]),
  );
  return marker && { x: marker.x, y: marker.y };
}

/** The chart a session holding only a slot entered with `entries` draws, as slot 1. */
function chartAlone(entries: ReadonlyMap<Quantity, number>): ChartSpec | null {
  const session = new Session(pmvPpdIso);
  for (const [quantity, value] of entries) {
    session.slots[0].setEntered(quantity, value);
  }
  return new Computation(session).chart;
}

describe("the compared slots' appearances", () => {
  /** The label each compared slot's appearance carries, in slot order: `undefined` for a slot not named. */
  function appearanceLabelsOf(computation: Computation): (string | undefined)[] {
    return computation.slots.map((slot) => slot.appearance.label);
  }

  /** The labels of the chart's marker items in its legend, in slot order. */
  function markerItemsOf(computation: Computation): string[] {
    return (computation.chart?.legend ?? []).flat().filter((item) => item.swatch === "marker").map((item) => item.label);
  }

  it("names no slot on the Standard page with Compare off, and the marker reads Input", () => {
    const computation = new Computation(new Session(pmvPpdIso));
    expect(appearanceLabelsOf(computation)).toEqual([undefined]);
    expect(markerItemsOf(computation)).toEqual(["Input"]);
  });

  it("names every compared slot by position while Compare is on, slots 2 and 3 disabled or not", () => {
    const session = sessionComparingThreeSlots(pmvPpdIso);
    const computation = new Computation(session);
    expect(appearanceLabelsOf(computation)).toEqual(["Input 1", "Input 2", "Input 3"]);
    expect(markerItemsOf(computation)).toEqual(["Input 1", "Input 2", "Input 3"]);

    session.setSlotEnabled(1, false);
    session.setSlotEnabled(2, false);
    expect(appearanceLabelsOf(computation)).toEqual(["Input 1"]);
    expect(markerItemsOf(computation)).toEqual(["Input 1"]);
  });

  it("follows Compare: switched off, the slot is unnamed again, and on, named again", () => {
    const session = sessionComparingThreeSlots(pmvPpdIso);
    const computation = new Computation(session);
    session.setCompare(false);
    expect(appearanceLabelsOf(computation)).toEqual([undefined]);
    session.setCompare(true);
    expect(appearanceLabelsOf(computation)).toEqual(["Input 1", "Input 2", "Input 3"]);
  });

  it("names no slot on Explore, whatever Compare holds", () => {
    const session = sessionComparingThreeSlots(pmvPpdIso);
    session.setAddress({ page: page.explore, model: pmvPpdIso });
    const computation = new Computation(session);
    expect(session.compare).toBe(true);
    expect(appearanceLabelsOf(computation)).toEqual([undefined]);
    expect(markerItemsOf(computation)).toEqual(["Input"]);
  });

  it("keeps each slot's hue by position, named or not", () => {
    const session = sessionComparingThreeSlots(pmvPpdIso);
    const computation = new Computation(session);
    expect(computation.slots.map((slot) => slot.appearance.hue)).toEqual(palette.slots);
    session.setCompare(false);
    expect(computation.slots.map((slot) => slot.appearance.hue)).toEqual([palette.slots[0]]);
  });
});

describe("the charts of the compared slots", () => {
  const moreClothing = new Map<Quantity, number>([[q.clo, 1]]);

  it("draw two slots that differ in clothing as two zones that differ, and two markers at their own values", () => {
    const session = new Session(pmvPpdIso);
    const computation = new Computation(session);
    session.setCompare(true);
    enterSlot1ValuesInOthers(session);
    heldSlot(session, 1).setEntered(q.clo, 1);

    const alone = chartAlone(moreClothing);
    expect(zoneShapesOf(computation.chart, 1)).toEqual(zoneShapesOf(alone, 0));
    expect(zoneShapesOf(computation.chart, 1)).not.toEqual(zoneShapesOf(computation.chart, 0));
    expect(markerAt(computation.chart, 1)).toEqual(markerAt(alone, 0));
    expect(markerAt(computation.chart, 0)).toEqual(markerAt(chartAlone(new Map()), 0));
  });

  it("draw a slot out of range at the slot as it is", () => {
    const session = new Session(pmvPpdIso);
    const computation = new Computation(session);
    session.setCompare(true);
    void computation.chart;

    // 35 °C is past ISO 7730's 30 °C, written past the commit's judgement.
    heldSlot(session, 1).setEntered(q.tdb, 35);

    expect(markerAt(computation.chart, 1)).toEqual(markerAt(chartAlone(new Map<Quantity, number>([[q.tdb, 35]])), 0));
  });

  it("draw no zone and no marker of a slot that is disabled", () => {
    const session = sessionComparingThreeSlots(pmvPpdIso);
    const computation = new Computation(session);
    expect(markerAt(computation.chart, 2)).toBeDefined();

    session.setSlotEnabled(2, false);

    expect(zoneShapesOf(computation.chart, 2)).toEqual([]);
    expect(markerAt(computation.chart, 2)).toBeUndefined();
    expect(markerAt(computation.chart, 1)).toBeDefined();
  });

  describe("on the dynamic chart", () => {
    /**
     * The model runs a session on `model` makes to show one slot, its outputs
     * and its scan, from nothing, after `prepare` has set it up. A scan's
     * runs depend on its slot, the zones' boundaries asking for more runs
     * where a bound ends them, so a pass is counted of the slot it is for.
     */
    function onePassOf(model: ModelDeclaration, runs: () => number, prepare: (session: Session) => void = () => {}): number {
      const session = new Session(model);
      session.chart.type = chartType.dynamic;
      prepare(session);
      const before = runs();
      const computation = new Computation(session);
      void computation.slots[0].outputs;
      void computation.chart;
      return runs() - before;
    }

    function twoSlotsOnTheDynamicChart() {
      const { model, runs } = modelCountingRuns();
      const session = new Session(model);
      session.chart.type = chartType.dynamic;
      session.setCompare(true);
      enterSlot1ValuesInOthers(session);
      const computation = new Computation(session);
      const readEverything = () => {
        void computation.slots.map((slot) => slot.outputs);
        void computation.chart;
      };
      readEverything();
      return { model, session, computation, runs, readEverything };
    }

    it("scan once for an edit to one slot", () => {
      const { model, session, computation, runs, readEverything } = twoSlotsOnTheDynamicChart();
      const first = zoneShapesOf(computation.chart, 0);
      const edited = onePassOf(model, runs, (alone) => alone.slots[0].setEntered(q.clo, 1));
      const before = runs();

      heldSlot(session, 1).setEntered(q.clo, 1);
      readEverything();

      expect(runs()).toBe(before + edited);
      expect(zoneShapesOf(computation.chart, 0)).toEqual(first);
      expect(zoneShapesOf(computation.chart, 1)).not.toEqual(first);
    });

    it("scan once for a slot first enabled, the slot enabled", () => {
      const { model, session, runs, readEverything } = twoSlotsOnTheDynamicChart();
      const before = runs();

      session.setSlotEnabled(2, true);
      readEverything();
      const used = runs() - before;

      const third = heldSlot(session, 2).values;
      expect(used).toBe(
        onePassOf(model, runs, (alone) => {
          for (const [quantity, value] of third) {
            alone.slots[0].setEntered(quantity, value);
          }
        }),
      );
    });

    it("scan once per compared slot for an edit to the atmospheric pressure", () => {
      const { model, session, runs, readEverything } = twoSlotsOnTheDynamicChart();
      const atAtmosphericPressure = onePassOf(model, runs, (alone) => {
        alone.atmosphericPressure = 90_000;
      });
      const before = runs();

      session.atmosphericPressure = 90_000;
      readEverything();

      expect(runs()).toBe(before + 2 * atAtmosphericPressure);
    });

    it("scan nothing for a change of unit system", () => {
      const { session, runs, readEverything } = twoSlotsOnTheDynamicChart();
      const before = runs();

      session.unitSystem = unitSystem.ip;
      readEverything();

      expect(runs()).toBe(before);
    });
  });
});

/**
 * An entry mode is the session's (ADR-0002 decision 51): a change converts
 * every slot that holds values, each as a session holding that slot alone
 * converts it.
 */
describe("the session's entry modes", () => {
  /** The slot a session holding only a slot entered with `entries` holds after `change`. */
  function convertedAlone(model: ModelDeclaration, entries: ReadonlyMap<Quantity, number>, change: (session: Session) => void) {
    const session = new Session(model);
    for (const [quantity, value] of entries) {
      session.slots[0].setEntered(quantity, value);
    }
    change(session);
    return shapeOf(session.slots[0]);
  }

  /** Three different slots, each entered with its own entries, all compared. */
  const entriesOfSlot: readonly ReadonlyMap<Quantity, number>[] = [
    new Map<Quantity, number>([[q.tdb, 24]]),
    new Map<Quantity, number>([
      [q.tdb, 21],
      [q.tr, 27],
      [q.v, 0.1],
    ]),
    new Map<Quantity, number>([
      [q.tdb, 28],
      [q.tr, 22],
      [q.v, 0.8],
      [q.rh, 60],
    ]),
  ];

  function threeDifferentSlots(model: ModelDeclaration): Session {
    const session = enterSlot1ValuesInOthers(sessionComparingThreeSlots(model));
    slotPositions.forEach((position) => {
      for (const [quantity, value] of entriesOfSlot[position]) {
        heldSlot(session, position).setEntered(quantity, value);
      }
    });
    return session;
  }

  it("converts slots 1, 2 and 3 at a change of the temperature entry mode, each as a session holding it alone does", () => {
    const session = threeDifferentSlots(pmvPpdAshrae);
    const toOperative = (changed: Session) => changed.setTemperatureMode(temperatureMode.operative);

    toOperative(session);

    expect(session.temperatureMode).toBe(temperatureMode.operative);
    slotPositions.forEach((position) => {
      expect(shapeOf(heldSlot(session, position))).toEqual(convertedAlone(pmvPpdAshrae, entriesOfSlot[position], toOperative));
    });
  });

  it("converts each slot's humidity at its own dry-bulb temperature", () => {
    const session = threeDifferentSlots(pmvPpdIso);
    const toDewPoint = (changed: Session) => changed.setHumidityMode(humidityMode.dewPoint);

    toDewPoint(session);

    expect(session.humidityMode).toBe(humidityMode.dewPoint);
    slotPositions.forEach((position) => {
      expect(shapeOf(heldSlot(session, position))).toEqual(convertedAlone(pmvPpdIso, entriesOfSlot[position], toDewPoint));
    });
    expect(heldSlot(session, 1).humidity?.value).not.toBe(heldSlot(session, 2).humidity?.value);
  });

  it("converts a slot that holds values and is not compared, which is in the session's entry modes when next enabled", () => {
    const session = threeDifferentSlots(pmvPpdIso);
    session.setSlotEnabled(2, false);
    const toOperativeDewPoint = (changed: Session) => {
      changed.setTemperatureMode(temperatureMode.operative);
      changed.setHumidityMode(humidityMode.dewPoint);
    };

    toOperativeDewPoint(session);
    session.setSlotEnabled(2, true);

    expect(shapeOf(heldSlot(session, 2))).toEqual(convertedAlone(pmvPpdIso, entriesOfSlot[2], toOperativeDewPoint));
  });

  it("converts no slot never enabled, which holds slot 1's entry modes when first enabled", () => {
    const session = new Session(pmvPpdIso);
    session.setCompare(true);

    session.setTemperatureMode(temperatureMode.operative);
    session.setHumidityMode(humidityMode.humidityRatio);
    expect(session.slots[2]).toBeNull();
    session.setSlotEnabled(2, true);

    expect(heldSlot(session, 2).temperature.mode).toBe(temperatureMode.operative);
    expect(heldSlot(session, 2).humidity?.mode).toBe(humidityMode.humidityRatio);
  });

  // The invariant ADR-0002 decision 51's amendment names, which the session's
  // readers of the entry modes rest on. A value is entered where the input
  // panel offers it: in a row of the entry modes the slot is in.
  it("keeps every slot that holds values in slot 1's entry modes after every operation", () => {
    const session = new Session(pmvPpdIso);
    // Operative entry stands in for the dry-bulb temperature, so the default
    // 25 °C breaks this bound and a request for the model asks.
    const cooler = withBounds({ tdb: { min: 10, max: 20 } });
    const steps: readonly ((changed: Session) => void)[] = [
      (changed) => changed.slots[0].setEntered(q.tdb, 23),
      (changed) => changed.setTemperatureMode(temperatureMode.operative),
      (changed) => changed.setCompare(true),
      (changed) => heldSlot(changed, 1).setEntered(q.operative_tmp, 27),
      (changed) => changed.setAirSpeedMode(airSpeedMode.relativeAirSpeed),
      (changed) => heldSlot(changed, 1).setEntered(q.vr, 0.3),
      (changed) => changed.setClothingMode(clothingMode.dynamicClothingInsulation),
      (changed) => heldSlot(changed, 1).setEntered(q.clo_dynamic, 0.9),
      (changed) => changed.setHumidityMode(humidityMode.wetBulb),
      (changed) => heldSlot(changed, 1).setEntered(q.wet_bulb_tmp, 18),
      (changed) => changed.setSlotEnabled(1, false),
      (changed) => changed.setTemperatureMode(temperatureMode.separate),
      (changed) => changed.setSlotEnabled(2, true),
      (changed) => heldSlot(changed, 2).setEntered(q.tr, 29),
      (changed) => changed.setHumidityMode(humidityMode.vapourPressure),
      (changed) => changed.setCompare(false),
      (changed) => changed.setAirSpeedMode(airSpeedMode.airSpeed),
      (changed) => changed.setClothingMode(clothingMode.clothingInsulation),
      (changed) => changed.setTemperatureMode(temperatureMode.operative),
      (changed) => changed.setSlotEnabled(1, true),
      (changed) => changed.setCompare(true),
      (changed) => changed.setModel(heatIndexRothfusz),
      (changed) => changed.setModel(adaptiveAshrae),
      (changed) => changed.requestModel(pmvPpdIso),
      (changed) => changed.setHumidityMode(humidityMode.dewPoint),
      (changed) => changed.setTemperatureMode(temperatureMode.operative),
      (changed) => changed.setAirSpeedMode(airSpeedMode.relativeAirSpeed),
      (changed) => changed.setClothingMode(clothingMode.dynamicClothingInsulation),
      (changed) => {
        changed.requestModel(cooler);
        expect(changed.pendingSwitch).not.toBeNull();
      },
      (changed) => changed.declineSwitch(),
      (changed) => changed.requestModel(cooler),
      (changed) => {
        changed.acceptSwitch();
        expect(changed.model).toBe(cooler);
      },
    ];

    for (const step of steps) {
      step(session);
      expectEverySlotInSessionEntryModes(session);
    }
    expect(session.slots.every((slot) => slot !== null)).toBe(true);
    // The switch kept the modes the last steps before it set.
    expect(session.airSpeedMode).toBe(airSpeedMode.relativeAirSpeed);
    expect(session.clothingMode).toBe(clothingMode.dynamicClothingInsulation);
  });

  // A slot started on Adaptive holds no humidity, and one started on Heat
  // Index no mean radiant temperature, until a switch seeds every slot that
  // holds values; the conversion then finds what it reads in slot 2 as well.
  it.each([
    { from: adaptiveAshrae, change: (changed: Session) => changed.setHumidityMode(humidityMode.dewPoint) },
    { from: heatIndexRothfusz, change: (changed: Session) => changed.setTemperatureMode(temperatureMode.operative) },
  ])("converts slot 2 after a switch from $from.info.label, as a session holding it alone does", ({ from, change }) => {
    const session = new Session(from);
    session.setCompare(true);
    enterSlot1ValuesInOthers(session);
    session.setModel(pmvPpdIso);
    const alone = new Session(from);
    alone.setModel(pmvPpdIso);
    change(alone);

    change(session);

    expect(shapeOf(session.slots[0])).toEqual(shapeOf(alone.slots[0]));
    expect(shapeOf(heldSlot(session, 1))).toEqual(shapeOf(alone.slots[0]));
  });

  it("moves no marker off the value its slot's input shows", () => {
    const session = threeDifferentSlots(pmvPpdIso);
    const computation = new Computation(session);

    for (const mode of [temperatureMode.operative, temperatureMode.separate]) {
      session.setTemperatureMode(mode);
      slotPositions.forEach((position) => {
        expect(markerAt(computation.chart, position)?.x).toBe(heldSlot(session, position).values.get(mode.axis));
      });
    }
  });
});

describe("the compared slots' scans", () => {
  /** The slot's scan in `frameOf`'s frame, of the slot as it is. */
  function expectScansOf(session: Session, computation: Computation, frameOf: (modes: ValueEntryModes, atmosphericPressure: number) => ScanFrame): void {
    for (const slot of computation.slots) {
      const held = heldSlot(session, slot.position).toSlot();
      // The same scan, whose reader of a Band's region is its own.
      expect(slot.scan).toEqual({ ...scannedField(frameOf(entryModesOf(held), session.atmosphericPressure), held), regionWithin: expect.any(Function) });
    }
  }

  it("are each drawn slot's own of the psychrometric chart while it is on screen", () => {
    const session = sessionComparingThreeSlots(pmvPpdIso);
    heldSlot(session, 1).setEntered(q.tdb, 28);
    session.chart.type = chartType.psychrometric;
    const computation = new Computation(session);

    expect(positionsAskedAbout(computation)).toEqual([0, 1, 2]);
    expectScansOf(session, computation, (modes, atmosphericPressure) => psychrometricScanFrameFor(pmvPpdIso, q.pmv, modes, atmosphericPressure));
  });

  it("are each drawn slot's own of the dynamic chart while it is on screen", () => {
    const session = sessionComparingThreeSlots(pmvPpdIso);
    heldSlot(session, 1).setEntered(q.tdb, 28);
    session.chart.type = chartType.dynamic;
    const computation = new Computation(session);

    const axes = session.chart.axes;
    if (!axes) throw new Error("PMV (ISO 7730) declares a dynamic chart");
    expectScansOf(session, computation, (modes, atmosphericPressure) => dynamicScanFrameFor(pmvPpdIso, q.pmv, axes, modes, atmosphericPressure));
  });

  it("are none while the adaptive chart is on screen", () => {
    const session = new Session(adaptiveAshrae);
    const computation = new Computation(session);

    expect(computation.chart).not.toBeNull();
    expect(() => computation.slots[0].scan).toThrow();
  });

  it("change for an edit to slot 1 on its own, the others' kept as the same objects", () => {
    const session = sessionComparingThreeSlots(pmvPpdIso);
    session.chart.type = chartType.psychrometric;
    const computation = new Computation(session);
    void computation.chart;
    const before = computation.slots.map((slot) => slot.scan);

    session.slots[0].setEntered(q.tdb, 27);
    void computation.chart;

    const after = computation.slots.map((slot) => slot.scan);
    expect(after[0]).not.toBe(before[0]);
    expect(after.slice(1)).toEqual(before.slice(1));
    after.slice(1).forEach((scan, index) => expect(scan).toBe(before[index + 1]));
  });
});
