/**
 * The share link's codec at the core seam (ADR-0002 decision 63, rules 1, 6
 * and 10): a written session in, a text out, and back. Every expected value
 * is the app's own object: the written session before the round trip is the
 * one expected after it. Besides the prefix, one text alone is written out,
 * {@link GOLDEN_TEXT}, so that a rename that leaks into the format fails a
 * test; the format may still change before the official release (decision 91
 * rule 6), and a change that does replaces that text in the same commit. A
 * refused text is a valid one changed in one place, read and written again
 * through Node's own raw DEFLATE and URL-safe Base64 (decision 88 rule 1), not
 * the codec's `fflate`, so its edits name rule 1's members and the wire format
 * is checked apart from the library that writes it.
 */
import { deflateRawSync, inflateRawSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { registeredModels } from "$lib/models";
import { adaptiveAshrae } from "$lib/models/adaptiveAshrae";
import { pmvPpdAshrae } from "$lib/models/pmvPpdAshrae";
import { pmvPpdIso } from "$lib/models/pmvPpdIso";
import { heatIndexRothfusz } from "$lib/models/heatIndexRothfusz";
import { phs } from "$lib/models/phs";
import { addEdge, moveEdge, setColor, setLabel, type BandList } from "./bands";
import { chartType } from "./chartType";
import { declaredChoice } from "./declarationTestSlots";
import { airSpeedMode, clothingMode, humidityMode, temperatureMode } from "./entryModes";
import { classifierOf, optionsOf, type ModelDeclaration } from "./modelDeclaration";
import { rehearseSwitch } from "./modelSwitch";
import { page, pagesOf, paintsBandsOn, type Page } from "./page";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities, type Quantity } from "./quantities";
import { narrowedToPage, toText, toDecodedSession } from "./shareLink";
import {
  enteredQuantities,
  isHumidityQuantity,
  defaultSlot,
  withAirSpeedMode,
  withClothingMode,
  withEnteredValues,
  withHumidityMode,
  withOption,
  withTemperatureMode,
  type Slot,
} from "./slot";
import { unitSystem } from "./unitSystem";
import { noShownRanges } from "./charts/shownRanges";
import {
  defaultBandListOf,
  defaultChartSettings,
  defaultSession,
  paletteSlotColors,
  type ChartSettings,
  type WrittenSession,
} from "./writtenSession";

const q = quantities;
const PREFIX = "v1.";
/** An atmospheric pressure below the bound's 30 000 Pa (ADR-0002 decision 49). */
const ATMOSPHERIC_PRESSURE_OUT_OF_RANGE = 20000;

/** `session` written out and read back, with the registry the app has. */
function roundTrip(session: WrittenSession): WrittenSession | undefined {
  return toDecodedSession(toText(session, registeredModels), registeredModels);
}

/** `slot` on `model` in every entry group's other mode: operative, relative air speed, dynamic clothing, dew point. */
function inOtherEntryModes(slot: Slot, model: ModelDeclaration): Slot {
  const operative = withTemperatureMode(slot, temperatureMode.operative, model);
  const corrected = withClothingMode(withAirSpeedMode(operative, airSpeedMode.relativeAirSpeed, model), clothingMode.dynamicClothingInsulation, model);
  return withHumidityMode(corrected, humidityMode.dewPoint, DEFAULT_ATMOSPHERIC_PRESSURE);
}

/** A Band list label outside Latin-1, so that the JSON's UTF-8 is more than one byte a character. */
const FAR_LABEL = "很冷 ❄️";

/**
 * A session on PMV (ASHRAE 55) with three slots, slot 3 held and disabled,
 * Compare on, every entry group off its default mode, an option ticked, a
 * value of many decimals, a value and the atmospheric pressure out of range,
 * IP, and edited chart settings on PMV (ASHRAE 55) and PMV (ISO 7730): the
 * first painting PPD with both its outputs' Band lists applied, the second
 * painting PMV with PMV's alone applied, a label outside Latin-1 and a band
 * with no colour, beside Adaptive's defaults.
 */
function editedSession(): WrittenSession {
  const model = pmvPpdAshrae;
  const [airSpeedControl] = optionsOf(model);
  const first = withEnteredValues(inOtherEntryModes(defaultSlot(model), model), new Map([[q.met, 1.2345678901234567]]));
  // Past PMV (ASHRAE 55)'s 30 °C, as a written session may carry it in slot 2.
  const second = withOption(withEnteredValues(first, new Map([[q.operative_tmp, 60]])), airSpeedControl, true);
  const third = withEnteredValues(first, new Map([[q.met, 1.4]]));
  const ashraePmv = defaultBandListOf(pmvPpdAshrae, q.pmv);
  const ashraePpd = defaultBandListOf(pmvPpdAshrae, q.ppd);
  const isoPmv = defaultBandListOf(pmvPpdIso, q.pmv);
  const charts = new Map<ModelDeclaration, ChartSettings>([
    [
      pmvPpdAshrae,
      {
        type: chartType.dynamic,
        axes: { x: q.tdb, y: q.rh },
        output: q.ppd,
        bandLists: new Map<Quantity, BandList>([
          [q.pmv, moveEdge(setColor(ashraePmv, 1, "#00FF7f"), 3, 0.4)],
          [q.ppd, setLabel(addEdge(ashraePpd, 0, ashraePpd), 0, "Fine")],
        ]),
        shownRanges: noShownRanges,
      },
    ],
    [
      pmvPpdIso,
      {
        type: chartType.dynamic,
        axes: { x: q.met, y: q.v },
        output: q.pmv,
        bandLists: new Map([[q.pmv, setColor(setLabel(addEdge(isoPmv, 2, classifierOf(pmvPpdIso.info, pmvPpdIso.scan.outputs[0].bands)), 0, FAR_LABEL), 4, undefined)]]),
        shownRanges: noShownRanges,
      },
    ],
    [adaptiveAshrae, defaultChartSettings(adaptiveAshrae)],
  ]);
  return {
    model,
    unitSystem: unitSystem.ip,
    atmosphericPressure: ATMOSPHERIC_PRESSURE_OUT_OF_RANGE,
    compare: true,
    enabled: [true, false],
    slots: [first, second, third],
    charts,
    slotColors: paletteSlotColors,
  };
}

/**
 * {@link editedSession} as the codec wrote it once a model's chart settings
 * carried the output painted and a Band list per output (ADR-0002 decision 94,
 * rule 7), its every member of rule 1's JSON exercised. Not written by hand:
 * an edit to the session or the format writes it again, with its change named
 * here. Written again when PPD's default Band, an output without a
 * Classifier, turned from `#fecc5c` to the grey (decision 94, rule 2 as
 * revised on 2026-11-27); a text written before keeps `#fecc5c`.
 */
const GOLDEN_TEXT =
  "v1.zVPNbptAEH6VaHKFCHDAwDWS1Ut78aEHy0ILrM1KC7taFjfI8q2qeusT9DnaUx-mUs59hc6sTVOn6Y-qqootwfztzPd9O-yhVTWXkINud4XWdcH6xjAOHgydsMuxt7zFrNAY0QWz6EQB_jyoVKuZ4ZBbM3APeMdKyWvIV87fMNnzNYWtGZ_jjB7yPWAzzQ2zA50D5Wyxo2lMmKXmdB4Mly7qY8zvXRCnSWUb0W0xX48da0XlTyFfdP1AR1SHhc3QilrYkQr5K18r0Vk4eNBjNWJY7WHH5HCE03ILeXgVza7jZJ5mQXi0vHtkhW01Mo492BnIg6tw5qAUJwwUwhwOKtygY3k4u0rjME5ncZalWZgkIc5XmgC6sQ-kxggydUSLSqFeCu_D6Xc4HLy_wZvg9fxnvHTpP4F7_ZT0xJWsGmZoFR47aEdNmznBwb28PXK5xaitS4zQZpmGVkoNVg9IEbAHJkrW1VNbevF6S2dXfoSc_JAexC5AQcihaBggHslKLqkQbpSkRjcKEXuwlGLbWDlenPwXfLCGnWVeMtOif3o9UxaIn5LKuH6XEYrFiMZlECwW8w1ZdcjjTUDWZk5_Z9V1WTmLb1KWRGSVUZhGJayRKPH7jlD2EPdCdPQNnw3vBimpX8RTnLam3fimt-jVb8Wm5TmKvTvXGsX9I63DSW6U-XG57z69vXvz4eLz-9dfPr671_1fS5_MWVah9CdFJv1P7i-lJ9FYzXDV8dP5YUunDGDdVw";

/**
 * The edited session of the earlier shape, as the codec wrote it at `383aa03`:
 * one Band list per model and no output painted. Kept to show that a text in
 * that shape is refused (ADR-0002 decision 94, rule 7; no migration is
 * written).
 */
const EARLIER_SHAPE_TEXT =
  "v1.zVLNitswEH6VZfZqL5azdhxfF5Ze2ksOPYTFyJYSC2RLyHK6JuRWSm99gj5He-rDFPbcV-iMknT7syVQSmkC9sw3I883n74ddEZIDSXYbltZKyo-tI5LiGDslV9Og5cdVpVFxFbcY5Im-IugMZ3lTkLp3SgjkD2vtRRQrkK-5nqQdwR7Nz3HGQOUO8CPWem4H-kcmBCrLU3jyi2tpPPgpA5ojFg8BBCnaeNb1W-wLqaed6qJT1Cs-mGkI6bHxnbslFB-okb5KrZG9R72EQzYjRxWO9hyPR7odNJDya7S2XWWz4tFwg5R9Mis8p3FjbMItg7K5IrNApXqyIEgrOGgKgw6tLPZVZGxrJhli0WxYHnOcL6xRDCM_UlqRHDTsGjVGNTL4H0E_fb7ffQnfHO8nn_Mly79N3Sv_yc90ZJNyx1Z4amDfrLkzBMd9OX9YZd7RL2oESFnuZYsVfNehKIUG-paxSmyjxk9aI8EV6eEUJbgZM1rqakRbowmV98Y5BbBUqtN6_V0ccxfyNE7_kPlJXcd5sfXM-OBNjHauPC9yxRl4UT4Mklub-drigST2TqhaD2nf4iEqJsQyXXB85SiOmVFWsMdXt83SdRgzupB93vQY3tODnZSBJV4WpGHT28f3ny4-Pz-9ZeP7x6l-dvq5HO-aFCdftT6O4mO6Tl1uOBoO7TxL445VQA99hU";

describe("toText and toDecodedSession", () => {
  it("are the identity on every registered model's defaults", () => {
    for (const model of registeredModels) {
      expect(roundTrip(defaultSession(model)), model.info.label).toEqual(defaultSession(model));
    }
  });

  it("are the identity on an edited session: three slots, every entry group's other mode, an option, values and the atmospheric pressure out of range, two models' edited Band lists", () => {
    const session = editedSession();
    const back = roundTrip(session);
    expect(back).toEqual(session);
    expect(back?.slots[0].values.get(q.met)).toBe(1.2345678901234567);
    expect(back?.charts.get(pmvPpdIso)?.bandLists.get(q.pmv)?.labels[0]).toBe(FAR_LABEL);
    expect(back?.charts.get(pmvPpdIso)?.bandLists.get(q.pmv)?.colors[4]).toBeUndefined();
  });

  it("read a text written by an earlier build as the edited session, which writes that text back byte for byte", () => {
    expect(toText(editedSession(), registeredModels)).toBe(GOLDEN_TEXT);
    expect(toDecodedSession(GOLDEN_TEXT, registeredModels)).toEqual(editedSession());
  });

  it("are the identity on a session in every entry group's other mode that has been on every registered model, each on its default chart", () => {
    const session = editedSession();
    const charts = new Map(session.charts);
    for (const model of registeredModels) {
      if (!charts.has(model)) {
        charts.set(model, defaultChartSettings(model));
      }
    }
    expect(roundTrip({ ...session, charts })).toEqual({ ...session, charts });
  });

  it("are the identity on a session that has left a model for one without its entry groups", () => {
    const session = editedSession();
    const seeded = (slot: Slot) => withEnteredValues(slot, new Map([[q.t_running_mean, 20]]));
    const [first, second, third] = session.slots;
    const onAdaptive: WrittenSession = {
      ...session,
      model: adaptiveAshrae,
      slots: [seeded(first), second && seeded(second), third && seeded(third)],
    };
    expect(roundTrip(onAdaptive)).toEqual(onAdaptive);
  });

  it("write a text that starts with the prefix and holds only URL-safe characters", () => {
    for (const session of [editedSession(), ...registeredModels.map(defaultSession)]) {
      const text = toText(session, registeredModels);
      expect(text.startsWith(PREFIX)).toBe(true);
      expect(text.slice(PREFIX.length)).toMatch(/^[A-Za-z0-9_-]+$/);
    }
  });

  it("write rule 1's JSON, raw DEFLATE in URL-safe Base64, as Node's own zlib inflates it (decision 88 rule 1)", () => {
    const session = editedSession();
    const json = jsonOf(toText(session, registeredModels)) as { model: string; slots: { values: Record<string, number> }[] };
    expect(Object.keys(json).sort()).toEqual(["charts", "compare", "enabled", "entryModes", "model", "p_atm", "slots", "unitSystem"]);
    expect(json.model).toBe(pmvPpdAshrae.info.name);
    expect(json.slots[0].values[q.met.key]).toBe(session.slots[0].values.get(q.met));
  });
});

/** The JSON a text writes, read by Node's own raw DEFLATE and URL-safe Base64 rather than the codec's. */
function jsonOf(text: string): unknown {
  return JSON.parse(inflateRawSync(Buffer.from(text.slice(PREFIX.length), "base64url")).toString("utf8"));
}

/** `json` written as a text by Node's own raw DEFLATE and URL-safe Base64. */
function textOf(json: string): string {
  return PREFIX + deflateRawSync(json).toString("base64url");
}

type Path = readonly (string | number)[];

/** `text` with the member at `path` set to `value`, or removed for `undefined`. */
function changed(text: string, path: Path, value: unknown): string {
  const json = jsonOf(text);
  const parent = path.slice(0, -1).reduce<unknown>((node, key) => (node as Record<string | number, unknown>)[key], json);
  const member = path[path.length - 1];
  if (value === undefined) {
    delete (parent as Record<string | number, unknown>)[member];
  } else {
    (parent as Record<string | number, unknown>)[member] = value;
  }
  return textOf(JSON.stringify(json));
}

describe("toDecodedSession", () => {
  const valid = toText(editedSession(), registeredModels);
  const ashrae = pmvPpdAshrae.info.name;
  const read = (text: string) => toDecodedSession(text, registeredModels);
  const values = ["slots", 0, "values"];

  it("reads a valid text through another DEFLATE and Base64 encoder as it reads the codec's own", () => {
    expect(read(textOf(JSON.stringify(jsonOf(valid))))).toEqual(editedSession());
  });

  it("reads a text whose members are in another order as written", () => {
    const reversed = JSON.stringify(jsonOf(valid), (key, value: unknown) =>
      typeof value === "object" && value !== null && !Array.isArray(value) ? Object.fromEntries(Object.entries(value).reverse()) : value,
    );
    expect(reversed).not.toBe(JSON.stringify(jsonOf(valid)));
    expect(read(textOf(reversed))).toEqual(editedSession());
  });

  it("refuses another prefix", () => {
    const body = valid.slice(PREFIX.length);
    for (const text of [`v2.${body}`, `v1z.${body}`, body]) {
      expect(read(text), text.slice(0, 4)).toBeUndefined();
    }
  });

  it("refuses Base64 that does not parse, bytes that do not inflate, inflated bytes that are not UTF-8, and JSON that does not parse", () => {
    expect(read(`${valid}*`)).toBeUndefined();
    expect(read(`${valid}=`)).toBeUndefined();
    // Classic Base64's characters and whitespace, which `atob` alone would take.
    expect(read(`${valid.slice(0, 10)} ${valid.slice(10)}`)).toBeUndefined();
    // The deflated bytes, not the session, put a `-` or `_` in the text: the guard says if they stop doing so.
    const classic = valid.replace(/-/g, "+").replace(/_/g, "/");
    expect(classic).not.toBe(valid);
    expect(read(classic)).toBeUndefined();
    expect(read(`${PREFIX}A`)).toBeUndefined();
    // A reserved block type, and a stream cut before its end.
    expect(read(`${PREFIX}${Buffer.from([0xff, 0xfe]).toString("base64url")}`)).toBeUndefined();
    expect(read(`${PREFIX}${deflateRawSync(JSON.stringify(jsonOf(valid))).subarray(0, -4).toString("base64url")}`)).toBeUndefined();
    // A stream that inflates to bytes that are not UTF-8.
    expect(read(`${PREFIX}${deflateRawSync(Buffer.from([0xff, 0xfe])).toString("base64url")}`)).toBeUndefined();
    expect(read(textOf(JSON.stringify(jsonOf(valid)).slice(0, -1)))).toBeUndefined();
    expect(read(PREFIX)).toBeUndefined();
  });

  it("refuses a text in the former format, the URL-safe Base64 of the JSON not deflated (decision 88 rule 3)", () => {
    expect(read(PREFIX + Buffer.from(JSON.stringify(jsonOf(valid))).toString("base64url"))).toBeUndefined();
  });

  it("refuses a member rule 1 requires, missing or mistyped", () => {
    expect(read(changed(valid, ["compare"], undefined))).toBeUndefined();
    expect(read(changed(valid, ["compare"], "true"))).toBeUndefined();
    expect(read(changed(valid, ["enabled"], [true]))).toBeUndefined();
    expect(read(changed(valid, ["slots"], [jsonOf(valid)]))).toBeUndefined();
    expect(read(changed(valid, ["slots", 0, "options"], undefined))).toBeUndefined();
    // A dynamic chart's `charts` member without its axes (B19), and a `charts` member without its type.
    expect(read(changed(valid, ["charts", ashrae, "axes"], undefined))).toBeUndefined();
    expect(read(changed(valid, ["charts", ashrae, "type"], undefined))).toBeUndefined();
    expect(read(changed(valid, ["charts", ashrae, "bands", q.pmv.key, "colors", 0], 5))).toBeUndefined();
  });

  it("refuses a model name, unit system, entry mode or chart type the app does not have", () => {
    expect(read(changed(valid, ["model"], "pmv_ppd"))).toBeUndefined();
    expect(read(changed(valid, ["unitSystem"], "metric"))).toBeUndefined();
    expect(read(changed(valid, ["entryModes", "temperature"], "mixed"))).toBeUndefined();
    expect(read(changed(valid, ["entryModes", "humidity"], "absolute-humidity"))).toBeUndefined();
    expect(read(changed(valid, ["charts", ashrae, "type"], "contour"))).toBeUndefined();
  });

  it("refuses a chart type the model does not declare, and an axis it does not offer", () => {
    expect(read(changed(valid, ["charts", ashrae, "type"], chartType.adaptive.id))).toBeUndefined();
    expect(read(changed(valid, ["charts", ashrae, "axes", "x"], q.t_running_mean.key))).toBeUndefined();
    expect(read(changed(valid, ["charts", ashrae, "axes", "y"], q.pmv.key))).toBeUndefined();
  });

  it("refuses a value that is not a finite number", () => {
    const json = JSON.stringify(jsonOf(valid));
    const met = `"${q.met.key}":${editedSession().slots[0].values.get(q.met)}`;
    expect(json).toContain(met);
    expect(read(textOf(json.replace(met, `"${q.met.key}":1e999`)))).toBeUndefined();
    expect(read(changed(valid, [...values, q.met.key], null))).toBeUndefined();
    expect(read(changed(valid, [...values, q.met.key], "1.2"))).toBeUndefined();
    expect(read(changed(valid, [q.p_atm.key], null))).toBeUndefined();
    expect(read(changed(valid, ["charts", ashrae, "bands", q.pmv.key, "edges", 0], null))).toBeUndefined();
  });

  it("writes the Edge of an output without a Classifier as its number, and refuses it written as null", () => {
    const defaults = defaultSession(phs);
    const applied: WrittenSession = {
      ...defaults,
      charts: new Map([[phs, { ...defaultChartSettings(phs), bandLists: new Map([[q.t_re, defaultBandListOf(phs, q.t_re)]]) }]]),
    };
    const phsText = toText(applied, registeredModels);
    expect(jsonOf(phsText)).toMatchObject({ charts: { [phs.info.name]: { output: q.t_re.key, bands: { [q.t_re.key]: { edges: [38] } } } } });
    expect(read(phsText)).toEqual(applied);
    expect(read(changed(phsText, ["charts", phs.info.name, "bands", q.t_re.key, "edges", 0], null))).toBeUndefined();
  });

  it("writes the output painted and every applied Band list keyed by its output, an unset one absent", () => {
    const charts = (jsonOf(valid) as { charts: Record<string, { output?: string; bands?: Record<string, unknown> }> }).charts;
    expect(charts[ashrae].output).toBe(q.ppd.key);
    expect(Object.keys(charts[ashrae].bands ?? {}).sort()).toEqual([q.pmv.key, q.ppd.key]);
    expect(charts[pmvPpdIso.info.name].output).toBe(q.pmv.key);
    expect(Object.keys(charts[pmvPpdIso.info.name].bands ?? {})).toEqual([q.pmv.key]);
    // A model that scans nothing has neither.
    expect(charts[adaptiveAshrae.info.name]).toEqual({ type: chartType.adaptive.id });
    // A model whose every list is unset writes the output painted and no list.
    expect(jsonOf(toText(defaultSession(phs), registeredModels))).toMatchObject({ charts: { [phs.info.name]: { output: q.t_re.key, bands: {} } } });
    expect(read(toText(defaultSession(phs), registeredModels))).toEqual(defaultSession(phs));
  });

  it("refuses an output painted its model's scan does not list, a list keyed by one, and an output written without its lists or lists without their output", () => {
    const json = jsonOf(valid) as { charts: Record<string, { bands: Record<string, unknown> }> };
    expect(read(changed(valid, ["charts", ashrae, "output"], q.tsv.key))).toBeUndefined();
    expect(read(changed(valid, ["charts", ashrae, "output"], q.utci.key))).toBeUndefined();
    expect(read(changed(valid, ["charts", ashrae, "bands", q.utci.key], json.charts[ashrae].bands[q.pmv.key]))).toBeUndefined();
    expect(read(changed(valid, ["charts", ashrae, "bands"], undefined))).toBeUndefined();
    expect(read(changed(valid, ["charts", ashrae, "output"], undefined))).toBeUndefined();
    expect(read(changed(valid, ["charts", adaptiveAshrae.info.name, "output"], q.pmv.key))).toBeUndefined();
  });

  it("refuses a text in the earlier shape, one Band list for the model and no output painted, with no error", () => {
    expect(read(EARLIER_SHAPE_TEXT)).toBeUndefined();
    const json = jsonOf(valid) as { charts: Record<string, { bands: Record<string, unknown> }> };
    const earlier = changed(changed(valid, ["charts", ashrae, "output"], undefined), ["charts", ashrae, "bands"], json.charts[ashrae].bands[q.pmv.key]);
    expect(read(earlier)).toBeUndefined();
    expect(read(changed(valid, ["charts", ashrae, "bands"], json.charts[ashrae].bands[q.pmv.key]))).toBeUndefined();
  });

  it("refuses a humidity mode written with a slot that holds no humidity value", () => {
    expect(read(changed(valid, ["slots", 2, "values", q.dew_point_tmp.key], undefined))).toBeUndefined();
  });

  it("refuses slot 1 nothing, and an enabled slot nothing", () => {
    expect(read(changed(valid, ["slots", 0], null))).toBeUndefined();
    expect(read(changed(valid, ["slots", 1], null))).toBeUndefined();
    expect(read(changed(changed(valid, ["slots", 2], null), ["enabled", 1], true))).toBeUndefined();
  });

  it("takes a disabled slot nothing, an entered value outside its bound and an atmospheric pressure out of range, as written", () => {
    expect(read(changed(valid, ["slots", 2], null))?.slots[2]).toBeNull();
    expect(read(changed(valid, [...values, q.met.key], 100))?.slots[0].values.get(q.met)).toBe(100);
    expect(read(changed(valid, [q.p_atm.key], 1))?.atmosphericPressure).toBe(1);
  });

  it("takes a scanning model's `charts` member without an output painted and without Band lists, a link copied on the Standard page (rule 5), and starts it on its first output, every list unset", () => {
    const decoded = read(changed(changed(valid, ["charts", ashrae, "bands"], undefined), ["charts", ashrae, "output"], undefined));
    expect(decoded?.charts.get(pmvPpdAshrae)).toEqual({
      ...editedSession().charts.get(pmvPpdAshrae),
      output: q.pmv,
      bandLists: new Map(),
    });
  });

  it("refuses a key the app does not read (decision 88 rule 4)", () => {
    const unread = [
      changed(valid, ["page"], "explore"),
      changed(valid, ["charts", adaptiveAshrae.info.name, "axes"], { x: q.tdb.key, y: q.rh.key }),
      changed(valid, ["charts", "pmv_ppd"], { type: chartType.dynamic.id }),
      changed(valid, ["slots", 1, "options", "pmv_ppd"], { airspeed_control: true }),
      changed(valid, ["slots", 1, "options", "pmv_ppd"], true),
      changed(valid, ["entryModes", "page"], "explore"),
      changed(valid, ["slots", 0, "page"], "explore"),
      // The inclusivity flag is the classifier's, never read from a text.
      changed(valid, ["charts", ashrae, "bands", q.pmv.key, "right"], false),
      changed(valid, ["slots", 1, "options", ashrae, "airspeed"], true),
      changed(valid, [...values, "tmp"], 25),
      // No registered model enters these, or none under the text's entry modes.
      ...[q.wme, q.pmv, q.tdb, q.tr, q.v, q.clo, q.rh, q.hr].map((quantity) => changed(valid, [...values, quantity.key], 1)),
    ];
    for (const text of unread) {
      expect(read(text)).toBeUndefined();
    }
  });

  it("refuses a slot that lacks a value or its options", () => {
    expect(read(changed(valid, ["slots", 1, "values", q.met.key], undefined))).toBeUndefined();
    expect(read(changed(valid, ["slots", 1, "options"], {}))).toBeUndefined();
  });

  it("refuses a slot in the relative-air-speed mode without `vr`, and one in the dynamic-clothing mode without `clo_dynamic` (B1)", () => {
    expect(read(changed(valid, ["slots", 2, "values", q.vr.key], undefined))).toBeUndefined();
    expect(read(changed(valid, ["slots", 2, "values", q.clo_dynamic.key], undefined))).toBeUndefined();
  });

  it("refuses a text that lacks an entry group, whose slots then hold the values of another mode", () => {
    for (const group of ["temperature", "airSpeed", "clothing", "humidity"]) {
      expect(read(changed(valid, ["entryModes", group], undefined)), group).toBeUndefined();
    }
  });

  it("refuses a text without a `charts` member for its own model", () => {
    expect(read(changed(valid, ["charts", ashrae], undefined))).toBeUndefined();
  });
});

describe("narrowedToPage", () => {
  const session = editedSession();
  const [first, second] = session.slots;
  const [airSpeedControl] = optionsOf(pmvPpdAshrae);
  const ashraeChart = session.charts.get(pmvPpdAshrae);
  /** `session`'s slots, each holding Adaptive's prevailing mean outdoor temperature, which no PMV model enters. */
  const holdingAdaptive = (written: WrittenSession): WrittenSession => {
    const seeded = (slot: Slot) => withEnteredValues(slot, new Map([[q.t_running_mean, 20]]));
    const [one, two, three] = written.slots;
    return { ...written, slots: [seeded(one), two && seeded(two), three && seeded(three)] };
  };
  /** `session` holding Adaptive's value, moved to `model` as a switch moves it, with `model`'s chart settings. */
  const switchedTo = (model: ModelDeclaration): WrittenSession => {
    const switched = (slot: Slot) => rehearseSwitch(slot, pmvPpdAshrae, model, session.atmosphericPressure).slot;
    const [one, two, three] = holdingAdaptive(session).slots;
    return {
      ...session,
      model,
      slots: [switched(one), two && switched(two), three && switched(three)],
      charts: new Map([...session.charts, [model, session.charts.get(model) ?? defaultChartSettings(model)]]),
    };
  };

  it("on Standard keeps the compared slots and no other, each enabled flag following, Compare as held, the one model's chart, no output painted and no Band list", () => {
    expect(narrowedToPage(holdingAdaptive(session), page.standard)).toEqual({
      ...session,
      enabled: [true, false],
      slots: [first, second, null],
      charts: new Map([[pmvPpdAshrae, { ...ashraeChart, output: null, bandLists: new Map() }]]),
    });
  });

  it("on Standard with Compare on and slots 2 and 3 both disabled keeps Compare on and slot 1 alone", () => {
    const narrowed = narrowedToPage({ ...session, enabled: [false, false] }, page.standard);
    expect(narrowed.compare).toBe(true);
    expect(narrowed.enabled).toEqual([false, false]);
    expect(narrowed.slots).toEqual([first, null, null]);
  });

  it("on Standard with Compare off keeps slot 1 alone and Compare off", () => {
    const narrowed = narrowedToPage({ ...session, compare: false }, page.standard);
    expect(narrowed.compare).toBe(false);
    expect(narrowed.enabled).toEqual([false, false]);
    expect(narrowed.slots).toEqual([first, null, null]);
  });

  it("on Explore keeps slot 1 alone, Compare off, and the model's output painted and every applied Band list", () => {
    expect(narrowedToPage(session, page.explore)).toEqual({
      ...session,
      compare: false,
      enabled: [false, false],
      slots: [first, null, null],
      charts: new Map([[pmvPpdAshrae, ashraeChart]]),
    });
  });

  it("keeps of a slot the quantities the model enters under the entry modes and its own options, and no other", () => {
    for (const [model, onPage] of [[pmvPpdAshrae, page.standard], [pmvPpdIso, page.explore], [adaptiveAshrae, page.standard]] as const) {
      const [slot] = narrowedToPage(switchedTo(model), onPage).slots;
      const entered = enteredQuantities(model, slot);
      expect([...slot.values.keys()].sort(byKey), model.info.label).toEqual(entered.filter((quantity) => !isHumidityQuantity(quantity)).sort(byKey));
      expect(slot.humidity !== undefined, model.info.label).toBe(entered.includes(q.rh));
      expect([...slot.options.keys()], model.info.label).toEqual(optionsOf(model));
    }
    expect(narrowedToPage(holdingAdaptive(session), page.standard).slots[1]?.options.get(airSpeedControl)).toBe(true);
  });

  it("writes a humidity mode exactly where a slot holds a humidity value", () => {
    const humidityOf = (text: string) => {
      const json = jsonOf(text) as { entryModes: Record<string, string>; slots: ({ values: Record<string, number> } | null)[] };
      return { mode: json.entryModes.humidity, values: json.slots.map((slot) => slot && slot.values[q.dew_point_tmp.key]) };
    };
    const dewPoint = first.humidity?.value;
    expect(humidityOf(toText(narrowedToPage(session, page.standard), registeredModels))).toEqual({
      mode: humidityMode.dewPoint.id,
      values: [dewPoint, second?.humidity?.value, null],
    });
    expect(humidityOf(toText(narrowedToPage(switchedTo(adaptiveAshrae), page.standard), registeredModels))).toEqual({
      mode: undefined,
      values: [undefined, undefined, null],
    });
  });

  /** `narrowed` as it reads back on `onPage`: on Standard, which carries no output painted, each model's on its first output. */
  const readBack = (narrowed: WrittenSession, onPage: Page): WrittenSession =>
    paintsBandsOn(onPage)
      ? narrowed
      : { ...narrowed, charts: new Map([...narrowed.charts].map(([model, settings]) => [model, { ...settings, output: defaultChartSettings(model).output }])) };

  it("writes a text that reads back as the narrowed session for every registered model on each of its pages, an output painted it does not carry on the first", () => {
    for (const model of registeredModels) {
      for (const onPage of pagesOf(model).filter((candidate) => candidate !== page.timeSeries)) {
        const narrowed = narrowedToPage(switchedTo(model), onPage);
        expect(roundTrip(narrowed), `${model.info.label} on ${onPage.label}`).toEqual(readBack(narrowed, onPage));
      }
    }
    // Heat Index has no Standard page: its link is Explore's alone.
    expect(pagesOf(heatIndexRothfusz)).not.toContain(page.standard);
  });
});

describe("Shown ranges and Slot colours (ADR-0002 decision 102, rule 7)", () => {
  const ashrae = pmvPpdAshrae.info.name;
  const read = (text: string) => toDecodedSession(text, registeredModels);
  /** {@link editedSession} with slot 1 blue, slot 2 orange, PMV (ASHRAE 55)'s chart shown from 15 to 35 °C on x alone. */
  const styled = (): WrittenSession => {
    const session = editedSession();
    const chart = session.charts.get(pmvPpdAshrae) ?? defaultChartSettings(pmvPpdAshrae);
    return {
      ...session,
      slotColors: ["#0072b2", "#e69f00", null],
      charts: new Map([...session.charts, [pmvPpdAshrae, { ...chart, shownRanges: { x: { min: 15, max: 35 } } }]]),
    };
  };

  it("carries both through a round trip", () => {
    expect(roundTrip(styled())).toEqual(styled());
  });

  it("writes each only where it is set, as decision 102's example has it", () => {
    const json = jsonOf(toText(styled(), registeredModels)) as Record<string, unknown>;
    expect(json.slotColors).toEqual(["#0072b2", "#e69f00", null]);
    const charts = json.charts as Record<string, Record<string, unknown>>;
    expect(charts[ashrae].shownRanges).toEqual({ x: [15, 35] });
    expect(charts[pmvPpdIso.info.name]).not.toHaveProperty("shownRanges");
    const plain = jsonOf(toText(editedSession(), registeredModels)) as Record<string, unknown>;
    expect(plain).not.toHaveProperty("slotColors");
  });

  it("reads a text written before decision 102, with neither member, as the palette's colours and no Shown range", () => {
    const session = read(GOLDEN_TEXT);
    expect(session?.slotColors).toEqual([null, null, null]);
    expect(session?.charts.get(pmvPpdAshrae)?.shownRanges).toEqual({});
  });

  it("refuses a Slot colour that is not #rrggbb, and a list of another length", () => {
    const valid = toText(styled(), registeredModels);
    for (const colors of [["red", null, null], ["#0072b", null, null], [42, null, null], ["#0072b2", null], "#0072b2"]) {
      expect(read(changed(valid, ["slotColors"], colors)), JSON.stringify(colors)).toBeUndefined();
    }
  });

  it("refuses a Shown range whose ends do not rise or are not two finite numbers", () => {
    const valid = toText(styled(), registeredModels);
    for (const range of [[35, 15], [20, 20], [15], [15, "35"], [15, null], { min: 15, max: 35 }]) {
      expect(read(changed(valid, ["charts", ashrae, "shownRanges", "x"], range)), JSON.stringify(range)).toBeUndefined();
    }
  });

  it("is carried by a link from Standard, the compared slots' colours alone", () => {
    const narrowed = narrowedToPage({ ...styled(), enabled: [false, false] }, page.standard);
    expect(narrowed.slotColors).toEqual(["#0072b2", null, null]);
    expect(narrowed.charts.get(pmvPpdAshrae)?.shownRanges).toEqual({ x: { min: 15, max: 35 } });
  });

  it("is carried by a link from Explore, its Shown ranges and no Slot colour, which Explore does not draw", () => {
    const narrowed = narrowedToPage(styled(), page.explore);
    expect(narrowed.slotColors).toEqual([null, null, null]);
    expect(narrowed.charts.get(pmvPpdAshrae)?.shownRanges).toEqual({ x: { min: 15, max: 35 } });
  });
});

describe("a choice Option, PHS's posture", () => {
  const posture = declaredChoice(phs);
  /** PHS's defaults with Compare on, slot 1 sitting and slot 2 crouching. */
  const compared = (): WrittenSession => {
    const session = defaultSession(phs);
    const [first] = session.slots;
    return {
      ...session,
      compare: true,
      enabled: [true, false],
      slots: [withOption(first, posture, "sitting"), withOption(first, posture, "crouching"), null],
    };
  };
  const valid = toText(compared(), registeredModels);
  const read = (text: string) => toDecodedSession(text, registeredModels);

  it("is carried for each slot and reads back as written", () => {
    const back = roundTrip(compared());
    expect(back).toEqual(compared());
    expect(back?.slots.map((slot) => slot?.options.get(posture))).toEqual(["sitting", "crouching", undefined]);
  });

  it("is written under the model's name and the option's key, as the library's value", () => {
    const json = jsonOf(valid) as { slots: ({ options: Record<string, Record<string, unknown>> } | null)[] };
    expect(json.slots.map((slot) => slot && slot.options)).toEqual([{ phs: { posture: "sitting" } }, { phs: { posture: "crouching" } }, null]);
  });

  it("refuses a value the model info does not allow, and one that is not a string, as a text that cannot be read", () => {
    for (const value of ["lying", "Sitting", "", true, 1, null]) {
      expect(read(changed(valid, ["slots", 1, "options", phs.info.name, posture.key], value)), String(value)).toBeUndefined();
    }
  });

  // Decision 88 rule 4: a text is taken only where it reads back as written, so a text that lacks a choice is
  // refused, as one that lacks a switch is.
  it("refuses a slot that lacks it", () => {
    expect(read(changed(valid, ["slots", 1, "options", phs.info.name], undefined))).toBeUndefined();
  });
});

function byKey(a: Quantity, b: Quantity): number {
  return a.key < b.key ? -1 : 1;
}
