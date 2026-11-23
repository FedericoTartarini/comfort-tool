/**
 * A committed value is always within its bounds (ADR-0002 decision 84, rules
 * 1 and 2): the session's commit of a slot's entry and of the atmospheric
 * pressure judges the value, then writes it, writes it cut to its bound's end,
 * or writes nothing, and says which; its verdict answers the same without
 * writing. Asserted at the seam the other session tests use, a session in and
 * its state out.
 */
import { describe, expect, it } from "vitest";
import { airSpeedMode, clothingMode, humidityMode } from "$lib/core/entryModes";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { DEFAULT_ATMOSPHERIC_PRESSURE, kindBounds, quantities, type Quantity } from "$lib/core/quantities";
import { pmvPpdAshrae } from "$lib/models/pmvPpdAshrae";
import { pmvPpdIso } from "$lib/models/pmvPpdIso";
import { Computation } from "./compute.svelte";
import { Session } from "./session.svelte";
import { enterSlot1ValuesInOthers, heldSlot, outputValueOf, sessionComparingThreeSlots, shapeOf } from "./sessionTestReaders";

const q = quantities;

/** PMV (ASHRAE 55)'s dry-bulb temperature bound, [°C]. */
const DRY_BULB_TEMPERATURE_BOUND = { min: 10, max: 40 };

/** A humidity ratio at 25 °C, [kg/kg]: below saturation at 101 325 Pa (0.0201), above it at 110 000 Pa (0.0185). */
const NEAR_SATURATION = 0.019;

/** A session on PMV (ASHRAE 55) whose humidity is entered as a dew point of 15 °C, under its dry bulb of 25 °C. */
function dewPointSession(): Session {
  const session = new Session(pmvPpdAshrae);
  session.setHumidityMode(humidityMode.dewPoint);
  session.commitEntry(0, q.dew_point_tmp, 15);
  return session;
}

/** A session on PMV (ASHRAE 55) comparing three alike slots, the second's humidity entered as {@link NEAR_SATURATION}. */
function nearSaturationInSecondSlot(): Session {
  const session = enterSlot1ValuesInOthers(sessionComparingThreeSlots(pmvPpdAshrae));
  session.setHumidityMode(humidityMode.humidityRatio);
  session.commitEntry(1, q.hr, NEAR_SATURATION);
  return session;
}

describe("a slot's entry, committed", () => {
  it("within its bound and every other's, is written as it is", () => {
    const session = new Session(pmvPpdAshrae);

    expect(session.commitEntry(0, q.tdb, 16)).toEqual({ kind: "written" });

    expect(session.slots[0].values.get(q.tdb)).toBe(16);
  });

  it("past its bound, is cut to the bound's end and reported as cut", () => {
    const session = new Session(pmvPpdAshrae);

    expect(session.commitEntry(0, q.tdb, 45)).toEqual({ kind: "cut", value: 40, bound: DRY_BULB_TEMPERATURE_BOUND });
    expect(session.slots[0].values.get(q.tdb)).toBe(40);

    expect(session.commitEntry(0, q.tdb, 5)).toEqual({ kind: "cut", value: 10, bound: DRY_BULB_TEMPERATURE_BOUND });
    expect(session.slots[0].values.get(q.tdb)).toBe(10);
  });

  it("a dry-bulb temperature below a held dew point is refused, naming the dew point", () => {
    const session = dewPointSession();
    const before = shapeOf(session.slots[0]);

    const verdict = session.commitEntry(0, q.tdb, 12);

    expect(verdict.kind === "refused" && verdict.rows.map((row) => row.quantity)).toEqual([q.dew_point_tmp]);
    expect(shapeOf(session.slots[0])).toEqual(before);
  });

  it("past its bound, at an end that would put another value out of range, is refused", () => {
    // The dry bulb's lower end, 10 °C, is under the held dew point of 15 °C.
    const session = dewPointSession();

    const verdict = session.commitEntry(0, q.tdb, 5);

    expect(verdict.kind === "refused" && verdict.rows.map((row) => row.quantity)).toEqual([q.dew_point_tmp]);
    expect(session.slots[0].values.get(q.tdb)).toBe(25);
  });

  it("is written to its own slot alone", () => {
    const session = sessionComparingThreeSlots(pmvPpdAshrae);
    const second = heldSlot(session, 1).values.get(q.tdb);

    session.commitEntry(2, q.tdb, 45);

    expect(heldSlot(session, 2).values.get(q.tdb)).toBe(40);
    expect(session.slots[0].values.get(q.tdb)).toBe(25);
    expect(heldSlot(session, 1).values.get(q.tdb)).toBe(second);
  });
});

/**
 * An `entered` air speed or clothing insulation of `value`, held at
 * `startMetabolicRate`, where the model is given it within its row, and the
 * metabolic rate `met` that takes it past that row: the relative air speed's,
 * or the dynamic clothing insulation's.
 */
interface PastTheRow {
  readonly model: ModelDeclaration;
  readonly entered: Quantity;
  readonly value: number;
  readonly startMetabolicRate: number;
  readonly met: number;
}

const pastTheRow: readonly PastTheRow[] = [
  // 1.5 m/s at 3 met is a relative air speed of 2.1 m/s, over ASHRAE 55's 2.
  { model: pmvPpdAshrae, entered: q.v, value: 1.5, startMetabolicRate: 1.1, met: 3 },
  // 0.8 m/s at 2 met is 1.1 m/s relative, over ISO 7730's 1.
  { model: pmvPpdIso, entered: q.v, value: 0.8, startMetabolicRate: 1.1, met: 2 },
  // 2 clo at 0.1 m/s is given as about 1.99 at 1.1 met and 2.02 at 1 met, over ISO 7730's 2. ASHRAE 55's
  // correction never gives more than the entered clothing insulation, so it has no such case.
  { model: pmvPpdIso, entered: q.clo, value: 2, startMetabolicRate: 1.1, met: 1 },
];

/** The air speed's and the clothing insulation's row of each PMV model, [m/s] and [clo] (ADR-0002 decision 93). */
const modelRows = [
  { model: pmvPpdAshrae, airSpeed: { min: 0, max: 2 }, clothing: { min: 0, max: 1.5 } },
  { model: pmvPpdIso, airSpeed: { min: 0, max: 1 }, clothing: { min: 0, max: 2 } },
] as const;

/** The row of `model`'s info that bounds what the model is given for an entered `entered`, and that quantity. */
function rowOf(model: ModelDeclaration, entered: Quantity) {
  const [bounded, takenByModel] = entered === q.v ? [q.vr, q.vr] : [q.clo_dynamic, q.clo];
  const field = model.info.inputs[takenByModel.key];
  return { bounded, bound: field?.kind === "numeric" ? field.applicability : undefined };
}

describe("an air speed or a clothing insulation, committed", () => {
  it.each(pastTheRow)(
    "on $model.info.label, a metabolic rate that takes a held $entered.label past the model's row commits, and the run has a violation on the entered row",
    ({ model, entered, value, startMetabolicRate, met }) => {
      const session = new Session(model);
      const computation = new Computation(session);
      session.commitEntry(0, q.met, startMetabolicRate);
      session.commitEntry(0, entered, value);

      expect(session.commitEntry(0, q.met, met)).toEqual({ kind: "written" });

      expect(session.slots[0].values.get(q.met)).toBe(met);
      expect(session.slots[0].values.get(entered)).toBe(value);
      expect(computation.slots[0].outputs).not.toBeNull();
      expect(computation.slots[0].violations.find((row) => row.quantity === entered)).toMatchObject({ quantity: entered, ...rowOf(model, entered) });
    },
  );

  // The model's row for what it takes, unconverted (ADR-0002 decision 93, rule 1).
  it.each(modelRows)("on $model.info.label, past the model's row, is cut to the row's end", ({ model, airSpeed, clothing }) => {
    const session = new Session(model);

    expect(session.commitEntry(0, q.v, 5)).toEqual({ kind: "cut", value: airSpeed.max, bound: airSpeed });
    expect(session.commitEntry(0, q.clo, 5)).toEqual({ kind: "cut", value: clothing.max, bound: clothing });

    expect(session.slots[0].values.get(q.v)).toBe(airSpeed.max);
    expect(session.slots[0].values.get(q.clo)).toBe(clothing.max);
  });

  it.each(modelRows)("on $model.info.label, below 0, is cut to 0", ({ model, airSpeed, clothing }) => {
    const session = new Session(model);

    expect(session.commitEntry(0, q.v, -0.2)).toEqual({ kind: "cut", value: 0, bound: airSpeed });
    expect(session.commitEntry(0, q.clo, -0.2)).toEqual({ kind: "cut", value: 0, bound: clothing });

    expect(session.slots[0].values.get(q.v)).toBe(0);
    expect(session.slots[0].values.get(q.clo)).toBe(0);
  });

  // Open point B33: an air speed with no upper end gave PMV (ISO 7730) a NaN from 76 m/s and a throw from 105.5 m/s.
  it("on PMV / PPD (ISO 7730), past the row's upper end, is cut to it and gives a finite result at every metabolic rate", () => {
    const session = new Session(pmvPpdIso);
    const computation = new Computation(session);
    session.commitEntry(0, q.v, 200);
    session.commitEntry(0, q.clo, 200);
    for (const met of [0.8, 1, 2, 4]) {
      session.commitEntry(0, q.met, met);

      expect(session.slots[0].values.get(q.v)).toBe(1);
      expect(outputValueOf(computation.slots[0].outputs, q.pmv), `${met} met`).toSatisfy(Number.isFinite);
    }
  });

  it.each(modelRows)("on $model.info.label, keeps its bound at every metabolic rate", ({ model, airSpeed, clothing }) => {
    const session = new Session(model);
    for (const met of [1, 1.2, 2, 4]) {
      session.commitEntry(0, q.met, met);

      expect(session.judgeEntry(0, q.v, 5), `${met} met`).toEqual({ kind: "cut", value: airSpeed.max, bound: airSpeed });
      expect(session.judgeEntry(0, q.clo, 5), `${met} met`).toEqual({ kind: "cut", value: clothing.max, bound: clothing });
    }
  });

  it("entered as the relative air speed or the dynamic clothing insulation past its row, is cut to the row's end", () => {
    const session = new Session(pmvPpdAshrae);
    session.setAirSpeedMode(airSpeedMode.relativeAirSpeed);
    session.setClothingMode(clothingMode.dynamicClothingInsulation);

    expect(session.commitEntry(0, q.vr, 2.5)).toEqual({ kind: "cut", value: 2, bound: { min: 0, max: 2 } });
    expect(session.commitEntry(0, q.clo_dynamic, 1.8)).toEqual({ kind: "cut", value: 1.5, bound: { min: 0, max: 1.5 } });

    expect(session.slots[0].values.get(q.vr)).toBe(2);
    expect(session.slots[0].values.get(q.clo_dynamic)).toBe(1.5);
  });
});

describe("the atmospheric pressure, committed", () => {
  it("within its bound and every held humidity entry's, is written as it is", () => {
    const session = new Session(pmvPpdAshrae);

    expect(session.commitAtmosphericPressure(80000)).toEqual({ kind: "written" });

    expect(session.atmosphericPressure).toBe(80000);
  });

  it("past its kind's bound, is cut to the bound's end and reported as cut", () => {
    const session = new Session(pmvPpdAshrae);

    expect(session.commitAtmosphericPressure(20000)).toEqual({
      kind: "cut",
      value: 30000,
      bound: kindBounds[q.p_atm.kind],
    });
    expect(session.atmosphericPressure).toBe(30000);
  });

  it("that would put a held humidity-ratio entry out of range is refused, naming its slot", () => {
    const session = nearSaturationInSecondSlot();

    const verdict = session.commitAtmosphericPressure(110000);

    expect(verdict.kind === "refused" && verdict.rows.map((row) => [row.position, row.quantity, row.value])).toEqual([
      [1, q.hr, NEAR_SATURATION],
    ]);
    expect(session.atmosphericPressure).toBe(DEFAULT_ATMOSPHERIC_PRESSURE);
  });

  it("judges a held slot that is not compared", () => {
    const session = nearSaturationInSecondSlot();
    session.setCompare(false);

    expect(session.commitAtmosphericPressure(110000).kind).toBe("refused");
  });
});

describe("the verdict for a candidate", () => {
  it("answers each of the three cases for a slot's entry, writing nothing", () => {
    const session = dewPointSession();
    const before = shapeOf(session.slots[0]);

    expect(session.judgeEntry(0, q.tdb, 16)).toEqual({ kind: "written" });
    expect(session.judgeEntry(0, q.tdb, 45)).toEqual({ kind: "cut", value: 40, bound: DRY_BULB_TEMPERATURE_BOUND });
    expect(session.judgeEntry(0, q.tdb, 12).kind).toBe("refused");

    expect(shapeOf(session.slots[0])).toEqual(before);
  });

  it("answers each of the three cases for the atmospheric pressure, writing nothing", () => {
    const session = nearSaturationInSecondSlot();

    expect(session.judgeAtmosphericPressure(90000)).toEqual({ kind: "written" });
    expect(session.judgeAtmosphericPressure(20000).kind).toBe("cut");
    expect(session.judgeAtmosphericPressure(110000).kind).toBe("refused");

    expect(session.atmosphericPressure).toBe(DEFAULT_ATMOSPHERIC_PRESSURE);
  });
});
