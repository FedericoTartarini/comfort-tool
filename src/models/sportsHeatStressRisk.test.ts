/**
 * The sports heat stress risk's own expected values (ADR-0002 decision 94,
 * rule 8): where it starts and what the library gives there, its choice of
 * sport, what it scans and paints, and its pages. What holds for every model
 * is the registry-wide tests'.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { Sports, sports_heat_stress_risk } from "jsthermalcomfort";
import { bandListOf } from "$lib/core/bands";
import { colorForBand } from "$lib/core/bandPalette";
import { bandFillsOf, bisectionStepOf, edgeLinesOf, hoverGridOf, regionOf, runAtDisplayed } from "$lib/core/charts/chartTestPaths";
import { chartRequestFor } from "$lib/core/charts/chartTestRequests";
import { dynamicScanFrameFor, dynamicSpec } from "$lib/core/charts/dynamicChart";
import { declaredChoice } from "$lib/core/declarationTestSlots";
import { chartType } from "$lib/core/chartType";
import { choiceLabelOf, choiceValuesOf, classifierOf, declaredQuantitiesOf, standardOf } from "$lib/core/modelDeclaration";
import { outputNumber, outputValue, runOn } from "$lib/core/modelRun";
import { hasChartCardOn, page, pagesOf } from "$lib/core/page";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities } from "$lib/core/quantities";
import { formatResultCell } from "$lib/core/resultCell";
import { toText } from "$lib/core/shareLink";
import { defaultSlot, panelQuantities, withEnteredValues, withOption } from "$lib/core/slot";
import { unitSystem } from "$lib/core/unitSystem";
import { firstLoadAt } from "$lib/state/firstLoad";
import { Session } from "$lib/state/session.svelte";
import { heldSlot, keptTextOf, linkSessionOf } from "$lib/state/sessionTestReaders";
import { registeredModels } from ".";
import { pmvPpdIso } from "./pmvPpdIso";
import { sportsHeatStressRisk as model } from "./sportsHeatStressRisk";

const q = quantities;
const sport = declaredChoice(model);

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Sports heat stress risk's defaults", () => {
  it("are pythermalcomfort's example call: 35 °C, 35 °C, 40 %, 2 m/s and Running", () => {
    expect(declaredQuantitiesOf(model).map(({ quantity, value }) => [quantity, value])).toEqual([
      [q.tdb, 35],
      [q.tr, 35],
      [q.rh, 40],
      [q.vr, 2],
    ]);
    expect(defaultSlot(model).options.get(sport)).toBe("RUNNING");
  });

  it("are entered as a relative air speed, the model taking no metabolic rate to derive one from", () => {
    expect(panelQuantities(model, defaultSlot(model))).toEqual([q.tdb, q.tr, q.rh, q.vr]);
  });

  it("give the library's numbers of its example call, with no console output", () => {
    const log = vi.spyOn(console, "log");
    const warn = vi.spyOn(console, "warn");
    const error = vi.spyOn(console, "error");
    const outputs = runOn(defaultSlot(model), model, DEFAULT_ATMOSPHERIC_PRESSURE);
    // The library's docstring's example 1, unrounded: it rounds them to 2.1, 34.5, 39 and 41.6, rest breaks.
    expect(model.table.map((quantity) => outputValue(outputs, quantity))).toEqual([
      "Increase frequency and/or duration of rest breaks",
      expect.closeTo(2.11, 2),
      34.5,
      39,
      expect.closeTo(41.57, 2),
    ]);
    expect([log, warn, error].map((spy) => spy.mock.calls)).toEqual([[], [], []]);
  });

  it("show the recommendation as a Band badge in its colour, then the risk level and the three temperatures as text", () => {
    const outputs = runOn(defaultSlot(model), model, DEFAULT_ATMOSPHERIC_PRESSURE);
    const recommendation = "Increase frequency and/or duration of rest breaks";
    const fill = colorForBand(classifierOf(model.info, q.recommendation), recommendation);
    expect(fill).toBeDefined();
    expect(formatResultCell(model, outputs, q.recommendation, unitSystem.si, [])).toMatchObject({ kind: "band", label: recommendation, colors: { fill } });
    for (const quantity of model.table.slice(1)) {
      expect(formatResultCell(model, outputs, quantity, unitSystem.si, []).kind, quantity.key).toBe("text");
    }
  });
});

// The app runs the model unrounded, and the advice is the unrounded level's (ADR-0002 decision 100).
describe("Sports heat stress risk's level", () => {
  it.each([
    { tdb: 34, unrounded: 1.957, shown: "1.9", recommendation: "Increase hydration & modify clothing" },
    { tdb: 35.4, unrounded: 2.2, shown: "2.2", recommendation: "Increase frequency and/or duration of rest breaks" },
  ])("shows $shown at $tdb °C, rounded down as the library's `round_output` does, beside the advice for that level", ({ tdb, unrounded, shown, recommendation }) => {
    const outputs = runOn(withEnteredValues(defaultSlot(model), new Map([[q.tdb, tdb]])), model, DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(outputNumber(outputs, q.risk_level_interpolated)).toBeCloseTo(unrounded, 3);
    expect(formatResultCell(model, outputs, q.risk_level_interpolated, unitSystem.si, [])).toEqual({ kind: "text", text: shown });
    expect(outputValue(outputs, q.recommendation)).toBe(recommendation);
    const rounded = sports_heat_stress_risk({ tdb, tr: 35, rh: 40, vr: 2, sport: Sports.RUNNING, round_output: true });
    expect(String(rounded.risk_level_interpolated)).toBe(shown);
  });
});

describe("Sports heat stress risk's sport", () => {
  it("takes the 34 keys of the library's Sports, each with a label of words", () => {
    const values = choiceValuesOf(model, sport);
    expect(values).toEqual(Object.keys(Sports));
    expect(values).toHaveLength(34);
    for (const value of values) {
      expect(choiceLabelOf(sport, value), value).toMatch(/^[A-Z][a-z]*( [a-z]+)*$/);
    }
    expect(choiceLabelOf(sport, "AUSTRALIAN_FOOTBALL")).toBe("Australian football");
    expect(choiceLabelOf(sport, "RUNNING")).toBe("Running");
  });

  it("hands the library the sport under the key the slot holds", () => {
    const running = runOn(defaultSlot(model), model, DEFAULT_ATMOSPHERIC_PRESSURE);
    const walking = runOn(withOption(defaultSlot(model), sport, "WALKING"), model, DEFAULT_ATMOSPHERIC_PRESSURE);
    expect(walking).toEqual(sports_heat_stress_risk({ tdb: 35, tr: 35, rh: 40, vr: 2, sport: Sports.WALKING, round_output: false }));
    expect(walking).not.toEqual(running);
  });

  it("is carried by the kept session and by a link", () => {
    const sender = new Session(model);
    sender.setCompare(true);
    sender.slots[0].setOption(sport, "AUSTRALIAN_FOOTBALL");
    heldSlot(sender, 1).setOption(sport, "TENNIS");
    const sportsOf = (session: Session) => session.slots.map((slot) => slot?.options.get(sport));

    const kept = firstLoadAt({ page: page.explore, model }, { link: undefined, kept: keptTextOf(sender) }, registeredModels).session;
    const link = toText(linkSessionOf(sender), registeredModels);
    const linked = firstLoadAt({ page: page.explore, model }, { link, kept: undefined }, registeredModels).session;

    expect(sportsOf(kept)).toEqual(["AUSTRALIAN_FOOTBALL", "TENNIS", undefined]);
    expect(sportsOf(linked)).toEqual(["AUSTRALIAN_FOOTBALL", "TENNIS", undefined]);
  });
});

// PMV / PPD (ISO 7730) reads `v` in air speed entry and derives its own relative air speed, which its row ends at
// 1 m/s. The 2 m/s this model keeps in the slot as `vr` is not that model's to judge.
describe("Sports heat stress risk's relative air speed, at a switch to PMV / PPD (ISO 7730)", () => {
  /** A session on the model on Explore at 25 °C, inside the other model's dry-bulb row, its relative air speed the default 2 m/s. */
  function sessionAt25(): Session {
    const session = new Session(model);
    session.setAddress({ page: page.explore, model });
    session.commitEntry(0, q.tdb, 25);
    return session;
  }

  it("is not asked about, so the switch lands with no question and shows the air speed alone", () => {
    const session = sessionAt25();

    session.requestModel(pmvPpdIso);

    expect(session.pendingSwitch).toBeNull();
    expect(session.model).toBe(pmvPpdIso);
    expect(panelQuantities(pmvPpdIso, session.slots[0])).toEqual([q.tdb, q.tr, q.v, q.rh, q.met, q.clo]);
    expect(session.slots[0].values.get(q.v)).toBe(0.1);
  });

  it("is still 2 m/s after the switch there and back", () => {
    const session = sessionAt25();

    session.requestModel(pmvPpdIso);
    expect(session.model).toBe(pmvPpdIso);
    session.requestModel(model);

    expect(session.pendingSwitch).toBeNull();
    expect(session.model).toBe(model);
    expect(session.slots[0].values.get(q.vr)).toBe(2);
  });

  it("is not cut by an arrival at that model's address, which answers that it cut nothing", () => {
    const session = sessionAt25();

    const cut = session.setAddress({ page: page.explore, model: pmvPpdIso });

    expect(cut).toBe(false);
    expect(session.model).toBe(pmvPpdIso);
    expect(session.slots[0].values.get(q.vr)).toBe(2);
  });
});

describe("Sports heat stress risk's scan", () => {
  it("is the risk level cut by the recommendation's Classifier, on one dynamic chart of tdb and rh", () => {
    expect(model.scan.outputs).toEqual([{ output: q.risk_level_interpolated, bands: q.recommendation }]);
    expect(model.charts).toEqual([{ type: chartType.dynamic, axes: { x: q.tdb, y: q.rh } }]);
    expect(model.axisRanges.filter(({ quantity }) => quantity === q.tdb || quantity === q.rh)).toEqual([
      { quantity: q.tdb, min: 15, max: 45 },
      { quantity: q.rh, min: 0, max: 100 },
    ]);
  });

  it("paints the recommendation's four Bands on Explore, each coloured and each somewhere on the chart", () => {
    const recommendation = classifierOf(model.info, q.recommendation);
    const bands = bandListOf(recommendation);
    const spec = dynamicSpec({ ...chartRequestFor(model, defaultSlot(model)), bands }, { x: q.tdb, y: q.rh });
    const fills = bandFillsOf(spec);
    expect(fills.map(({ label }) => label)).toEqual([
      "Increase hydration & modify clothing",
      "Increase frequency and/or duration of rest breaks",
      "Apply active cooling strategies",
      "Consider suspending play",
    ]);
    for (const fill of fills) {
      expect(fill.color, fill.label).toBe(colorForBand(recommendation, fill.label ?? ""));
      expect(fill.color, fill.label).toBeDefined();
      expect(regionOf(spec, fill).flat(), `${fill.label} is painted somewhere`).toContain(true);
    }
  });

  it("draws its three Edges on every grid row at the t_medium, t_high and t_extreme the same run returns, within one bisection step", () => {
    // An Edge is bisected on the run, so it lies within the last step of the true crossing (ADR-0002 decision 96).
    const bands = bandListOf(classifierOf(model.info, q.recommendation));
    expect(bands.edges.slice(0, 3)).toEqual([2, 3, 4]);
    const request = chartRequestFor(model, defaultSlot(model));
    const axes = { x: q.tdb, y: q.rh };
    const spec = dynamicSpec({ ...request, bands }, axes);
    const frame = dynamicScanFrameFor(model, q.risk_level_interpolated, axes, request.entryModes, request.atmosphericPressure);
    const runAt = runAtDisplayed(frame, request.slots[0].slot, request.unitSystem);
    const lines = edgeLinesOf(spec);
    const bisectionStep = bisectionStepOf(hoverGridOf(spec).x);
    [q.t_medium, q.t_high, q.t_extreme].forEach((threshold, index) => {
      for (const rh of hoverGridOf(spec).y) {
        const crossings = lines[index].pieces.flatMap((piece) => piece.x.filter((_, vertex) => piece.y[vertex] === rh));
        expect(crossings.length, `${threshold.key} at ${rh} %`).toBeGreaterThan(0);
        for (const tdb of crossings) {
          expect(Math.abs(tdb - outputNumber(runAt(tdb, rh), threshold)), `${threshold.key} at ${tdb} °C, ${rh} %`).toBeLessThanOrEqual(bisectionStep);
        }
      }
    });
  });
});

describe("Sports heat stress risk's pages", () => {
  it("are Explore alone, with its Chart card: the model has no standard, and stands among the registry's models with none", () => {
    expect(standardOf(model)).toBeUndefined();
    expect(pagesOf(model)).toEqual([page.explore]);
    expect(hasChartCardOn(model, page.explore)).toBe(true);
    expect(registeredModels.slice(registeredModels.indexOf(model)).every((later) => standardOf(later) === undefined)).toBe(true);
  });
});
