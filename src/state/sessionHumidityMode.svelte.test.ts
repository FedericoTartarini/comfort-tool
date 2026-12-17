/**
 * A humidity entry is a finite number within its bound in whatever mode it is
 * entered (ADR-0002 decision 46's note of 2026-12-14): air at 0 % has no dew
 * point, so dew-point entry stops at `DEW_POINT_LOWER_END`, which 0 % converts
 * to and a lower entry is cut to. Asserted at the seam the other session tests
 * use, a session in and its state out, for every registered model with the
 * humidity entry group.
 */
import { describe, expect, it } from "vitest";
import { enteredBound, outOfRangeRows } from "$lib/core/applicability";
import { DEW_POINT_LOWER_END, humidityMode, type HumidityMode } from "$lib/core/entryModes";
import { hasHumidityGroup, type ModelDeclaration } from "$lib/core/modelDeclaration";
import { runOn } from "$lib/core/modelRun";
import { formatNumber } from "$lib/core/numberFormat";
import { quantities } from "$lib/core/quantities";
import { relativeHumidityOf } from "$lib/core/slot";
import { registeredModels } from "$lib/models";
import { Session } from "./session.svelte";
import { heldSlot } from "./sessionTestReaders";

const q = quantities;
const modelsWithHumidity = registeredModels.filter(hasHumidityGroup);
const modes = Object.values(humidityMode);

/** A session on `model` at its defaults but for a relative humidity of `rh`, its humidity then entered as `mode`. */
function sessionEnteredAs(model: ModelDeclaration, rh: number, mode: HumidityMode): Session {
  const session = new Session(model);
  session.commitEntry(0, q.rh, rh);
  session.setHumidityMode(mode);
  return session;
}

describe("a humidity entry, its entry mode switched", () => {
  it("is a finite number within its bound between every two entry modes, from 0, 50 and 100 %, under every model with humidity", () => {
    expect(modelsWithHumidity.length).toBeGreaterThan(0);
    for (const model of modelsWithHumidity) {
      for (const rh of [0, 50, 100]) {
        for (const from of modes) {
          for (const to of modes.filter((mode) => mode !== from)) {
            const label = `${model.info.label}, ${rh} % as ${from.id}, then as ${to.id}`;
            const session = sessionEnteredAs(model, rh, from);

            session.setHumidityMode(to);

            const slot = heldSlot(session, 0);
            expect(slot.humidity?.mode, label).toBe(to);
            expect(Number.isFinite(slot.humidity?.value), label).toBe(true);
            expect(outOfRangeRows(slot, model, session.atmosphericPressure), label).toEqual([]);
          }
        }
      }
    }
  });

  it("from 0 % to dew-point entry holds the dew point's lower end, which reads back as 0 %, and the model runs on it", () => {
    for (const model of modelsWithHumidity) {
      const session = sessionEnteredAs(model, 0, humidityMode.dewPoint);

      const slot = heldSlot(session, 0);
      expect(slot.humidity, model.info.label).toEqual({ mode: humidityMode.dewPoint, value: DEW_POINT_LOWER_END });
      expect(formatNumber(relativeHumidityOf(slot, session.atmosphericPressure)), model.info.label).toBe("0");
      expect(() => runOn(slot.toSlot(), model, session.atmosphericPressure), model.info.label).not.toThrow();
    }
  });

  it("from a humidity too small to show, whose dew point is below the lower end, to dew-point entry is cut to the end", () => {
    for (const model of modelsWithHumidity) {
      // A billionth of a percent, whose dew point the library puts at about -140 °C at 25 °C.
      const session = sessionEnteredAs(model, 1e-9, humidityMode.dewPoint);

      expect(heldSlot(session, 0).humidity?.value, model.info.label).toBe(DEW_POINT_LOWER_END);
    }
  });
});

describe("a dew-point entry", () => {
  it("is bounded below at the dew point's lower end under every model with humidity", () => {
    for (const model of modelsWithHumidity) {
      const session = sessionEnteredAs(model, 50, humidityMode.dewPoint);

      const bound = enteredBound(model, q.dew_point_tmp, heldSlot(session, 0), session.atmosphericPressure);

      expect(bound?.min, model.info.label).toBe(DEW_POINT_LOWER_END);
      expect(bound?.max, model.info.label).toBeGreaterThan(DEW_POINT_LOWER_END);
    }
  });

  it("typed as -300 °C is cut to the lower end, and the model runs on it", () => {
    for (const model of modelsWithHumidity) {
      const session = sessionEnteredAs(model, 50, humidityMode.dewPoint);

      const verdict = session.commitEntry(0, q.dew_point_tmp, -300);

      const slot = heldSlot(session, 0);
      expect(verdict, model.info.label).toMatchObject({ kind: "cut", value: DEW_POINT_LOWER_END });
      expect(slot.humidity?.value, model.info.label).toBe(DEW_POINT_LOWER_END);
      expect(() => runOn(slot.toSlot(), model, session.atmosphericPressure), model.info.label).not.toThrow();
    }
  });
});
