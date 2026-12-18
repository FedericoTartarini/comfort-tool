/**
 * A scan under a held humidity entry, and the dynamic chart drawn of it
 * (ADR-0002 decision 61's note of 2026-12-18; GLOSSARY.md, **Above
 * saturation**): a dynamic chart that sweeps a temperature and no humidity
 * holds the slot's humidity entry, and a cell where that entry is above
 * saturation is a point with no number. Each expected boundary is the
 * library's own: the dew point and the wet-bulb temperature `psy_ta_rh` gives.
 */
import { hr_to_rh, psy_ta_rh } from "jsthermalcomfort";
import { describe, expect, it } from "vitest";
import { enteredSlotFor } from "$lib/core/declarationTestSlots";
import { humidityMode, temperatureMode, type HumidityMode } from "$lib/core/entryModes";
import {
  firstScanOutputOf,
  hasHumidityGroup,
  hasTemperatureGroup,
  type ChartAxes,
  type LibraryInputs,
  type ModelDeclaration,
} from "$lib/core/modelDeclaration";
import { outputNumber, runOn } from "$lib/core/modelRun";
import { defaultRounding } from "$lib/core/numberFormat";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities, type Quantity } from "$lib/core/quantities";
import {
  defaultSlot,
  dryBulbTemperatureOf,
  entryModesOf,
  isHumidityQuantity,
  relativeHumidityOf,
  withEnteredValues,
  withHumidityMode,
  withTemperatureMode,
  type Slot,
} from "$lib/core/slot";
import { displayUnitFor } from "$lib/core/units";
import { unitSystem } from "$lib/core/unitSystem";
import { defaultBandListOf } from "$lib/core/writtenSession";
import { registeredModels } from "$lib/models";
import { pmvPpdAshrae } from "$lib/models/pmvPpdAshrae";
import { pmvPpdIso } from "$lib/models/pmvPpdIso";
import { utci } from "$lib/models/utci";
import { copy } from "$lib/text/copy";
import { hoverGridOf, zoneFillsOf, zoneLinesOf } from "./chartTestPaths";
import { chartRequestFor, chartRequestForSlots } from "./chartTestRequests";
import { dynamicAxisQuantities, dynamicScanFrameFor, dynamicSpec } from "./dynamicChart";
import { psychrometricScanFrameFor } from "./psychrometricChart";
import { BISECTIONS, GRID, scannedField } from "./scan";
import { noShownRanges, type ShownRanges } from "./shownRanges";
import { samples } from "./specParts";

const q = quantities;

/** PMV (ISO 7730)'s default air, by the library: what a held entry below holds, and its dew point. */
const defaults = defaultSlot(pmvPpdIso);
const air = psy_ta_rh(dryBulbTemperatureOf(defaults), relativeHumidityOf(defaults, DEFAULT_ATMOSPHERIC_PRESSURE), DEFAULT_ATMOSPHERIC_PRESSURE);

/** One step of the number formatter in the SI display unit of `quantity`, in SI: the difference a row shows. */
function shownStepOf(quantity: Quantity): number {
  const unit = displayUnitFor(quantity, unitSystem.si);
  return unit.toSi(10 ** -defaultRounding.decimals) - unit.toSi(0);
}

/** The entries that fix the air's moisture, each holding the default air's. */
const heldMoisture = [
  { mode: humidityMode.humidityRatio, value: air.hr },
  { mode: humidityMode.dewPoint, value: air.dew_point_tmp },
  { mode: humidityMode.vapourPressure, value: air.p_vap },
];

/** `slot` with its humidity entered as `value` in `mode`. */
function holding(slot: Slot, mode: HumidityMode, value: number): Slot {
  return { ...slot, humidity: { mode, value } };
}

/** The first output `model`'s scan lists. */
function scannedOutputOf(model: ModelDeclaration): Quantity {
  const output = firstScanOutputOf(model);
  if (!output) {
    throw new Error(`${model.info.label} scans an output`);
  }
  return output;
}

/** `slot` scanned in `model`'s dynamic chart on `axes`, with the frame and its samples in SI. */
function scanOf(model: ModelDeclaration, slot: Slot, axes: ChartAxes, shown: ShownRanges = noShownRanges) {
  const frame = dynamicScanFrameFor(model, scannedOutputOf(model), axes, entryModesOf(slot), DEFAULT_ATMOSPHERIC_PRESSURE, shown);
  return { field: scannedField(frame, slot), frame, x: samples(frame.x.range, GRID), y: samples(frame.y.range, GRID) };
}

describe("a scan under a held humidity entry", () => {
  it.each(heldMoisture)(
    "gives a cell colder than a $mode.id entry's dew point no number, no region and no Violation, and a warmer one its run's number",
    ({ mode, value }) => {
      const slot = holding(defaults, mode, value);
      const { field, frame, x, y } = scanOf(pmvPpdIso, slot, { x: q.tdb, y: q.tr });
      const step = x[1] - x[0];
      const everyNumber = field.regionWithin(() => true);

      const colder = x.flatMap((tdb, i) => (tdb < air.dew_point_tmp - step ? [i] : []));
      const warmer = x.flatMap((tdb, i) => (tdb > air.dew_point_tmp + step ? [i] : []));
      expect(colder.length).toBeGreaterThan(0);
      expect(warmer.length).toBeGreaterThan(0);
      y.forEach((tr, j) => {
        for (const i of colder) {
          expect(field.values[j][i], `${x[i]} °C`).toBeNaN();
          expect(field.violations[j][i], `${x[i]} °C`).toEqual([]);
          expect(everyNumber.inside[j][i], `${x[i]} °C`).toBe(false);
          expect(field.zones.some((zone) => zone.inside[j][i]), `${x[i]} °C`).toBe(false);
        }
        for (const i of warmer) {
          const cell = withEnteredValues(slot, new Map<Quantity, number>([[q.tdb, x[i]], [q.tr, tr]]));
          const run = outputNumber(runOn(cell, pmvPpdIso, DEFAULT_ATMOSPHERIC_PRESSURE), frame.output);
          expect(run, `${x[i]} °C`).toBeTypeOf("number");
          expect(Number.isFinite(run), `${x[i]} °C`).toBe(true);
          expect(field.values[j][i], `${x[i]} °C`).toBe(run);
        }
      });
    },
  );

  it("gives a cell no number under wet-bulb entry where its dry-bulb temperature is below the held wet-bulb temperature", () => {
    const slot = holding(defaults, humidityMode.wetBulb, air.wet_bulb_tmp);
    const { field, x } = scanOf(pmvPpdIso, slot, { x: q.tdb, y: q.v });
    const step = x[1] - x[0];

    const below = x.flatMap((tdb, i) => (tdb < air.wet_bulb_tmp - step ? [i] : []));
    const above = x.flatMap((tdb, i) => (tdb > air.wet_bulb_tmp + step ? [i] : []));
    expect(below.length).toBeGreaterThan(0);
    for (const row of field.values) {
      expect(below.every((i) => Number.isNaN(row[i]))).toBe(true);
      expect(above.every((i) => Number.isFinite(row[i]))).toBe(true);
    }
  });

  it("judges the cell at the operative temperature the chart sweeps under operative entry", () => {
    const operative = withTemperatureMode(defaults, temperatureMode.operative, pmvPpdIso);
    const slot = holding(operative, humidityMode.dewPoint, air.dew_point_tmp);
    const { field, frame, x } = scanOf(pmvPpdIso, slot, { x: q.tdb, y: q.v });
    const step = x[1] - x[0];

    expect(frame.x.quantity).toBe(q.operative_tmp);
    for (const row of field.values) {
      x.forEach((temperature, i) => {
        if (Math.abs(temperature - air.dew_point_tmp) > step) {
          expect(Number.isFinite(row[i]), `${temperature} °C`).toBe(temperature > air.dew_point_tmp);
        }
      });
    }
  });

  it("keeps the number of a cell whose entry is at its bound's end, shown as the end", () => {
    // 3.17 kPa reads as the vapour pressure's end at 25 °C, "3.17 kPa", and converts to 100.02 %; 25 °C is a sample of 20 to 30 °C.
    const slot = holding(defaults, humidityMode.vapourPressure, 3170);
    const { field, x } = scanOf(pmvPpdIso, slot, { x: q.tdb, y: q.v }, { x: { min: 20, max: 30 } });
    const atTheEnd = x.findIndex((tdb) => Math.abs(tdb - 25) < 1e-9);

    expect(atTheEnd).toBeGreaterThan(0);
    expect(humidityMode.vapourPressure.toRelativeHumidity(3170, x[atTheEnd], DEFAULT_ATMOSPHERIC_PRESSURE)).toBeGreaterThan(100);
    for (const row of field.values) {
      expect(Number.isFinite(row[atTheEnd])).toBe(true);
      expect(row[atTheEnd - 1]).toBeNaN();
    }
  });

  it("bisects a region's boundary across the dew point onto it", () => {
    const slot = holding(defaults, humidityMode.dewPoint, air.dew_point_tmp);
    const { field, x } = scanOf(pmvPpdIso, slot, { x: q.tdb, y: q.v });
    const step = x[1] - x[0];
    const everyNumber = field.regionWithin(() => true);
    const lastColder = x.findIndex((tdb) => tdb + step > air.dew_point_tmp);

    everyNumber.inside.forEach((row, j) => {
      expect(row[lastColder]).toBe(false);
      expect(row[lastColder + 1]).toBe(true);
      const crossing = everyNumber.across[j][lastColder];
      expect(crossing).toBeDefined();
      // Placed by `BISECTIONS` halvings of a cell, and judged as a row shows the entry and its end.
      const boundary = x[lastColder] + (crossing ?? Number.NaN) * step;
      expect(Math.abs(boundary - air.dew_point_tmp)).toBeLessThan(step / 2 ** BISECTIONS + shownStepOf(q.dew_point_tmp));
    });
  });

  it.each([...heldMoisture, { mode: humidityMode.wetBulb, value: air.wet_bulb_tmp }])(
    "never runs the model with a relative humidity above 100 under $mode.id entry, at a cell or where a boundary asks between cells",
    ({ mode, value }) => {
      const given: { rh: number; tdb: number }[] = [];
      const counting = {
        ...pmvPpdIso,
        run: (inputs: LibraryInputs) => {
          given.push({ rh: inputs.rh, tdb: inputs.tdb });
          return pmvPpdIso.run(inputs);
        },
      } satisfies ModelDeclaration;
      // The scan runs the grid and its Comfort zones' boundaries; a region asked for afterwards runs its own.
      const { field } = scanOf(counting, holding(defaults, mode, value), { x: q.tdb, y: q.tr });
      field.regionWithin(() => true);

      expect(given.length).toBeGreaterThan(0);
      expect(Math.max(...given.map(({ rh }) => rh))).toBeLessThanOrEqual(100);
      // The library answers 100 for a wet bulb above the dry bulb, so each run's entry is held against saturated air's too.
      const saturated = saturatedBy.get(mode)!;
      for (const { tdb } of given) {
        expect(value, `${tdb} °C`).toBeLessThanOrEqual(saturated(tdb) + shownStepOf(mode.quantity));
      }
    },
  );

  it("reads relative humidity's own 0 to 100, so a cell outside a model's narrower row and below saturation keeps its number", () => {
    const narrower = {
      ...pmvPpdIso,
      info: { ...pmvPpdIso.info, inputs: { ...pmvPpdIso.info.inputs, rh: { kind: "numeric", unit: "%", applicability: { min: 30, max: 60 } } as const } },
    } satisfies ModelDeclaration;
    const slot = holding(defaults, humidityMode.dewPoint, air.dew_point_tmp);
    const { field, x } = scanOf(narrower, slot, { x: q.tdb, y: q.v });
    const step = x[1] - x[0];

    const outsideTheRow = x.flatMap((tdb, i) =>
      tdb > air.dew_point_tmp + step && humidityMode.dewPoint.toRelativeHumidity(air.dew_point_tmp, tdb, DEFAULT_ATMOSPHERIC_PRESSURE) > 60 ? [i] : [],
    );
    expect(outsideTheRow.length).toBeGreaterThan(0);
    for (const row of field.values) {
      expect(outsideTheRow.every((i) => Number.isFinite(row[i]))).toBe(true);
    }
  });
});

describe("a scan that sweeps the humidity, or holds a relative humidity", () => {
  /** Whether every cell of `values` has a number. */
  const hasEveryNumber = (values: readonly (readonly number[])[]) => values.flat().every((value) => Number.isFinite(value));

  it("runs every cell under relative-humidity entry", () => {
    expect(defaults.humidity?.mode).toBe(humidityMode.relativeHumidity);
    expect(hasEveryNumber(scanOf(pmvPpdIso, defaults, { x: q.tdb, y: q.tr }).field.values)).toBe(true);
  });

  it("runs every cell of a dynamic chart with relative humidity on an axis, whatever entry the slot holds", () => {
    // A dew point of 30 °C is above saturation over most of the dry-bulb axis; the swept relative humidity stands in for it.
    const slot = holding(defaults, humidityMode.dewPoint, 30);
    expect(hasEveryNumber(scanOf(pmvPpdIso, slot, { x: q.tdb, y: q.rh }).field.values)).toBe(true);
  });

  it("runs the psychrometric chart's cells above its saturation line", () => {
    const frame = psychrometricScanFrameFor(pmvPpdIso, scannedOutputOf(pmvPpdIso), entryModesOf(defaults), DEFAULT_ATMOSPHERIC_PRESSURE);
    const { values } = scannedField(frame, defaults);
    const [x, y] = [samples(frame.x.range, GRID), samples(frame.y.range, GRID)];

    const aboveSaturation = y.flatMap((hr, j) => x.flatMap((tdb, i) => (hr_to_rh(hr, tdb, DEFAULT_ATMOSPHERIC_PRESSURE) > 100 ? [values[j][i]] : [])));
    expect(aboveSaturation.length).toBeGreaterThan(0);
    expect(aboveSaturation.every((value) => Number.isFinite(value))).toBe(true);
  });
});

describe("the dynamic chart of a held humidity entry", () => {
  /** PMV (ASHRAE 55) at 1.0 clo holding the humidity ratio of air at 25 °C and `relativeHumidity`, and that air's dew point, by the library. */
  function heavilyClothedAt(relativeHumidity: number) {
    const moist = psy_ta_rh(25, relativeHumidity, DEFAULT_ATMOSPHERIC_PRESSURE);
    return { slot: holding(enteredSlotFor(pmvPpdAshrae, { tdb: 25, clo: 1 }), humidityMode.humidityRatio, moist.hr), dewPoint: moist.dew_point_tmp };
  }
  const axes = { x: q.tdb, y: q.v };
  const [wetter, drier] = [heavilyClothedAt(70), heavilyClothedAt(60)];
  /** How near its dew point a zone's boundary is placed, in °C: a cell halved `BISECTIONS` times, and one step of a shown temperature. */
  const placedWithin = (step: number) => step / 2 ** BISECTIONS + shownStepOf(q.tdb);

  it("reads the two axis values and a dash at a cell above saturation, with no Violation sentence", () => {
    const slot = holding(defaults, humidityMode.dewPoint, air.dew_point_tmp);
    const grid = hoverGridOf(dynamicSpec(chartRequestFor(pmvPpdIso, slot), axes));
    const colder = grid.x.findIndex((tdb) => tdb < air.dew_point_tmp);

    expect(grid.hoverText[0][colder]).toEqual([
      expect.stringContaining(q.tdb.label),
      expect.stringContaining(q.v.label),
      `${q.pmv.label}: ${copy.notAvailable}`,
    ]);
  });

  it("reads a dash and no band at a cell above saturation where a Band list is painted", () => {
    const slot = withHumidityMode(defaultSlot(utci), humidityMode.humidityRatio, DEFAULT_ATMOSPHERIC_PRESSURE);
    const request = { ...chartRequestFor(utci, slot), bands: defaultBandListOf(utci, q.utci) };
    const grid = hoverGridOf(dynamicSpec(request, axes));

    // -20 °C is below the default air's dew point, and a run there has a number and a band.
    const colder = grid.x.findIndex((tdb) => Math.abs(tdb + 20) < 1e-9);
    expect(colder).toBeGreaterThan(0);
    expect(grid.hoverText[0][colder]).toEqual([
      expect.stringContaining(q.tdb.label),
      expect.stringContaining(q.v.label),
      `${q.utci.label}: ${copy.notAvailable}`,
    ]);
  });

  it("stops each compared slot's Comfort zone at its own dew point, and strokes its boundary there", () => {
    const spec = dynamicSpec(chartRequestForSlots(pmvPpdAshrae, [wetter.slot, drier.slot]), axes);
    const grid = hoverGridOf(spec);
    const tolerance = placedWithin(grid.x[1] - grid.x[0]);
    const [fills, lines] = [zoneFillsOf(spec), zoneLinesOf(spec)];

    expect(fills).toHaveLength(2);
    [wetter, drier].forEach(({ dewPoint }, position) => {
      const coldest = Math.min(...fills[position].pieces.flatMap((ring) => ring.x));
      expect(Math.abs(coldest - dewPoint), `slot ${position + 1}`).toBeLessThan(tolerance);
      // The boundary is stroked as where a bound ends the zone: the line has a run along the dew point.
      const stroked = lines[position].pieces.flatMap((piece) => piece.x).filter((x) => Math.abs(x - dewPoint) < tolerance);
      expect(stroked.length, `slot ${position + 1}`).toBeGreaterThan(1);
    });
  });

  it("reads a dash for the compared slot above saturation and a number for the other, at one cell", () => {
    const grid = hoverGridOf(dynamicSpec(chartRequestForSlots(pmvPpdAshrae, [wetter.slot, drier.slot]), axes));
    const step = grid.x[1] - grid.x[0];
    const between = grid.x.findIndex((tdb) => tdb > drier.dewPoint + step && tdb < wetter.dewPoint - step);

    expect(between).toBeGreaterThan(0);
    const [ofWetter, ofDrier] = grid.hoverText[0][between].slice(2);
    expect(ofWetter).toBe(copy.withSlotLabel(copy.slotLabel(0), `${q.pmv.label}: ${copy.notAvailable}`));
    expect(ofDrier).toMatch(new RegExp(`^${copy.withSlotLabel(copy.slotLabel(1), `${q.pmv.label}: `)}-?\\d`));
  });

  it("notes a slot whose Comfort zones all fall above saturation", () => {
    // Air at 36 °C with a dew point of 34 °C: every cell below 34 °C, the comfortable ones among them, is above saturation.
    const slot = holding(enteredSlotFor(pmvPpdAshrae, { tdb: 36 }), humidityMode.dewPoint, 34);
    const spec = dynamicSpec(chartRequestFor(pmvPpdAshrae, slot), axes);

    expect(zoneFillsOf(spec).every((fill) => fill.pieces.length === 0)).toBe(true);
    expect(spec.notes).toEqual([{ text: copy.noComfortZone }]);
  });
});

/** Saturated air's value of each humidity entry's quantity at a dry-bulb temperature, by the library. */
const saturatedBy = new Map<HumidityMode, (tdb: number) => number>([
  [humidityMode.relativeHumidity, () => 100],
  [humidityMode.humidityRatio, (tdb) => psy_ta_rh(tdb, 100, DEFAULT_ATMOSPHERIC_PRESSURE).hr],
  [humidityMode.dewPoint, (tdb) => psy_ta_rh(tdb, 100, DEFAULT_ATMOSPHERIC_PRESSURE).dew_point_tmp],
  [humidityMode.wetBulb, (tdb) => psy_ta_rh(tdb, 100, DEFAULT_ATMOSPHERIC_PRESSURE).wet_bulb_tmp],
  [humidityMode.vapourPressure, (tdb) => psy_ta_rh(tdb, 100, DEFAULT_ATMOSPHERIC_PRESSURE).p_vap],
]);

/**
 * The pairs of axes the picker offers `slot` that sweep the air temperature and no humidity: the frames that hold
 * the humidity entry over a temperature. A pair that sweeps a humidity is run at every cell, and one that sweeps no
 * air temperature holds the slot's own air at every cell.
 */
function pairsHoldingHumidity(model: ModelDeclaration, slot: Slot): ChartAxes[] {
  const choices = dynamicAxisQuantities(model, entryModesOf(slot));
  return choices
    .flatMap((x, index) => choices.slice(index + 1).map((y) => ({ x, y })))
    .filter(({ x, y }) => [x, y].some((quantity) => quantity === q.tdb || quantity === q.operative_tmp) && ![x, y].some(isHumidityQuantity));
}

// Every model whose dynamic chart has such a pair is walked, since the rule names none.
describe.each(registeredModels.filter((model) => firstScanOutputOf(model) && hasHumidityGroup(model) && pairsHoldingHumidity(model, defaultSlot(model)).length > 0))(
  "$info.label's dynamic chart, on every pair of axes that sweeps the air temperature and holds the humidity",
  (model) => {
    const temperatureModes = hasTemperatureGroup(model) ? Object.values(temperatureMode) : [temperatureMode.separate];

    it.each(Object.values(humidityMode))(
      "gives no number to a cell above saturation by the library's conversion, beyond the shown step, under $id entry",
      (mode) => {
        for (const temperature of temperatureModes) {
          const slot = withHumidityMode(withTemperatureMode(defaultSlot(model), temperature, model), mode, DEFAULT_ATMOSPHERIC_PRESSURE);
          const pairs = pairsHoldingHumidity(model, slot);
          expect(pairs.length, temperature.id).toBeGreaterThan(0);
          for (const axes of pairs) {
            const { field, frame, x, y } = scanOf(model, slot, axes);
            field.values.forEach((row, j) =>
              row.forEach((value, i) => {
                if (!Number.isFinite(value)) {
                  return;
                }
                const cell = withEnteredValues(slot, new Map([[frame.x.quantity, x[i]], [frame.y.quantity, y[j]]]));
                const held = cell.humidity;
                const saturated = held && saturatedBy.get(held.mode);
                if (!held || !saturated) {
                  throw new Error(`${model.info.label}'s cell holds no humidity the library saturates`);
                }
                const label = `${temperature.id}, ${frame.x.quantity.key} ${x[i]} × ${frame.y.quantity.key} ${y[j]}`;
                expect(held.value, label).toBeLessThanOrEqual(saturated(dryBulbTemperatureOf(cell)) + shownStepOf(held.mode.quantity));
              }),
            );
          }
        }
      },
      60_000,
    );
  },
);
