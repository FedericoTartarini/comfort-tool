/**
 * The session as a plain value (ADR-0002 decision 63, rules 1 and 10): what
 * the session is built from and what it reads itself out as. A model's
 * defaults are one of these, so a session comes to hold its state one way.
 * It holds objects by identity, like the rest of the app, and no string: the
 * strings are `core/shareLink.ts`'s.
 */
import { bandListOf, bandListUpTo, type BandList } from "./bands";
import type { ChartType } from "./chartType";
import { classifierOf, dynamicChartOf, firstScanOutputOf, scanOutputOf, type ChartAxes, type ModelDeclaration } from "./modelDeclaration";
import { page, type Page } from "./page";
import { DEFAULT_ATMOSPHERIC_PRESSURE, type Quantity } from "./quantities";
import { defaultSlot, type Slot } from "./slot";
import { noShownRanges, type ShownRanges } from "./charts/shownRanges";
import { unitSystem, type UnitSystem } from "./unitSystem";

/**
 * One model's chart settings: which chart is on screen and how it is set up,
 * the output Explore paints and every Band list applied (ADR-0002 decision 94,
 * rule 4).
 */
export interface ChartSettings {
  readonly type: ChartType;
  /** The dynamic chart's picked axes; `null` for a model that declares no dynamic chart. */
  readonly axes: ChartAxes | null;
  /**
   * The output Explore paints, one its scan lists (decision 94, rules 1 and
   * 5); `null` for a model that scans nothing. A session narrowed for a share
   * link on the Standard page (`narrowedToPage`) is the one exception, and it
   * is only written out.
   */
  readonly output: Quantity | null;
  /**
   * The Band list applied to each output that has had one, by output: an
   * output with no key paints its default ({@link defaultBandListOf}), and is
   * unset where it has no Classifier. Empty for a model that scans nothing,
   * and in a session narrowed for a share link on the Standard page.
   */
  readonly bandLists: ReadonlyMap<Quantity, BandList>;
  /**
   * The part of each axis range the chart shows (ADR-0002 decision 101),
   * typed in the Chart settings dialog or left by a zoom; none to begin with.
   */
  readonly shownRanges: ShownRanges;
}

/**
 * Everything a session holds that is not derived and not a question left
 * standing: never the page, which the address names, nor the computation.
 *
 * Every slot it holds is in slot 1's entry modes, humidity's included, as
 * every slot of a session is (ADR-0002 decision 51); a session built from one
 * that breaks this breaks the invariant `Session.entryModes` rests on.
 */
export interface WrittenSession {
  /** The model the slots were converted for. */
  readonly model: ModelDeclaration;
  readonly unitSystem: UnitSystem;
  /** In Pa (ADR-0002 decision 49). */
  readonly atmosphericPressure: number;
  readonly compare: boolean;
  /** Whether slots 2 and 3 are enabled; slot 1 always is. A slot enabled holds a slot. */
  readonly enabled: readonly [boolean, boolean];
  /** What each slot holds, in slot order: slots 2 and 3 `null` until first enabled (ADR-0002 decision 50). */
  readonly slots: readonly [Slot, Slot | null, Slot | null];
  /** The chart settings of every model the session has been on, and of no other. */
  readonly charts: ReadonlyMap<ModelDeclaration, ChartSettings>;
  /**
   * The Slot colour each position chose on the Standard page, in slot order,
   * `null` for its palette colour (ADR-0002 decision 101, rule 6). Held by
   * the session, not by a slot or a model, so a model switch keeps it.
   */
  readonly slotColors: SlotColors;
}

/** One chosen `#rrggbb` colour or `null` per position, in slot order. */
export type SlotColors = readonly [string | null, string | null, string | null];

/** No position has chosen a colour: what a session starts on. */
export const paletteSlotColors: SlotColors = [null, null, null];

/** A slot's place in the session, from 0: its label and hue follow it (ADR-0002 decision 50). */
export type SlotPosition = 0 | 1 | 2;

/** Every position, in slot order. */
export const slotPositions = [0, 1, 2] as const satisfies readonly SlotPosition[];

/**
 * The slots compared on `onPage`, in slot order: slot 1 always, and slots 2
 * and 3 while Compare is on and they are enabled, on the Standard page alone.
 * Compare is the Standard page's, and Explore compares slot 1 whatever
 * Compare holds (ADR-0002 decision 57). The session's computation and a
 * share link both read it (decision 63, rule 5).
 */
export function comparedPositionsOf(session: Pick<WrittenSession, "compare" | "enabled">, onPage: Page): SlotPosition[] {
  return slotPositions.filter(
    (position) => position === 0 || (onPage === page.standard && session.compare && session.enabled[position - 1]),
  );
}

/**
 * The chart settings `model` starts on, which its declaration gives: its
 * first chart, its declared axes, its scan's first output, no Band list
 * applied and no Shown range.
 */
export function defaultChartSettings(model: ModelDeclaration): ChartSettings {
  return {
    type: model.charts[0].type,
    axes: dynamicChartOf(model)?.axes ?? null,
    output: firstScanOutputOf(model),
    bandLists: new Map(),
    shownRanges: noShownRanges,
  };
}

/**
 * The Band list `output`, one `model`'s scan lists, paints while it is unset:
 * a copy of the classifier its classified output names, or one band up to its
 * default Edge where it names none (ADR-0002 decision 94, rule 2). An output
 * the scan does not list throws ({@link scanOutputOf}).
 */
export function defaultBandListOf(model: ModelDeclaration, output: Quantity): BandList {
  const declared = scanOutputOf(model, output);
  return declared.bands ? bandListOf(classifierOf(model.info, declared.bands)) : bandListUpTo(declared.defaultEdge);
}

/**
 * The written session `model` starts on, its defaults: slot 1 on
 * {@link defaultSlot} and no other slot, SI, default atmospheric pressure,
 * Compare off, the palette colour at every position, and the model's own
 * {@link defaultChartSettings}.
 */
export function defaultSession(model: ModelDeclaration): WrittenSession {
  return {
    model,
    unitSystem: unitSystem.si,
    atmosphericPressure: DEFAULT_ATMOSPHERIC_PRESSURE,
    compare: false,
    enabled: [false, false],
    slots: [defaultSlot(model), null, null],
    charts: new Map([[model, defaultChartSettings(model)]]),
    slotColors: paletteSlotColors,
  };
}
