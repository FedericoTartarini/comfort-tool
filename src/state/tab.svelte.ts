import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import type { Address } from "$lib/core/page";
import { Computation } from "./compute.svelte";
import { firstLoadAt, firstLoadOffPage, type FirstLoad } from "./firstLoad";
import { clearKeptText, readKeptText } from "./keptText";
import type { OpenSession, Toast } from "./openSession";

/**
 * What the root holds about the tab beside its open session, and not in it
 * (ADR-0002 decision 63): the open session and a share link waiting on the
 * person's answer. It replaces the session one way, which Reset and a link's
 * yes both call (rule 8), and hands the toast a load gives to the root's
 * `ontoast`, which raises it (decision 84, rule 7). Reads and clears what
 * the tab kept; writing it is the app's, at every change of the session.
 */
export class Tab {
  readonly #models: readonly ModelDeclaration[];
  readonly #ontoast: (toast: Toast) => void;
  /** Set by the first address, and again by each replacement. Replaced whole, so `$state.raw`. */
  #opened = $state.raw<OpenSession>();
  #waitingLink = $state<string | null>(null);
  /** What a no to the waiting link raises, held while it waits (`FirstLoad.declineToasts`); not read by the page, so plain. */
  #declineToasts: readonly Toast[] = [];
  #replacements = $state(0);

  constructor(models: readonly ModelDeclaration[], ontoast: (toast: Toast) => void) {
    this.#models = models;
    this.#ontoast = ontoast;
  }

  /** The open session and its computation, or `undefined` until the first address opens them. */
  get opened(): OpenSession | undefined {
    return this.#opened;
  }

  /**
   * A share link's text waiting on the person's yes, because the tab kept a
   * session it would replace (rule 8), or `null`. The question stands exactly
   * while there is one.
   */
  get waitingLink(): string | null {
    return this.#waitingLink;
  }

  /**
   * Counts the replacements of the session. A page reads the open session
   * once, when it is created, so a new one is not told to it: the router is
   * created again on each count, and the page with it (rule 8).
   */
  get replacements(): number {
    return this.#replacements;
  }

  /**
   * An address, and the share link's text it carried if any. The first opens
   * the session on its page and model, from its link or what the tab kept;
   * every one after it — back and forward, the app's own navigation — moves
   * the session there, and raises the cut's toast where that cut a value
   * (decision 84, rule 4). This is the address's path, and it never asks.
   */
  arrive(address: Address, link: string | undefined): void {
    if (this.#opened) {
      if (this.#opened.session.setAddress(address)) {
        this.#ontoast("valuesCut");
      }
      return;
    }
    this.#openAt(address, link);
  }

  /**
   * An address that names no page and model, Documentation's (ADR-0003 rule
   * 1): the open session stays as it is, a switch's question left standing
   * answered with a no, as at any arrival, and a tab with none opens what it
   * kept, else `fallbackModel` on its defaults. No link is read there.
   */
  arriveOffPage(fallbackModel: ModelDeclaration): void {
    if (this.#opened) {
      this.#opened.session.declineSwitch();
      return;
    }
    this.#open(firstLoadOffPage(fallbackModel, readKeptText(), this.#models));
  }

  /** Replace the session with the defaults, once the person has said yes to Reset. */
  reset(): void {
    this.#replace(undefined);
  }

  /** The person said yes to the waiting link: the session is replaced by the link's. */
  acceptLink(): void {
    if (this.#waitingLink === null) {
      throw new Error("A link was accepted while none waited");
    }
    this.#replace(this.#waitingLink);
  }

  /**
   * The person said no to the waiting link: it is dropped, and the session
   * kept where the address moved it, with the toast of the cut that move
   * made, if it made one.
   */
  declineLink(): void {
    this.#waitingLink = null;
    for (const toast of this.#declineToasts) {
      this.#ontoast(toast);
    }
    this.#declineToasts = [];
  }

  /**
   * Run the first address's load at `address`, with `link` and what the tab
   * kept: the session it opens and the link it leaves waiting, each in place
   * of what was there, and the toasts it raises.
   */
  #openAt(address: Address, link: string | undefined): void {
    this.#open(firstLoadAt(address, { link, kept: readKeptText() }, this.#models));
  }

  /** Open what `load` opens: its session and waiting link in place of what was there, and its toasts raised. */
  #open(load: FirstLoad): void {
    this.#opened = { session: load.session, computation: new Computation(load.session) };
    this.#waitingLink = load.waitingLink;
    this.#declineToasts = load.declineToasts;
    for (const toast of load.toasts) {
      this.#ontoast(toast);
    }
  }

  /**
   * Replace the tab's session (rule 8): forget what the tab kept and run the
   * first address's load again on the page and model the session is on, given
   * `link`. With nothing kept the load opens the link's session, or for
   * Reset's `undefined` the defaults, so neither caller holds a list of what
   * it replaces.
   */
  #replace(link: string | undefined): void {
    if (!this.#opened) {
      throw new Error("The session was replaced before the address opened it");
    }
    const { page, model } = this.#opened.session;
    clearKeptText();
    this.#openAt({ page, model }, link);
    this.#replacements += 1;
  }
}
