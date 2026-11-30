import {
  addEdge,
  edgeNeighbours,
  isEdgeInOrder,
  moveEdge,
  removeEdge,
  setColor,
  setLabel,
  type BandList,
  type EdgeNeighbours,
} from "$lib/core/bands";
import type { Quantity } from "$lib/core/quantities";

/** An Edge move refused for falling out of order: the Edge typed, and the Edges it had to fall between then. */
export interface EdgeRefusal extends EdgeNeighbours {
  readonly edge: number;
}

/** Where a draft reads each output's Band lists: the chart settings it is a draft of. */
export interface DraftedBandLists {
  /** The list `output` paints now: the one last applied to it, or its default while it is unset. */
  bandsOf(output: Quantity): BandList;
  /** The list `output` starts on. */
  defaultBandsOf(output: Quantity): BandList;
  /** Whether `output` has no Classifier and no Apply has written its list. */
  isUnset(output: Quantity): boolean;
}

/**
 * A copy of the output one model paints and of that output's Band list, which
 * the Bands dialog edits (ADR-0002 decision 84, rule 6; decision 94, rule 5):
 * the edits the chart settings' list takes, made by the Band list module's
 * operations on the copy, Reset to the list the output starts on, and the
 * output picked, which swaps the copy for that output's list as the chart
 * settings hold it. The chart never reads it; Apply writes the output and its
 * list through the chart settings, and a draft dropped unapplied changes
 * nothing. Built by `ChartState.draftBands`.
 */
export class BandListDraft {
  readonly #lists: DraftedBandLists;
  readonly #write: (output: Quantity, list: BandList) => void;
  // Replaced whole, never mutated, so `$state.raw`.
  #output: Quantity;
  #bands: BandList;
  /** Each Edge whose last move was refused, by band. */
  #refusals: ReadonlyMap<number, EdgeRefusal>;

  /** A draft of `output` and the list `lists` give it, which Apply hands to `write`. */
  constructor(output: Quantity, lists: DraftedBandLists, write: (output: Quantity, list: BandList) => void) {
    this.#lists = lists;
    this.#write = write;
    this.#output = $state.raw(output);
    this.#bands = $state.raw(lists.bandsOf(output));
    this.#refusals = $state.raw(new Map());
  }

  /** The output the draft's list cuts, which Apply makes the one painted. */
  get output(): Quantity {
    return this.#output;
  }

  /**
   * `output` picked: the list becomes that output's as the chart settings
   * hold it, and any edit made in this draft to the list of the output left is
   * dropped.
   */
  setOutput(output: Quantity): void {
    if (output === this.#output) {
      return;
    }
    this.#output = output;
    this.#reshape(this.#lists.bandsOf(output));
  }

  /** Whether the draft's output is unset in the chart settings, edited here or not: Apply sets it. */
  get unset(): boolean {
    return this.#lists.isUnset(this.#output);
  }

  get bands(): BandList {
    return this.#bands;
  }

  /** Whether band `index`'s Edge at `edge`, in the output's SI unit, keeps the Edges in order: the Edge box's verdict. */
  isInOrder(index: number, edge: number): boolean {
    return isEdgeInOrder(this.#bands, index, edge);
  }

  /**
   * Band `index`'s Edge moved to `edge`, in the output's SI unit, unless it
   * falls at or beyond a neighbour: then the list is left as it was, and the
   * refusal is kept until that Edge is next moved or typed.
   */
  moveEdge(index: number, edge: number): void {
    const refusals = new Map(this.#refusals);
    const moved = moveEdge(this.#bands, index, edge);
    if (moved === this.#bands) {
      refusals.set(index, { edge, ...edgeNeighbours(this.#bands, index) });
    } else {
      this.#bands = moved;
      refusals.delete(index);
    }
    this.#refusals = refusals;
  }

  /**
   * A new value begun in band `index`'s Edge box: the refusal of the last one,
   * whose words name it, is dropped, so the cell never speaks of a value no
   * longer typed.
   */
  startTypingEdge(index: number): void {
    if (this.#refusals.has(index)) {
      const refusals = new Map(this.#refusals);
      refusals.delete(index);
      this.#refusals = refusals;
    }
  }

  /** Why band `index`'s Edge was last refused, or `undefined` where its last move was taken or none was made, or it has been typed since. */
  refusalAt(index: number): EdgeRefusal | undefined {
    return this.#refusals.get(index);
  }

  /** Band `index` split by a new Edge ({@link addEdge}), the lower half unlabelled and uncoloured. */
  addBand(index: number): void {
    this.#reshape(addEdge(this.#bands, index, this.#lists.defaultBandsOf(this.#output)));
  }

  /** Band `index` merged into the band above, the last into the one below; the only band stays. */
  removeBand(index: number): void {
    this.#reshape(removeEdge(this.#bands, index));
  }

  setLabel(index: number, label: string): void {
    this.#bands = setLabel(this.#bands, index, label);
  }

  /** Band `index` recoloured, or painted nowhere for `undefined`. */
  setColor(index: number, color: string | undefined): void {
    this.#bands = setColor(this.#bands, index, color);
  }

  /** The list the draft's output starts on again, in the draft alone until Apply; every other output's list is left as it is. */
  reset(): void {
    this.#reshape(this.#lists.defaultBandsOf(this.#output));
  }

  /** The draft written: its output the one painted, and its list that output's Band list. */
  apply(): void {
    this.#write(this.#output, this.#bands);
  }

  /** The list replaced by one whose bands may stand in other places, so no refusal still names its Edge. */
  #reshape(list: BandList): void {
    this.#bands = list;
    this.#refusals = new Map();
  }
}
