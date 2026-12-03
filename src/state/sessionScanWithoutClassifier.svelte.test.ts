/**
 * A model whose scan names a default Edge and no classified output (ADR-0002
 * decision 94, rules 2 and 3), on a declaration made for the tests whose
 * default Edge is 35 °C, at the seam the other session tests use: a session
 * on Explore and its computation, its Band list edited through a draft as the
 * Bands dialog edits it, and the texts a link and the tab carry of it read
 * back by the first load.
 */
import { describe, expect, it } from "vitest";
import { bandColorWithoutClassifier } from "$lib/core/bandPalette";
import type { BandList } from "$lib/core/bands";
import { bandFillsOf, edgeLinesOf, heldBetween, regionOf, unflippedEdgeVertices } from "$lib/core/charts/chartTestPaths";
import { page, type Address } from "$lib/core/page";
import { quantities } from "$lib/core/quantities";
import { formatResultCell } from "$lib/core/resultCell";
import { toText } from "$lib/core/shareLink";
import { scanWithoutClassifierTestModel } from "$lib/core/scanWithoutClassifierTestModel";
import { unitSystem } from "$lib/core/unitSystem";
import { copy } from "$lib/text/copy";
import { Computation } from "./compute.svelte";
import { firstLoadAt } from "./firstLoad";
import { Session } from "./session.svelte";
import { bandsDraftOf, editBands, linkSessionOf, slot1NumberAt } from "./sessionTestReaders";

const q = quantities;
const model = scanWithoutClassifierTestModel;
const explore: Address = { page: page.explore, model };

/** A session on Explore on the test declaration, and its computation. */
function exploreSession(): { session: Session; computation: Computation } {
  const session = new Session(model);
  session.setAddress(explore);
  return { session, computation: new Computation(session) };
}

/** The one default band, below the declared 35 °C. */
const defaultBands: BandList = { edges: [35], labels: [""], right: false, colors: [bandColorWithoutClassifier] };

/** The default band split one unit below its Edge, the new lower band labelled "Cool" and coloured. */
const coolBelow: BandList = { edges: [34, 35], labels: ["Cool", ""], right: false, colors: ["#0000ff", bandColorWithoutClassifier] };

describe("A model whose scan names a default Edge", () => {
  it("starts on one band below that Edge: its chart fills it, strokes the Edge and names the band once in its legend", () => {
    const { session, computation } = exploreSession();

    expect(session.chart.bands).toEqual(defaultBands);
    const spec = { traces: computation.chart?.traces ?? [] };
    const { values } = computation.slots[0].scan;
    const fills = bandFillsOf(spec);
    expect(fills).toHaveLength(1);
    expect(fills[0].fill).toBe(bandColorWithoutClassifier);
    expect(regionOf(spec, fills[0])).toEqual(heldBetween(values, { upper: 35 }, false));
    const edges = edgeLinesOf(spec);
    expect(edges).toHaveLength(1);
    expect(unflippedEdgeVertices(spec, defaultBands, slot1NumberAt(session))).toEqual([[]]);
    expect(computation.chart?.legend.flat().filter((item) => item.swatch === "fill")).toEqual([
      { label: copy.unlabelledBand, swatch: "fill", color: bandColorWithoutClassifier },
    ]);
  });

  it("shows its output in the Result table as a number with no Band badge", () => {
    const { computation } = exploreSession();

    expect(formatResultCell(model, computation.slots[0].outputs, q.hi, unitSystem.si, [])).toEqual({ kind: "text", text: "35 °C" });
  });

  it("splits the band below its Edge in the draft, one unit down, whatever the Slot's value", () => {
    const { session } = exploreSession();
    session.slots[0].setEntered(q.tdb, 40);
    const draft = bandsDraftOf(session);

    draft.addBand(0);

    expect(draft.bands).toEqual({ edges: [34, 35], labels: ["", ""], right: false, colors: [undefined, bandColorWithoutClassifier] });
  });

  it("returns to the one default band on Reset bands", () => {
    const { session } = exploreSession();
    editBands(session, (draft) => {
      draft.addBand(0);
      draft.setColor(0, "#ff0000");
    });
    const draft = bandsDraftOf(session);

    draft.reset();
    draft.apply();

    expect(session.chart.bands).toEqual(defaultBands);
  });

  it("never removes its only band, which may lose its colour and still has its Edge stroked", () => {
    const { session, computation } = exploreSession();

    editBands(session, (draft) => {
      draft.removeBand(0);
      draft.setColor(0, undefined);
    });

    expect(session.chart.bands).toEqual({ ...defaultBands, colors: [undefined] });
    const spec = { traces: computation.chart?.traces ?? [] };
    expect(bandFillsOf(spec)).toEqual([]);
    expect(edgeLinesOf(spec)).toHaveLength(1);
  });

  for (const list of [defaultBands, coolBelow]) {
    it(`reads its Band list back from a link and from the kept text as written: ${list.edges.join(", ")}`, () => {
      const { session } = exploreSession();
      editBands(session, (draft) => {
        draft.reset();
        list.labels.slice(1).forEach(() => draft.addBand(0));
        list.labels.forEach((label, index) => draft.setLabel(index, label));
        list.colors.forEach((color, index) => draft.setColor(index, color));
      });
      expect(session.chart.bands).toEqual(list);

      const linkText = toText(linkSessionOf(session), [model]);
      const keptText = toText(session.toWrittenSession(), [model]);
      const fromLink = firstLoadAt(explore, { link: linkText, kept: undefined }, [model]);
      const fromKept = firstLoadAt(explore, { link: undefined, kept: keptText }, [model]);

      for (const load of [fromLink, fromKept]) {
        expect(load.toasts).toEqual([]);
        expect(load.session.chart.bands).toEqual(list);
      }
    });
  }
});
