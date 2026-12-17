import type { ModelOutputs } from "jsthermalcomfort";
import { violationRows, type ViolationRow } from "$lib/core/applicability";
import type { BandList } from "$lib/core/bands";
import type { ChartRequest } from "$lib/core/charts/chartRequest";
import type { ChartSpec } from "$lib/core/charts/chartSpec";
import { adaptiveSpec } from "$lib/core/charts/adaptiveChart";
import { axisSweepsOf, type AxisSweeps } from "$lib/core/charts/axisSweeps";
import { dynamicAxisQuantities, dynamicScanFrameFor, dynamicSpec, resolvedAxes } from "$lib/core/charts/dynamicChart";
import { psychrometricScanFrameFor, psychrometricSpec } from "$lib/core/charts/psychrometricChart";
import { scannedField, type ScanFrame, type ScannedField } from "$lib/core/charts/scan";
import { chartType } from "$lib/core/chartType";
import type { DrawnRun } from "$lib/core/inputSummary";
import { firstScanOutputOf, type ChartAxes } from "$lib/core/modelDeclaration";
import { tryRunOn } from "$lib/core/modelRun";
import { paintsBandsOn } from "$lib/core/page";
import type { Quantity } from "$lib/core/quantities";
import { areSameEntryModes, type ValueEntryModes } from "$lib/core/slot";
import { slotAppearance, type SlotAppearance } from "$lib/core/slotAppearance";
import { copy } from "$lib/text/copy";
import type { InputSlot, Session, SlotPosition } from "./session.svelte";

/**
 * What the axis picker shows: the quantities it offers and the pair it has
 * selected, both those of the chart on screen (ADR-0002 decision 33, as
 * amended).
 */
export interface DrawnAxes {
  readonly choices: readonly Quantity[];
  readonly selected: ChartAxes;
}

/**
 * Derived from the session, never persisted (ADR §4.5).
 *
 * Compute is synchronous on the main thread (ADR-0002 decision 29): at the
 * 51×51 grid the slowest v1 model scans in 88 ms, so v1 has no Worker and no
 * stale-outputs stamp. The decision reopens if a v1 model's scan is ever
 * measured past 300 ms.
 *
 * Each compared slot has its own {@link SlotComputation} (ADR-0002 decision
 * 52), with its own run and its own scan, so an edit to one slot runs the
 * model and the scan for that slot alone. All three are built up front, so a
 * slot disabled and enabled again needs nothing built; one that is not
 * compared is not read, and a derivation not read does not run. What every
 * slot shares is built here once: the frame every slot is scanned in.
 *
 * Nothing is kept (ADR-0002 decision 84, rule 9): each run's outputs, the
 * violation rows and the chart are derived from the slots as they are, at the
 * session's atmospheric pressure, in its unit system and chart settings. A
 * committed value is within its bounds; one a writer let through is run, and
 * the library's rows show it as a violation. The chart is of every compared
 * slot (decision 50), its axes resolved from the session's entry modes, which
 * no slot decides (decision 51).
 */
export class Computation {
  readonly #session: Session;
  /** One per slot of the session, by position, whether it is compared or not. */
  readonly #everySlot: readonly [SlotComputation, SlotComputation, SlotComputation];

  // `$derived.by` throughout, including here where an expression would read:
  // TypeScript sees a field initializer reaching `this.#session` before the
  // constructor assigns it, and only a closure tells it the read is deferred.
  readonly #compared = $derived.by((): readonly SlotComputation[] =>
    this.#session.comparedPositions.map((position) => this.#everySlot[position]),
  );

  // The session's entry modes, their own derivation: enabling a slot
  // recomputes it to the same modes, and its equality keeps every other
  // slot's scan from running again. The modes are read into a new object each
  // time, so the derivation hands back its own last output while they are the
  // same modes, kept in a plain field, which a derivation may write.
  #rememberedEntryModes: ValueEntryModes | null = null;
  readonly #entryModes = $derived.by((): ValueEntryModes => {
    const modes = this.#session.entryModes;
    const remembered = this.#rememberedEntryModes;
    this.#rememberedEntryModes = remembered && areSameEntryModes(remembered, modes) ? remembered : modes;
    return this.#rememberedEntryModes;
  });
  /** The Band list the charts paint: the current model's on Explore, none on Standard (ADR-0002 decision 58). */
  readonly #paintedBands = $derived.by((): BandList | null =>
    paintsBandsOn(this.#session.page) ? this.#session.chart.bands : null,
  );

  /**
   * The output the scanned charts scan (ADR-0002 decision 94, rule 1): the
   * one Explore paints, or on Standard the first the model's scan lists,
   * which the Comfort zones are cut from; none for a model that scans
   * nothing. Its own derivation, so that a page change between two pages
   * scanning the same output rescans nothing.
   */
  readonly #scannedOutput = $derived.by((): Quantity | null => {
    const session = this.#session;
    return paintsBandsOn(session.page) ? session.chart.output : firstScanOutputOf(session.model);
  });

  /**
   * What every slot's scan of the chart on screen shares (ADR-0002 decision
   * 61): the psychrometric chart's frame, the dynamic chart's, or `null`
   * while it is the adaptive chart, which scans nothing, each across the
   * chart's Shown ranges (decision 101, rule 5). It reads the output scanned
   * and not the Band list, so a band edit rescans nothing.
   */
  readonly #scanFrame = $derived.by((): ScanFrame | null => {
    const session = this.#session;
    const atmosphericPressure = session.atmosphericPressure;
    const { type, axes, shownRanges } = session.chart;
    const output = this.#scannedOutput;
    if (!output) {
      return null;
    }
    if (type === chartType.psychrometric) {
      return psychrometricScanFrameFor(session.model, output, this.#entryModes, atmosphericPressure, shownRanges);
    }
    return type === chartType.dynamic && axes
      ? dynamicScanFrameFor(session.model, output, axes, this.#entryModes, atmosphericPressure, shownRanges)
      : null;
  });

  readonly #chart = $derived.by((): ChartSpec | null => {
    const compared = this.#compared;
    // A chart with a frame is scanned, and each slot keeps its scan of it.
    const scans = this.#scanFrame ? compared.map((computation) => computation.scan) : undefined;
    return chartSpecOf(this.#session, compared, this.#scannedOutput, this.#paintedBands, scans);
  });

  readonly #drawnAxes = $derived.by((): DrawnAxes | null => drawnAxesOf(this.#session));

  readonly #axisSweeps = $derived.by((): AxisSweeps | null => {
    const session = this.#session;
    const { type, axes } = session.chart;
    return axisSweepsOf(session.model, type, axes, this.#entryModes, session.atmosphericPressure);
  });

  constructor(session: Session) {
    this.#session = session;
    const scanFrame = () => this.#scanFrame;
    const slotAt = (position: SlotPosition) => new SlotComputation(session, position, scanFrame);
    this.#everySlot = [slotAt(0), slotAt(1), slotAt(2)];
  }

  /** What each compared slot shows, in slot order: slot 1 first, and alone while Compare is off. */
  get slots(): readonly SlotComputation[] {
    return this.#compared;
  }

  /** The chart of every compared slot, in the unit system and the chart settings the session holds. */
  get chart(): ChartSpec | null {
    return this.#chart;
  }

  /**
   * The runs {@link chart} is drawn of, in slot order, each with its slot's
   * label where its appearance carries one and the violation rows of its run:
   * what an Image's Input summary lists (ADR-0002 decision 64, rule 3;
   * decision 84, rule 8). Read at the click, each slot a copy no later edit
   * reaches, so nothing is kept of it.
   */
  get drawnRuns(): readonly DrawnRun[] {
    return this.#compared.map((computation) => ({
      label: computation.appearance.label,
      slot: computation.slot.toSlot(),
      atmosphericPressure: this.#session.atmosphericPressure,
      violations: computation.violations,
    }));
  }

  /**
   * The axes {@link chart} is drawn on and the ones the picker offers beside
   * them, resolved from the same entry mode, the session's, so the picker is
   * never in an entry mode the chart is not drawn in. `null` when
   * the chart on screen has no axis to pick: it is not the dynamic chart.
   */
  get drawnAxes(): DrawnAxes | null {
    return this.#drawnAxes;
  }

  /**
   * The two axes of {@link chart}, each across its whole axis range: what the
   * Chart settings dialog narrows and a zoom is cut to (ADR-0002 decision
   * 101); `null` while no chart is drawn.
   */
  get axisSweeps(): AxisSweeps | null {
    return this.#axisSweeps;
  }
}

/**
 * What one slot shows: the run of the slot as it is, and the violation rows
 * the library reported of it (ADR-0002 decisions 52 and 84, rule 9). Read
 * only while its slot is compared, and so holds values. No effect and no
 * memory: an edit to the slot runs the model again, an edit to another slot
 * does not.
 */
export class SlotComputation {
  /** Which of the session's slots this is, from 0. */
  readonly position: SlotPosition;
  readonly #session: Session;
  readonly #scanFrame: () => ScanFrame | null;

  /**
   * The session's slot at {@link position}. A slot is held once it is first
   * enabled, and the tuple the session replaces then is read here alone, so
   * that enabling another slot, a new tuple holding this same slot, stops at
   * this derivation's equality and runs nothing below it.
   */
  // `$derived.by` throughout, for the reason `Computation` gives.
  readonly #slot = $derived.by((): InputSlot => {
    const slot = this.#session.slots[this.position];
    if (!slot) {
      throw new Error(`The slot at position ${this.position} is read before it was ever enabled, and holds nothing`);
    }
    return slot;
  });

  /** Named and coloured as the session says its slots are, so it follows Compare, the Slot colours and the page. */
  readonly #appearance = $derived.by(
    (): SlotAppearance => slotAppearance(this.position, this.#session.slotsNamed, this.#session.drawnSlotColor(this.position)),
  );

  // No `$state.raw` guard is needed on what comes out: `$derived` leaves an
  // object as it is rather than wrapping it in a deep proxy, so the outputs,
  // the chart spec and the Quantity objects keep the identity the library and
  // `core/quantities.ts` gave them.
  //
  // `null` for a failed run (`tryRunOn`). A derivation that threw would keep
  // its readers on the last run's numbers while the inputs moved on, so the
  // throw is caught there and the failed run is a value like any other, which
  // the next run replaces, failed or not. What the library threw is written
  // to the console as a warning, once a failed run: the page says only that
  // the run failed, and the library's own reason is what a bug report needs.
  readonly #outputs = $derived.by((): ModelOutputs | null =>
    tryRunOn(this.#slot, this.#session.model, this.#session.atmosphericPressure, (thrown) =>
      console.warn(copy.runFailed, thrown),
    ),
  );

  readonly #violations = $derived.by((): readonly ViolationRow[] => {
    const outputs = this.#outputs;
    return outputs ? violationRows(this.#session.model, outputs, this.#session.entryModes) : [];
  });

  // Of a detached copy of the slot: a region's boundary runs the scanned slot
  // again when it is painted, and the live slot read then would make the
  // painting a reader of the slot's values. Of the shared frame, which an
  // edit to another slot leaves as it was.
  readonly #scan = $derived.by((): ScannedField => {
    const frame = this.#scanFrame();
    if (!frame) {
      throw new Error(`The slot at position ${this.position} is scanned while no scanned chart is drawn`);
    }
    return scannedField(frame, this.#slot.toSlot());
  });

  /** The slot at `position` in `session`, scanned in the chart's shared `scanFrame`. */
  constructor(session: Session, position: SlotPosition, scanFrame: () => ScanFrame | null) {
    this.position = position;
    this.#session = session;
    this.#scanFrame = scanFrame;
  }

  /** The hue the slot is drawn in, its Slot colour on Standard or its position's palette colour, and its label while the session names its slots. */
  get appearance(): SlotAppearance {
    return this.#appearance;
  }

  /** The slot this shows, as the session holds it. */
  get slot(): InputSlot {
    return this.#slot;
  }

  /**
   * The model's outputs on the slot as it is; `null` where the run failed,
   * the library throwing on these inputs, which the result row shows as
   * dashes and says in its icon and a toast (ADR-0002 decision 90, rule 7, as
   * noted 2026-12-14).
   */
  get outputs(): ModelOutputs | null {
    return this.#outputs;
  }

  /**
   * Applicability rows the slot's run broke (`core/applicability.ts`),
   * reported on the rows of the session's entry modes, the ones the person
   * sees (ADR-0002 decision 54). None for a failed run, which reports none.
   */
  get violations(): readonly ViolationRow[] {
    return this.#violations;
  }

  /**
   * The slot's scan of the chart on screen (ADR-0002 decision 61): the
   * psychrometric chart's or the dynamic chart's. Read only while one of the
   * two is on screen, not the adaptive chart.
   */
  get scan(): ScannedField {
    return this.#scan;
  }
}

/**
 * The spec for the chart the session currently shows of the `compared` slots,
 * built by its type's builder, at the session's atmospheric pressure,
 * scanning `output` and painting `bands` over it or, for `null`, the Comfort
 * zones. The session's chart
 * settings are its model's, and its chart type one the model declares.
 * `scans` are the `compared` slots' scans of the chart drawn, in their order,
 * which the builder paints rather than scanning; none for the adaptive chart.
 */
function chartSpecOf(
  session: Session,
  compared: readonly SlotComputation[],
  output: Quantity | null,
  bands: BandList | null,
  scans: readonly ScannedField[] | undefined,
): ChartSpec | null {
  const request: ChartRequest = {
    model: session.model,
    slots: compared.map((computation) => ({ ...computation.appearance, slot: computation.slot })),
    unitSystem: session.unitSystem,
    entryModes: session.entryModes,
    atmosphericPressure: session.atmosphericPressure,
    output,
    bands,
    shownRanges: session.chart.shownRanges,
  };
  const { type, axes } = session.chart;
  if (type === chartType.psychrometric) {
    return psychrometricSpec(request, scans);
  }
  if (type === chartType.adaptive) {
    return adaptiveSpec(request);
  }
  return axes ? dynamicSpec(request, axes, scans) : null;
}

/**
 * The picker's axes for the chart {@link chartSpecOf} draws. The chart keeps
 * the axis the user picked; the session's entry modes decide which quantity
 * of its entry group that is.
 */
function drawnAxesOf(session: Session): DrawnAxes | null {
  const { type, axes } = session.chart;
  if (type !== chartType.dynamic || !axes) {
    return null;
  }
  const modes = session.entryModes;
  return { choices: dynamicAxisQuantities(session.model, modes), selected: resolvedAxes(session.model, axes, modes) };
}
