/**
 * The output Explore paints, chosen in the Bands dialog (ADR-0002 decision
 * 94, rules 4, 5 and 7), at the seam the other session tests use: a session on
 * Explore and its computation, its output and Band list edited through a
 * draft as the dialog edits them and applied as its Apply applies them, its
 * chart spec out, and the texts a link and the tab carry of it read back by
 * the first load. Shown on PMV / PPD (ASHRAE 55), whose scan lists PMV, cut
 * by the thermal-sensation classifier, and PPD, with one default band below
 * 10 %; and on PHS, whose three outputs have no classifier.
 */
import { describe, expect, it } from "vitest";
import { bandColorWithoutClassifier } from "$lib/core/bandPalette";
import { bandListUpTo, setLabel } from "$lib/core/bands";
import type { HoverGridTrace } from "$lib/core/charts/chartSpec";
import { bandFillsOf, edgeLinesOf, heldBetween, numbersAlong, regionOf, zoneFillsOf } from "$lib/core/charts/chartTestPaths";
import { chartType, type ChartType } from "$lib/core/chartType";
import { page, type Address } from "$lib/core/page";
import { quantities } from "$lib/core/quantities";
import { toText } from "$lib/core/shareLink";
import { defaultBandListOf } from "$lib/core/writtenSession";
import { registeredModels } from "$lib/models";
import { phs } from "$lib/models/phs";
import { pmvPpdAshrae } from "$lib/models/pmvPpdAshrae";
import { utci } from "$lib/models/utci";
import { copy } from "$lib/text/copy";
import { Computation } from "./compute.svelte";
import { firstLoadAt } from "./firstLoad";
import { Session } from "./session.svelte";
import { bandsDraftOf, editBands, linkSessionOf } from "./sessionTestReaders";

const q = quantities;
const explore: Address = { page: page.explore, model: pmvPpdAshrae };
const pmvList = defaultBandListOf(pmvPpdAshrae, q.pmv);
const ppdList = bandListUpTo(10);

/** A session on Explore on PMV / PPD (ASHRAE 55)'s `type` chart, the dynamic one unless named, and its computation. */
function exploreSession(type: ChartType = chartType.dynamic): { session: Session; computation: Computation } {
  const session = new Session(pmvPpdAshrae);
  session.setAddress(explore);
  session.chart.type = type;
  return { session, computation: new Computation(session) };
}

/** PMV's band 3, Neutral, relabelled "Fine" and applied. */
function editPmv(session: Session): void {
  editBands(session, (draft) => draft.setLabel(3, "Fine"));
}

/** PPD picked in a draft and applied, its list as the draft gives it. */
function paintPpd(session: Session): void {
  editBands(session, (draft) => draft.setOutput(q.ppd));
}

/** The fills the chart paints: each one's label, colour, and the grid points of slot 1's scan it holds. */
function paintedFills(computation: Computation) {
  const spec = { traces: computation.chart?.traces ?? [] };
  return bandFillsOf(spec).map((fill) => ({ label: fill.label, color: fill.fill, held: regionOf(spec, fill) }));
}

function hoverGridOf(computation: Computation): HoverGridTrace {
  const trace = computation.chart?.traces.find((candidate): candidate is HoverGridTrace => candidate.kind === "hoverGrid");
  if (!trace) {
    throw new Error("the chart has no hover grid");
  }
  return trace;
}

describe("The output Explore paints, on PMV / PPD (ASHRAE 55)", () => {
  it("starts on PMV, its classifier's list, and offers PMV and PPD", () => {
    const { session } = exploreSession();

    expect(session.chart.output).toBe(q.pmv);
    expect(session.chart.bands).toEqual(pmvList);
    expect(pmvPpdAshrae.scan.outputs.map(({ output }) => output)).toEqual([q.pmv, q.ppd]);
  });

  it("never says PMV's list is unset, as PMV has a classifier, and says PPD's is until an Apply writes it", () => {
    const { session } = exploreSession();
    expect(session.chart.bandsUnset).toBe(false);
    const draft = bandsDraftOf(session);
    expect(draft.unset).toBe(false);

    draft.setOutput(q.ppd);
    expect(draft.unset).toBe(true);
    draft.apply();

    expect(session.chart.bandsUnset).toBe(false);
    expect(bandsDraftOf(session).unset).toBe(false);
  });

  it("is changed by a draft that picks PPD only at Apply: the draft shows PPD's one band at once, the chart stays on PMV", () => {
    const { session, computation } = exploreSession();
    const spec = computation.chart;
    const draft = bandsDraftOf(session);

    draft.setOutput(q.ppd);

    expect(draft.output).toBe(q.ppd);
    expect(draft.bands).toEqual(ppdList);
    expect(session.chart.output).toBe(q.pmv);
    expect(computation.chart).toBe(spec);
  });

  for (const type of [chartType.dynamic, chartType.psychrometric]) {
    it(`after Apply on PPD has the ${type.label} chart scan PPD: one fill below 10 %, its Edge stroked there, its legend item, and PPD in the readout`, () => {
      const { session, computation } = exploreSession(type);
      const pmvValues = computation.slots[0].scan.values;

      paintPpd(session);

      expect(session.chart.output).toBe(q.ppd);
      expect(session.chart.bands).toEqual(ppdList);
      const { values } = computation.slots[0].scan;
      expect(values).not.toEqual(pmvValues);
      // Fanger's PPD is 5 % at its least, which no PMV on these charts reaches.
      expect(Math.min(...values.flat().filter(Number.isFinite))).toBeGreaterThanOrEqual(5);
      expect(paintedFills(computation)).toEqual([
        { label: copy.unlabelledBand, color: bandColorWithoutClassifier, held: heldBetween(values, { upper: 10 }, false) },
      ]);
      const spec = { traces: computation.chart?.traces ?? [] };
      const lines = edgeLinesOf(spec);
      expect(lines).toHaveLength(1);
      for (const number of numbersAlong(spec, lines[0], values)) {
        expect(number).toBeCloseTo(10, 9);
      }
      expect(computation.chart?.legend.flat().filter((item) => item.swatch === "fill").map((item) => item.label)).toEqual([copy.unlabelledBand]);
      expect(hoverGridOf(computation).hoverText.flat().every((cell) => cell.some((line) => /^PPD: /.test(line)))).toBe(true);
      expect(hoverGridOf(computation).hoverText.flat().some((cell) => cell.some((line) => /^PMV: /.test(line)))).toBe(false);
    });
  }

  it("leaves the Result table's outputs as they were, whatever output is painted", () => {
    const { session, computation } = exploreSession();
    const outputs = computation.slots[0].outputs;

    paintPpd(session);

    expect(computation.slots[0].outputs).toEqual(outputs);
  });

  it("keeps PMV's applied list while PPD is painted, and shows it again when PMV is picked", () => {
    const { session, computation } = exploreSession();
    editPmv(session);
    paintPpd(session);

    expect(session.chart.bandsOf(q.pmv)).toEqual(setLabel(pmvList, 3, "Fine"));
    const draft = bandsDraftOf(session);
    expect(draft.output).toBe(q.ppd);
    draft.setOutput(q.pmv);
    expect(draft.bands).toEqual(setLabel(pmvList, 3, "Fine"));

    draft.apply();

    expect(session.chart.output).toBe(q.pmv);
    expect(paintedFills(computation).map((fill) => fill.label)).toContain("Fine");
  });

  it("drops an edit made to the output left when another is picked in the same draft", () => {
    const { session } = exploreSession();
    const draft = bandsDraftOf(session);
    draft.setLabel(3, "Fine");

    draft.setOutput(q.ppd);
    draft.setOutput(q.pmv);

    expect(draft.bands).toEqual(pmvList);
    draft.apply();
    expect(session.chart.bands).toEqual(pmvList);
  });

  it("resets the draft's output alone: Reset bands on PPD leaves PMV's applied list as it was", () => {
    const { session } = exploreSession();
    editPmv(session);
    editBands(session, (draft) => {
      draft.setOutput(q.ppd);
      draft.addBand(0);
    });
    const draft = bandsDraftOf(session);

    draft.reset();

    expect(draft.output).toBe(q.ppd);
    expect(draft.bands).toEqual(ppdList);
    draft.apply();
    expect(session.chart.bands).toEqual(ppdList);
    expect(session.chart.bandsOf(q.pmv)).toEqual(setLabel(pmvList, 3, "Fine"));
  });

  it("is left as it was by a draft dropped unapplied", () => {
    const { session, computation } = exploreSession();
    const spec = computation.chart;
    const draft = bandsDraftOf(session);
    draft.setOutput(q.ppd);
    draft.addBand(0);

    expect(session.chart.output).toBe(q.pmv);
    expect(session.chart.toChartSettings().bandLists).toEqual(new Map());
    expect(computation.chart).toBe(spec);
    expect(bandsDraftOf(session).output).toBe(q.pmv);
  });

  it("keeps the output painted and every applied list across a model switch and back", () => {
    const { session, computation } = exploreSession();
    editPmv(session);
    paintPpd(session);
    const settings = session.chart.toChartSettings();

    session.setModel(utci);
    expect(session.chart.output).toBe(q.utci);
    session.setModel(pmvPpdAshrae);

    expect(session.chart.toChartSettings()).toEqual(settings);
    expect(paintedFills(computation).map((fill) => fill.color)).toEqual([bandColorWithoutClassifier]);
  });

  for (const type of [chartType.dynamic, chartType.psychrometric]) {
    it(`draws on the Standard page's ${type.label} chart the same Comfort zones whichever output Explore paints`, () => {
      const zonesOn = (paint: (session: Session) => void) => {
        const { session, computation } = exploreSession(type);
        paint(session);
        session.setAddress({ page: page.standard, model: pmvPpdAshrae });
        const spec = { traces: computation.chart?.traces ?? [] };
        return { fills: zoneFillsOf(spec).map((fill) => ({ label: fill.label, held: regionOf(spec, fill) })), bands: bandFillsOf(spec) };
      };

      const onPmv = zonesOn(() => {});
      const onPpd = zonesOn(paintPpd);

      expect(onPmv.fills.length).toBeGreaterThan(0);
      expect(onPpd).toEqual(onPmv);
      expect(onPpd.bands).toEqual([]);
    });
  }

  it("is carried by a link copied on Explore with every applied list, keyed by output, and opens to them", () => {
    const { session } = exploreSession();
    editPmv(session);
    paintPpd(session);

    const { session: opened, toasts } = firstLoadAt(explore, { link: toText(linkSessionOf(session), registeredModels), kept: undefined }, registeredModels);

    expect(toasts).toEqual([]);
    expect(opened.chart.toChartSettings()).toEqual(session.chart.toChartSettings());
    expect(opened.chart.output).toBe(q.ppd);
    expect(opened.chart.bandsOf(q.pmv)).toEqual(setLabel(pmvList, 3, "Fine"));
  });

  it("is not carried by a link copied on Standard, which opens on PMV with every list unset", () => {
    const { session } = exploreSession();
    editPmv(session);
    paintPpd(session);
    session.setAddress({ page: page.standard, model: pmvPpdAshrae });
    const standard: Address = { page: page.standard, model: pmvPpdAshrae };

    const { session: opened } = firstLoadAt(standard, { link: toText(linkSessionOf(session), registeredModels), kept: undefined }, registeredModels);

    expect(opened.chart.output).toBe(q.pmv);
    expect(opened.chart.toChartSettings().bandLists).toEqual(new Map());
  });

  it("is kept by the tab with every applied list, and read back after a reload", () => {
    const { session } = exploreSession();
    editPmv(session);
    paintPpd(session);

    const { session: reloaded } = firstLoadAt(explore, { link: undefined, kept: toText(session.toWrittenSession(), registeredModels) }, registeredModels);

    expect(reloaded.chart.toChartSettings()).toEqual(session.chart.toChartSettings());
  });
});

describe("The output Explore paints, on PHS", () => {
  const phsExplore: Address = { page: page.explore, model: phs };

  function phsSession(): Session {
    const session = new Session(phs);
    session.setAddress(phsExplore);
    return session;
  }

  it("offers the rectal, the core and the skin temperature, and starts on the rectal one, unset, on its one band below 38 °C", () => {
    const session = phsSession();

    expect(phs.scan.outputs.map(({ output }) => output)).toEqual([q.t_re, q.t_cr, q.t_sk]);
    expect(session.chart.output).toBe(q.t_re);
    expect(session.chart.bandsUnset).toBe(true);
    expect(session.chart.bands).toEqual(bandListUpTo(38));
  });

  it("starts the core temperature on one band below 38 °C and the skin temperature on one below 36 °C", () => {
    const draft = bandsDraftOf(phsSession());

    draft.setOutput(q.t_cr);
    expect(draft.bands).toEqual(bandListUpTo(38));
    draft.setOutput(q.t_sk);
    expect(draft.bands).toEqual(bandListUpTo(36));
  });

  it("sets the painted output's list by an Apply that changes nothing, and leaves it unset after a draft dropped", () => {
    const session = phsSession();
    const dropped = bandsDraftOf(session);
    dropped.addBand(0);
    expect(session.chart.bandsUnset).toBe(true);

    bandsDraftOf(session).apply();

    expect(session.chart.bandsUnset).toBe(false);
    expect(session.chart.bands).toEqual(bandListUpTo(38));
  });

  it("leaves an output not applied unset in a link and in the kept text, and unset on arrival", () => {
    const session = phsSession();
    editBands(session, (draft) => draft.setOutput(q.t_sk));
    const texts = [
      { link: toText(linkSessionOf(session), registeredModels), kept: undefined },
      { link: undefined, kept: toText(session.toWrittenSession(), registeredModels) },
    ];

    for (const text of texts) {
      const { session: opened } = firstLoadAt(phsExplore, text, registeredModels);
      expect(opened.chart.output).toBe(q.t_sk);
      expect(opened.chart.bandsUnset).toBe(false);
      expect(opened.chart.isUnset(q.t_re)).toBe(true);
      expect([...opened.chart.toChartSettings().bandLists.keys()]).toEqual([q.t_sk]);
    }
  });

  it("opens a link and a kept text written while the painted output is unset on that output, still unset", () => {
    const session = phsSession();
    const texts = [
      { link: toText(linkSessionOf(session), registeredModels), kept: undefined },
      { link: undefined, kept: toText(session.toWrittenSession(), registeredModels) },
    ];

    for (const text of texts) {
      const { session: opened } = firstLoadAt(phsExplore, text, registeredModels);
      expect(opened.chart.output).toBe(q.t_re);
      expect(opened.chart.bandsUnset).toBe(true);
    }
  });
});
