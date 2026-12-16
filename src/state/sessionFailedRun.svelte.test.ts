/**
 * A failed run, one the library threw on (ADR-0002 decision 90, rule 7, as
 * noted 2026-12-14): the slot has no outputs, so its result row reads a dash
 * in every column, and nothing downstream of the outputs throws; the next run
 * that completes replaces it, so no number of an earlier run is ever shown for
 * later inputs. Shown on a declaration made for the tests, whose `run` throws
 * above 40 °C and whose output is otherwise the dry-bulb temperature plus a
 * tenth of the relative humidity, at the seam the other session tests use: a
 * session in, its computation out, with no component. Nothing flushes, for the
 * reason `compute.svelte.test.ts` gives.
 */
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";
import { GRID } from "$lib/core/charts/scan";
import { testModelFailingWhere } from "$lib/core/failedRunTestModel";
import { inputSummary } from "$lib/core/inputSummary";
import { page } from "$lib/core/page";
import { quantities } from "$lib/core/quantities";
import { formatResultCell, type ResultCell } from "$lib/core/resultCell";
import { unitSystem } from "$lib/core/unitSystem";
import { adaptiveAshrae } from "$lib/models/adaptiveAshrae";
import { copy } from "$lib/text/copy";
import { Computation, type SlotComputation } from "./compute.svelte";
import { Session } from "./session.svelte";

const q = quantities;

/** Fails above 40 °C: the default slot, at 30 °C and 50 %, runs. */
const model = testModelFailingWhere((tdb) => tdb > 40);

/** A session on Explore on the test declaration, its computation, and everything the page reads of it read once. */
function exploreSession(): { session: Session; computation: Computation } {
  const session = new Session(model);
  session.setAddress({ page: page.explore, model });
  const computation = new Computation(session);
  readEverything(computation);
  return { session, computation };
}

/** Read everything the page reads of every compared slot, which is what makes a derivation recompute. */
function readEverything(computation: Computation): void {
  for (const slot of computation.slots) {
    void slot.outputs;
    void slot.violations;
  }
  void computation.chart;
  void computation.drawnRuns;
}

/** The cells of `slot`'s row in the Result table, as the table formats them. */
function rowOf(slot: SlotComputation): ResultCell[] {
  return model.table.map((quantity) => formatResultCell(model, slot.outputs, quantity, unitSystem.si, slot.violations));
}

const dash: ResultCell = { kind: "text", text: copy.notAvailable };

// A slot's failed run warns on the console; the tests below read it or keep it out of the run's log.
let warn: MockInstance<typeof console.warn>;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("A slot whose run fails", () => {
  it("writes what the library threw to the console as a warning, once for the slot's run and not for its chart's cells", () => {
    const { session, computation } = exploreSession();
    expect(warn).not.toHaveBeenCalled();

    session.slots[0].setEntered(q.tdb, 45);
    readEverything(computation);

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(copy.runFailed, expect.any(Error));
  });

  it("has no outputs and no violation rows, and its result row reads a dash in every column", () => {
    const { session, computation } = exploreSession();
    expect(rowOf(computation.slots[0])).toEqual([{ kind: "text", text: "35 °C" }]);

    session.slots[0].setEntered(q.tdb, 45);

    expect(computation.slots[0].outputs).toBeNull();
    expect(computation.slots[0].violations).toEqual([]);
    expect(rowOf(computation.slots[0])).toEqual([dash]);
  });

  it("keeps its chart, its drawn run and its Input summary, none of which throws", () => {
    const { session, computation } = exploreSession();

    session.slots[0].setEntered(q.tdb, 45);

    // The chart sweeps the dry-bulb temperature, so its scan fails above 40 °C whatever the slot holds.
    const { values } = computation.slots[0].scan;
    expect(values[0][0]).toBeCloseTo(27, 2);
    expect(values[0][GRID - 1]).toBeNaN();
    expect(computation.chart?.traces.length).toBeGreaterThan(0);
    expect(computation.drawnRuns).toHaveLength(1);
    expect(computation.drawnRuns[0].violations).toEqual([]);
    const summary = inputSummary({ model, runs: computation.drawnRuns, unitSystem: unitSystem.si, output: q.hi, bands: session.chart.bands });
    expect(summary.flat()).toContain(`${q.tdb.label} (°C): 45`);
  });

  it("is replaced by the next run that completes, and a run that fails again leaves none of that run's numbers", () => {
    const { session, computation } = exploreSession();

    session.slots[0].setEntered(q.tdb, 45);
    expect(computation.slots[0].outputs).toBeNull();

    session.slots[0].setEntered(q.tdb, 32);
    expect(computation.slots[0].outputs).toEqual({ hi: 37, warnings: [] });
    expect(rowOf(computation.slots[0])).toEqual([{ kind: "text", text: "37 °C" }]);

    session.slots[0].setEntered(q.tdb, 41);
    expect(computation.slots[0].outputs).toBeNull();
    expect(rowOf(computation.slots[0])).toEqual([dash]);

    session.slots[0].setEntered(q.rh, 60);
    expect(computation.slots[0].outputs).toBeNull();

    session.slots[0].setEntered(q.tdb, 28);
    expect(computation.slots[0].outputs).toEqual({ hi: 34, warnings: [] });
  });

  it("under Compare, leaves every other slot's row as its own run gives it", () => {
    const { session, computation } = exploreSession();
    session.setAddress({ page: page.standard, model });
    session.setCompare(true);
    readEverything(computation);

    session.slots[0].setEntered(q.tdb, 45);

    const [first, second] = computation.slots;
    expect(first.outputs).toBeNull();
    expect(second.outputs).not.toBeNull();
    expect(rowOf(first)).toEqual([dash]);
    expect(rowOf(second)).not.toEqual([dash]);
  });
});

describe("An adaptive chart with a failed run", () => {
  it("draws none of the slot's Comfort zones, and keeps its marker and its legend", () => {
    const failing = { ...adaptiveAshrae, run: () => { throw new RangeError("t_running_mean must be a finite number."); } };
    const session = new Session(failing);
    const computation = new Computation(session);

    const chart = computation.chart;

    expect(computation.slots[0].outputs).toBeNull();
    const paths = chart?.traces.filter((trace) => trace.kind === "path") ?? [];
    expect(paths.length).toBeGreaterThan(0);
    expect(paths.every((trace) => trace.kind === "path" && trace.pieces.length === 0)).toBe(true);
    expect(chart?.traces.filter((trace) => trace.kind === "point")).toHaveLength(1);
    expect(chart?.legend.flat().length).toBeGreaterThan(0);
  });
});
