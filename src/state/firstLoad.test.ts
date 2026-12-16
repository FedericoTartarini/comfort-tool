/**
 * The first address's load (ADR-0002 decision 63, rules 3 and 4) at the state
 * seam: a link's text or none, a kept text or none and an address in, the
 * session the page opens on, the toasts and the link left waiting out, with
 * no browser, no router and no component. The expected session is the app's
 * own: a model's default session, the narrowed session a link was written
 * from, or the live session the text was written from, moved to the address
 * as the back button moves it.
 */
import { describe, expect, it } from "vitest";
import { chartType } from "$lib/core/chartType";
import { airSpeedMode, clothingMode, DEW_POINT_LOWER_END, humidityMode, temperatureMode } from "$lib/core/entryModes";
import { optionsOf, type ModelDeclaration } from "$lib/core/modelDeclaration";
import { page, type Address } from "$lib/core/page";
import { quantities } from "$lib/core/quantities";
import { toDecodedSession, toText } from "$lib/core/shareLink";
import type { Slot } from "$lib/core/slot";
import { unitSystem } from "$lib/core/unitSystem";
import { defaultChartSettings, defaultSession } from "$lib/core/writtenSession";
import { registeredModels } from "$lib/models";
import { adaptiveAshrae } from "$lib/models/adaptiveAshrae";
import { pmvPpdAshrae } from "$lib/models/pmvPpdAshrae";
import { pmvPpdIso } from "$lib/models/pmvPpdIso";
import { utci } from "$lib/models/utci";
import { firstLoadAt, firstLoadOffPage } from "./firstLoad";
import { Session } from "./session.svelte";
import {
  addressOf,
  editBands,
  expectEverySlotInSessionEntryModes,
  heldSlot,
  keptTextOf,
  lackingLinkTextOf,
  linkSessionOf,
  openedOn,
  sessionComparingThreeSlots,
} from "./sessionTestReaders";

const q = quantities;
/** An atmospheric pressure inside the bound's 30 000 – 110 000 Pa and off the default. */
const ATMOSPHERIC_PRESSURE_IN_RANGE = 90000;
/** An atmospheric pressure below the bound's 30 000 Pa (ADR-0002 decision 49). */
const ATMOSPHERIC_PRESSURE_OUT_OF_RANGE = 20000;
const [airSpeedControl] = optionsOf(pmvPpdAshrae);

/** The text of a link copied from `session` on its page. */
function linkTextOf(session: Session): string {
  return toText(linkSessionOf(session), registeredModels);
}

/**
 * A session on PMV (ASHRAE 55) comparing three slots of their own values with
 * slot 3 disabled, every entry group off its default mode, an option ticked,
 * an atmospheric pressure off its default, IP, and edited chart settings on
 * PMV (ISO 7730), which it left, and on PMV (ASHRAE 55). Every value is within
 * its bound.
 */
function editedSession(): Session {
  const session = sessionComparingThreeSlots(pmvPpdIso);
  session.chart.type = chartType.dynamic;
  session.chart.setAxes({ x: q.met });
  editBands(session, (draft) => draft.moveEdge(3, 0.4));
  session.setModel(pmvPpdAshrae);
  editBands(session, (draft) => draft.setLabel(0, "Freezing"));
  session.setTemperatureMode(temperatureMode.operative);
  session.setAirSpeedMode(airSpeedMode.relativeAirSpeed);
  session.setClothingMode(clothingMode.dynamicClothingInsulation);
  session.setHumidityMode(humidityMode.dewPoint);
  heldSlot(session, 1).setEntered(q.operative_tmp, 27);
  heldSlot(session, 1).setOption(airSpeedControl, true);
  heldSlot(session, 2).setEntered(q.operative_tmp, 22);
  session.setSlotEnabled(2, false);
  session.unitSystem = unitSystem.ip;
  session.atmosphericPressure = ATMOSPHERIC_PRESSURE_IN_RANGE;
  return session;
}

function standardAddress(model: ModelDeclaration): Address {
  return { page: page.standard, model };
}

describe("the first address's load", () => {
  it("with nothing kept is the address's model on its defaults, on the address's page, for every registered model", () => {
    for (const model of registeredModels) {
      for (const onPage of [page.standard, page.explore]) {
        const { session } = firstLoadAt({ page: onPage, model }, { link: undefined, kept: undefined }, registeredModels);

        expect(openedOn(session), `${model.info.label} on ${onPage.label}`).toEqual({
          written: defaultSession(model),
          page: onPage,
          pendingSwitch: null,
        });
      }
    }
  });

  it("with a kept text is that session: its slots, flags, entry modes, and every model's chart settings, and no toast", () => {
    const kept = editedSession();

    const { session, toasts } = firstLoadAt(standardAddress(pmvPpdAshrae), { link: undefined, kept: keptTextOf(kept) }, registeredModels);

    expect(openedOn(session)).toEqual(openedOn(kept));
    expectEverySlotInSessionEntryModes(session);
    expect(toasts).toEqual([]);
  });

  it("with a kept text holding a value out of range is that session cut to its bounds, and the cut toast once", () => {
    const kept = editedSession();
    // Past PMV (ASHRAE 55)'s 30 °C operative temperature, in slot 3, which is not compared.
    heldSlot(kept, 2).setEntered(q.operative_tmp, 60);
    const text = keptTextOf(kept);

    const { session, toasts } = firstLoadAt(standardAddress(pmvPpdAshrae), { link: undefined, kept: text }, registeredModels);

    expect(kept.setAddress(standardAddress(pmvPpdAshrae))).toBe(true);
    expect(openedOn(session)).toEqual(openedOn(kept));
    expect(heldSlot(session, 2).values.get(q.operative_tmp)).toBeLessThan(60);
    expect(toasts).toEqual(["valuesCut"]);
  });

  it("with a kept text holding a dew point below the dew-point entry's lower end, as an earlier build kept it, is that session with the dew point cut to the end, and the cut toast once", () => {
    const kept = editedSession();
    // The gate had no lower end for a dew point before ADR-0002 decision 46's note of 2026-12-14.
    heldSlot(kept, 0).setEntered(q.dew_point_tmp, -300);
    const text = keptTextOf(kept);

    const { session, toasts } = firstLoadAt(standardAddress(pmvPpdAshrae), { link: undefined, kept: text }, registeredModels);

    expect(heldSlot(session, 0).humidity).toEqual({ mode: humidityMode.dewPoint, value: DEW_POINT_LOWER_END });
    expect(toasts).toEqual(["valuesCut"]);
  });

  it("with a kept text on Explore opens on Explore, the session unchanged", () => {
    const kept = editedSession();

    const { session } = firstLoadAt({ page: page.explore, model: pmvPpdAshrae }, { link: undefined, kept: keptTextOf(kept) }, registeredModels);

    expect(openedOn(session)).toEqual({ ...openedOn(kept), page: page.explore });
  });

  it("with a kept text it refuses is the address's model on its defaults, and raises nothing", () => {
    for (const text of ["", "not a text", "v1.not-base64-json", "v2.e30"]) {
      expect(toDecodedSession(text, registeredModels), text).toBeUndefined();

      const { session, toasts } = firstLoadAt(standardAddress(pmvPpdIso), { link: undefined, kept: text }, registeredModels);

      expect(openedOn(session), text).toEqual({ written: defaultSession(pmvPpdIso), page: page.standard, pendingSwitch: null });
      expect(toasts, text).toEqual([]);
    }
  });

  it("with a kept text that lacks a value and an option is refused, as one that does not read back as written (decision 88, rule 4): the defaults, and nothing raised", () => {
    const kept = editedSession();
    const written = kept.toWrittenSession();
    const [first, ...others] = written.slots;
    const lacking: Slot = {
      ...first,
      values: new Map([...first.values].filter(([quantity]) => quantity !== q.met)),
      options: new Map([...first.options].filter(([option]) => option !== airSpeedControl)),
    };
    const text = toText({ ...written, slots: [lacking, ...others] }, registeredModels);

    const { session, toasts } = firstLoadAt(standardAddress(pmvPpdAshrae), { link: undefined, kept: text }, registeredModels);

    expect(openedOn(session)).toEqual({ written: defaultSession(pmvPpdAshrae), page: page.standard, pendingSwitch: null });
    expect(toasts).toEqual([]);
  });

  it("with a kept text written under another model follows the address as the back button does: converted, seeded and cut, nothing asked, and the cut toast", () => {
    const kept = sessionComparingThreeSlots(pmvPpdAshrae);
    // Past PMV (ISO 7730)'s 30 °C dry-bulb temperature, inside PMV (ASHRAE 55)'s: a switch in the app would ask.
    heldSlot(kept, 1).setEntered(q.tdb, 35);
    const text = keptTextOf(kept);
    kept.requestModel(pmvPpdIso);
    expect(kept.pendingSwitch).not.toBeNull();

    const { session, toasts } = firstLoadAt(standardAddress(pmvPpdIso), { link: undefined, kept: text }, registeredModels);

    kept.setAddress(standardAddress(pmvPpdIso));
    expect(openedOn(session)).toEqual(openedOn(kept));
    expect(session.pendingSwitch).toBeNull();
    expect(heldSlot(session, 1).values.get(q.tdb)).toBe(30);
    expect(toasts).toEqual(["valuesCut"]);
  });

  it("with a kept text written under a model without an entry group follows the address to one with it, seeded", () => {
    const kept = editedSession();
    kept.setAddress(standardAddress(adaptiveAshrae));
    const text = keptTextOf(kept);

    const { session } = firstLoadAt({ page: page.explore, model: pmvPpdIso }, { link: undefined, kept: text }, registeredModels);

    kept.setAddress({ page: page.explore, model: pmvPpdIso });
    expect(openedOn(session)).toEqual(openedOn(kept));
    expectEverySlotInSessionEntryModes(session);
  });
});

describe("the first address's load with a link", () => {
  /** A session on Explore, PMV (ASHRAE 55), where a link carries the Band list. */
  function onExplore(): Session {
    const session = editedSession();
    session.setAddress({ page: page.explore, model: pmvPpdAshrae });
    return session;
  }

  it("and nothing kept is the link's session, with no toast and nothing waiting", () => {
    const sender = onExplore();

    const { session, toasts, waitingLink } = firstLoadAt(addressOf(sender), { link: linkTextOf(sender), kept: undefined }, registeredModels);

    expect(openedOn(session)).toEqual({ written: linkSessionOf(sender), page: page.explore, pendingSwitch: null });
    expect(toasts).toEqual([]);
    expect(waitingLink).toBeNull();
  });

  it("with a value out of range and nothing kept is refused, not cut (decision 88, rule 5): the address's model on its defaults, and the refusal's toast alone", () => {
    const sender = onExplore();
    // Past PMV (ASHRAE 55)'s 30 °C operative temperature, in slot 1, which Explore compares.
    heldSlot(sender, 0).setEntered(q.operative_tmp, 60);

    const { session, toasts, waitingLink } = firstLoadAt(addressOf(sender), { link: linkTextOf(sender), kept: undefined }, registeredModels);

    expect(openedOn(session)).toEqual({ written: defaultSession(pmvPpdAshrae), page: page.explore, pendingSwitch: null });
    expect(toasts).toEqual(["linkRefused"]);
    expect(waitingLink).toBeNull();
  });

  it("with a dew point below the dew-point entry's lower end and nothing kept is refused the same way", () => {
    const sender = onExplore();
    heldSlot(sender, 0).setEntered(q.dew_point_tmp, -300);

    const { session, toasts, waitingLink } = firstLoadAt(addressOf(sender), { link: linkTextOf(sender), kept: undefined }, registeredModels);

    expect(openedOn(session)).toEqual({ written: defaultSession(pmvPpdAshrae), page: page.explore, pendingSwitch: null });
    expect(toasts).toEqual(["linkRefused"]);
    expect(waitingLink).toBeNull();
  });

  it("with the atmospheric pressure out of range and nothing kept is refused the same way", () => {
    const sender = onExplore();
    sender.atmosphericPressure = ATMOSPHERIC_PRESSURE_OUT_OF_RANGE;

    const { session, toasts, waitingLink } = firstLoadAt(addressOf(sender), { link: linkTextOf(sender), kept: undefined }, registeredModels);

    expect(openedOn(session)).toEqual({ written: defaultSession(pmvPpdAshrae), page: page.explore, pendingSwitch: null });
    expect(toasts).toEqual(["linkRefused"]);
    expect(waitingLink).toBeNull();
  });

  it("copied on the Standard page and nothing kept is the link's session, the model on its first output, every Band list unset", () => {
    const sender = editedSession();
    const link = linkSessionOf(sender);
    expect(link.charts.get(pmvPpdAshrae)?.output).toBeNull();
    expect(link.charts.get(pmvPpdAshrae)?.bandLists).toEqual(new Map());

    const { session, toasts } = firstLoadAt(addressOf(sender), { link: linkTextOf(sender), kept: undefined }, registeredModels);

    const chart = link.charts.get(pmvPpdAshrae);
    expect(openedOn(session)).toEqual({
      written: { ...link, charts: new Map([[pmvPpdAshrae, { ...chart, output: q.pmv }]]) },
      page: page.standard,
      pendingSwitch: null,
    });
    expect(heldSlot(session, 1).values.get(q.operative_tmp)).toBe(sender.slots[1]?.values.get(q.operative_tmp));
    expect(toasts).toEqual([]);
  });

  it("that lacks a value and nothing kept is refused (decision 88, rule 4): the address's model on its defaults, and the toast", () => {
    const sender = onExplore();

    const { session, toasts, waitingLink } = firstLoadAt(addressOf(sender), { link: lackingLinkTextOf(sender), kept: undefined }, registeredModels);

    expect(openedOn(session)).toEqual({ written: defaultSession(pmvPpdAshrae), page: page.explore, pendingSwitch: null });
    expect(toasts).toEqual(["linkRefused"]);
    expect(waitingLink).toBeNull();
  });

  it("that lacks a value over a kept session is refused with nothing asked: the kept session, and the toast", () => {
    const kept = editedSession();

    const { session, toasts, waitingLink } = firstLoadAt(addressOf(kept), { link: lackingLinkTextOf(onExplore()), kept: keptTextOf(kept) }, registeredModels);

    expect(openedOn(session)).toEqual(openedOn(kept));
    expect(toasts).toEqual(["linkRefused"]);
    expect(waitingLink).toBeNull();
  });

  it("refused and nothing kept is the address's model on its defaults, and the toast", () => {
    for (const text of ["", "v1.not-base64-json", "v2.e30", linkTextOf(onExplore()).slice(0, -12)]) {
      const { session, toasts, waitingLink } = firstLoadAt(standardAddress(pmvPpdIso), { link: text, kept: undefined }, registeredModels);

      expect(openedOn(session), text).toEqual({ written: defaultSession(pmvPpdIso), page: page.standard, pendingSwitch: null });
      expect(toasts, text).toEqual(["linkRefused"]);
      expect(waitingLink, text).toBeNull();
    }
  });

  it("refused over a kept session is the kept session, and the toast", () => {
    const kept = editedSession();

    const { session, toasts, waitingLink } = firstLoadAt(addressOf(kept), { link: "v1.not-base64-json", kept: keptTextOf(kept) }, registeredModels);

    expect(openedOn(session)).toEqual(openedOn(kept));
    expect(toasts).toEqual(["linkRefused"]);
    expect(waitingLink).toBeNull();
  });

  it("over a kept text that is refused is the link's session, with nothing waiting and no toast", () => {
    const sender = onExplore();

    const { session, toasts, waitingLink } = firstLoadAt(addressOf(sender), { link: linkTextOf(sender), kept: "v1.not-base64-json" }, registeredModels);

    expect(openedOn(session)).toEqual({ written: linkSessionOf(sender), page: page.explore, pendingSwitch: null });
    expect(toasts).toEqual([]);
    expect(waitingLink).toBeNull();
  });

  it("over a kept session is the kept session, the link waiting and no toast", () => {
    const kept = editedSession();
    const link = linkTextOf(onExplore());

    const { session, toasts, declineToasts, waitingLink } = firstLoadAt(addressOf(kept), { link, kept: keptTextOf(kept) }, registeredModels);

    expect(openedOn(session)).toEqual(openedOn(kept));
    expect(toasts).toEqual([]);
    expect(declineToasts).toEqual([]);
    expect(waitingLink).toBe(link);
  });

  it("over a kept session the address cuts is that session cut, the link waiting, no toast, and the cut toast held for a no", () => {
    const kept = editedSession();
    heldSlot(kept, 2).setEntered(q.operative_tmp, 60);
    const link = linkTextOf(onExplore());

    const { session, toasts, declineToasts, waitingLink } = firstLoadAt(addressOf(kept), { link, kept: keptTextOf(kept) }, registeredModels);

    expect(kept.setAddress(addressOf(kept))).toBe(true);
    expect(openedOn(session)).toEqual(openedOn(kept));
    expect(toasts).toEqual([]);
    expect(declineToasts).toEqual(["valuesCut"]);
    expect(waitingLink).toBe(link);
  });

  it("with a value out of range over a kept session is refused with nothing asked: the kept session, and the refusal's toast alone", () => {
    const kept = editedSession();
    const sender = onExplore();
    heldSlot(sender, 0).setEntered(q.operative_tmp, 60);

    const { session, toasts, declineToasts, waitingLink } = firstLoadAt(addressOf(kept), { link: linkTextOf(sender), kept: keptTextOf(kept) }, registeredModels);

    expect(openedOn(session)).toEqual(openedOn(kept));
    expect(toasts).toEqual(["linkRefused"]);
    expect(declineToasts).toEqual([]);
    expect(waitingLink).toBeNull();
  });

  it("whose text names one model at an address naming another is converted and seeded for the address's model, nothing asked, and no toast", () => {
    const sender = sessionComparingThreeSlots(pmvPpdAshrae);
    // Inside both PMV (ASHRAE 55)'s and PMV (ISO 7730)'s dry-bulb temperature bounds.
    heldSlot(sender, 1).setEntered(q.tdb, 29);
    const text = linkTextOf(sender);

    const { session, toasts } = firstLoadAt(standardAddress(pmvPpdIso), { link: text, kept: undefined }, registeredModels);

    // A link copied on the Standard page carries no output painted and no Band list, and opens on the first output,
    // every list unset, as the sender's unedited chart settings are.
    expect(sender.chart.toChartSettings()).toEqual(defaultChartSettings(pmvPpdAshrae));
    const expected = new Session({ ...linkSessionOf(sender), charts: new Map([[pmvPpdAshrae, sender.chart.toChartSettings()]]) });
    expect(expected.setAddress(standardAddress(pmvPpdIso))).toBe(false);
    expect(openedOn(session)).toEqual(openedOn(expected));
    expect(session.model).toBe(pmvPpdIso);
    expect(session.pendingSwitch).toBeNull();
    expect(toasts).toEqual([]);
  });

  it("whose text names one model at an address naming another, where the switch would cut, is refused: the address's model on its defaults, and the refusal's toast alone", () => {
    const sender = sessionComparingThreeSlots(pmvPpdAshrae);
    // Past PMV (ISO 7730)'s 30 °C dry-bulb temperature, inside PMV (ASHRAE 55)'s: a switch in the app would ask.
    heldSlot(sender, 1).setEntered(q.tdb, 35);

    const { session, toasts } = firstLoadAt(standardAddress(pmvPpdIso), { link: linkTextOf(sender), kept: undefined }, registeredModels);

    expect(openedOn(session)).toEqual({ written: defaultSession(pmvPpdIso), page: page.standard, pendingSwitch: null });
    expect(toasts).toEqual(["linkRefused"]);
  });
});

// An entered air speed or clothing insulation is held to the model's row for what the model takes (ADR-0002
// decision 93, rule 1): PMV (ASHRAE 55)'s 0 – 2 m/s and 0 – 1.5 clo, PMV (ISO 7730)'s 0 – 1 m/s and 0 – 2 clo.
describe("the first address's load, with an air speed or a clothing insulation past the model's row", () => {
  const pastTheRow = [
    { model: pmvPpdAshrae, quantity: q.v, value: 3, end: 2 },
    { model: pmvPpdAshrae, quantity: q.clo, value: 2, end: 1.5 },
    { model: pmvPpdIso, quantity: q.v, value: 1.5, end: 1 },
    { model: pmvPpdIso, quantity: q.clo, value: 3, end: 2 },
  ] as const;

  it.each(pastTheRow)("in a kept text on $model.info.label is cut to the row's end, with the cut toast once ($quantity.key)", ({ model, quantity, value, end }) => {
    const kept = new Session(model);
    kept.slots[0].setEntered(quantity, value);

    const { session, toasts } = firstLoadAt(standardAddress(model), { link: undefined, kept: keptTextOf(kept) }, registeredModels);

    expect(session.slots[0].values.get(quantity)).toBe(end);
    expect(toasts).toEqual(["valuesCut"]);
  });

  it.each(pastTheRow)("in a link on $model.info.label is refused, with the refusal's toast alone ($quantity.key)", ({ model, quantity, value }) => {
    const sender = new Session(model);
    sender.slots[0].setEntered(quantity, value);

    const { session, toasts } = firstLoadAt(standardAddress(model), { link: linkTextOf(sender), kept: undefined }, registeredModels);

    expect(openedOn(session)).toEqual({ written: defaultSession(model), page: page.standard, pendingSwitch: null });
    expect(toasts).toEqual(["linkRefused"]);
  });
});

// Documentation's address names no page and model (ADR-0003 rule 1), and the tab keeps a model and no page.
describe("a load at an address that names no page and model", () => {
  it("with nothing kept is the model given on its defaults, on its Standard page, or on Explore for a model with no standard", () => {
    for (const [model, onPage] of [[pmvPpdAshrae, page.standard], [utci, page.explore]] as const) {
      const { session, toasts, waitingLink } = firstLoadOffPage(model, undefined, registeredModels);

      expect(openedOn(session), model.info.label).toEqual({ written: defaultSession(model), page: onPage, pendingSwitch: null });
      expect(toasts).toEqual([]);
      expect(waitingLink).toBeNull();
    }
  });

  it("with a kept text is that session on the model it was kept on, not the model given, and no toast", () => {
    const kept = editedSession();

    const { session, toasts, waitingLink } = firstLoadOffPage(pmvPpdIso, keptTextOf(kept), registeredModels);

    expect(openedOn(session)).toEqual(openedOn(kept));
    expectEverySlotInSessionEntryModes(session);
    expect(toasts).toEqual([]);
    expect(waitingLink).toBeNull();
  });

  it("with a kept text on a model with no standard opens on Explore", () => {
    const kept = new Session(utci);

    const { session } = firstLoadOffPage(pmvPpdAshrae, keptTextOf(kept), registeredModels);

    expect(openedOn(session)).toEqual({ written: defaultSession(utci), page: page.explore, pendingSwitch: null });
  });

  it("with a kept text holding a value out of range is that session cut to its bounds, and the cut toast once", () => {
    const kept = new Session(pmvPpdAshrae);
    // Past PMV (ASHRAE 55)'s 2 m/s.
    kept.slots[0].setEntered(q.v, 3);

    const { session, toasts } = firstLoadOffPage(pmvPpdIso, keptTextOf(kept), registeredModels);

    expect(session.model).toBe(pmvPpdAshrae);
    expect(session.slots[0].values.get(q.v)).toBe(2);
    expect(toasts).toEqual(["valuesCut"]);
  });

  it("with a kept text it refuses is the model given on its defaults, and raises nothing", () => {
    const { session, toasts } = firstLoadOffPage(pmvPpdIso, "not a text", registeredModels);

    expect(openedOn(session)).toEqual({ written: defaultSession(pmvPpdIso), page: page.standard, pendingSwitch: null });
    expect(toasts).toEqual([]);
  });
});
