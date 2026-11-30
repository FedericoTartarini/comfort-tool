import type { ClassifierBins, ModelInfo, ModelOutputs, StandardId } from "jsthermalcomfort";
import type { Calculator } from "./calculators";
import { chartType } from "./chartType";
import { clothingCorrectionFor, type ClothingCorrection } from "./clothingCorrection";
import { temperatureMode } from "./entryModes";
import { quantities, quantityFor, type Quantity } from "./quantities";

/**
 * How a declaration reads the library's inputs, resolved from its slot: one
 * number per Quantity, under the quantity table's own key, so `inputs.tdb`
 * type-checks and `inputs.tbd` does not (ADR-0002 decision 34). Reading a
 * quantity the slot does not hold throws, naming it; there is no key that
 * answers `undefined`.
 */
export type LibraryInputs = { readonly [K in keyof typeof quantities]: number };

/**
 * An option: an input a model takes beside its quantities that is not a
 * number: a switch (yes or no, `airspeed_control`) or a choice among named
 * values (`posture`) (GLOSSARY.md **Option**). It has no unit, no bound and is
 * never on an axis. Declared in the model's own file and referred to by
 * identity, as a `Quantity` is (ADR-0002 decision 36). `key` is the library's
 * input and what the share link carries, `label` what the panel shows,
 * `default` what a slot starts from.
 */
export type OptionSpec = SwitchOption | ChoiceOption;

/** An option on or off: a switch on the panel (ADR-0002 decision 76, rule 1). */
export interface SwitchOption {
  readonly kind: "switch";
  readonly key: string;
  readonly label: string;
  readonly default: boolean;
}

/**
 * An option that takes one of the named values the model info's `allowed`
 * list gives its `key`, or, for an input the info gives no such list, the
 * keys of the library object it names in `values`; read by
 * {@link choiceValuesOf} and written nowhere in the app: a button on the
 * panel that opens the value list (ADR-0002 decision 76, rule 1, decision 93,
 * rule 10, and decision 94, rule 8). `Value` is the
 * library's union of those values, so the default declared in the model file,
 * and the value `run` reads, type-check against it.
 */
export interface ChoiceOption<Value extends string = string> {
  readonly kind: "choice";
  readonly key: string;
  readonly label: string;
  readonly default: Value;
  /**
   * The library object whose keys are the values: `sport`'s `Sports`. The
   * slot holds the key, and `run` hands the library the object's entry under
   * it. Absent for a choice the info's `allowed` list gives.
   */
  readonly values?: Readonly<Record<Value, unknown>>;
}

/** What a slot holds for an option: a switch's boolean or a choice's value. */
export type OptionValue = OptionSpec["default"];

/**
 * How a declaration reads its slot's options: the value for the option asked,
 * typed as the option's default is, so it lands in the library's inputs where
 * the compiler checks it (ADR-0002 decision 36).
 */
export type OptionsReader = <Option extends OptionSpec>(option: Option) => Option["default"];

/** A quantity a declaration lists, with the SI value a slot starts from. */
export interface DeclaredQuantity {
  readonly quantity: Quantity;
  readonly value: number;
  /**
   * The input calculators its row offers, in menu order, each writing this
   * quantity: the row is the target, so no field names it again (ADR-0002
   * decision 75 rule 2). Absent for a row that offers none.
   */
  readonly calculators?: readonly Calculator[];
}

/** An option a declaration lists: its switch or select stands at this place among the rows. */
export interface DeclaredOption {
  readonly option: OptionSpec;
}

/** One element of a declaration's panel list. */
export type DeclaredInput = DeclaredQuantity | DeclaredOption;

/** A closed interval, in SI. */
export interface Range {
  readonly min: number;
  readonly max: number;
}

/**
 * How far one quantity is drawn wherever it carries an axis, in SI.
 *
 * A viewport, not a gate: Applicability says which entered values the model
 * answers for, an axis range how much of a quantity a chart shows. A declared
 * range wins; {@link axisRangeFor} falls back to the applicability bound only
 * for a quantity declared without one (ADR-0002 decision 5).
 */
export interface AxisRange extends Range {
  readonly quantity: Quantity;
}

/** The two quantities a chart is drawn on, one per axis. */
export interface ChartAxes {
  readonly x: Quantity;
  readonly y: Quantity;
}

/**
 * One exact Comfort zone a model supplies instead of the scanned grid, as
 * the model's geometry gives it: its two limit lines, open, not a polygon
 * (ADR-0002 decision 62). The builder closes the region between them.
 */
export interface ZoneLimits {
  readonly label: string;
  /** The lower limit line, in SI along the chart's axes, in ascending x. */
  readonly lower: readonly { readonly x: number; readonly y: number }[];
  /**
   * The upper limit line, in SI along the chart's axes, from the lowest x to
   * the highest, not always ascending between: it may run back, and up an end
   * of the x range.
   */
  readonly upper: readonly { readonly x: number; readonly y: number }[];
}

/** What a `limits` source is given: the library's inputs resolved from the slot, in SI, read as `run` reads them, and the x axis range being drawn. */
export interface ZoneRequest {
  readonly inputs: LibraryInputs;
  readonly xRange: Range;
}

/**
 * One Comfort zone of the model: where |PMV| < `limit`, or |PMV| ≤ `limit`
 * when `inclusive`, as the library object it was read from says (a
 * classifier's `right`, the strict compliance interval). `label` names it in
 * the legend. Written through `core/comfortZones`, so a declaration copies no
 * limit.
 */
export interface ComfortZone {
  readonly label: string;
  readonly limit: number;
  readonly inclusive: boolean;
}

/**
 * One output a scan declares (ADR-0002 decision 94, rule 1), named for the
 * GLOSSARY.md term it holds or, for `bands`, the term it gives: the numeric
 * output and exactly one of the classified output that cuts it and a default
 * Edge, which the type holds.
 */
export type ScanOutput = ScanOutputWithClassifier | ScanOutputWithoutClassifier;

/** A {@link ScanOutput} with a Classifier. */
export interface ScanOutputWithClassifier {
  /**
   * The numeric output a scan keeps at each grid cell, so a boundary lands
   * where the value really crosses an Edge or a limit (ADR-0002 decisions 27
   * and 58). A classified output would be the wrong handle: a category per
   * cell says nothing about where inside the cell the crossing is.
   */
  readonly output: Quantity;
  /**
   * The classified output whose classifier cuts {@link output}: `tsv` for
   * `pmv`, `stress_category` for `hi`. The classifier is read off the model
   * info by {@link classifierOf}, which throws for an
   * output the info does not classify (ADR-0002 decision 90 rule 5), so a
   * declaration imports no classifier. The output's default Band list is a
   * copy of it (`core/bands.ts`), and the library's own `classifyFromBins`
   * against that list answers Explore's hover readout, so the app holds no
   * Edge, no label and no inclusivity rule of its own.
   */
  readonly bands: Quantity;
  readonly defaultEdge?: never;
}

/** A {@link ScanOutput} without a Classifier. */
export interface ScanOutputWithoutClassifier {
  /** As {@link ScanOutputWithClassifier.output}. */
  readonly output: Quantity;
  readonly bands?: never;
  /**
   * The Edge, in the output's SI unit, of the one band the output's Band list
   * starts on, painted below it and nothing above (ADR-0002 decision 94, rule
   * 2; `core/bands.ts`'s `bandListUpTo`). The model file chooses it and says
   * where it comes from, and a registry-wide test holds it inside the output's
   * range over the model's declared axes at its default Slot
   * (`core/modelDeclarationRun.test.ts`), so the band is on the chart.
   */
  readonly defaultEdge: number;
}

/**
 * What the model scans, declared once for every chart that scans it
 * (ADR-0002 decision 61): the outputs Explore may paint, at least one, and
 * the Comfort zones Standard draws (decision 58). Both the dynamic chart and
 * the psychrometric chart scan the one Explore paints; the first is the one a
 * model starts on, the one Standard scans, and the one the Comfort zones are
 * cut from (decision 94, rule 1).
 *
 * A scan whose first output has no Classifier declares no Comfort
 * zone, which the type holds, and so no psychrometric chart, which the
 * registry-wide test that holds zones under that chart holds
 * (`core/modelDeclaration.test.ts`).
 */
export type DeclaredScan =
  | {
      readonly outputs: readonly [ScanOutputWithClassifier, ...ScanOutput[]];
      /**
       * The Comfort zones Standard draws on the first output, nested, one per
       * limit: one for a standard with one interval, one per category for a
       * category standard. `core/comfortZones` builds |PMV| limits
       * ({@link ComfortZone}), so a model declaring them scans `pmv` first.
       * Absent for a model whose standard draws no limit on it. A model
       * declaring the psychrometric chart has them, which a registry-wide test
       * holds (`core/modelDeclaration.test.ts`).
       */
      readonly comfortZones?: readonly [ComfortZone, ...ComfortZone[]];
    }
  | {
      readonly outputs: readonly [ScanOutputWithoutClassifier, ...ScanOutput[]];
      readonly comfortZones?: never;
    };

/**
 * A chart a model offers (ADR §4.4): one member per chart type (ADR-0002
 * decision 62). The psychrometric chart's axes are fixed by the temperature
 * entry mode, the dynamic chart starts on axes the user may change, and the
 * adaptive chart is drawn from its model's geometry on axes it declares. What
 * a chart scans is the model's {@link DeclaredScan}, so no chart names an
 * output or its Bands (decision 61).
 *
 * The members' types are object identities, which discriminate nothing for
 * the compiler, and an object literal checked against a union has only the
 * keys no member knows reported as excess. So each member marks the others'
 * fields `never`: without that the compiler would take a psychrometric chart
 * with axes, or a dynamic chart with an invented `limits`.
 */
export type DeclaredChart =
  | {
      /**
       * What it paints on Standard is the model's scan's Comfort zones, so the
       * model must declare some (ADR-0002 decision 61); a registry-wide test
       * holds it (`core/modelDeclaration.test.ts`).
       */
      readonly type: typeof chartType.psychrometric;
      readonly axes?: never;
      readonly limits?: never;
    }
  | {
      readonly type: typeof chartType.dynamic;
      /** Default axes; the user may pick any entered quantity that has an axis range ({@link axisRangeFor}). */
      readonly axes: ChartAxes;
      readonly limits?: never;
    }
  | {
      readonly type: typeof chartType.adaptive;
      /**
       * The chart is drawn on these two quantities whatever the entry mode,
       * and the picker is not offered. An operative-temperature axis stays
       * operative under separate entry, marked at the library's
       * `operative_tmp` of the entered temperatures and air speed by its
       * model's standard's method (`slot.operativeTemperatureOf`).
       */
      readonly axes: ChartAxes;
      /**
       * Each exact Comfort zone's two limit lines, for a model whose geometry
       * is traced rather than scanned — Adaptive's acceptability zones. No
       * grid is run at all, because the lines are the answer rather than an
       * approximation of it (ADR §4.4). The zones are nested and returned
       * largest first, the order the chart draws them in.
       */
      readonly limits: (request: ZoneRequest) => readonly ZoneLimits[];
    };

/** The psychrometric member of {@link DeclaredChart}. */
export type DeclaredPsychrometricChart = Extract<DeclaredChart, { type: typeof chartType.psychrometric }>;
/** The dynamic member of {@link DeclaredChart}. */
export type DeclaredDynamicChart = Extract<DeclaredChart, { type: typeof chartType.dynamic }>;
/** The adaptive member of {@link DeclaredChart}. */
export type DeclaredAdaptiveChart = Extract<DeclaredChart, { type: typeof chartType.adaptive }>;

/** What every registered model declares, whatever it scans: {@link ModelDeclaration} adds the scan and the charts. */
interface CommonDeclaration {
  /**
   * The library's own `_INFO` object: name, label, standards, inputs,
   * outputs, derived quantities, applicability bounds and classifiers. Its
   * `name` is the library's function name and the model's one name (ADR-0002
   * decision 30): the share link will carry it as written, the route spells
   * it with hyphens, and the declaration's own file and constant spell it in
   * camelCase.
   * The pre-call gate reads its applicability bounds in
   * `core/applicability.ts` (ADR-0002 decision 4), and {@link axisRangeFor}
   * reads them for a quantity with no declared axis range (decision 5).
   */
  readonly info: ModelInfo;
  /**
   * Whether the model has a Time-series page (`core/page.ts`). No registered
   * model writes it; PHS will (ADR-0002 decision 57).
   */
  readonly timeSeries?: true;
  /**
   * The library's model function, called by the declaration itself with the
   * library's one inputs object, every quantity written by name (ADR-0002
   * decision 34):
   *
   * ```ts
   * run: (inputs) =>
   *   pmv_ppd_iso({ tdb: inputs.tdb, tr: inputs.tr, vr: inputs.vr, rh: inputs.rh, met: inputs.met, clo: inputs.clo, … })
   * ```
   *
   * The compiler checks every key against the library function's inputs
   * type: a misspelt key is an excess property, a forgotten quantity a
   * missing required one. What it cannot see is two quantities in each
   * other's place (`tdb: inputs.tr`), and a registry-wide test checks that
   * every quantity key the library receives carries that quantity's own
   * number.
   *
   * A model that lists options reads them through the second reader, each
   * written inline under its library key:
   * `airspeed_control: options(airSpeedControl)`. Never through a spread: a
   * spread into an object literal is exempt from the excess-property check,
   * so a misspelt optional key inside one compiles silently (verified
   * 2026-09-25 by a compiler probe), and the option-key test only proves the
   * key and the property agree. A model without options leaves the reader
   * unnamed (ADR-0002 decision 36).
   *
   * The contract: the model's own outputs, returned directly (ADR-0002
   * decision 3) and keyed by the same strings as its `_INFO`: a number for a
   * physical output, a band's label or a yes-or-no flag, or `null` where the
   * library returns no value. `ModelOutputs`, which every model's outputs extend, types
   * `warnings` and no output, so the app reads an output by key
   * (`core/modelRun.ts`'s `outputValue`) rather than transcribing a shape of its
   * own. The numbers are unrounded (ADR-0002 decision 18), with the library's
   * `round_output` written off in the call (decision 35). A registry-wide test
   * samples the table's first number column and fails when it was left on
   * (decision 38). Called by `state/compute` and by the chart spec builders.
   */
  readonly run: (inputs: LibraryInputs, options: OptionsReader) => ModelOutputs;
  /**
   * The panel's list, in panel order: each quantity with its SI default, and
   * each option where its control stands among the rows (ADR-0002 decision
   * 36 as revised 2026-10-12). Read through {@link declaredQuantitiesOf} and
   * {@link optionsOf}.
   */
  readonly inputs: readonly DeclaredInput[];
  /**
   * How far each quantity is drawn. One table per model rather than one per
   * chart: the deployed tool draws its psychrometric x axis and its field
   * charts' temperature axis over the same 10–40 °C, and nothing in v1 wants
   * two ranges for one quantity.
   */
  readonly axisRanges: readonly AxisRange[];
  /**
   * Result table columns, in order. Required (ADR §4.3). A classified output
   * is a column, and the classified outputs come first, in the model info's
   * order (ADR-0002 decision 85, rule 1).
   */
  readonly table: readonly Quantity[];
}

/**
 * One model's declaration. Charts are in offering order, the first the
 * default, and every model has at least one. A model with a
 * {@link DeclaredScan} may offer any chart; a model without one scans nothing,
 * so it offers only adaptive charts (ADR-0002 decisions 61 and 62).
 */
export type ModelDeclaration = CommonDeclaration &
  (
    | {
        readonly scan: DeclaredScan;
        readonly charts: readonly [DeclaredChart, ...DeclaredChart[]];
      }
    | {
        readonly scan?: never;
        readonly charts: readonly [DeclaredAdaptiveChart, ...DeclaredAdaptiveChart[]];
      }
  );

// The union is discriminated by an object identity, which TypeScript does not
// narrow on `===` the way it narrows a literal, so each lookup carries its own
// predicate. Comparing `type.id` strings instead would be the string-keyed
// closed set ADR §4.0 rules out. `find` on {@link ModelDeclaration}'s two
// tuple types drops the predicate's overload, so it is called on the charts
// widened to one array type.

export function psychrometricChartOf(model: ModelDeclaration): DeclaredPsychrometricChart | undefined {
  const charts: readonly DeclaredChart[] = model.charts;
  return charts.find((chart): chart is DeclaredPsychrometricChart => chart.type === chartType.psychrometric);
}

export function dynamicChartOf(model: ModelDeclaration): DeclaredDynamicChart | undefined {
  const charts: readonly DeclaredChart[] = model.charts;
  return charts.find((chart): chart is DeclaredDynamicChart => chart.type === chartType.dynamic);
}

export function adaptiveChartOf(model: ModelDeclaration): DeclaredAdaptiveChart | undefined {
  const charts: readonly DeclaredChart[] = model.charts;
  return charts.find((chart): chart is DeclaredAdaptiveChart => chart.type === chartType.adaptive);
}

/**
 * The declared axis range of `quantity`, else the applicability bound of its
 * numeric input in `info.inputs` when it has both a `min` and a `max`, else
 * `undefined` when `quantity` may not carry an axis at all (ADR-0002
 * decision 5).
 */
export function axisRangeFor(model: ModelDeclaration, quantity: Quantity): Range | undefined {
  const declared = model.axisRanges.find((range) => range.quantity === quantity);
  if (declared) {
    return { min: declared.min, max: declared.max };
  }
  const input = model.info.inputs[quantity.key];
  const bound = input?.kind === "numeric" ? input.applicability : undefined;
  if (bound?.min !== undefined && bound.max !== undefined) {
    return { min: bound.min, max: bound.max };
  }
  return undefined;
}

/** The same, for an axis the chart is already drawing: a missing range is a declaration bug. */
export function requireAxisRange(model: ModelDeclaration, quantity: Quantity): Range {
  const range = axisRangeFor(model, quantity);
  if (!range) {
    throw new Error(`${model.info.label} declares no axis range for ${quantity.label}, so it cannot carry an axis`);
  }
  return range;
}

/**
 * The classifier `info` puts on its output `output`, the library's own object
 * (ADR-0002 decision 90 rule 5): what a scan's Bands start as, and what the
 * band palette is keyed by. The model info types every classifier as
 * optional; a declaration or a row of the palette table naming an output the
 * info does not classify is a bug, so this throws, naming the model and the
 * output, rather than leave a `!` at each reader.
 */
export function classifierOf(info: ModelInfo, output: Quantity): ClassifierBins {
  const classifier = info.outputs[output.key]?.classifier;
  if (!classifier) {
    throw new Error(`${info.label} gives its output ${output.label} no classifier`);
  }
  return classifier;
}

/**
 * The entry `model`'s scan lists for `output`: a reader naming an output the
 * scan does not list, or a model that scans nothing, is a bug, so this throws,
 * naming the model and the output.
 */
export function scanOutputOf(model: ModelDeclaration, output: Quantity): ScanOutput {
  const outputs: readonly ScanOutput[] = model.scan?.outputs ?? [];
  const declared = outputs.find((scanned) => scanned.output === output);
  if (!declared) {
    throw new Error(`${model.info.label} lists no scan output ${output.label}`);
  }
  return declared;
}

/** The outputs `model`'s scan lists, in its order; none for a model that scans nothing. */
export function scanOutputsOf(model: ModelDeclaration): readonly Quantity[] {
  return (model.scan?.outputs ?? []).map(({ output }) => output);
}

/** The first output `model`'s scan lists, which the Standard page paints; `null` for a model that scans nothing. */
export function firstScanOutputOf(model: ModelDeclaration): Quantity | null {
  return model.scan?.outputs[0].output ?? null;
}

/** What `model` scans, for a scanned chart already being drawn: a model without a scan is a declaration bug. */
export function requireScan(model: ModelDeclaration): DeclaredScan {
  if (!model.scan) {
    throw new Error(`${model.info.label} declares no scan, so it has no scanned chart`);
  }
  return model.scan;
}

/** The quantities `model` lists, each with its SI default, in panel order. */
export function declaredQuantitiesOf(model: ModelDeclaration): DeclaredQuantity[] {
  return model.inputs.filter((input): input is DeclaredQuantity => !("option" in input));
}

/**
 * The options `model` lists, in panel order; empty for a model with none. A
 * slot holds each one's value beside the quantities' (ADR-0002 decision 36).
 */
export function optionsOf(model: ModelDeclaration): OptionSpec[] {
  return model.inputs.flatMap((input) => ("option" in input ? [input.option] : []));
}

/**
 * The values `option` may take: the `allowed` list `model`'s info gives its
 * key, in the library's order, else the keys of the library object it names,
 * in the object's order (ADR-0002 decision 93, rule 10, and decision 94, rule
 * 8). A choice with neither is a declaration bug, so this throws, naming the
 * model and the option.
 */
export function choiceValuesOf(model: ModelDeclaration, option: ChoiceOption): readonly string[] {
  const input = model.info.inputs[option.key];
  if (input?.kind === "choice") {
    return input.allowed;
  }
  if (option.values) {
    return Object.keys(option.values);
  }
  throw new Error(`${model.info.label} gives its input ${option.label} no choice`);
}

/**
 * The text a choice shows for `value`, one of `option`'s values: a library
 * object's key read as words, its underscores spaces and its first letter
 * alone capital (`AUSTRALIAN_FOOTBALL` reads "Australian football"), so the
 * app holds no list of names; a value of the info's `allowed` list as the
 * library spells it (ADR-0002 decision 94, rule 8).
 */
export function choiceLabelOf(option: ChoiceOption, value: string): string {
  if (!option.values) {
    return value;
  }
  const words = value.toLowerCase().split("_").join(" ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/**
 * Entry groups are read from `inputs`, not declared (ADR §4.2, 2026-09-08):
 * a model has the humidity group when it takes `rh`, and the temperature
 * group when it takes every quantity the separate entry mode shows; a model
 * with only some of them has none.
 */
export function hasHumidityGroup(model: ModelDeclaration): boolean {
  return declaredQuantitiesOf(model).some((input) => input.quantity === quantities.rh);
}

export function hasTemperatureGroup(model: ModelDeclaration): boolean {
  const entered = declaredQuantitiesOf(model).map((input) => input.quantity);
  return temperatureMode.separate.panel.every((quantity) => entered.includes(quantity));
}

/**
 * Whether the model has the air-speed entry group: it takes `vr`, which the
 * person enters or the app derives as `v_relative(v, met)` from the entered
 * `v` (ADR-0002 decision 54), and `met`, which that derivation reads. Read
 * from whether `info.inputs` names both, each key reconciled through
 * `quantityFor` (decision 48). A model that takes `vr` and no `met`, the
 * sports heat stress risk, has no group: its `vr` is entered as it is.
 */
export function hasAirSpeedGroup(model: ModelDeclaration): boolean {
  const taken = Object.keys(model.info.inputs).map(quantityFor);
  return taken.includes(quantities.vr) && taken.includes(quantities.met);
}

/**
 * The rule by which `model` is given the dynamic clothing insulation: its
 * standard's row in `core/clothingCorrection.ts`, when its info names `clo`.
 * `undefined` for a model that takes no clothing, and for one whose standard
 * corrects none, which is given the clothing insulation as entered (ADR-0002
 * decision 54).
 */
export function clothingCorrectionOf(model: ModelDeclaration): ClothingCorrection | undefined {
  const takesClothing = Object.keys(model.info.inputs).some((key) => quantityFor(key) === quantities.clo);
  return takesClothing ? clothingCorrectionFor(standardOf(model)) : undefined;
}

/**
 * The model's standard: the first its info lists, the library's default
 * edition for its function, which `run` leaves the library to pick (ADR-0002
 * decision 86, rule 3). `undefined` for a model whose info lists none, such as
 * Heat Index, which has no Standard page.
 */
export function standardOf(model: ModelDeclaration): StandardId | undefined {
  return model.info.standards[0];
}

/** Whether the model has the clothing entry group: it takes the clothing, and its standard corrects it. */
export function hasClothingGroup(model: ModelDeclaration): boolean {
  return clothingCorrectionOf(model) !== undefined;
}
