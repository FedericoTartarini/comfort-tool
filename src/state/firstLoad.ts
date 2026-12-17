import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { pagesOf, type Address } from "$lib/core/page";
import { toDecodedSession } from "$lib/core/shareLink";
import type { WrittenSession } from "$lib/core/writtenSession";
import type { Toast } from "./openSession";
import { Session } from "./session.svelte";

/** The texts a document load finds: the address's share link, and the one the tab kept; either may be absent. */
export interface LoadTexts {
  readonly link: string | undefined;
  readonly kept: string | undefined;
}

/** What the page opens on after a document load. */
export interface FirstLoad {
  readonly session: Session;
  /** The toasts the load raises, in order; none for a load that has nothing to say. */
  readonly toasts: readonly Toast[];
  /**
   * A link's text left waiting on the person's yes, because the tab kept a
   * session it would replace (rule 8), or `null`. Its toast waits with it:
   * a yes runs this load again with the text and nothing kept.
   */
  readonly waitingLink: string | null;
  /**
   * The toasts a no to the waiting link raises: the cut's, where the address
   * cut the kept session it keeps (decision 84, rule 4, and the user's ruling
   * on `.scratch/input-gate/` ticket 06); none while no link waits.
   */
  readonly declineToasts: readonly Toast[];
}

/**
 * The session a document load opens at `address` (ADR-0002 decision 63, rule
 * 3), and what it raises:
 *
 * - a link and nothing kept: the link's session, and no toast;
 * - a link over a kept session: the kept session, the link waiting, and
 *   nothing raised: a yes runs the load again, and a no raises the kept
 *   session's cut;
 * - a link refused: one that does not read back as written (decision 88,
 *   rule 4), or one whose session the move to the address below would cut,
 *   past its own model's bounds (rule 5) or past those of another model its
 *   path was changed to, judged before anything is asked: the kept session,
 *   else the address's model on its defaults, the toast, and nothing asked;
 * - no link: the kept session, else the defaults, and nothing raised, since
 *   the person typed no text; a kept text refused raises nothing.
 *
 * Whichever session opens is built under the model its text names and then
 * follows the address as at any arrival, converted and seeded and never asked
 * (rule 4, decision 32), and cut to its bounds. Only a kept session is ever
 * cut, since a link that would be cut is refused instead; the cut is one more
 * toast, after a refused link's (decision 84, rule 4, as revised by decision
 * 88).
 *
 * Touches no browser: the texts are read by the caller and handed in, so this
 * is the whole decision and is tested without one.
 */
export function firstLoadAt(address: Address, texts: LoadTexts, models: readonly ModelDeclaration[]): FirstLoad {
  const kept = texts.kept === undefined ? undefined : toDecodedSession(texts.kept, models);
  if (texts.link === undefined) {
    return loadAt(address, kept, []);
  }
  const written = toDecodedSession(texts.link, models);
  const linkSession = written && linkOpenedAt(address, written);
  if (!linkSession) {
    return loadAt(address, kept, ["linkRefused"]);
  }
  if (kept) {
    const load = loadAt(address, kept, []);
    return { ...load, toasts: [], waitingLink: texts.link, declineToasts: load.toasts };
  }
  return { session: linkSession, toasts: [], waitingLink: null, declineToasts: [] };
}

/**
 * The session a document load opens at an address that names no page and
 * model, Documentation's (ADR-0003 rule 1): the kept session on the model it
 * was kept on, else `fallbackModel` on its defaults, and on the first page that
 * model has, since the tab keeps no page. It follows that address as any load
 * does, so a kept value past its bound is cut, with the cut's toast. No link
 * is read there, so none is refused and none waits.
 */
export function firstLoadOffPage(fallbackModel: ModelDeclaration, kept: string | undefined, models: readonly ModelDeclaration[]): FirstLoad {
  const written = kept === undefined ? undefined : toDecodedSession(kept, models);
  const model = written?.model ?? fallbackModel;
  return loadAt({ page: pagesOf(model)[0], model }, written, []);
}

/**
 * The session a link's `written` session opens at `address`, or `undefined`
 * where the move there cuts a value or the atmospheric pressure, which
 * refuses the link (decision 88, rule 5): the cut is the arrival's own.
 */
function linkOpenedAt(address: Address, written: WrittenSession): Session | undefined {
  const session = new Session(written);
  return session.setAddress(address) ? undefined : session;
}

/**
 * The load of a session built from `written`, else the address's model on
 * its defaults, moved to `address`, with nothing waiting: `toasts`, and the
 * cut's after them where the move cut a value.
 */
function loadAt(address: Address, written: WrittenSession | undefined, toasts: readonly Toast[]): FirstLoad {
  const session = new Session(written ?? address.model);
  const cut = session.setAddress(address);
  return { session, toasts: cut ? [...toasts, "valuesCut"] : toasts, waitingLink: null, declineToasts: [] };
}
