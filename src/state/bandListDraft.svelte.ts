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

/** An Edge move refused for falling out of order: the Edge typed, and the Edges it had to fall between then. */
export interface EdgeRefusal extends EdgeNeighbours {
  readonly edge: number;
}

/**
 * A copy of one model's Band list, which the Bands dialog edits (ADR-0002
 * decision 84, rule 6): the edits the chart settings' list takes, made by the
 * Band list module's operations on the copy, and Reset to the list the model
 * starts on. The chart never reads it; Apply writes it through the chart
 * settings, and a draft dropped unapplied changes nothing. Built by
 * `ChartState.draftBands`.
 */
export class BandListDraft {
  /** The Band list the model starts on, which Reset returns to and Add reads. */
  readonly #defaultBands: BandList;
  /** Where Add puts the first Edge of a band open both ways: the Slot's value of the scanned output when the draft began. */
  readonly #firstEdge: number;
  readonly #write: (list: BandList) => void;
  // Replaced whole, never mutated, so `$state.raw`.
  #bands: BandList;
  /** Each Edge whose last move was refused, by band. */
  #refusals: ReadonlyMap<number, EdgeRefusal>;

  /**
   * A draft of `bands`, the list that began as `defaultBands`, which Apply
   * hands to `write`; `firstEdge` is the Slot's current value of the scanned
   * output, where Add starts the first Edge of the one band of a model the
   * library does not classify (ADR-0002 decision 93, rule 8).
   */
  constructor(bands: BandList, defaultBands: BandList, firstEdge: number, write: (list: BandList) => void) {
    this.#defaultBands = defaultBands;
    this.#firstEdge = firstEdge;
    this.#write = write;
    this.#bands = $state.raw(bands);
    this.#refusals = $state.raw(new Map());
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
    this.#reshape(addEdge(this.#bands, index, this.#defaultBands, this.#firstEdge));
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

  /** The list the model starts on again, in the draft alone until Apply. */
  reset(): void {
    this.#reshape(this.#defaultBands);
  }

  /** The draft written as the chart's Band list. */
  apply(): void {
    this.#write(this.#bands);
  }

  /** The list replaced by one whose bands may stand in other places, so no refusal still names its Edge. */
  #reshape(list: BandList): void {
    this.#bands = list;
    this.#refusals = new Map();
  }
}
