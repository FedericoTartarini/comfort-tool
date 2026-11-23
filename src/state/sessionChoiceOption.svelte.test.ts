/**
 * A choice Option in the session (ADR-0002 decision 93, rule 10), on PHS's
 * posture: each Slot holds its own value, a choice recalculates that Slot's
 * row alone, a model switch keeps it, a first enabling copies slot 1's, and
 * the kept session and a link carry it. Asserted at the seam the other
 * session tests use — a session in, its state and its computation out — and
 * at the first load's, a text and an address in, the session out.
 */
import { describe, expect, it } from "vitest";
import { declaredChoice } from "$lib/core/declarationTestSlots";
import { page } from "$lib/core/page";
import { toText } from "$lib/core/shareLink";
import { registeredModels } from "$lib/models";
import { phs } from "$lib/models/phs";
import { pmvPpdAshrae } from "$lib/models/pmvPpdAshrae";
import { Computation } from "./compute.svelte";
import { firstLoadAt } from "./firstLoad";
import { Session } from "./session.svelte";
import { heldSlot, keptTextOf, linkSessionOf } from "./sessionTestReaders";

const posture = declaredChoice(phs);

/** Each slot's posture, `undefined` for a slot that holds nothing. */
function posturesOf(session: Session) {
  return session.slots.map((slot) => slot?.options.get(posture));
}

describe("PHS's posture", () => {
  it("starts at standing", () => {
    expect(posturesOf(new Session(phs))).toEqual(["standing", undefined, undefined]);
  });

  it("is each compared Slot's own, and a choice recalculates that Slot's row alone", () => {
    const session = new Session(phs);
    session.setCompare(true);
    const computation = new Computation(session);
    const [first, second] = computation.slots.map((slot) => slot.outputs);

    heldSlot(session, 1).setOption(posture, "sitting");

    expect(posturesOf(session)).toEqual(["standing", "sitting", undefined]);
    expect(computation.slots[0].outputs).toBe(first);
    expect(computation.slots[1].outputs).not.toEqual(second);
  });

  it("is kept across a switch away from PHS and back", () => {
    const session = new Session(phs);
    session.slots[0].setOption(posture, "crouching");

    session.setModel(pmvPpdAshrae);
    session.setModel(phs);

    expect(session.slots[0].options.get(posture)).toBe("crouching");
  });

  it("of Input 2 and Input 3 starts, at their first enabling, at Input 1's", () => {
    const session = new Session(phs);
    session.slots[0].setOption(posture, "sitting");

    session.setCompare(true);
    session.setSlotEnabled(2, true);

    expect(posturesOf(session)).toEqual(["sitting", "sitting", "sitting"]);
  });

  it("is carried by the kept session, each Slot's as it was", () => {
    const sender = new Session(phs);
    sender.setCompare(true);
    sender.setSlotEnabled(2, true);
    sender.slots[0].setOption(posture, "sitting");
    heldSlot(sender, 2).setOption(posture, "crouching");

    const { session } = firstLoadAt({ page: page.standard, model: phs }, { link: undefined, kept: keptTextOf(sender) }, registeredModels);

    expect(posturesOf(session)).toEqual(["sitting", "standing", "crouching"]);
  });

  it("is carried by a link, each compared Slot's as it was", () => {
    const sender = new Session(phs);
    sender.setCompare(true);
    heldSlot(sender, 1).setOption(posture, "sitting");
    const link = toText(linkSessionOf(sender), registeredModels);

    const { session } = firstLoadAt({ page: page.standard, model: phs }, { link, kept: undefined }, registeredModels);

    expect(posturesOf(session)).toEqual(["standing", "sitting", undefined]);
  });
});
