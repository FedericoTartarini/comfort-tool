import type { airSpeedMode, clothingMode, humidityMode, temperatureMode } from "$lib/core/entryModes";
import type { ComfortZone } from "$lib/core/modelDeclaration";
import { formatNumber } from "$lib/core/numberFormat";

type IdOf<Modes extends Record<string, { readonly id: string }>> = Modes[keyof Modes]["id"];

/** Every entry mode's id, as core's mode tables carry them, so a mode without a description is a type error. */
export type EntryModeId =
  | IdOf<typeof temperatureMode>
  | IdOf<typeof humidityMode>
  | IdOf<typeof airSpeedMode>
  | IdOf<typeof clothingMode>;

/** The repository's address, a placeholder target for the footer's links (the Phase 5c spec, Out of Scope). */
const REPOSITORY = "https://github.com/FedericoTartarini/comfort-tool";
const LIBRARY_NAME = "jsthermalcomfort";
const CHANGE = "Change";

/**
 * UI copy, English only in v1 (ADR §2). Quantity labels never appear here:
 * they come from `Quantity.label`. The one exception is `zoneLegend`'s |PMV|
 * (ADR-0002 decision 44).
 */
export const copy = {
  appTitle: "CBE Thermal Comfort Tool",
  // The page's header and footer (ADR-0002 decision 67, rules 6 and 7). The licence's
  // name and target, the Code link's target and the citation's text are placeholders
  // until the user decides them (the Phase 5c spec, Out of Scope).
  // The header's first control, which collapses the sidebar, is named for it (decision 87, rule 1).
  sidebar: "Sidebar",
  documentation: "Documentation",
  // The header's title on Documentation. The dot stays with the last word where the title wraps.
  documentationTitle: "CBE Thermal Comfort Tool ·\u00a0Documentation",
  // Documentation's topics (ADR-0003's note on topics): the sidebar's name, its two groups and its list of standards, and
  // the topics that no standard names. A written topic's Markdown file repeats its name as its title.
  topics: "Topics",
  usingTheTool: "Using the tool",
  models: "Models",
  standards: "Standards",
  topicLabels: {
    howItWorks: "How it works",
    standardPage: "Standard page",
    explorePage: "Explore page",
    calculatorsUnitsSharingAndExport: "Calculators, units, sharing and export",
    otherModels: "Other models",
  },
  // Documentation's search (ADR-0003's note on topics): the header's button, the dialog's title, and its box's hint.
  search: "Search",
  searchDocumentation: "Search Documentation",
  searchPlaceholder: "A word, a model, an input or an output…",
  searchEmpty: "Nothing found.",
  // The name of a topic's table of contents.
  onThisTopic: "On this topic",
  // Documentation's link to the page the session is on, in the header and on a phone in the sheet (ADR-0003 rule 1).
  toTheTool: "Go to the tool",
  // The link on a standard's topic to its publisher's page.
  officialPageOf: (standard: string) => `Official page of ${standard}`,
  // pythermalcomfort's models page, which a model's block of the model reference links to at the model's anchor
  // (ADR-0003 rule 3). Read 2026-12-16: it carries `id="pythermalcomfort.models.<name>.<name>"` for every registered model.
  pythermalcomfortModelsAddress: "https://pythermalcomfort.readthedocs.io/en/latest/documentation/models.html",
  // The number under the end of a range bar that its bound leaves open: the bar goes on past it.
  rangeOpenAbove: (end: string) => `${end}+`,
  rangeOpenBelow: (end: string) => `<${end}`,
  // Documentation's model reference (ADR-0003 rule 4): a block's links, its tables' captions and column headings, and
  // the key to its range bars. A bound is a limit on screen, the standards' word.
  inPythermalcomfort: (model: string) => `${model} in pythermalcomfort's documentation`,
  onPage: (model: string, page: string) => `${model} on the ${page} page`,
  referenceInput: "Input",
  referenceDefault: "Default",
  referenceBound: "Limit",
  referenceBoundSetBy: "Limit set by",
  referenceRange: "Range",
  referenceNoBound: "No limit",
  boundSetBy: { library: "Library", app: "App", none: "None" },
  referenceOptions: "Options",
  referenceOption: "Option",
  referenceOutputs: "Outputs",
  referenceOutput: "Output",
  referenceUnit: "Unit",
  referenceBands: "Bands",
  referenceKey: {
    library: "The library sets the limit",
    app: "The app applies the limit every value of that kind has",
    none: "No limit: a dashed bar spans the range the chart draws",
    default: "Default value",
    open: "A bar that fades has no limit on that side",
  },
  // The beta notice above the header, and its link to the feedback survey (ADR-0002 decision 97).
  betaNotice: "This is a beta version. Not all results may be accurate.",
  sendFeedback: "Send feedback",
  feedbackAddress: "https://sydney.au1.qualtrics.com/jfe/form/SV_1WZGK6DtM4G6sAu",
  // The words that end a link to another site, a screen reader's alone (ADR-0002 decision 89, rule 2).
  opensInNewTab: "(opens in a new tab)",
  libraryName: LIBRARY_NAME,
  licence: "Licence",
  licenceAddress: REPOSITORY,
  code: "Code",
  codeAddress: REPOSITORY,
  citation:
    "Please cite us if you use this software: Tartarini, F., Schiavon, S., Cheung, T., Hoyt, T., 2020. " +
    "CBE Thermal Comfort Tool: online tool for thermal comfort calculations and visualizations. SoftwareX 12, 100563.",
  citationAddress: "https://doi.org/10.1016/j.softx.2020.100563",
  // The marks on the header's and the footer's bands (ADR-0002 decision 99): the name is the mark's text
  // alternative. The two universities' stand in the header's link to the default model, so neither has an address;
  // each of the footer's is a link to its laboratory.
  sydneyName: "The University of Sydney",
  berkeleyName: "University of California, Berkeley",
  cbeName: "Center for the Built Environment",
  cbeAddress: "https://cbe.berkeley.edu/",
  ieqLabName: "IEQ+ Lab",
  ieqLabAddress:
    "https://www.sydney.edu.au/architecture/our-research/research-labs-and-facilities/indoor-environmental-quality-lab.html",
  // The sidebar's group labels after Standard, which is the Standard page's label (decision 73, rule 6): the session
  // controls' group reads "Settings", the users' word, not the project's (rule 6 as revised 2026-10-15).
  tools: "Tools",
  sessionControls: "Settings",
  inputs: "Inputs",
  results: "Results",
  model: "Model",
  units: "Units",
  // The Explore model select's heading over the models with no standard (ADR-0002 decision 74, rule 4).
  otherModels: "Other",
  // The entry groups' labels, each read into its menu button's accessible name (ADR-0002 decision 72, rule 1, as
  // decision 87 rule 7 revised it).
  temperatureGroup: "Temperature",
  humidityGroup: "Humidity",
  airSpeedGroup: "Air speed",
  clothingGroup: "Clothing",
  // An entry group's menu button: "Change" on every group, named "Change air speed" so the visible word is in the name
  // (WCAG 2.5.3).
  entryGroupButton: CHANGE,
  entryGroupButtonName: (groupLabel: string) => `${CHANGE} ${groupLabel.toLowerCase()}`,
  // An entry mode in its group's menu, by the quantities it enters: "Dry-bulb air temperature and mean radiant temperature".
  entryModeChoice: (labels: readonly string[]) =>
    labels.map((label, index) => (index === 0 ? label : label.charAt(0).toLowerCase() + label.slice(1))).join(" and "),
  // The line under an entry mode in its menu: what is held or what follows when another input changes, never
  // the mode's label again (decision 72, rule 3).
  entryModeDescriptions: {
    separate: "The operative temperature follows the air speed.",
    operative: "Held as the air speed changes; used as both the air and the mean radiant temperature.",
    "relative-humidity": "Held as the temperature or the atmospheric pressure changes; the humidity ratio follows.",
    "humidity-ratio": "Held as the temperature or the atmospheric pressure changes; the relative humidity follows.",
    "dew-point": "Held as the temperature changes; the relative humidity follows.",
    "wet-bulb": "Held as the temperature changes; the relative humidity follows.",
    "vapour-pressure": "Held as the temperature changes; the relative humidity follows.",
    "air-speed": "The relative air speed follows the metabolic rate.",
    "relative-air-speed": "Held as the metabolic rate changes.",
    "clothing-insulation": "The dynamic clothing insulation follows the metabolic rate, and under ISO 7730 the air speed.",
    "dynamic-clothing-insulation": "Held as the metabolic rate or the air speed changes.",
  } satisfies Record<EntryModeId, string>,
  // A row's menu button holds the row's presets alone (ADR-0002 decision 75, rule 6).
  presetTrigger: "Presets",
  // The input calculators' button at the input panel's foot, its second line the calculators' labels, and the dialog's
  // title (decision 75, rule 6 (a) and (b)).
  inputCalculators: "Input calculators",
  calculatorLabels: (labels: readonly string[]) => labels.join(" · "),
  calculatorApply: "Apply",
  // The footer's slot checkboxes while the slots are named (decision 75, rule 6 (c)).
  calculatorApplyTo: "Apply to",
  restoreDefaults: "Restore defaults",
  // Custom ensemble's tab label, the other calculators being named by their model infos, and Solar gain's postures in
  // the standard's words (ADR-0002 decision 75).
  customEnsemble: "Custom ensemble",
  postureSeated: "Seated",
  postureStanding: "Standing",
  postureSupine: "Supine",
  posture: "Posture",
  // The sports heat stress risk's choice of sport, each value labelled from its key in the library's `Sports`.
  sport: "Sport",
  // Humidex's `model` input, the formula it computes the humidex by.
  formula: "Formula",
  // PET's `sex` input, its values the library's `allowed` list.
  sex: "Sex",
  // The line each calculator's tab opens with, naming the standard's method, its citation last (decision 75,
  // rule 6 (b); the wording the user's, 2026-10-15).
  solarGainMethod: "The mean radiant temperature increase equivalent to the solar gain (ASHRAE 55 Normative Appendix C).",
  customEnsembleMethod:
    "The sum of the garments' insulation, plus a chair's for ensembles of 0.5 to 1.2 clo standing (ASHRAE 55 §5.2.2.2(c) and (d)).",
  cloToutMethod:
    "The clothing of the day predicted from the outdoor air temperature at 6 a.m. (ASHRAE 55 §5.2.2.2(f)).",
  // The dock's line for a slot: the row's value before and after Apply, and an after outside the row's bound
  // with that bound named as its limit, "44.98 (limit 10 – 40)" (decision 75, rule 6 (d); worded by the user,
  // 2026-10-15).
  calculatorChangeJoiner: " → ",
  calculatorCutTo: (after: string, bound: string) => `${after} (limit ${bound})`,
  // Custom ensemble's rows: the search box above them and its empty list; a row's list button, "Change" on Chairs
  // while a chair is worn; a worn garment's remove button; Clear at the title's right; and the sum.
  ensembleSearchPlaceholder: "Search garments…",
  ensembleEmpty: "No garment matches.",
  ensembleAdd: "Add",
  ensembleChange: "Change",
  ensembleRemove: (garment: string) => `Remove ${garment}`,
  ensembleClear: "Clear",
  ensembleInsulation: "Ensemble insulation",
  // A value list's search box and its words for no match: a row's Presets, and a choice in the Input panel whose list
  // is long (ADR-0002 decision 76, rule 1, as revised 2026-11-27).
  valueListSearchPlaceholder: "Search…",
  valueListEmpty: "No matches.",
  inputColumn: "Input",
  // The heading of the bounds a run broke, in a result row's icon name (ADR-0002 decision 85, rule 5) and in an Image's
  // Input summary (decision 84, rule 8), in decision 83's words: "limits", the standards' word for both kinds of bound.
  boundsBrokenHeading: "Calculated, but outside these limits:",
  // One broken applicability row: `bound` already carries its unit.
  boundSentence: (label: string, bound: string) => `${label} must be ${bound}`,
  // A bound with both ends, formatted: alone (a box's line, the switch dialog's Limits) and in a bound sentence, where
  // the dash between a negative minimum and the maximum read as a second minus (ADR-0002 decision 101, rule 1).
  boundRange: (min: string, max: string) => `${min} – ${max}`,
  boundBetween: (min: string, max: string) => `between ${min} and ${max}`,
  // The model-switch dialog (ADR §4.5, ADR-0002 decision 32). Its own column
  // headings: "Input" heads quantity labels here and slot labels in the result
  // table, so the two are not one string.
  switchCutTitle: "Values outside the new model's limits",
  switchCutIntro: (modelLabel: string) => `${modelLabel} does not accept every value you entered.`,
  switchCutQuestion: "Cut these values to their limits and switch?",
  switchCutAccept: "Yes, cut and switch",
  switchCutDecline: "No, stay here",
  switchCutInputColumn: "Input",
  switchCutCurrentColumn: "Current",
  switchCutAllowedColumn: "Limits",
  // Reset and its question (ADR-0002 decision 63, rules 7 and 8).
  reset: "Reset",
  resetQuestion: "This returns the page to what a new tab at this address shows: every input, the units, the atmospheric pressure, Compare, and the chart settings and Bands of every model. It cannot be undone.",
  resetAccept: "Yes, reset",
  resetDecline: "No, keep everything",
  // A share link's question in a tab that kept a session (ADR-0002 decision 63, rule 8).
  linkQuestionTitle: "Open the shared link?",
  linkQuestion: "This tab already holds a session. Opening the link replaces it, and that cannot be undone.",
  linkAccept: "Yes, open the link",
  linkDecline: "No, keep mine",
  // Share, and the toasts a link and Share raise (ADR-0002 decision 63, rules 6 and 7; rule 7's button as noted 2026-10-27).
  share: "Share",
  linkCopied: "Link copied",
  linkRefusedToast: "The shared link could not be read, so nothing was opened from it.",
  copyRefusedToast: "The link could not be copied.",
  // An arrival that cut values to their bounds (decision 84, rule 4, as noted 2026-10-28).
  valuesCutToast: "Some values were out of range and were cut to the nearest allowed value.",
  // A toast's close button (decision 84, rule 7).
  closeToast: "Close",
  // What a refused value's toast says (decision 84, rules 2 and 7): `subject` is the box's quantity, with its slot
  // under Compare; `value` carries its unit; each reason is a bound sentence, of what the value would break.
  refusedToast: (subject: string, value: string, reasons: readonly string[]) =>
    reasons.length === 1
      ? `${subject} was not changed to ${value}, which would put another value out of range. ${reasons[0]}. Change it first.`
      : `${subject} was not changed to ${value}, which would put other values out of range. ${reasons.join(". ")}. Change them first.`,
  // A run that broke a bound it did not break before (decision 84, rule 8): each reason is a bound sentence.
  boundsBrokenToast: (reasons: readonly string[]) => `Calculated, but outside ${reasons.length === 1 ? "a limit" : "limits"}. ${reasons.join(". ")}.`,
  // A failed run, one the library threw on (decision 90, rule 7, as noted 2026-12-14): the name of its result row's
  // icon, and its slot's toast.
  runFailed: "The model could not calculate a result from these inputs.",
  // An Image of the chart (ADR-0002 decision 64, rules 6 and 8).
  exportImage: "Export image",
  imageTitle: "Title",
  imageSize: "Size",
  imageFormat: "Format",
  imageDownload: "Download",
  imageFailedToast: "The image could not be made.",
  imageIncludesSummaryAndFooter: "Include input summary and footer",
  // Documentation's table of an Image's printed facts (ADR-0003's note on topics, rule 7): its caption and its rows'
  // names, `size` and `format` being the dialog's labels.
  imageReference: "Sizes, resolution and lettering",
  imageWidth: (size: string) => `Width, ${size}`,
  imageFormats: "Formats",
  imageResolution: (format: string) => `${format} resolution`,
  imageTitleLettering: "Lettering, title",
  imageOtherLettering: "Lettering, all other text",
  // A standard's label, `ASHRAE 55:2023`, as the sidebar, the Explore select's group heading and the Input summary
  // write it (decision 86, rule 2): the colon for every body.
  standardLabel: (bodyAndNumber: string, year: string) => `${bodyAndNumber}:${year}`,
  // The Input summary's lines (decision 64, rule 3): `label` is a quantity's with its unit, or an option's.
  summaryModel: (model: string, standard: string) => `${model} · ${standard}`,
  summaryValue: (label: string, value: string) => `${label}: ${value}`,
  // `output` is the cut quantity's label with its unit, `edges` the Edges in order.
  summaryEdges: (output: string, edges: string) => `Band edges, ${output}: ${edges}`,
  // The Image's footer, two lines (decision 64, rule 4): `day` as `2026-10-07`.
  footerTool: (name: string, version: string) => `${name} ${version}`,
  footerLibrary: (version: string, day: string) => `${LIBRARY_NAME} ${version} · ${day}`,
  notAvailable: "—",
  // A yes-or-no result cell (`acceptability_80`, `compliance`).
  yes: "Yes",
  no: "No",
  // The Band badge past a classifier's last category, the library's "none": "Outside IV" for ISO 7730.
  outsideCategory: (lastCategory: string) => `Outside ${lastCategory}`,
  slotLabel: (index: number) => `Input ${index + 1}`,
  // The chart marker's legend item while its slot has no label: the one slot of a page that compares nothing. Its
  // own string beside the two "Input" column headings, three places that say the word.
  unnamedMarker: "Input",
  // One slot's control or quantity while the slots are named: a control's accessible name in a row that stands over
  // several slots, on Compare, and a dock line's label or a refused value's subject.
  slotControl: (control: string, slotLabel: string) => `${control}, ${slotLabel}`,
  compare: "Compare",
  // A switch's state beside it, under Compare, where its label stands above the slot columns (ADR-0002 decision 76,
  // rule 2).
  on: "On",
  off: "Off",
  // A caption line about one row of the result table, while Compare is on.
  slotNote: (slotLabel: string, note: string) => `${slotLabel}: ${note}`,
  // A chart's legend item or readout line of one slot, while the slots are named.
  withSlotLabel: (label: string, text: string) => `${label} · ${text}`,
  chart: "Chart",
  // The chart type select's name, in the chart card's heading row with no visible label (ADR-0002 decision 87, rule 4,
  // as revised by decision 89, rule 6).
  chartType: "Chart type",
  xAxis: "X axis",
  yAxis: "Y axis",
  comfortZone: "Comfort zone",
  categoryZone: (category: string) => `Category ${category}`,
  zoneLegend: (zone: ComfortZone) =>
    `${zone.label} (|PMV| ${zone.inclusive ? "≤" : "<"} ${formatNumber(zone.limit)})`,
  // The line under the plot of a slot whose Comfort zones are all empty, whatever emptied them (ADR-0002 decision 83
  // rule 1, as noted 2026-10-22).
  noComfortZone: "No comfort zone at these inputs.",
  // The Chart settings dialog (ADR-0002 decision 102): each axis's Shown range on both pages, the Slot colours on
  // Standard alone.
  chartSettings: "Chart settings",
  // The modebar button that returns the chart to its whole axis ranges, Plotly's Autoscale renamed (rule 3).
  resetAxes: "Reset axes",
  chartSettingsDescription: "Show part of each axis, within the model's range. Zooming the chart sets the same range.",
  chartSettingsAxes: "Axes",
  chartSettingsColours: "Colours",
  chartSettingsFrom: "From",
  chartSettingsTo: "To",
  chartSettingsNotRising: "From must be below To.",
  chartSettingsResetColour: "Reset",
  chartSettingsReset: "Reset to defaults",
  chartSettingsApply: "Apply",
  // `axis` is the axis title with its unit, `end` From or To.
  chartSettingsEnd: (axis: string, end: string) => `${axis}, ${end}`,
  // `slot` is the slot's label, or `unnamedMarker` while the slots are not named.
  chartSettingsColour: (slot: string) => `${slot} colour`,
  chartSettingsResetColourOf: (slot: string) => `Reset ${slot} colour`,
  // The Bands table on Explore (ADR-0002 decision 59), in a dialog the chart's heading row opens (decision 73, rule 8).
  bands: "Bands",
  bandsReset: "Reset bands",
  bandsApply: "Apply",
  // The select of the output the dialog's Band list cuts, for a model whose scan lists more than one (ADR-0002
  // decision 94, rule 5).
  bandsOutput: "Output",
  // The dialog's description while the draft's output has no Classifier and no Apply has written its list (ADR-0002
  // decision 94, rule 6; decision 98, rule 5): `output` is the output's label.
  bandsUnset: (output: string) => `This model has no default bands for ${output}. Select an output and define your own.`,
  bandLabelColumn: "Label",
  bandColorColumn: "Colour",
  // `output` is the cut quantity's label with its unit.
  bandEdgeColumn: (output: string) => `Upper edge, ${output}`,
  bandNoColor: "No colour",
  bandAdd: "Add",
  bandRemove: "Remove",
  // Why an Edge typed out of order was not taken, in its cell until that Edge is next typed in (ADR-0002 decision 84,
  // rule 6): `edge` and its neighbours carry the unit; the first band has no Edge below, the last none above.
  bandEdgeRefused: (edge: string, below: string | undefined, above: string | undefined) =>
    below === undefined
      ? `Not taken: ${edge} is not below ${above}, the next edge.`
      : above === undefined
        ? `Not taken: ${edge} is not above ${below}, the edge before it.`
        : `Not taken: ${edge} is not between ${below} and ${above}, the edges beside it.`,
  // A band's legend item and hover line while its label is empty, as Add leaves it (ADR-0002 decision 59's note of
  // 2026-10-17); the Band list keeps the empty label.
  unlabelledBand: "Unlabelled band",
  // A control's name for assistive technology: a band is named by its place, since its label may be empty.
  bandControl: (control: string, index: number) => `${control}, band ${index + 1}`,
} as const;
