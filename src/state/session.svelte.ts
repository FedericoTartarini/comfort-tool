import { SvelteMap } from "svelte/reactivity";
import type { BandList } from "$lib/core/bands";
import { shownRow, type Calculator, type CalculatorOutputs } from "$lib/core/calculators";
import type { ChartType } from "$lib/core/chartType";
import type { AirSpeedMode, ClothingMode, HumidityMode, TemperatureMode } from "$lib/core/entryModes";
import { scanOutputOf, type ChartAxes, type ModelDeclaration, type OptionSpec, type OptionValue, type Range } from "$lib/core/modelDeclaration";
import { page, type Address, type Page } from "$lib/core/page";
import {
  atmosphericPressureRow,
  atmosphericPressureVerdict,
  entryVerdict,
  nearestEnd,
  type OutOfRangeRow,
  type SlotOutOfRangeRow,
  type Verdict,
} from "$lib/core/applicability";
import { cutToBounds, rehearseSwitch, settledOutOfRangeRows } from "$lib/core/modelSwitch";
import type { Quantity } from "$lib/core/quantities";
import {
  defaultEntryModes,
  entryModesOf,
  withAirSpeedMode,
  withClothingMode,
  withEnteredValues,
  withHumidityMode,
  withOption,
  withSlotOffset,
  withTemperatureMode,
  type Slot,
  type ValueEntryModes,
} from "$lib/core/slot";
import type { AxisSweeps } from "$lib/core/charts/axisSweeps";
import {
  areSameShownRanges,
  chartAxes,
  movedInside,
  noShownRanges,
  shownRangeFor,
  zoomedRange,
  type ChartAxis,
  type PlotZoom,
  type ShownRanges,
} from "$lib/core/charts/shownRanges";
import { displayUnitFor } from "$lib/core/units";
import type { UnitSystem } from "$lib/core/unitSystem";
import {
  comparedPositionsOf,
  slotPositions,
  defaultBandListOf,
  defaultChartSettings,
  defaultSession,
  type ChartSettings,
  type SlotColors,
  type SlotPosition,
  type WrittenSession,
} from "$lib/core/writtenSession";
import { BandListDraft } from "./bandListDraft.svelte";
import { ChartSettingsDraft } from "./chartSettingsDraft.svelte";

export { slotPositions, type SlotPosition };

/**
 * One set of inputs (ADR §4.5). Canonical SI; the quantity the user entered is
 * the truth. `values` is the cross-model superset bag: it excludes `rh`
 * (held in `humidity`, absent until a declaration's default or the person
 * writes it), stores `operative_tmp` under operative mode and
 * `tdb` / `tr` under separate mode, and `vr` under relative air speed entry
 * and `v` under air speed entry, and `clo_dynamic` under dynamic clothing
 * entry and `clo` under clothing insulation entry. `options` is a superset bag in the same
 * way, keyed by the declaration's own option objects (ADR-0002 decision 36).
 *
 * Every write is a core function from a slot to a slot, whose answer the slot
 * lands; the two maps and the four entries are read-only outside the class. An
 * entry mode is the session's, so the slot has no entry-mode setter: the
 * session converts every slot through {@link InputSlot.replaceWith}
 * (ADR-0002 decision 51).
 */
export class InputSlot implements Slot {
  readonly #values = new SvelteMap<Quantity, number>();
  readonly #options = new SvelteMap<OptionSpec, OptionValue>();
  // `$state.raw`, not `$state`: a deep proxy would wrap the mode objects and
  // the Quantity they reference, and identity comparisons against
  // `humidityMode.relativeHumidity` / `io.quantities.rh` would fail. Replace,
  // don't mutate.
  #humidity = $state.raw<Slot["humidity"]>(undefined);
  #temperature = $state.raw<Slot["temperature"]>(defaultEntryModes.temperature);
  #airSpeed = $state.raw<Slot["airSpeed"]>(defaultEntryModes.airSpeed);
  #clothing = $state.raw<Slot["clothing"]>(defaultEntryModes.clothing);

  /** A slot holding what `slot` holds: the slot a model starts on, or a copy of another. */
  constructor(slot: Slot) {
    this.replaceWith(slot);
  }

  get values(): ReadonlyMap<Quantity, number> {
    return this.#values;
  }

  get options(): ReadonlyMap<OptionSpec, OptionValue> {
    return this.#options;
  }

  get humidity(): Slot["humidity"] {
    return this.#humidity;
  }

  get temperature(): Slot["temperature"] {
    return this.#temperature;
  }

  get airSpeed(): Slot["airSpeed"] {
    return this.#airSpeed;
  }

  get clothing(): Slot["clothing"] {
    return this.#clothing;
  }

  /** What it holds, as a plain slot no later write reaches. */
  toSlot(): Slot {
    return {
      values: new Map(this.#values),
      humidity: this.#humidity,
      temperature: this.#temperature,
      airSpeed: this.#airSpeed,
      clothing: this.#clothing,
      options: new Map(this.#options),
    };
  }

  /** Enter `value` for `quantity` where core puts it: a humidity quantity sets the humidity entry. */
  setEntered(quantity: Quantity, value: number): void {
    this.replaceWith(withEnteredValues(this, new Map([[quantity, value]])));
  }

  /** Turn a switch on or off, or pick a choice's value, as the option's control does. */
  setOption<Option extends OptionSpec>(option: Option, value: Option["default"]): void {
    this.replaceWith(withOption(this, option, value));
  }

  /**
   * Hold what `slot` holds: quantities and options it does not carry are
   * dropped, the rest are set, and the humidity, temperature, air-speed and
   * clothing entries are replaced. The two maps are mutated rather than swapped, because the input
   * panel and the derivations hold them and their reactivity is their own.
   * `slot` may be this `InputSlot` itself, when the core function it came from
   * found nothing to change; the loops then do nothing.
   *
   * Public, unlike the fields it writes: the session lands a rehearsed switch
   * through it, and what it lands is a whole slot core returned, so it is the
   * write path rather than a way round it.
   */
  replaceWith(slot: Slot): void {
    replaceEntries(this.#values, slot.values);
    replaceEntries(this.#options, slot.options);
    this.#humidity = slot.humidity;
    this.#temperature = slot.temperature;
    this.#airSpeed = slot.airSpeed;
    this.#clothing = slot.clothing;
  }
}

/** `target` holding exactly what `source` holds, mutated in place. */
function replaceEntries<K, V>(target: SvelteMap<K, V>, source: ReadonlyMap<K, V>): void {
  for (const key of [...target.keys()]) {
    if (!source.has(key)) {
      target.delete(key);
    }
  }
  for (const [key, value] of source) {
    target.set(key, value);
  }
}

/**
 * Which chart is on screen and how it is set up (ADR §4.5), and what Explore
 * paints on it: the output painted and each output's Band list (ADR-0002
 * decision 94, rule 4). The defaults come from the model's declaration
 * ({@link defaultChartSettings}).
 */
export class ChartState {
  // Chart types and quantities are compared by identity, so `$state.raw`.
  #type: ChartType;
  /** The dynamic chart's picked axes, its declared ones to begin with; `null` for a model that declares no dynamic chart. */
  axes: ChartAxes | null;
  /** Replaced whole, never mutated, so `$state.raw`. */
  #shownRanges: ShownRanges;
  readonly #model: ModelDeclaration;
  /**
   * Each output's default Band list, which an unset output paints and a
   * draft's Reset returns to, built at its first read and kept, so a default
   * painted keeps its identity. Plain: no reader is told of an entry added.
   */
  readonly #defaultBands = new Map<Quantity, BandList>();
  // Replaced whole, never mutated, so `$state.raw`.
  #output: Quantity | null;
  #bandLists: ReadonlyMap<Quantity, BandList>;

  /** `model`'s chart, set up as `settings` say. */
  constructor(model: ModelDeclaration, settings: ChartSettings) {
    this.#type = $state.raw(settings.type);
    this.axes = $state.raw(settings.axes);
    this.#shownRanges = $state.raw(settings.shownRanges);
    this.#model = model;
    this.#output = $state.raw(settings.output);
    this.#bandLists = $state.raw(settings.bandLists);
  }

  /** How it is set up, as plain chart settings. */
  toChartSettings(): ChartSettings {
    return { type: this.#type, axes: this.axes, output: this.#output, bandLists: this.#bandLists, shownRanges: this.#shownRanges };
  }

  /** The chart on screen, one its model declares. */
  get type(): ChartType {
    return this.#type;
  }

  /** Another chart on screen clears the Shown ranges, since another chart's axes are others (ADR-0002 decision 102, rule 4). */
  set type(type: ChartType) {
    if (type !== this.#type) {
      this.#type = type;
      this.#shownRanges = noShownRanges;
    }
  }

  /** The part of each axis range the chart shows (ADR-0002 decision 102); none to begin with. */
  get shownRanges(): ShownRanges {
    return this.#shownRanges;
  }

  /**
   * The Shown ranges set to `ranges`, as the Chart settings dialog's Apply
   * sets them: each axis's cut to its axis range in `sweeps`, and none where
   * it covers the whole axis range ({@link shownRangeFor}).
   */
  setShownRanges(ranges: ShownRanges, sweeps: AxisSweeps): void {
    this.#replaceShownRanges(
      Object.fromEntries(
        chartAxes.flatMap((axis) => {
          const range = ranges[axis];
          const shown = range && shownRangeFor(range, sweeps[axis].range);
          return shown ? [[axis, shown]] : [];
        }),
      ),
    );
  }

  /**
   * What a zoom, a pan or a double click on the plot left it showing
   * (ADR-0002 decision 102, rule 3): `zoom`'s window on each axis it names, in
   * the display units of `unitSystem`, rounded outward to the unit's step and
   * moved back inside the axis range in `sweeps` with its width kept, an axis
   * it does not name keeping its Shown range; `"reset"`, a double click or
   * Reset axes, clears every Shown range.
   */
  zoomTo(zoom: PlotZoom, sweeps: AxisSweeps, unitSystem: UnitSystem): void {
    if (zoom === "reset") {
      this.#replaceShownRanges(noShownRanges);
      return;
    }
    const ranges: { x?: Range; y?: Range } = { ...this.#shownRanges };
    for (const axis of chartAxes) {
      const window = zoom[axis];
      if (window) {
        ranges[axis] = movedInside(zoomedRange(window, displayUnitFor(sweeps[axis].quantity, unitSystem)), sweeps[axis].range);
      }
    }
    this.setShownRanges(ranges, sweeps);
  }

  /** The Shown ranges replaced by `shownRanges`; the same ranges keep their object, so a zoom that changes nothing rescans nothing. */
  #replaceShownRanges(shownRanges: ShownRanges): void {
    if (!areSameShownRanges(shownRanges, this.#shownRanges)) {
      this.#shownRanges = shownRanges;
    }
  }

  /**
   * The output Explore paints on its charts (ADR-0002 decision 94, rule 5):
   * the first the model's scan lists to begin with; none for a model that
   * scans nothing. Changed only by an applied draft ({@link draftBands}).
   */
  get output(): Quantity | null {
    return this.#output;
  }

  /**
   * The Band list of the output painted, which Explore paints and its Bands
   * dialog opens on (ADR-0002 decision 59): the one last applied to it, or,
   * while it is unset, its default ({@link defaultBandListOf}). A model that
   * scans nothing has none, and no draft.
   */
  get bands(): BandList | null {
    return this.#output && this.bandsOf(this.#output);
  }

  /**
   * Whether the output painted is unset ({@link isUnset}), which has the Bands
   * dialog open by itself on Explore (ADR-0002 decision 94, rule 6); never for
   * a model that scans nothing.
   */
  get bandsUnset(): boolean {
    return this.#output !== null && this.isUnset(this.#output);
  }

  /**
   * Whether `output`, one the model's scan lists, is unset: it has no
   * Classifier and no Apply has written its list. An output with a Classifier
   * paints the Classifier's list until then, and is never unset. An output
   * the scan does not list throws ({@link scanOutputOf}).
   */
  isUnset(output: Quantity): boolean {
    return scanOutputOf(this.#model, output).bands === undefined && !this.#bandLists.has(output);
  }

  /** The Band list `output`, one the model's scan lists, paints: the one last applied to it, or its default while it is unset. */
  bandsOf(output: Quantity): BandList {
    return this.#bandLists.get(output) ?? this.defaultBandsOf(output);
  }

  /** The Band list `output`, one the model's scan lists, starts on; another throws ({@link defaultBandListOf}). */
  defaultBandsOf(output: Quantity): BandList {
    let list = this.#defaultBands.get(output);
    if (!list) {
      list = defaultBandListOf(this.#model, output);
      this.#defaultBands.set(output, list);
    }
    return list;
  }

  /**
   * The dynamic chart's axes moved; nothing for a model without one, which has
   * none to move. An axis moved to another quantity drops its Shown range,
   * since a range of one quantity means nothing on another (ADR-0002 decision
   * 102, rule 4).
   */
  setAxes(axes: Partial<ChartAxes>): void {
    const current = this.axes;
    if (!current) {
      return;
    }
    const moved = chartAxes.filter((axis) => axes[axis] !== undefined && axes[axis] !== current[axis]);
    if (moved.length > 0) {
      this.#shownRanges = Object.fromEntries(Object.entries(this.#shownRanges).filter(([axis]) => !moved.includes(axis as ChartAxis)));
    }
    this.axes = { ...current, ...axes };
  }

  /**
   * A draft of the output painted and its Band list for the Bands dialog to
   * edit, which its Apply writes here: the output it holds becomes the one
   * painted, and its list that output's (ADR-0002 decision 84, rule 6;
   * decision 94, rule 5). None for a model that scans nothing.
   */
  draftBands(): BandListDraft | null {
    if (!this.#output) {
      return null;
    }
    return new BandListDraft(this.#output, this, (output, list) => {
      this.#output = output;
      this.#bandLists = new Map(this.#bandLists).set(output, list);
    });
  }
}

/** One slot that holds values, as a switch would leave it (ADR-0002 decision 52). */
export interface RehearsedSlot {
  readonly position: SlotPosition;
  /** What the slot would hold under the new model: `rehearseSwitch`'s slot. */
  readonly slot: Slot;
  /**
   * What the question lists of it and a yes cuts: the entered values the new
   * model does not accept, as `rehearseSwitch` reports them, compared or not
   * (ADR-0002 decision 84, rule 4).
   */
  readonly listedRows: readonly OutOfRangeRow[];
}

/**
 * A switch the person asked for that the session has a question about: the
 * model they asked for and every slot that holds values, rehearsed, in slot
 * order (ADR-0002 decisions 32 and 52). Nothing has changed while one of
 * these is held — it is the question, not a half-done switch.
 */
export interface PendingSwitch {
  readonly model: ModelDeclaration;
  readonly slots: readonly RehearsedSlot[];
}

/** A slot Compare enables and disables: every slot but slot 1, which cannot be disabled. */
export type OptionalSlotPosition = Exclude<SlotPosition, 0>;

/** What the session's three slots hold: slots 2 and 3 are `null` until first enabled. */
type HeldSlots = readonly [InputSlot, InputSlot | null, InputSlot | null];

/** Shared by Standard and Explore (ADR §4.5; ADR-0002 decision 57). */
export class Session {
  // All four hold objects compared by identity elsewhere, so `$state.raw`.
  /** The page the address names. Set with the model, by {@link setAddress}; no page component sets it. */
  page: Page;
  model: ModelDeclaration;
  unitSystem: UnitSystem;
  /** The chart settings of the current model. */
  chart: ChartState;
  /**
   * The air every slot describes, in Pa: one value for the session, held by
   * no slot and kept by a model switch (ADR-0002 decision 49).
   */
  atmosphericPressure: number;
  /** The switch waiting on an answer, or `null`. Held whole, so `$state.raw`. */
  pendingSwitch = $state.raw<PendingSwitch | null>(null);
  // Replaced whole, never mutated, so `$state.raw` like the other identities here.
  #slots: HeldSlots;
  #compare: boolean;
  /** Slot 1's `true` is the type's as well: it cannot be disabled. */
  #enabled: readonly [true, boolean, boolean];
  /** The Slot colour each position chose on the Standard page (ADR-0002 decision 102, rule 6). */
  #slotColors: SlotColors;
  /** {@link comparedPositionsOf} the session on its page. */
  readonly #comparedPositions = $derived.by((): readonly SlotPosition[] =>
    comparedPositionsOf({ compare: this.#compare, enabled: [this.#enabled[1], this.#enabled[2]] }, this.page),
  );
  // Each model remembers its own chart settings. A plain Map: only `chart` is
  // read reactively, and lazily filling a reactive map during a derivation
  // would be a write inside a read.
  readonly #chartByModel = new Map<ModelDeclaration, ChartState>();

  /**
   * A session holding what `from` holds, on the Standard page until an
   * address says otherwise (ADR-0002 decision 63). A model alone is its
   * {@link defaultSession}, so a session comes to hold its state one way;
   * nothing lays a written session over a session already built.
   */
  constructor(from: ModelDeclaration | WrittenSession) {
    const written = "slots" in from ? from : defaultSession(from);
    for (const [model, settings] of written.charts) {
      this.#chartByModel.set(model, new ChartState(model, settings));
    }
    const [first, second, third] = written.slots;
    this.page = $state.raw(page.standard);
    this.model = $state.raw(written.model);
    this.unitSystem = $state.raw(written.unitSystem);
    this.chart = $state.raw(this.#chartFor(written.model));
    this.atmosphericPressure = $state(written.atmosphericPressure);
    this.#slots = $state.raw([new InputSlot(first), second && new InputSlot(second), third && new InputSlot(third)]);
    this.#compare = $state(written.compare);
    this.#enabled = $state.raw([true, ...written.enabled]);
    this.#slotColors = $state.raw(written.slotColors);
  }

  /**
   * What the session holds, written out whole (ADR-0002 decision 63): every
   * slot, whether held or not, the flags, the chart settings of every model
   * it has been on, and the Slot colours. A plain value no later write reaches; read inside a
   * derivation or an effect, it is read again at every change.
   */
  toWrittenSession(): WrittenSession {
    const [first, second, third] = this.#slots;
    return {
      model: this.model,
      unitSystem: this.unitSystem,
      atmosphericPressure: this.atmosphericPressure,
      compare: this.#compare,
      enabled: [this.#enabled[1], this.#enabled[2]],
      slots: [first.toSlot(), second && second.toSlot(), third && third.toSlot()],
      charts: new Map([...this.#chartByModel].map(([model, chart]) => [model, chart.toChartSettings()])),
      slotColors: this.#slotColors,
    };
  }

  /**
   * What each slot holds, in slot order. Slot 1 always holds a slot; slots 2
   * and 3 hold nothing (`null`) until first enabled, and keep their own
   * values after that, enabled or not (ADR-0002 decision 50).
   */
  get slots(): HeldSlots {
    return this.#slots;
  }

  /** Whether Compare is on (ADR-0002 decision 50). */
  get compare(): boolean {
    return this.#compare;
  }

  /** The slots the computation is asked about, in slot order: slot 1 always. */
  get comparedPositions(): readonly SlotPosition[] {
    return this.#comparedPositions;
  }

  /**
   * Whether each compared slot's appearance carries its position's label: on
   * the Standard page while Compare is on, and nowhere else (ADR-0002
   * decision 50). Asked here alone; each slot's appearance is given from it
   * (`state/compute.svelte.ts`). A slot not shown has no appearance, so the
   * switch's dialog and the atmospheric pressure's toast name a slot by
   * position on their own rule (decision 84, rule 4).
   */
  get slotsNamed(): boolean {
    return this.page === page.standard && this.#compare;
  }

  /** The Slot colour each position chose, `null` for its palette colour, in slot order (ADR-0002 decision 102, rule 6). */
  get slotColors(): SlotColors {
    return this.#slotColors;
  }

  /**
   * The colour the slot at `position` is drawn in on the page the session is
   * on: its Slot colour on the Standard page, `null` for its palette colour
   * there and everywhere on Explore, whose Bands colour its chart (ADR-0002
   * decision 102, rule 6). Asked here alone; each slot's appearance is given
   * from it (`state/compute.svelte.ts`).
   */
  drawnSlotColor(position: SlotPosition): string | null {
    return this.page === page.standard ? this.#slotColors[position] : null;
  }

  /**
   * A draft of the chart's Shown ranges on `sweeps`, its axes, and of the
   * Slot colours, for the Chart settings dialog to edit (ADR-0002 decision
   * 102, rules 1 and 6): the colours of the compared slots on the Standard
   * page, and of none on Explore, whose Bands colour its chart. Its Apply
   * writes the ranges to the chart and the colours to the session.
   */
  draftChartSettings(sweeps: AxisSweeps): ChartSettingsDraft {
    const chart = this.chart;
    const positions = this.page === page.standard ? this.comparedPositions : [];
    return new ChartSettingsDraft(sweeps, chart.shownRanges, this.#slotColors, positions, (ranges, colors) => {
      chart.setShownRanges(ranges, sweeps);
      this.#slotColors = colors;
    });
  }

  /** Whether the slot at `position` is enabled; slot 1 always is. Compare decides whether it is compared. */
  isSlotEnabled(position: SlotPosition): boolean {
    return this.#enabled[position];
  }

  /**
   * Switch Compare on or off. The first switch-on — while no slot but slot 1
   * has ever held values — enables slot 2 as well; after that it changes none
   * of what the person chose, and switching off changes no slot.
   */
  setCompare(on: boolean): void {
    if (on && this.#slots[1] === null && this.#slots[2] === null) {
      this.setSlotEnabled(1, true);
    }
    this.#compare = on;
  }

  /**
   * Enable or disable the slot at `position`. A slot enabled for the first
   * time takes what slot 1 holds now, entry modes and options included, each
   * value moved by its Slot offset, one part of its axis range per position
   * past slot 1, and is cut to its bounds as an arrival is (ADR-0002 decision
   * 89's revision of rule 8). It raises no toast for the cut, as an entry
   * cut raises none. A slot enabled again holds what it held.
   */
  setSlotEnabled(position: OptionalSlotPosition, enabled: boolean): void {
    if (enabled && this.#slots[position] === null) {
      const copy = new InputSlot(this.#slots[0]);
      this.#replaceCut(copy, withSlotOffset(copy, this.model, position));
      const [first, second, third] = this.#slots;
      this.#slots = position === 1 ? [first, copy, third] : [first, second, copy];
    }
    const [first, second, third] = this.#enabled;
    this.#enabled = position === 1 ? [first, enabled, third] : [first, second, enabled];
  }

  /**
   * The session's entry mode of every entry group held among the values
   * (ADR-0002 decision 51): slot 1's, read apart from the slot.
   *
   * The session holds no entry mode of its own, so this and the four readers
   * below rest on an invariant: after every operation of the session, every
   * slot that holds values is in slot 1's entry modes, humidity's included.
   * It holds because a session is built from a written session that keeps it
   * (`WrittenSession`); the session changes a mode in every held slot at once
   * ({@link setTemperatureMode}, {@link setAirSpeedMode},
   * {@link setClothingMode}, {@link setHumidityMode}); a slot first
   * enabled takes slot 1's entry modes ({@link setSlotEnabled}), its Slot
   * offset moving values alone; a switch puts every held
   * slot through one rehearsal, which reads the slot's modes, the model and
   * the model left ({@link #rehearse}); and the input panel enters a value
   * only in a row of the modes the slot is in, where
   * {@link InputSlot.setEntered} of another humidity mode's quantity would
   * move that one slot's mode.
   *
   * It does not hold through a question left standing: a mode changed or a
   * slot first enabled while {@link pendingSwitch} is held is not in what
   * {@link acceptSwitch} lands. The dialog is modal, so no person does that.
   */
  get entryModes(): ValueEntryModes {
    return entryModesOf(this.#slots[0]);
  }

  /**
   * The session's temperature entry mode: slot 1's, which by the invariant
   * {@link entryModes} states is that of every slot that holds values.
   */
  get temperatureMode(): TemperatureMode {
    return this.#slots[0].temperature.mode;
  }

  /**
   * The session's air-speed entry mode: slot 1's, which by the invariant
   * {@link entryModes} states is that of every slot that holds values.
   */
  get airSpeedMode(): AirSpeedMode {
    return this.#slots[0].airSpeed.mode;
  }

  /**
   * The session's clothing entry mode: slot 1's, which by the invariant
   * {@link entryModes} states is that of every slot that holds values.
   */
  get clothingMode(): ClothingMode {
    return this.#slots[0].clothing.mode;
  }

  /**
   * The session's humidity entry mode: slot 1's, which by the invariant
   * {@link entryModes} states is that of every slot that holds values, or
   * none while slot 1, and so every slot, holds no humidity.
   */
  get humidityMode(): HumidityMode | undefined {
    return this.#slots[0].humidity?.mode;
  }

  /**
   * Change the temperature entry mode: every slot that holds values,
   * compared or not, is converted by `withTemperatureMode` at its own values,
   * weighed by the session's model, and cut to its bounds
   * ({@link #replaceCut}). A slot never enabled holds nothing and takes the mode
   * from slot 1 when it is first enabled.
   */
  setTemperatureMode(mode: TemperatureMode): void {
    for (const slot of this.#heldSlots()) {
      this.#replaceCut(slot, withTemperatureMode(slot, mode, this.model));
    }
  }

  /**
   * Change the air-speed entry mode: every slot that holds values is
   * converted by `withAirSpeedMode` at its own air speed and metabolic rate,
   * as {@link setTemperatureMode} converts and cuts.
   */
  setAirSpeedMode(mode: AirSpeedMode): void {
    for (const slot of this.#heldSlots()) {
      this.#replaceCut(slot, withAirSpeedMode(slot, mode, this.model));
    }
  }

  /**
   * Change the clothing entry mode: every slot that holds values is converted
   * by `withClothingMode` at its own values, by the rule of the session's
   * model's standard, as {@link setTemperatureMode} converts and cuts.
   */
  setClothingMode(mode: ClothingMode): void {
    for (const slot of this.#heldSlots()) {
      this.#replaceCut(slot, withClothingMode(slot, mode, this.model));
    }
  }

  /**
   * Change the humidity entry mode: every slot that holds values is converted
   * by `withHumidityMode` at its own dry-bulb temperature and the session's
   * atmospheric pressure, as {@link setTemperatureMode} converts and cuts.
   */
  setHumidityMode(mode: HumidityMode): void {
    for (const slot of this.#heldSlots()) {
      this.#replaceCut(slot, withHumidityMode(slot, mode, this.atmosphericPressure));
    }
  }

  /**
   * The verdict on entering `value` for `quantity` in the slot at `position`,
   * which must hold values, under the session's model and atmospheric
   * pressure (ADR-0002 decision 84, rule 2), writing nothing: what the box
   * asks of a draft.
   */
  judgeEntry(position: SlotPosition, quantity: Quantity, value: number): Verdict {
    return entryVerdict(this.#heldSlotAt(position), this.model, this.atmosphericPressure, quantity, value);
  }

  /**
   * Commit `value` for `quantity` in the slot at `position`: written as it
   * is, cut to its bound's end, or not written, as {@link judgeEntry} says,
   * which is returned for the page to tell the person. The session raises no
   * toast itself.
   */
  commitEntry(position: SlotPosition, quantity: Quantity, value: number): Verdict {
    const verdict = this.judgeEntry(position, quantity, value);
    if (verdict.kind !== "refused") {
      this.#heldSlotAt(position).setEntered(quantity, verdict.kind === "cut" ? verdict.value : value);
    }
    return verdict;
  }

  /**
   * An input calculator's Apply of `outputs` to the slot at `position`: the
   * row the dock shows for it, the output met with the row and cut to the
   * row's bound (`shownRow`), committed as a typed value is (ADR-0002
   * decision 84, rule 5). What the commit says is returned; the dialog
   * raises no toast, as its dock showed the cut before the person chose.
   */
  applyCalculator(position: SlotPosition, calculator: Calculator, outputs: CalculatorOutputs): Verdict {
    const row = shownRow(this.#heldSlotAt(position), calculator, outputs, this.model, this.atmosphericPressure);
    return this.commitEntry(position, row.quantity, row.after);
  }

  /**
   * The verdict on the atmospheric pressure `value`, against its kind's bound
   * and the humidity entry of every slot that holds values, compared or not
   * (ADR-0002 decision 84, rule 2), writing nothing.
   */
  judgeAtmosphericPressure(value: number): Verdict<SlotOutOfRangeRow> {
    const held = slotPositions.flatMap((position) => {
      const slot = this.#slots[position];
      return slot ? [{ position, slot }] : [];
    });
    return atmosphericPressureVerdict(held, this.model, value);
  }

  /** Commit the atmospheric pressure `value`, as {@link commitEntry} commits a slot's entry. */
  commitAtmosphericPressure(value: number): Verdict<SlotOutOfRangeRow> {
    const verdict = this.judgeAtmosphericPressure(value);
    if (verdict.kind !== "refused") {
      this.atmosphericPressure = verdict.kind === "cut" ? verdict.value : value;
    }
    return verdict;
  }

  /**
   * Set `model` without a question and without a cut (ADR-0002 decision 32):
   * every slot that holds values is converted and seeded, and lands with the
   * model in one step, so no derivation sees a slot and the model disagree.
   * The address's path, {@link setAddress}, sets the model so and then cuts.
   */
  setModel(model: ModelDeclaration): void {
    if (model === this.model) {
      return;
    }
    this.#land(model, this.#rehearse(model));
  }

  /**
   * Where the address points now — a typed URL, back and forward, a share
   * link, a restored tab — which has no previous page to stay on and so never
   * asks: its page and its model, the model set as {@link setModel} sets it.
   * Every slot, Compare and the chart settings are kept: they are the
   * session's, not a page's (ADR-0002 decision 57). An arrival answers
   * whatever was pending with a "No", as a landing does, even on the model
   * already current: the question was asked on a page the address has left.
   *
   * It then cuts the atmospheric pressure to its kind's bound, and every entry
   * of every slot that holds values, compared or not, to its bound at the
   * atmospheric pressure as cut, as a switch's "Yes" cuts (decision 84, rule
   * 4, as noted 2026-10-28).
   * It lists nothing and holds nothing pending, and answers whether it cut
   * anything, for the page to say so.
   */
  setAddress(address: Address): boolean {
    this.pendingSwitch = null;
    this.page = address.page;
    this.setModel(address.model);
    const outOfRangeRow = atmosphericPressureRow(this.atmosphericPressure);
    if (outOfRangeRow) {
      this.atmosphericPressure = nearestEnd(outOfRangeRow.value, outOfRangeRow.bound);
    }
    let cut = outOfRangeRow !== undefined;
    for (const slot of this.#heldSlots()) {
      cut = this.#replaceCut(slot, slot) || cut;
    }
    return cut;
  }

  /**
   * The app's own way of switching: the person asked for `model` from a page
   * they are already on, so the session may have a question about it
   * (ADR-0002 decisions 32 and 52). Requesting is therefore a different act
   * from setting — with every value `model` reads of every slot that holds
   * values, compared or not, acceptable to it the switch simply lands, and
   * otherwise nothing changes and one question about all of them is held until
   * {@link acceptSwitch} or {@link declineSwitch} answers it (decision 84,
   * rule 4).
   */
  requestModel(model: ModelDeclaration): void {
    // Every request supersedes the last one, so no question outlives the act
    // that asked it — asking for the model already current answers the
    // previous question with a "No" rather than leaving it standing.
    this.pendingSwitch = null;
    if (model === this.model) {
      return;
    }
    const slots = this.#rehearse(model);
    if (slots.every(({ listedRows }) => listedRows.length === 0)) {
      this.#land(model, slots);
      return;
    }
    this.pendingSwitch = { model, slots };
  }

  /** "Yes, cut and switch": every listed value moves to its nearest bound, and every slot lands with the model. */
  acceptSwitch(): void {
    const pending = this.pendingSwitch;
    if (!pending) {
      return;
    }
    this.#land(
      pending.model,
      pending.slots.map(({ position, slot, listedRows }) => ({ position, slot: cutToBounds(slot, listedRows) })),
    );
  }

  /** "No, stay here", and every other way of closing the dialog: the question goes and nothing else moves. */
  declineSwitch(): void {
    this.pendingSwitch = null;
  }

  /**
   * Every slot that holds values, as a switch to `model` would leave it, in
   * slot order. The rehearsal is a function of one slot, asked of each, and
   * every slot's rows are listed, a slot not compared among them: it changes
   * with the rest, and is listed so that none changes unseen (ADR-0002
   * decision 84, rule 4).
   */
  #rehearse(model: ModelDeclaration): RehearsedSlot[] {
    return slotPositions.flatMap((position) => {
      const held = this.#slots[position];
      if (!held) {
        return [];
      }
      const { slot, outOfRangeRows } = rehearseSwitch(held, this.model, model, this.atmosphericPressure);
      return [{ position, slot, listedRows: outOfRangeRows }];
    });
  }

  /**
   * The model and the slots it runs on, in one step, so the outputs
   * derivation never sees a slot and the model disagree. `slots` names every
   * slot that holds values; no slot returns to holding nothing, so each still
   * does. Any landing answers whatever was pending: a question rehearsed
   * against a slot that has since moved is stale, and an unanswered question
   * is a "No".
   */
  #land(model: ModelDeclaration, slots: readonly Pick<RehearsedSlot, "position" | "slot">[]): void {
    for (const { position, slot } of slots) {
      this.#slots[position]?.replaceWith(slot);
    }
    this.model = model;
    this.chart = this.#chartFor(model);
    this.pendingSwitch = null;
  }

  /**
   * Replace what `slot` holds with `held`, every entry out of range cut to
   * its bound at the session's model and atmospheric pressure, read at the
   * entries as cut (ADR-0002 decision 84, rules 4 and 5), and answer whether
   * it cut anything. An arrival lands so, and an entry-mode switch, as a
   * conversion can carry an entry past a bound the mode it left did not hold
   * it to, and a slot first enabled, as a Slot offset can.
   */
  #replaceCut(slot: InputSlot, held: Slot): boolean {
    const rows = settledOutOfRangeRows(held, this.model, this.atmosphericPressure);
    slot.replaceWith(rows.length > 0 ? cutToBounds(held, rows) : held);
    return rows.length > 0;
  }

  /** The slot at `position`, or a throw for a slot never enabled, which holds nothing to enter a value in. */
  #heldSlotAt(position: SlotPosition): InputSlot {
    const slot = this.#slots[position];
    if (!slot) {
      throw new Error(`The slot at position ${position} is entered in before it was ever enabled, and holds nothing`);
    }
    return slot;
  }

  /** Every slot that holds values, in slot order. */
  #heldSlots(): InputSlot[] {
    return this.#slots.filter((slot): slot is InputSlot => slot !== null);
  }

  #chartFor(model: ModelDeclaration): ChartState {
    let state = this.#chartByModel.get(model);
    if (!state) {
      state = new ChartState(model, defaultChartSettings(model));
      this.#chartByModel.set(model, state);
    }
    return state;
  }
}
