import { describe, expect, it } from "vitest";
import { Standard, v_relative, v_relative_inverse } from "jsthermalcomfort";
import { airSpeedCorrectionFor } from "./airSpeedCorrection";

/** Below, at and above 1 met, where the activity's part starts. */
const METABOLIC_RATES = [0.8, 1, 1.2, 2, 4];
const AIR_SPEEDS = [0, 0.1, 0.4, 1];

describe("airSpeedCorrectionFor", () => {
  it("takes the air speed as entered under ISO 11079, both ways", () => {
    const correction = airSpeedCorrectionFor(Standard.iso_11079_2007);
    for (const met of METABOLIC_RATES) {
      for (const v of AIR_SPEEDS) {
        expect(correction.correct(v, met), `${v} m/s at ${met} met`).toBe(v);
        expect(correction.invert(v, met), `${v} m/s at ${met} met`).toBe(v);
      }
    }
  });

  it.each([undefined, Standard.ashrae_55_2023, Standard.iso_7730_2025])(
    "adds the activity's part by the library's v_relative and v_relative_inverse under %s",
    (standard) => {
      const correction = airSpeedCorrectionFor(standard);
      expect(correction.correct(0.1, 2)).toBe(0.4);
      for (const met of METABOLIC_RATES) {
        for (const v of AIR_SPEEDS) {
          expect(correction.correct(v, met), `${v} m/s at ${met} met`).toBe(v_relative(v, met));
          expect(correction.invert(v, met), `${v} m/s at ${met} met`).toBe(v_relative_inverse(v, met));
        }
      }
    },
  );

  it.each([undefined, Standard.ashrae_55_2023, Standard.iso_7730_2025, Standard.iso_11079_2007])(
    "is inverted by its inverse under %s",
    (standard) => {
      const { correct, invert } = airSpeedCorrectionFor(standard);
      for (const met of METABOLIC_RATES) {
        for (const v of AIR_SPEEDS) {
          expect(invert(correct(v, met), met), `${v} m/s at ${met} met`).toBeCloseTo(v, 3);
        }
      }
    },
  );
});
