/**
 * The Chart settings dialog's state (ADR-0002 decision 101): a draft of the
 * chart's Shown ranges and of the Slot colours, the zoom that writes the same
 * ranges, and what a link and the kept text carry of both. Asserted at the
 * seam the other session tests use — a session in, its computation out, with
 * no component and no router.
 */
import { describe, expect, it } from "vitest";
import type { AxisSweeps } from "$lib/core/charts/axisSweeps";
import type { PathTrace } from "$lib/core/charts/chartSpec";
import { psychrometricScanFrameFor } from "$lib/core/charts/psychrometricChart";
import { scannedField } from "$lib/core/charts/scan";
import { chartType } from "$lib/core/chartType";
import { page } from "$lib/core/page";
import { palette } from "$lib/core/palette";
import { quantities } from "$lib/core/quantities";
import { toDecodedSession } from "$lib/core/shareLink";
import { unitSystem } from "$lib/core/unitSystem";
import { registeredModels } from "$lib/models";
import { pmvPpdIso } from "$lib/models/pmvPpdIso";
import { Computation } from "./compute.svelte";
import { Session } from "./session.svelte";
import { keptTextOf, linkSessionOf, sessionComparingThreeSlots } from "./sessionTestReaders";

const q = quantities;

/** A session on PMV (ISO 7730)'s psychrometric chart, on `onPage`, and its computation. */
function opened(onPage = page.standard): { session: Session; computation: Computation } {
  const session = new Session(pmvPpdIso);
  session.setAddress({ page: onPage, model: pmvPpdIso });
  return { session, computation: new Computation(session) };
}

/** The axes `computation` draws, which a drawn chart has. */
function sweepsOf(computation: Computation): AxisSweeps {
  const sweeps = computation.axisSweeps;
  if (!sweeps) {
    throw new Error("no chart is drawn");
  }
  return sweeps;
}

/** The x range `computation`'s chart draws. */
function drawnX(computation: Computation): readonly [number, number] | undefined {
  return computation.chart?.layout.x.range;
}

describe("the Chart settings draft's axes", () => {
  it("starts on the whole axis range, and applied from 15 to 25 °C draws and scans that range", () => {
    const { session, computation } = opened();
    const draft = session.draftChartSettings(sweepsOf(computation));
    expect(draft.rangeOf("x")).toEqual({ min: 10, max: 30 });
    draft.setEnd("x", "min", 15);
    draft.setEnd("x", "max", 25);
    draft.apply();
    expect(session.chart.shownRanges).toEqual({ x: { min: 15, max: 25 } });
    expect(drawnX(computation)).toEqual([15, 25]);
    // The slot's kept scan is of the narrowed frame, not the whole one it was scanned in before.
    const frame = psychrometricScanFrameFor(pmvPpdIso, q.pmv, session.entryModes, session.atmosphericPressure, session.chart.shownRanges);
    expect(frame.x.range).toEqual({ min: 15, max: 25 });
    // The same scan, whose reader of a Band's region is its own.
    expect(computation.slots[0].scan).toEqual({ ...scannedField(frame, session.slots[0].toSlot()), regionWithin: expect.any(Function) });
    // The hover grid is the scan's: it starts and ends on the Shown range.
    const grid = computation.chart?.traces.find((trace) => trace.kind === "hoverGrid");
    expect(grid?.kind === "hoverGrid" && [grid.x[0], grid.x[grid.x.length - 1]]).toEqual([15, 25]);
  });

  it("cuts an end typed past the axis range to its end, so the chart never widens past it", () => {
    const { session, computation } = opened();
    const draft = session.draftChartSettings(sweepsOf(computation));
    draft.setEnd("x", "min", 5);
    draft.setEnd("x", "max", 50);
    expect(draft.rangeOf("x")).toEqual({ min: 10, max: 30 });
  });

  it("holds Apply back while an axis's From is not below its To", () => {
    const { session, computation } = opened();
    const draft = session.draftChartSettings(sweepsOf(computation));
    draft.setEnd("x", "min", 20);
    draft.setEnd("x", "max", 20);
    expect(draft.rises("x")).toBe(false);
    expect(draft.canApply).toBe(false);
    draft.apply();
    expect(session.chart.shownRanges).toEqual({});
  });

  it("sets no Shown range for an axis left on its whole axis range, and Reset returns every axis there", () => {
    const { session, computation } = opened();
    const draft = session.draftChartSettings(sweepsOf(computation));
    draft.setEnd("x", "min", 15);
    draft.reset();
    draft.apply();
    expect(session.chart.shownRanges).toEqual({});
  });

  it("opens again on the range applied", () => {
    const { session, computation } = opened();
    const first = session.draftChartSettings(sweepsOf(computation));
    first.setEnd("x", "min", 15);
    first.apply();
    expect(session.draftChartSettings(sweepsOf(computation)).rangeOf("x")).toEqual({ min: 15, max: 30 });
  });
});

describe("a zoom on the plot", () => {
  it("writes its window rounded outward to the unit's step, keeps an axis it does not move, and a double click clears both", () => {
    const { session, computation } = opened();
    session.chart.zoomTo({ x: [15.237, 24.96] }, sweepsOf(computation), unitSystem.si);
    expect(session.chart.shownRanges).toEqual({ x: { min: 15.2, max: 25 } });
    // A humidity ratio is shown in g/kg, stepped by 1.
    session.chart.zoomTo({ y: [3.4, 14.2] }, sweepsOf(computation), unitSystem.si);
    expect(session.chart.shownRanges.x).toEqual({ min: 15.2, max: 25 });
    expect(session.chart.shownRanges.y?.min).toBeCloseTo(0.003, 12);
    expect(session.chart.shownRanges.y?.max).toBeCloseTo(0.015, 12);
    session.chart.zoomTo("reset", sweepsOf(computation), unitSystem.si);
    expect(session.chart.shownRanges).toEqual({});
  });

  it("panned past an axis's end is moved back inside it with its width kept, and zoomed out past both ends sets none", () => {
    const { session, computation } = opened();
    session.chart.zoomTo({ x: [5, 15] }, sweepsOf(computation), unitSystem.si);
    expect(session.chart.shownRanges).toEqual({ x: { min: 10, max: 20 } });
    session.chart.zoomTo({ x: [0, 40] }, sweepsOf(computation), unitSystem.si);
    expect(session.chart.shownRanges).toEqual({});
  });

  it("that changes nothing keeps the Shown ranges' object, so nothing is scanned again", () => {
    const { session, computation } = opened();
    session.chart.zoomTo({ x: [15, 25] }, sweepsOf(computation), unitSystem.si);
    const before = session.chart.shownRanges;
    session.chart.zoomTo({ x: [15, 25] }, sweepsOf(computation), unitSystem.si);
    expect(session.chart.shownRanges).toBe(before);
  });

  it("reads its window in °F under IP and holds it in °C", () => {
    const { session, computation } = opened();
    session.unitSystem = unitSystem.ip;
    session.chart.zoomTo({ x: [59.04, 76.97] }, sweepsOf(computation), unitSystem.ip);
    const range = session.chart.shownRanges.x;
    expect(range?.min).toBeCloseTo(15, 9);
    expect(range?.max).toBeCloseTo(25, 9);
  });
});

describe("a Shown range is cleared", () => {
  it("by another chart type", () => {
    const { session, computation } = opened();
    session.chart.zoomTo({ x: [15, 25] }, sweepsOf(computation), unitSystem.si);
    session.chart.type = chartType.dynamic;
    expect(session.chart.shownRanges).toEqual({});
  });

  it("on the dynamic chart, by another pick on its axis, the other axis's kept", () => {
    const { session, computation } = opened();
    session.chart.type = chartType.dynamic;
    session.chart.zoomTo({ x: [15, 25], y: [30, 60] }, sweepsOf(computation), unitSystem.si);
    const kept = session.chart.shownRanges.y;
    session.chart.setAxes({ x: q.met });
    expect(session.chart.shownRanges).toEqual({ y: kept });
  });
});

describe("the Slot colours", () => {
  it("are listed on Standard for the compared slots, and applied draw a slot in its colour on its marker, its zones and its row", () => {
    const session = sessionComparingThreeSlots(pmvPpdIso);
    const computation = new Computation(session);
    const draft = session.draftChartSettings(sweepsOf(computation));
    expect(draft.positions).toEqual([0, 1, 2]);
    expect(draft.colorOf(1)).toBe(palette.slots[1]);
    draft.setColor(1, "#e69f00");
    draft.apply();
    expect(session.slotColors).toEqual([null, "#e69f00", null]);
    expect(computation.slots.map((slot) => slot.appearance.hue)).toEqual([palette.slots[0], "#e69f00", palette.slots[2]]);
    const paths = computation.chart?.traces.filter((trace): trace is PathTrace => trace.kind === "path") ?? [];
    expect(paths.some((trace) => trace.color === "#e69f00")).toBe(true);
    expect(computation.chart?.traces.some((trace) => trace.kind === "point" && trace.color === "#e69f00")).toBe(true);
  });

  it("return to the palette's with a reset of the slot", () => {
    const session = sessionComparingThreeSlots(pmvPpdIso);
    const computation = new Computation(session);
    const draft = session.draftChartSettings(sweepsOf(computation));
    draft.setColor(0, "#0072b2");
    draft.apply();
    const again = session.draftChartSettings(sweepsOf(computation));
    expect(again.hasChosenColor(0)).toBe(true);
    again.setColor(0, null);
    again.apply();
    expect(session.slotColors).toEqual([null, null, null]);
  });

  it("are not listed on Explore, which draws slot 1 in the palette's colour whatever Standard chose", () => {
    const session = new Session(pmvPpdIso);
    const computation = new Computation(session);
    const draft = session.draftChartSettings(sweepsOf(computation));
    draft.setColor(0, "#0072b2");
    draft.apply();
    expect(computation.slots[0].appearance.hue).toBe("#0072b2");
    session.setAddress({ page: page.explore, model: pmvPpdIso });
    expect(session.draftChartSettings(sweepsOf(computation)).positions).toEqual([]);
    expect(computation.slots[0].appearance.hue).toBe(palette.slots[0]);
    // Back on Standard the colour chosen there is drawn again.
    session.setAddress({ page: page.standard, model: pmvPpdIso });
    expect(computation.slots[0].appearance.hue).toBe("#0072b2");
  });
});

describe("what is kept and shared", () => {
  it("keeps both in the tab's text and carries them in a link from Standard", () => {
    const { session, computation } = opened();
    const draft = session.draftChartSettings(sweepsOf(computation));
    draft.setEnd("x", "min", 15);
    draft.setColor(0, "#0072b2");
    draft.apply();
    const kept = toDecodedSession(keptTextOf(session), registeredModels);
    expect(kept?.slotColors).toEqual(["#0072b2", null, null]);
    expect(kept?.charts.get(pmvPpdIso)?.shownRanges).toEqual({ x: { min: 15, max: 30 } });
    const link = linkSessionOf(session);
    expect(link.slotColors).toEqual(["#0072b2", null, null]);
    expect(link.charts.get(pmvPpdIso)?.shownRanges).toEqual({ x: { min: 15, max: 30 } });
  });

  it("opens a session from the kept text on the range and the colour applied", () => {
    const { session, computation } = opened();
    const draft = session.draftChartSettings(sweepsOf(computation));
    draft.setEnd("x", "min", 15);
    draft.setColor(0, "#0072b2");
    draft.apply();
    const written = toDecodedSession(keptTextOf(session), registeredModels);
    if (!written) {
      throw new Error("the kept text is refused");
    }
    const reopened = new Session(written);
    const reopenedComputation = new Computation(reopened);
    expect(drawnX(reopenedComputation)).toEqual([15, 30]);
    expect(reopenedComputation.slots[0].appearance.hue).toBe("#0072b2");
  });
});
