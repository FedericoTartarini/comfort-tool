import { expect, it } from "vitest";
import { humidityMode } from "$lib/core/entryModes";
import { formatNumber } from "$lib/core/numberFormat";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantities } from "$lib/core/quantities";
import { defaultSlot, dryBulbTemperatureOf, relativeHumidityOf } from "$lib/core/slot";
import { displayUnitFor, numberInUnit } from "$lib/core/units";
import { unitSystem } from "$lib/core/unitSystem";
import { pmvPpdAshrae } from "$lib/models/pmvPpdAshrae";

// The figure is drawn by hand at these numbers, so a changed default has it drawn again.
it("the figure's marker, 25 °C, 50 % and 9.9 g/kg, is PMV (ASHRAE 55)'s defaults", () => {
  const slot = defaultSlot(pmvPpdAshrae);
  const tdb = dryBulbTemperatureOf(slot);
  const relativeHumidity = relativeHumidityOf(slot, DEFAULT_ATMOSPHERIC_PRESSURE);
  const ratio = humidityMode.humidityRatio.fromRelativeHumidity(relativeHumidity, tdb, DEFAULT_ATMOSPHERIC_PRESSURE);

  expect([formatNumber(tdb), formatNumber(relativeHumidity)]).toEqual(["25", "50"]);
  expect(Number(numberInUnit(ratio, displayUnitFor(quantities.hr, unitSystem.si)))).toBeCloseTo(9.9, 1);
});
