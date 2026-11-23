/**
 * A model whose scan names no classified output (ADR-0002 decision 93, rule
 * 8), on a declaration made for the tests, at the seam the other session
 * tests use: a session on Explore and its computation, its Band list edited
 * through a draft as the Bands dialog edits it, and the texts a link and the
 * tab carry of it read back by the first load.
 */
import { describe, expect, it } from "vitest";
import { bandListWithoutClassifier, type BandList } from "$lib/core/bands";
import { bandFillsOf, edgeLinesOf, heldBetween, numbersAlong, regionOf } from "$lib/core/charts/chartTestPaths";
import { page, type Address } from "$lib/core/page";
import { quantities } from "$lib/core/quantities";
import { formatResultCell } from "$lib/core/resultCell";
import { toText } from "$lib/core/shareLink";
import { scanWithoutClassifierTestModel } from "$lib/core/scanWithoutClassifierTestModel";
import { unitSystem } from "$lib/core/unitSystem";
import { Computation } from "./compute.svelte";
import { firstLoadAt } from "./firstLoad";
import { Session } from "./session.svelte";
import { bandsDraftOf, editBands, linkSessionOf } from "./sessionTestReaders";

const q = quantities;
const model = scanWithoutClassifierTestModel;
const explore: Address = { page: page.explore, model };

/** A session on Explore on the test declaration, and its computation. */
function exploreSession(): { session: Session; computation: Computation } {
  const session = new Session(model);
  session.setAddress(explore);
  return { session, computation: new Computation(session) };
}

/** The one band, split at slot 1's Heat Index at the defaults, 35 °C, its upper band labelled and coloured. */
const hotAbove: BandList = { edges: [35, Number.POSITIVE_INFINITY], labels: ["", "Hot"], right: false, colors: [undefined, "#ff0000"] };

describe("A model whose scan names no classified output", () => {
  it("starts on one band, unlabelled and uncoloured: its chart paints no band and names none in its legend", () => {
    const { session, computation } = exploreSession();

    expect(session.chart.bands).toEqual({ edges: [Number.POSITIVE_INFINITY], labels: [""], right: false, colors: [undefined] });
    const spec = { traces: computation.chart?.traces ?? [] };
    expect(bandFillsOf(spec)).toEqual([]);
    expect(computation.chart?.legend.flat().filter((item) => item.swatch === "fill")).toEqual([]);
  });

  it("shows its output in the Result table as a number with no Band badge", () => {
    const { computation } = exploreSession();

    expect(formatResultCell(model, computation.slots[0].outputs, q.hi, unitSystem.si, [])).toEqual({ kind: "text", text: "35 °C" });
  });

  it("adds the first Edge in the draft at slot 1's value of the scanned output, and later Edges as a band is split", () => {
    const { session } = exploreSession();
    const draft = bandsDraftOf(session);

    draft.addBand(0);
    expect(draft.bands).toEqual({ edges: [35, Number.POSITIVE_INFINITY], labels: ["", ""], right: false, colors: [undefined, undefined] });

    // The first band, open below, one unit under its Edge; the last, open above, one unit over its lower Edge.
    draft.addBand(0);
    draft.addBand(2);
    expect(draft.bands.edges).toEqual([34, 35, 36, Number.POSITIVE_INFINITY]);
    expect(draft.bands.colors).toEqual([undefined, undefined, undefined, undefined]);
  });

  it("starts the first Edge at the slot's value as it stands when the dialog opens", () => {
    const { session } = exploreSession();
    session.slots[0].setEntered(q.tdb, 40);
    const draft = bandsDraftOf(session);

    draft.addBand(0);

    expect(draft.bands.edges).toEqual([45, Number.POSITIVE_INFINITY]);
  });

  it("draws an applied Edge's line, and fills and names a band once it has a colour", () => {
    const { session, computation } = exploreSession();

    editBands(session, (draft) => {
      draft.addBand(0);
      draft.setLabel(1, "Hot");
      draft.setColor(1, "#ff0000");
    });

    expect(session.chart.bands).toEqual(hotAbove);
    const spec = { traces: computation.chart?.traces ?? [] };
    const { values } = computation.slots[0].scan;
    const [edge] = edgeLinesOf(spec);
    expect(edge.pieces.length).toBeGreaterThan(0);
    for (const number of numbersAlong(spec, edge, values)) {
      expect(number).toBeCloseTo(35, 9);
    }
    const fills = bandFillsOf(spec);
    expect(fills.map((fill) => ({ label: fill.label, color: fill.fill }))).toEqual([{ label: "Hot", color: "#ff0000" }]);
    expect(regionOf(spec, fills[0])).toEqual(heldBetween(values, { lower: 35, upper: Number.POSITIVE_INFINITY }, false));
    expect(computation.chart?.legend.flat().filter((item) => item.swatch === "fill")).toEqual([{ label: "Hot", swatch: "fill", color: "#ff0000" }]);
  });

  it("returns to the one uncoloured band on Reset bands", () => {
    const { session } = exploreSession();
    editBands(session, (draft) => {
      draft.addBand(0);
      draft.setColor(1, "#ff0000");
    });
    const draft = bandsDraftOf(session);

    draft.reset();
    draft.apply();

    expect(session.chart.bands).toEqual(bandListWithoutClassifier);
  });

  // The one band's upper end, `Infinity`, is written as `null` among the Edges, as a band with no colour is among the colours.
  for (const list of [bandListWithoutClassifier, hotAbove]) {
    it(`reads its Band list back from a link and from the kept text as written, the upper end included: ${list.edges.join(", ")}`, () => {
      const { session } = exploreSession();
      editBands(session, (draft) => {
        draft.reset();
        list.labels.slice(1).forEach(() => draft.addBand(0));
        list.labels.forEach((label, index) => draft.setLabel(index, label));
        list.colors.forEach((color, index) => draft.setColor(index, color));
      });
      expect(session.chart.bands).toEqual(list);

      const fromLink = firstLoadAt(explore, { link: toText(linkSessionOf(session), [model]), kept: undefined }, [model]);
      const fromKept = firstLoadAt(explore, { link: undefined, kept: toText(session.toWrittenSession(), [model]) }, [model]);

      for (const load of [fromLink, fromKept]) {
        expect(load.toasts).toEqual([]);
        expect(load.session.chart.bands).toEqual(list);
      }
    });
  }
});
