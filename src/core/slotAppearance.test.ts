import { describe, expect, it } from "vitest";
import { chartColors } from "./bandPalette";
import { palette } from "./palette";
import { slotAppearance, slotLabels } from "./slotAppearance";
import { slotPositions } from "./writtenSession";

describe("a slot's appearance", () => {
  it("names position n Input n while the slots are named, in the position's hue", () => {
    expect(slotPositions.map((position) => slotAppearance(position, true))).toEqual([
      { label: "Input 1", hue: palette.slots[0] },
      { label: "Input 2", hue: palette.slots[1] },
      { label: "Input 3", hue: palette.slots[2] },
    ]);
  });

  it("names no position while the slots are not named, and keeps the position's hue", () => {
    expect(slotPositions.map((position) => slotAppearance(position, false))).toEqual(palette.slots.map((hue) => ({ hue })));
  });

  it("draws a position in the Slot colour chosen for it, and keeps its label (ADR-0002 decision 101, rule 6)", () => {
    expect(slotAppearance(1, true, "#0072b2")).toEqual({ label: "Input 2", hue: "#0072b2" });
    expect(slotAppearance(0, false, "#0072b2")).toEqual({ hue: "#0072b2" });
    expect(slotAppearance(0, false, null)).toEqual({ hue: palette.slots[0] });
  });

  it("keeps the named texts by position, Input 1 to Input 3, for the slot buttons", () => {
    expect(slotLabels).toEqual(["Input 1", "Input 2", "Input 3"]);
  });
});

describe("a slot's colours", () => {
  const hue = palette.slots[0];

  it("draws the marker and a Comfort zone's outline in the hue itself", () => {
    expect(chartColors.marker(hue)).toBe(hue);
    expect(chartColors.zoneLine(hue)).toBe(hue);
  });

  it("fills zone `level` of `levels` in the hue, its opacity rising evenly from 0.2 outermost to 0.4 innermost", () => {
    const fillsOf = (levels: number) =>
      Array.from({ length: levels }, (_, level) => {
        const [, channels, alpha] = /^rgba\((\d+, \d+, \d+), ([\d.]+)\)$/.exec(chartColors.zoneFill(hue, level, levels)) ?? [];
        return { channels, alpha: Number(alpha) };
      });
    // Slot 1's hue, the ink #0f172a, is 15, 23, 42.
    for (const [levels, alphas] of [[1, [0.4]], [2, [0.2, 0.4]], [3, [0.2, 0.3, 0.4]]] as const) {
      const fills = fillsOf(levels);
      expect(fills.map((fill) => fill.channels)).toEqual(Array(levels).fill("15, 23, 42"));
      alphas.forEach((alpha, level) => expect(fills[level].alpha).toBeCloseTo(alpha, 2));
    }
  });

  it("fills a chosen Slot colour as it fills a palette colour", () => {
    expect(chartColors.zoneFill("#0072b2", 0, 1)).toBe("rgba(0, 114, 178, 0.4)");
  });
});
