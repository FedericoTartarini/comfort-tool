import type { ModelOutputs } from "jsthermalcomfort";
import { describe, expect, it } from "vitest";
import { discomfortIndex } from "$lib/models/discomfortIndex";
import { pmvPpdAshrae } from "$lib/models/pmvPpdAshrae";
import { pmvPpdIso } from "$lib/models/pmvPpdIso";
import { useFansHeatwaves } from "$lib/models/useFansHeatwaves";
import { violationRows, type ViolationRow } from "./applicability";
import { palette } from "./palette";
import type { ModelDeclaration } from "./modelDeclaration";
import { runOn } from "./modelRun";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities, type Quantity } from "./quantities";
import { bandLabelOf, formatResultCell, type ResultCell } from "./resultCell";
import { defaultSlot, withEnteredValues } from "./slot";
import { unitSystem } from "./unitSystem";

const q = quantities;

const atDefaults = (model: ModelDeclaration) => runOn(defaultSlot(model), model, DEFAULT_ATMOSPHERIC_PRESSURE);
const atDryBulbTemperature = (model: ModelDeclaration, tdb: number) =>
  runOn(withEnteredValues(defaultSlot(model), new Map([[q.tdb, tdb]])), model, DEFAULT_ATMOSPHERIC_PRESSURE);

/** Outputs holding `values` and no `warnings` rows. */
const outputsOf = (values: Readonly<Record<string, number | string | boolean | null>>): ModelOutputs => ({ ...values, warnings: [] });

/** A cell of text that is no yes-or-no answer. */
const text = (shown: string): ResultCell => ({ kind: "text", text: shown });
/**
 * A yes-or-no output's two answers, each saying whether it is the favourable one (ADR-0002 decision 98, rule 1), and
 * the two of a quantity whose Yes is the unfavourable answer (decision 104, rule 8).
 */
const yes: ResultCell = { kind: "text", text: "Yes", answer: "favourable" };
const no: ResultCell = { kind: "text", text: "No", answer: "unfavourable" };
const unfavourableYes: ResultCell = { kind: "text", text: "Yes", answer: "unfavourable" };
const favourableNo: ResultCell = { kind: "text", text: "No", answer: "favourable" };

// ColorBrewer's RdBu-7 read cold to hot, and YlOrRd-6 without its lightest, as the band palette's tests have them.
const coldFill = "#2166ac";
const neutralFill = "#f7f7f7";
const categoryIIFill = "#feb24c";
const white = "#ffffff";

const noViolations: readonly ViolationRow[] = [];
// A run that broke its air-speed row, as `violationRows` reports one.
const brokenAirSpeed: readonly ViolationRow[] = [{ quantity: q.v, bounded: q.vr, role: "derived", value: 1, bound: { max: 0.8 } }];

describe("formatResultCell", () => {
  it("shows a boolean output as Yes or No in either unit system, each saying which answer it is", () => {
    const outputs = outputsOf({ acceptability_80: true, compliance: false });
    for (const system of [unitSystem.si, unitSystem.ip]) {
      expect(formatResultCell(pmvPpdAshrae, outputs, q.acceptability_80, system, noViolations)).toStrictEqual(yes);
      expect(formatResultCell(pmvPpdAshrae, outputs, q.compliance, system, noViolations)).toStrictEqual(no);
    }
  });

  it("reads PMV (ASHRAE 55)'s compliance, a column of its table, as Yes inside the interval and No outside", () => {
    expect(pmvPpdAshrae.table).toContain(q.compliance);
    expect(formatResultCell(pmvPpdAshrae, atDefaults(pmvPpdAshrae), q.compliance, unitSystem.si, noViolations)).toStrictEqual(yes);
    expect(formatResultCell(pmvPpdAshrae, atDryBulbTemperature(pmvPpdAshrae, 35), q.compliance, unitSystem.si, noViolations)).toStrictEqual(no);
  });

  it("shows a predicted heat strain's Yes as the unfavourable answer and its No as the favourable one, in either unit system", () => {
    const outputs = outputsOf({ heat_strain: true, heat_strain_sweating: false });
    for (const system of [unitSystem.si, unitSystem.ip]) {
      expect(formatResultCell(useFansHeatwaves, outputs, q.heat_strain, system, noViolations)).toStrictEqual(unfavourableYes);
      expect(formatResultCell(useFansHeatwaves, outputs, q.heat_strain_sweating, system, noViolations)).toStrictEqual(favourableNo);
    }
  });

  it("shows every boolean output as a dash that is neither answer beside a violation row, whatever its value", () => {
    const outputs = outputsOf({ acceptability_80: true, compliance: false });
    for (const system of [unitSystem.si, unitSystem.ip]) {
      expect(formatResultCell(pmvPpdAshrae, outputs, q.acceptability_80, system, brokenAirSpeed)).toStrictEqual(text("—"));
      expect(formatResultCell(pmvPpdAshrae, outputs, q.compliance, system, brokenAirSpeed)).toStrictEqual(text("—"));
    }
  });

  it("formats a number the same beside a violation row as without one", () => {
    const outputs = outputsOf({ tmp_cmf: 24.567, pmv: 0.5 });
    expect(formatResultCell(pmvPpdAshrae, outputs, q.tmp_cmf, unitSystem.ip, brokenAirSpeed)).toEqual(formatResultCell(pmvPpdAshrae, outputs, q.tmp_cmf, unitSystem.ip, noViolations));
    expect(formatResultCell(pmvPpdAshrae, outputs, q.pmv, unitSystem.si, brokenAirSpeed)).toStrictEqual(text("0.5"));
  });

  // ADR-0002 decision 77 rule 2: as pythermalcomfort's NaN under its own gate, the row says why.
  it("reads PMV (ASHRAE 55)'s compliance as a dash, and PMV and PPD as numbers, at 28 °C and 1.0 m/s without local control", () => {
    const slot = withEnteredValues(
      defaultSlot(pmvPpdAshrae),
      new Map<Quantity, number>([[q.tdb, 28], [q.tr, 28], [q.v, 1], [q.met, 1], [q.clo, 0.61]]),
    );
    const outputs = runOn(slot, pmvPpdAshrae, DEFAULT_ATMOSPHERIC_PRESSURE);
    const rows = violationRows(pmvPpdAshrae, outputs, slot);
    expect(rows.map((row) => row.bounded)).toEqual([q.vr]);
    expect(formatResultCell(pmvPpdAshrae, outputs, q.compliance, unitSystem.si, rows)).toStrictEqual(text("—"));
    expect(formatResultCell(pmvPpdAshrae, outputs, q.compliance, unitSystem.si, noViolations)).toStrictEqual(yes);
    for (const quantity of [q.pmv, q.ppd]) {
      expect(formatResultCell(pmvPpdAshrae, outputs, quantity, unitSystem.si, rows)).toEqual(formatResultCell(pmvPpdAshrae, outputs, quantity, unitSystem.si, noViolations));
      expect(formatResultCell(pmvPpdAshrae, outputs, quantity, unitSystem.si, rows)).not.toEqual(text("—"));
    }
  });

  it("formats a number in the display unit", () => {
    const outputs = outputsOf({ tmp_cmf: 24.567, pmv: 0.5 });
    expect(formatResultCell(pmvPpdAshrae, outputs, q.tmp_cmf, unitSystem.si, noViolations)).toEqual(text("24.6 °C"));
    expect(formatResultCell(pmvPpdAshrae, outputs, q.tmp_cmf, unitSystem.ip, noViolations)).toEqual(text("76.2 °F"));
    expect(formatResultCell(pmvPpdAshrae, outputs, q.pmv, unitSystem.si, noViolations)).toEqual(text("0.5"));
  });

  it("shows a dash for a non-finite number, a missing key and no outputs, beside a violation row too", () => {
    const outputs = outputsOf({ pmv: Number.NaN });
    for (const violations of [noViolations, brokenAirSpeed]) {
      expect(formatResultCell(pmvPpdAshrae, outputs, q.pmv, unitSystem.si, violations)).toEqual(text("—"));
      expect(formatResultCell(pmvPpdAshrae, outputs, q.ppd, unitSystem.si, violations)).toEqual(text("—"));
      expect(formatResultCell(pmvPpdAshrae, null, q.pmv, unitSystem.si, violations)).toEqual(text("—"));
      expect(formatResultCell(pmvPpdAshrae, null, q.compliance, unitSystem.si, violations)).toEqual(text("—"));
    }
  });

  it("shows a dash for an output the library returns as no value, a number, a yes or no and a category alike", () => {
    const outputs = outputsOf({ pmv: null, compliance: null, tsv: null });
    for (const quantity of [q.pmv, q.compliance, q.tsv]) {
      expect(formatResultCell(pmvPpdAshrae, outputs, quantity, unitSystem.si, noViolations), quantity.key).toEqual(text("—"));
    }
  });

  it("shows a classified output's category as a Band badge in its band's fill, with the palette's foreground on a pale one", () => {
    // Neutral is the fourth of the seven sensation labels, II the second of I, II, III, IV, none.
    const neutral: ResultCell = { kind: "band", label: "Neutral", colors: { fill: neutralFill, foreground: palette.foreground } };
    expect(formatResultCell(pmvPpdIso, atDefaults(pmvPpdIso), q.tsv, unitSystem.si, noViolations)).toEqual(neutral);
    expect(formatResultCell(pmvPpdIso, atDefaults(pmvPpdIso), q.category, unitSystem.si, noViolations)).toEqual({
      kind: "band",
      label: "II",
      colors: { fill: categoryIIFill, foreground: palette.foreground },
    });
    expect(formatResultCell(pmvPpdAshrae, atDefaults(pmvPpdAshrae), q.tsv, unitSystem.si, noViolations)).toEqual(neutral);
  });

  it("gives a dark band's badge a white foreground, and a band its palette leaves unpainted no fill", () => {
    // A tdb of 5 °C puts PMV near -4.3: Cold, the first band, and past category IV, the library's "none".
    const outputs = atDryBulbTemperature(pmvPpdIso, 5);
    expect(formatResultCell(pmvPpdIso, outputs, q.tsv, unitSystem.si, noViolations)).toEqual({
      kind: "band",
      label: "Cold",
      colors: { fill: coldFill, foreground: white },
    });
    expect(formatResultCell(pmvPpdIso, outputs, q.category, unitSystem.si, noViolations)).toEqual({
      kind: "band",
      label: "Outside IV",
      colors: undefined,
    });
  });

  it("shows the Discomfort Index's condition as a Band badge, the index as a number in the display unit", () => {
    // 30 °C at 50 %: 30 − 0.55 × 0.5 × 15.5 = 25.74, the third condition; 40 °C gives 32.99, the sixth.
    const outputs = atDefaults(discomfortIndex);
    expect(formatResultCell(discomfortIndex, outputs, q.discomfort_condition, unitSystem.si, noViolations)).toEqual({
      kind: "band",
      label: "More than 50% feels discomfort",
      colors: { fill: "#fd8d3c", foreground: palette.foreground },
    });
    expect(formatResultCell(discomfortIndex, outputs, q.di, unitSystem.si, noViolations)).toEqual(text("25.7 °C"));
    expect(formatResultCell(discomfortIndex, atDryBulbTemperature(discomfortIndex, 40), q.discomfort_condition, unitSystem.si, noViolations)).toEqual({
      kind: "band",
      label: "State of medical emergency",
      colors: { fill: "#b10026", foreground: white },
    });
  });

  it("shows a dash for a NaN, a category its classifier does not name, and no outputs", () => {
    const outputs = outputsOf({ pmv: 12, tsv: Number.NaN, category: "VI" });
    expect(formatResultCell(pmvPpdIso, outputs, q.tsv, unitSystem.si, noViolations)).toEqual(text("—"));
    expect(formatResultCell(pmvPpdIso, outputs, q.category, unitSystem.si, noViolations)).toEqual(text("—"));
    expect(formatResultCell(pmvPpdIso, null, q.tsv, unitSystem.si, noViolations)).toEqual(text("—"));
    expect(formatResultCell(pmvPpdIso, null, q.category, unitSystem.si, noViolations)).toEqual(text("—"));
  });

  it("shows an output the library returns as text, on a quantity with no Classifier, as that text in either unit system", () => {
    // ADR-0002 decision 104 rule 7: IREQ's `dle_min` is "more than 8" where the clothing is enough.
    const outputs = outputsOf({ pmv: "more than 8" });
    for (const system of [unitSystem.si, unitSystem.ip]) {
      expect(formatResultCell(pmvPpdAshrae, outputs, q.pmv, system, noViolations)).toStrictEqual(text("more than 8"));
    }
  });

  it("keeps a Band badge beside a violation row, where a yes or no reads the dash", () => {
    const outputs = outputsOf({ tsv: "Neutral", compliance: true });
    expect(formatResultCell(pmvPpdAshrae, outputs, q.tsv, unitSystem.si, brokenAirSpeed)).toEqual(formatResultCell(pmvPpdAshrae, outputs, q.tsv, unitSystem.si, noViolations));
    expect(formatResultCell(pmvPpdAshrae, outputs, q.tsv, unitSystem.si, brokenAirSpeed)).toMatchObject({ kind: "band", label: "Neutral" });
    expect(formatResultCell(pmvPpdAshrae, outputs, q.compliance, unitSystem.si, brokenAirSpeed)).toEqual(text("—"));
  });
});

describe("bandLabelOf", () => {
  it("reads \"none\" as outside the category before it where it is the last, and any other label as the library writes it", () => {
    expect(bandLabelOf(["A", "B", "none"], "none")).toBe("Outside B");
    expect(bandLabelOf(["A", "B", "none"], "B")).toBe("B");
    expect(bandLabelOf(["A", "none", "B"], "none")).toBe("none");
  });
});
