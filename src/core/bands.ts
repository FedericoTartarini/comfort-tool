import type { ClassifierBins } from "jsthermalcomfort";
import { bandColors, bandColorWithoutClassifier } from "./bandPalette";

/**
 * The Bands of one model as the Explore page paints them (ADR-0002 decision
 * 59): a read-only copy of the library's classifier — its Edges, its labels and
 * its inclusivity flag — with a colour per band, `undefined` for a band painted
 * nowhere; or, for an output the library does not classify, a list that began
 * as {@link bandListUpTo} its declared Edge (decision 94, rule 2). The three
 * arrays are of one length, every Edge finite. A list is itself a
 * `ClassifierBins`, so the library's `classifyFromBins` is handed it as it is
 * and the app writes no inclusivity rule.
 *
 * Built and changed here alone, by pure functions from a list to a list; a
 * band is named by its index, 0 the first, and its Edge is its upper one.
 */
export interface BandList extends ClassifierBins {
  readonly edges: readonly number[];
  readonly labels: readonly string[];
  readonly right: boolean;
  readonly colors: readonly (string | undefined)[];
}

/**
 * The default list of `bins`: a copy, coloured by position from the
 * classifier's palette. Colours are assigned here once; after that each band
 * carries its own.
 */
export function bandListOf(bins: ClassifierBins): BandList {
  return { edges: [...bins.edges], labels: [...bins.labels], right: bins.right, colors: bandColors(bins) };
}

/**
 * The default list of a scanned output the library does not classify, whose
 * declaration gives it `edge` (ADR-0002 decision 94, rule 2): one band up to
 * that Edge, with no label and {@link bandColorWithoutClassifier}'s colour, and
 * nothing painted above it. Without a classifier there is no inclusivity flag
 * to copy, so the list takes left-inclusive bins: a value on an Edge belongs
 * to the band above it, and on the last Edge to none.
 */
export function bandListUpTo(edge: number): BandList {
  return { edges: [edge], labels: [""], right: false, colors: [bandColorWithoutClassifier] };
}

/** Whether `text` is a six-digit hex colour, `#rrggbb`, as a colour input gives one. */
export function isHexColor(text: string): boolean {
  return /^#[0-9a-f]{6}$/i.test(text);
}

/**
 * The list a share link wrote for `bins` (ADR-0002 decision 63, rule 6): its
 * Edges, labels and colours, with the classifier's inclusivity flag, which is
 * not written. `undefined` for one no operation here could have built: no
 * band, arrays of unequal length, an Edge that is not finite, Edges that do
 * not rise strictly, or a colour that is not a six-digit hex colour.
 */
export function bandListFrom(bins: ClassifierBins, written: Pick<BandList, "edges" | "labels" | "colors">): BandList | undefined {
  const { edges, labels, colors } = written;
  const wellFormed =
    labels.length > 0 &&
    edges.length === labels.length &&
    colors.length === labels.length &&
    edges.every((edge) => Number.isFinite(edge)) &&
    edges.every((edge, index) => index === 0 || edges[index - 1] < edge) &&
    colors.every((color) => color === undefined || isHexColor(color));
  return wellFormed ? { edges: [...edges], labels: [...labels], right: bins.right, colors: [...colors] } : undefined;
}

/** The Edges either side of a band's own: `undefined` where there is none, under the first band's and over the last's. */
export interface EdgeNeighbours {
  readonly below?: number;
  readonly above?: number;
}

/** The Edges band `index`'s own lies between. */
export function edgeNeighbours(list: BandList, index: number): EdgeNeighbours {
  const { edges } = list;
  return { below: index === 0 ? undefined : edges[index - 1], above: index === edges.length - 1 ? undefined : edges[index + 1] };
}

/** Whether band `index`'s Edge at `edge` keeps the Edges in order: strictly between its neighbours, where each exists. */
export function isEdgeInOrder(list: BandList, index: number, edge: number): boolean {
  const { below = Number.NEGATIVE_INFINITY, above = Number.POSITIVE_INFINITY } = edgeNeighbours(list, index);
  return below < edge && edge < above;
}

/**
 * Band `index`'s Edge moved to `edge`, which must keep the Edges in order
 * ({@link isEdgeInOrder}). Otherwise the move is refused and `list` itself is
 * returned.
 */
export function moveEdge(list: BandList, index: number, edge: number): BandList {
  return isEdgeInOrder(list, index, edge) ? { ...list, edges: withReplaced(list.edges, index, edge) } : list;
}

/**
 * Band `index` split at the midpoint of its interval by a new Edge: the upper
 * half keeps the band's label and colour, the lower half has an empty label
 * and no colour, so nothing already painted changes colour.
 *
 * The first band is open below, so its midpoint is taken down to the next
 * Edge below its own in `classifier`, the list's default; with none there,
 * the new Edge is one unit below its upper one.
 */
export function addEdge(list: BandList, index: number, classifier: ClassifierBins): BandList {
  const upper = list.edges[index];
  const split = index === 0 ? firstBandSplit(upper, classifier) : (list.edges[index - 1] + upper) / 2;
  return {
    ...list,
    edges: withInserted(list.edges, index, split),
    labels: withInserted(list.labels, index, ""),
    colors: withInserted(list.colors, index, undefined),
  };
}

/**
 * Band `index` removed by deleting its upper Edge, which merges it into the
 * band above, keeping that band's label and colour. The last band has none
 * above, so it merges into the one below, which keeps its own and takes the
 * last Edge. The only band is never removed: `list` itself is returned.
 */
export function removeEdge(list: BandList, index: number): BandList {
  const count = list.labels.length;
  if (count === 1) {
    return list;
  }
  return {
    ...list,
    edges: withRemoved(list.edges, index === count - 1 ? index - 1 : index),
    labels: withRemoved(list.labels, index),
    colors: withRemoved(list.colors, index),
  };
}

/** Band `index` relabelled `label`. */
export function setLabel(list: BandList, index: number, label: string): BandList {
  return { ...list, labels: withReplaced(list.labels, index, label) };
}

/** Band `index` recoloured `color`, or left unpainted for `undefined`. */
export function setColor(list: BandList, index: number, color: string | undefined): BandList {
  return { ...list, colors: withReplaced(list.colors, index, color) };
}

/** The new Edge that splits a first band whose upper Edge is `upper` (see {@link addEdge}). */
function firstBandSplit(upper: number, classifier: ClassifierBins): number {
  const below = classifier.edges.filter((edge) => edge < upper);
  return below.length === 0 ? upper - 1 : (below[below.length - 1] + upper) / 2;
}

function withInserted<T>(items: readonly T[], index: number, item: T): T[] {
  return [...items.slice(0, index), item, ...items.slice(index)];
}

function withRemoved<T>(items: readonly T[], index: number): T[] {
  return [...items.slice(0, index), ...items.slice(index + 1)];
}

function withReplaced<T>(items: readonly T[], index: number, item: T): T[] {
  return items.map((existing, position) => (position === index ? item : existing));
}
