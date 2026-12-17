import { describe, expect, it } from "vitest";
import { ADAPTIVE_COOLING_EFFECT_ONSET } from "jsthermalcomfort";
import { enteredSlotFor } from "$lib/core/declarationTestSlots";
import type { LibraryInputs, ModelDeclaration } from "$lib/core/modelDeclaration";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities } from "$lib/core/quantities";
import { entryModesOf } from "$lib/core/slot";
import { adaptiveAshrae } from "$lib/models/adaptiveAshrae";
import { pmvPpdIso } from "$lib/models/pmvPpdIso";
import { adaptiveZonesOf } from "./adaptiveZones";
import type { PathPiece } from "./chartSpec";

const q = quantities;

/** The limits a stand-in model gives at one run, by the output's key. */
type StandInLimits = Record<"tmp_cmf_80_low" | "tmp_cmf_80_up" | "tmp_cmf_90_low" | "tmp_cmf_90_up", number | null>;

/**
 * A model nothing like the standard: 80 % from trm to trm + 10, 90 % from
 * trm + 1 to trm + 9, the upper limits raised by 3 °C from 0.6 m/s and by
 * 6 °C from 1.2 m/s wherever the operative temperature is at or above the
 * library's onset. Only the onset is the library's.
 */
function standInLimits(inputs: LibraryInputs): StandInLimits {
  const operative = (inputs.tdb + inputs.tr) / 2;
  const coolingEffect = operative < ADAPTIVE_COOLING_EFFECT_ONSET.to.applicability.min ? 0 : inputs.v >= 1.2 ? 6 : inputs.v >= 0.6 ? 3 : 0;
  return {
    tmp_cmf_80_low: inputs.t_running_mean,
    tmp_cmf_80_up: inputs.t_running_mean + 10 + coolingEffect,
    tmp_cmf_90_low: inputs.t_running_mean + 1,
    tmp_cmf_90_up: inputs.t_running_mean + 9 + coolingEffect,
  };
}

/**
 * Adaptive (ASHRAE 55)'s declaration with the stand-in's `run`, `limits` in
 * place of {@link standInLimits}, and the running mean drawn over `min` to
 * `max` and the operative temperature over its declared range unless given.
 */
function standIn(
  { min, max }: { min: number; max: number } = { min: 10, max: 33.5 },
  limits: (inputs: LibraryInputs) => StandInLimits = standInLimits,
  operative: { min: number; max: number } = { min: 10, max: 40 },
): ModelDeclaration {
  return {
    ...adaptiveAshrae,
    run: (inputs) => {
      const outputs = { ...limits(inputs), warnings: [] };
      return outputs;
    },
    axisRanges: [
      { quantity: q.t_running_mean, min, max },
      { quantity: q.operative_tmp, ...operative },
    ],
  };
}

/** The zones of `model` traced at air speed `v`, its other inputs at their defaults. */
function zonesAt(model: ModelDeclaration, v: number) {
  const slot = enteredSlotFor(model, { v });
  return adaptiveZonesOf(model, slot, entryModesOf(slot), DEFAULT_ATMOSPHERIC_PRESSURE);
}

/** `points` as a path's two coordinate lists. */
function pieceOf(points: readonly (readonly [number, number])[]): PathPiece {
  return { x: points.map(([x]) => x), y: points.map(([, y]) => y) };
}

/** The ring of a zone with these limits: the lower limit out, the upper limit back, counter-clockwise. */
function ringOf(upper: readonly (readonly [number, number])[], lower: readonly (readonly [number, number])[]): PathPiece {
  return pieceOf([...lower, ...[...upper].reverse()]);
}

describe("adaptiveZonesOf", () => {
  it("traces whatever the model's run returns, the strip from the onset to the shifted line included", () => {
    const [zone80, zone90] = zonesAt(standIn(), 0.6);
    const upper80 = [[10, 20], [15, 25], [12, 25], [33.5, 46.5]] as const;
    const lower80 = [[10, 10], [33.5, 33.5]] as const;
    const upper90 = [[10, 19], [16, 25], [13, 25], [33.5, 45.5]] as const;
    const lower90 = [[10, 11], [33.5, 34.5]] as const;
    expect(zone80).toEqual({ rings: [ringOf(upper80, lower80)], lines: [pieceOf(upper80), pieceOf(lower80)] });
    expect(zone90).toEqual({ rings: [ringOf(upper90, lower90)], lines: [pieceOf(upper90), pieceOf(lower90)] });
  });

  it("draws each upper limit as the one straight base line where the model shifts nothing", () => {
    const [zone80] = zonesAt(standIn(), 0.3);
    expect(zone80?.lines[0]).toEqual(pieceOf([[10, 20], [33.5, 43.5]]));
    expect(zone80?.rings).toEqual([ringOf([[10, 20], [33.5, 43.5]], [[10, 10], [33.5, 33.5]])]);
  });

  it("runs the strip back to the lowest x and up it where the shifted line is past the onset there, breaking the line", () => {
    const [zone80, zone90] = zonesAt(standIn(), 1.2);
    const upper80 = [[10, 20], [15, 25], [10, 25], [10, 26], [33.5, 49.5]] as const;
    expect(zone80?.rings).toEqual([ringOf(upper80, [[10, 10], [33.5, 33.5]])]);
    // The run up the lowest x is where the chart stops, not a limit.
    expect(zone80?.lines).toEqual([pieceOf(upper80.slice(0, 3)), pieceOf(upper80.slice(3)), pieceOf([[10, 10], [33.5, 33.5]])]);
    // The 90 % shifted line reaches the onset exactly at the lowest x: no run up it.
    expect(zone90?.lines[0]).toEqual(pieceOf([[10, 19], [16, 25], [10, 25], [33.5, 48.5]]));
  });

  it("keeps an upper limit on its base line where the shifted line never reaches the onset", () => {
    const [zone80, zone90] = zonesAt(standIn({ min: 10, max: 11.5 }), 0.6);
    expect(zone80?.lines[0]).toEqual(pieceOf([[10, 20], [11.5, 21.5]]));
    expect(zone90?.lines[0]).toEqual(pieceOf([[10, 19], [11.5, 20.5]]));
  });

  it("draws the shifted line end to end where the y range starts at the onset or above it", () => {
    // Every run is then at or above the onset, and nothing below it is drawn.
    const [zone80] = zonesAt(standIn(undefined, undefined, { min: 25, max: 50 }), 0.6);
    expect(zone80?.lines).toEqual([pieceOf([[10, 23], [33.5, 46.5]]), pieceOf([[10, 10], [33.5, 33.5]])]);
  });

  it("traces every zone as nothing where one of its runs fails, the library throwing on it", () => {
    // The two runs at the highest x alone fail (ADR-0002 decision 90, rule 7, as noted 2026-12-14).
    const failingAtEnd = standIn(undefined, (inputs) => {
      if (inputs.t_running_mean === 33.5) {
        throw new RangeError("t_running_mean must be a finite number.");
      }
      return standInLimits(inputs);
    });
    expect(zonesAt(failingAtEnd, 0.6)).toEqual([{ rings: [], lines: [] }, { rings: [], lines: [] }]);
  });

  it("throws, naming the limit, where a run gives no value for it", () => {
    const withoutUpper90 = standIn(undefined, (inputs) => ({ ...standInLimits(inputs), tmp_cmf_90_up: null }));
    expect(() => zonesAt(withoutUpper90, 0.6)).toThrow(q.tmp_cmf_90_up.label);
  });

  it("throws where the strip above the onset touches the rest of its zone nowhere", () => {
    // Over 10–14 °C at 0.6 m/s the 80 % shifted line reaches 25 °C at 12 °C and its base line never does.
    expect(() => zonesAt(standIn({ min: 10, max: 14 }), 0.6)).toThrow(`${q.acceptability_80.label} ends at`);
  });

  it("throws, naming the model, for a model that declares no adaptive chart", () => {
    expect(() => zonesAt(pmvPpdIso, 0.3)).toThrow(pmvPpdIso.info.label);
  });
});
