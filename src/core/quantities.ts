/**
 * Every physical quantity the app shows, in one table (ADR-0002 decision 2).
 *
 * The library publishes no such table, so the app owns this one. `key` is the
 * library's name for the quantity, the `ModelInfo` key wherever a model info
 * names it. Outside tests, this table is the one place a quantity's key is
 * written as a string, besides the share link that will carry it; every other
 * module holds the row itself, compared by identity, never the key.
 *
 * `kindBounds`, beside the kinds, holds the bound a kind is defined over,
 * whatever the model; the pre-call gate reads it (ADR-0002 decision 46).
 * `DEFAULT_ATMOSPHERIC_PRESSURE` is `p_atm`'s value until the user enters
 * another, written once here (ADR-0002 decision 49).
 *
 * Node strips this file's types natively (`erasableSyntaxOnly`), so
 * `eslint.config.js` imports it directly, without a build step, for the key
 * list of the lint rule that bans a quantity's key as a string literal.
 */
import type { Bound } from "jsthermalcomfort";

/**
 * The kind of value a quantity holds, which picks its units and its kind
 * bound. The last two are the library's `OutputField.kind` words: `label`, an
 * output whose value is a band's label (`tsv`'s "Neutral"), and `flag`, a
 * yes-or-no output.
 */
export type QuantityKind =
  | "temperature"
  | "temperatureDifference"
  | "airSpeed"
  | "percentage"
  | "metabolicRate"
  | "clothingInsulation"
  | "thermalSensation"
  | "pressure"
  | "atmosphericPressure"
  | "humidityRatio"
  | "angle"
  | "irradiance"
  | "fraction"
  | "duration"
  | "mass"
  | "evaporativeLoad"
  | "riskLevel"
  | "airPermeability"
  | "temperatureGradient"
  | "durationInHours"
  | "coefficient"
  | "index"
  | "label"
  | "flag";

/**
 * The bound a kind's values are defined over, whatever the model: a
 * percentage is 0 to 100. The library publishes no applicability on relative
 * humidity, so the pre-call gate reads this bound beside the model's own row
 * (ADR-0002 decision 46). A kind with no entry here has no bound of its own.
 */
export const kindBounds: Readonly<Partial<Record<QuantityKind, Bound>>> = {
  percentage: { min: 0, max: 100 },
  // No speed is below 0, and the switch back to air speed entry can give one
  // (ADR-0002 decision 54). A PMV model holds an entered `v` to its `vr` row
  // (decision 93, rule 1); this bound is the only one an entered `v` has under
  // a model whose info gives `v` no row. The clothing insulation's kind has no
  // bound (decision 93, rule 1).
  airSpeed: { min: 0 },
  // Neither the library nor pythermalcomfort bounds `p_atm`; this is the
  // deployed tool's bound, one for every model (ADR-0002 decision 49).
  atmosphericPressure: { min: 30000, max: 110000 },
  // A part of a whole, 0 to 1 by definition: `SOLAR_GAIN_INFO` bounds no
  // transmittance or view fraction, and bounds the absorptivity inside it.
  fraction: { min: 0, max: 1 },
};

/**
 * The atmospheric pressure a session holds until the user enters another, in
 * Pa, the value the library defaults `p_atm` to. The library exports no
 * constant for it (ADR-0002 decision 49).
 */
export const DEFAULT_ATMOSPHERIC_PRESSURE = 101325;

export interface Quantity {
  /**
   * The name this quantity has in a model's `ModelInfo`, e.g. `"tdb"`, or,
   * for one no model info names, in the library's functions that take it,
   * e.g. `"hr"`, `hr_to_rh`'s.
   */
  readonly key: string;
  readonly kind: QuantityKind;
  /** Its text on screen, e.g. `"Dry-bulb air temperature"`. */
  readonly label: string;
  /**
   * Its Wikipedia article, the link an input's name is (ADR-0003 rule 5).
   * Absent where no article fits; each one here was read before it was
   * written, and none is guessed.
   */
  readonly wikipediaAddress?: string;
  /**
   * A yes-or-no quantity whose Yes is the unfavourable answer, written in red
   * and its No in green (ADR-0002 decision 104, rule 8): a heat strain.
   */
  readonly unfavourableYes?: true;
}

export const quantities = {
  tdb: {
    key: "tdb",
    kind: "temperature",
    label: "Dry-bulb air temperature",
    wikipediaAddress: "https://en.wikipedia.org/wiki/Dry-bulb_temperature",
  },
  tr: {
    key: "tr",
    kind: "temperature",
    label: "Mean radiant temperature",
    wikipediaAddress: "https://en.wikipedia.org/wiki/Mean_radiant_temperature",
  },
  operative_tmp: {
    key: "operative_tmp",
    kind: "temperature",
    label: "Operative temperature",
    wikipediaAddress: "https://en.wikipedia.org/wiki/Operative_temperature",
  },
  v: {
    key: "v",
    kind: "airSpeed",
    label: "Air speed",
    wikipediaAddress: "https://en.wikipedia.org/wiki/Thermal_comfort#Air_speed",
  },
  vr: { key: "vr", kind: "airSpeed", label: "Relative air speed" },
  rh: {
    key: "rh",
    kind: "percentage",
    label: "Relative humidity",
    wikipediaAddress: "https://en.wikipedia.org/wiki/Humidity",
  },
  hr: {
    key: "hr",
    kind: "humidityRatio",
    label: "Humidity ratio",
    wikipediaAddress: "https://en.wikipedia.org/wiki/Psychrometrics#Terminology",
  },
  dew_point_tmp: {
    key: "dew_point_tmp",
    kind: "temperature",
    label: "Dew-point temperature",
    wikipediaAddress: "https://en.wikipedia.org/wiki/Dew_point",
  },
  wet_bulb_tmp: { key: "wet_bulb_tmp", kind: "temperature", label: "Wet-bulb temperature" },
  // ISO 7730's `derived` key, and the one vapour-pressure quantity: the
  // entered vapour pressure is `rh / 100 × p_sat(tdb)`, the same quantity as
  // the derived one (ADR-0002 decision 16).
  pa: { key: "pa", kind: "pressure", label: "Water vapour partial pressure" },
  // The session's atmospheric pressure, not a slot's: no entry mode names it
  // (ADR-0002 decision 49). Six of the library's model infos name it, none a
  // registered model's.
  p_atm: { key: "p_atm", kind: "atmosphericPressure", label: "Atmospheric pressure" },
  met: {
    key: "met",
    kind: "metabolicRate",
    label: "Metabolic rate",
    wikipediaAddress: "https://en.wikipedia.org/wiki/Thermal_comfort#Metabolic_rate",
  },
  clo: {
    key: "clo",
    kind: "clothingInsulation",
    label: "Clothing insulation",
    wikipediaAddress: "https://en.wikipedia.org/wiki/Clothing_insulation",
  },
  // The clothing insulation corrected for the occupant's activity, which a
  // person enters under dynamic clothing entry (ADR-0002 decision 54). The
  // app's: a model info names `clo` alone, the key the entered clothing
  // insulation keeps, as every declaration's inputs and the presets name it.
  clo_dynamic: { key: "clo_dynamic", kind: "clothingInsulation", label: "Dynamic clothing insulation" },
  wme: { key: "wme", kind: "metabolicRate", label: "External work" },
  pmv: { key: "pmv", kind: "thermalSensation", label: "PMV" },
  ppd: { key: "ppd", kind: "percentage", label: "PPD" },
  tsv: { key: "tsv", kind: "label", label: "Thermal sensation" },
  category: { key: "category", kind: "label", label: "Category" },
  hi: { key: "hi", kind: "temperature", label: "Heat index" },
  utci: { key: "utci", kind: "temperature", label: "UTCI" },
  // UTCI's `derived` key: the library bounds `tr` by its difference from `tdb`.
  "tr - tdb": { key: "tr - tdb", kind: "temperatureDifference", label: "Mean radiant minus dry-bulb air temperature" },
  // UTCI's other `derived` key, the vapour pressure it bounds in kPa: a row of
  // its own, so its Violation prints the library's kPa unconverted (ADR-0002
  // decision 93 rule 11).
  "pa (kPa)": { key: "pa (kPa)", kind: "pressure", label: "Water vapour partial pressure" },
  stress_category: { key: "stress_category", kind: "label", label: "Thermal stress category" },
  // DISCOMFORT_INDEX_INFO's two outputs: the index, an effective temperature
  // in °C, and the condition its Classifier's six bands put it in.
  di: { key: "di", kind: "temperature", label: "Discomfort Index" },
  discomfort_condition: { key: "discomfort_condition", kind: "label", label: "Discomfort condition" },
  // HUMIDEX_INFO's two outputs: the humidex, in °C, and the discomfort its
  // Classifier's six bands put it in.
  humidex: { key: "humidex", kind: "temperature", label: "Humidex" },
  discomfort: { key: "discomfort", kind: "label", label: "Discomfort" },
  // PHS_INFO's outputs the Result table shows: the three maximum allowable
  // exposure times of ISO 7933, in the library's minutes, the rectal
  // temperature at the end of the exposure, and the sweat the whole person
  // loses over it, in the library's grams.
  d_lim_t_re: { key: "d_lim_t_re", kind: "duration", label: "Exposure limit for rectal temperature" },
  d_lim_loss_50: { key: "d_lim_loss_50", kind: "duration", label: "Exposure limit for water loss, 50% of population" },
  d_lim_loss_95: { key: "d_lim_loss_95", kind: "duration", label: "Exposure limit for water loss, 95% of population" },
  t_re: { key: "t_re", kind: "temperature", label: "Rectal temperature" },
  // PHS_INFO's core and skin temperatures at the end of the exposure: outputs
  // its scan lists for Explore to paint, with no row in its Result table.
  t_cr: { key: "t_cr", kind: "temperature", label: "Core temperature" },
  t_sk: { key: "t_sk", kind: "temperature", label: "Skin temperature" },
  sweat_loss_g: { key: "sweat_loss_g", kind: "mass", label: "Sweat loss" },
  // PHS_INFO's outputs neither the Result table nor a scan shows, which
  // Documentation lists. The labels are the words of the library's docstring.
  t_cr_eq: { key: "t_cr_eq", kind: "temperature", label: "Core temperature as a function of the metabolic rate" },
  t_sk_t_cr_wg: { key: "t_sk_t_cr_wg", kind: "fraction", label: "Fraction of the body mass at the skin temperature" },
  sweat_rate_watt: { key: "sweat_rate_watt", kind: "irradiance", label: "Evaporative heat flux due to sweating" },
  evap_load_wm2_min: { key: "evap_load_wm2_min", kind: "evaporativeLoad", label: "Accumulated evaporative load" },
  // PHS_INFO's derived vapour pressure, bounded in kPa: a row of its own, as
  // UTCI's "pa (kPa)" is, so its Violation prints the library's kPa
  // unconverted (ADR-0002 decision 93 rule 11). PHS's derived `met`, in W/m²,
  // is the metabolic rate's row and prints the same way.
  p_a: { key: "p_a", kind: "pressure", label: "Water vapour partial pressure" },
  // SPORTS_HEAT_STRESS_RISK_INFO's outputs: the risk level, 1.0 to 4.9 with
  // no unit, the three dry-bulb temperatures at which the risk turns medium,
  // high and extreme, and the recommendation its classifier cuts the level
  // into. The labels follow the library's docstring.
  risk_level_interpolated: { key: "risk_level_interpolated", kind: "riskLevel", label: "Risk level" },
  t_medium: { key: "t_medium", kind: "temperature", label: "Threshold temperature for medium risk" },
  t_high: { key: "t_high", kind: "temperature", label: "Threshold temperature for high risk" },
  t_extreme: { key: "t_extreme", kind: "temperature", label: "Threshold temperature for extreme risk" },
  recommendation: { key: "recommendation", kind: "label", label: "Recommendation" },
  t_running_mean: {
    key: "t_running_mean",
    kind: "temperature",
    label: "Prevailing mean outdoor temperature",
    wikipediaAddress: "https://en.wikipedia.org/wiki/Thermal_comfort#Adaptive_comfort_model",
  },
  tmp_cmf: { key: "tmp_cmf", kind: "temperature", label: "Comfort temperature" },
  tmp_cmf_80_low: { key: "tmp_cmf_80_low", kind: "temperature", label: "80% lower limit" },
  tmp_cmf_80_up: { key: "tmp_cmf_80_up", kind: "temperature", label: "80% upper limit" },
  tmp_cmf_90_low: { key: "tmp_cmf_90_low", kind: "temperature", label: "90% lower limit" },
  tmp_cmf_90_up: { key: "tmp_cmf_90_up", kind: "temperature", label: "90% upper limit" },
  acceptability_80: { key: "acceptability_80", kind: "flag", label: "80% acceptability" },
  acceptability_90: { key: "acceptability_90", kind: "flag", label: "90% acceptability" },
  // EN 16798-1:2019's categories, as the standard and `adaptive_en` name them.
  tmp_cmf_cat_i_low: { key: "tmp_cmf_cat_i_low", kind: "temperature", label: "Category I lower limit" },
  tmp_cmf_cat_i_up: { key: "tmp_cmf_cat_i_up", kind: "temperature", label: "Category I upper limit" },
  tmp_cmf_cat_ii_low: { key: "tmp_cmf_cat_ii_low", kind: "temperature", label: "Category II lower limit" },
  tmp_cmf_cat_ii_up: { key: "tmp_cmf_cat_ii_up", kind: "temperature", label: "Category II upper limit" },
  tmp_cmf_cat_iii_low: { key: "tmp_cmf_cat_iii_low", kind: "temperature", label: "Category III lower limit" },
  tmp_cmf_cat_iii_up: { key: "tmp_cmf_cat_iii_up", kind: "temperature", label: "Category III upper limit" },
  acceptability_cat_i: { key: "acceptability_cat_i", kind: "flag", label: "Category I acceptability" },
  acceptability_cat_ii: { key: "acceptability_cat_ii", kind: "flag", label: "Category II acceptability" },
  acceptability_cat_iii: { key: "acceptability_cat_iii", kind: "flag", label: "Category III acceptability" },
  compliance: { key: "compliance", kind: "flag", label: "Compliance" },
  // The input calculators' quantities, named by `CLO_TOUT_INFO` and
  // `SOLAR_GAIN_INFO` (ADR-0002 decision 75). The labels are the deployed
  // tool's words less their bounds and symbols, SHARP kept as the standard's
  // acronym (decision 75's note of 2026-10-15).
  tout: { key: "tout", kind: "temperature", label: "Outdoor air temperature at 6 a.m." },
  sol_altitude: { key: "sol_altitude", kind: "angle", label: "Solar altitude above horizon" },
  sharp: { key: "sharp", kind: "angle", label: "Solar horizontal angle relative to front of person (SHARP)" },
  sol_radiation_dir: { key: "sol_radiation_dir", kind: "irradiance", label: "Direct beam (normal) solar radiation" },
  sol_transmittance: { key: "sol_transmittance", kind: "fraction", label: "Total solar transmittance" },
  f_svv: { key: "f_svv", kind: "fraction", label: "Sky vault view fraction" },
  f_bes: { key: "f_bes", kind: "fraction", label: "Fraction of body exposed to sun" },
  asw: { key: "asw", kind: "fraction", label: "Average shortwave absorptivity" },
  erf: { key: "erf", kind: "irradiance", label: "ERF" },
  delta_mrt: { key: "delta_mrt", kind: "temperatureDifference", label: "Mean radiant temperature delta" },
  // ANKLE_DRAFT_INFO's: the air speed at the ankles, and the PPD and acceptability it gives.
  v_ankle: { key: "v_ankle", kind: "airSpeed", label: "Air speed at 0.1 m above the floor" },
  ppd_ad: { key: "ppd_ad", kind: "percentage", label: "PPD with ankle draft" },
  acceptability: { key: "acceptability", kind: "flag", label: "Acceptability" },
  // VERTICAL_TMP_GRAD_PPD_INFO's: the gradient between the feet and the head, and the PPD it gives; its
  // acceptability is ankle draft's row.
  vertical_tmp_grad: { key: "vertical_tmp_grad", kind: "temperatureGradient", label: "Vertical temperature gradient" },
  ppd_vg: { key: "ppd_vg", kind: "percentage", label: "PPD with vertical temperature gradient" },
  // COOLING_EFFECT_INFO's output, a difference of two temperatures.
  ce: { key: "ce", kind: "temperatureDifference", label: "Cooling effect" },
  // PMV_A_INFO's adaptive coefficient and the PMV it adjusts.
  a_coefficient: { key: "a_coefficient", kind: "coefficient", label: "Adaptive coefficient" },
  a_pmv: { key: "a_pmv", kind: "thermalSensation", label: "Adaptive PMV" },
  // PMV_E_INFO's expectancy factor and the PMV it adjusts.
  e_coefficient: { key: "e_coefficient", kind: "coefficient", label: "Expectancy factor" },
  e_pmv: { key: "e_pmv", kind: "thermalSensation", label: "Adjusted PMV with expectancy factor" },
  // WBGT_INFO's: the natural wet-bulb and the globe temperatures it takes, and the index.
  twb: { key: "twb", kind: "temperature", label: "Natural wet-bulb temperature" },
  tg: { key: "tg", kind: "temperature", label: "Globe temperature" },
  wbgt: { key: "wbgt", kind: "temperature", label: "Wet Bulb Globe Temperature" },
  // IREQ_INFO's: the clothing's air permeability and the walking speed it takes, the required and intrinsic clothing
  // insulations, and the duration limited exposures in hours.
  p: { key: "p", kind: "airPermeability", label: "Air permeability of clothing" },
  walk_sp: { key: "walk_sp", kind: "airSpeed", label: "Walking speed" },
  ireq_min: { key: "ireq_min", kind: "clothingInsulation", label: "Minimal required clothing insulation" },
  ireq_neutral: { key: "ireq_neutral", kind: "clothingInsulation", label: "Neutral required clothing insulation" },
  icl_min: { key: "icl_min", kind: "clothingInsulation", label: "Minimal intrinsic clothing insulation" },
  icl_neutral: { key: "icl_neutral", kind: "clothingInsulation", label: "Neutral intrinsic clothing insulation" },
  dle_min: { key: "dle_min", kind: "durationInHours", label: "Duration limited exposure for the minimal criterion" },
  dle_neutral: { key: "dle_neutral", kind: "durationInHours", label: "Duration limited exposure for the neutral criterion" },
  // AT_INFO's output.
  at: { key: "at", kind: "temperature", label: "Apparent temperature" },
  // ESI_INFO's: the global solar radiation it takes, and the index, which the library gives no unit.
  sol_radiation_global: { key: "sol_radiation_global", kind: "irradiance", label: "Global solar radiation" },
  esi: { key: "esi", kind: "index", label: "Environmental Stress Index" },
  // NET_INFO's output.
  net: { key: "net", kind: "temperature", label: "Normal Effective Temperature" },
  // THI_INFO's output, which the library gives no unit.
  thi: { key: "thi", kind: "index", label: "Temperature-Humidity Index" },
  // WCI_INFO's output, a heat loss in W/m².
  wci: { key: "wci", kind: "irradiance", label: "Wind Chill Index" },
  // WIND_CHILL_TEMPERATURE_INFO's output.
  wct: { key: "wct", kind: "temperature", label: "Wind Chill Temperature" },
  // PMV_ATHB_INFO's output.
  athb_pmv: { key: "athb_pmv", kind: "thermalSensation", label: "Adaptive thermal heat balance PMV" },
  // PET_STEADY_INFO's output.
  pet: { key: "pet", kind: "temperature", label: "Physiological Equivalent Temperature" },
  // SET_TMP_INFO's output, which TWO_NODES_GAGGE_INFO names too.
  set: { key: "set", kind: "temperature", label: "Standard Effective Temperature" },
  // TWO_NODES_GAGGE_INFO's outputs its table shows besides SET; USE_FANS_HEATWAVES_INFO names the core and skin
  // temperatures too. The discomfort is a vote with no unit, as PMV is.
  et: { key: "et", kind: "temperature", label: "New Effective Temperature" },
  t_core: { key: "t_core", kind: "temperature", label: "Core temperature" },
  t_skin: { key: "t_skin", kind: "temperature", label: "Skin temperature" },
  disc: { key: "disc", kind: "thermalSensation", label: "Thermal discomfort" },
  // USE_FANS_HEATWAVES_INFO's yes-or-no outputs: whether heat strain is predicted, and whether skin blood flow, skin
  // wettedness or sweating reaches its maximum.
  heat_strain: { key: "heat_strain", kind: "flag", label: "Heat strain", unfavourableYes: true },
  heat_strain_blood_flow: { key: "heat_strain_blood_flow", kind: "flag", label: "Heat strain: skin blood flow", unfavourableYes: true },
  heat_strain_w: { key: "heat_strain_w", kind: "flag", label: "Heat strain: skin wettedness", unfavourableYes: true },
  heat_strain_sweating: { key: "heat_strain_sweating", kind: "flag", label: "Heat strain: sweating", unfavourableYes: true },
} as const satisfies Record<string, Quantity>;

const byKey: Readonly<Record<string, Quantity>> = quantities;

/**
 * The table's row for a key the library hands over: a model's `_INFO` keys its
 * rows, and a run's outputs their `warnings`, by plain string, so a caller
 * reconciling either with this table looks the key up here and goes back to
 * comparing by identity. `undefined` for a key the table has no row for.
 */
export function quantityFor(key: string): Quantity | undefined {
  return byKey[key];
}
