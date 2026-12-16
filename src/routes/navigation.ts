import { createRouter, type Routes } from "sv-router";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { page, type Address } from "$lib/core/page";
import {
  ariaCurrentOf,
  defaultModel,
  exploreSegmentsOf,
  modelByExploreSegment,
  modelBySegment,
  modelChoicesOn,
  routeSegmentsOf,
  standardLinks,
} from "./routeModels";
import { DOCUMENTATION_PATH, howItWorks, topicAt, type Topic } from "./topics";

export { ariaCurrentOf, defaultModel, modelChoicesOn, standardLinks };

/**
 * The only place sv-router is used (ADR §2). The app and its pages import
 * what they need from here — the address the route names, a path, a way to
 * move the address, a way to follow it, a way to take a click on a link, the
 * reading of a share link's parameter and the writing of a link to an address
 * — and never the router itself.
 */
const STANDARD_ROUTE = "/standard/:standard/:model";
/** The query parameter a share link carries its text in (ADR-0002 decision 63, rule 3). */
const SHARE_PARAMETER = "share";
/** Explore names the model alone: every model has the page, one with no standard included (ADR-0002 decision 57). */
const EXPLORE_ROUTE = "/explore/:model";
/**
 * Documentation's addresses (ADR-0003 rule 1 and its note on topics): its own,
 * and below it each other topic's. It is a screen and no Page, so it names no
 * model, `core`'s page table does not hold it, and no share link is read on it
 * or written to it.
 */
const DOCUMENTATION_ROUTE = DOCUMENTATION_PATH;
const TOPIC_ROUTE = `${DOCUMENTATION_PATH}/*` as const;

const routes = {
  hooks: { afterLoad: passAddressOn },
  [STANDARD_ROUTE]: () => import("./StandardPage.svelte"),
  [EXPLORE_ROUTE]: () => import("./ExplorePage.svelte"),
  [DOCUMENTATION_ROUTE]: () => import("./Documentation.svelte"),
  // Before "*", as sv-router tries the routes that end in one in the order written here.
  [TOPIC_ROUTE]: () => import("./Documentation.svelte"),
  // Anything else (including "/") lands on the page, and the address is then
  // corrected to the default model. sv-router matches with or without a
  // trailing slash.
  "*": () => import("./StandardPage.svelte"),
  // Only there for an sv-router matcher bug (0.18.1 and 0.19.0): match-route.js
  // treats the `hooks` key as a path, so "/hooks" looks up this entry and throws
  // when it is missing. With it, "/hooks" lands on the page and is corrected
  // like any other address that names no model.
  "/hooks": () => import("./StandardPage.svelte"),
} as const satisfies Routes;

const { p, navigate, isActive, route } = createRouter(routes);
export { Router } from "sv-router";

/** Hears an address that names a page and model, and the share link's text it carried, if any. */
type AddressFollower = (address: Address, link: string | undefined) => void;
/** Hears Documentation's address, which names neither, with the model a tab that kept no session opens on. */
type DocumentationFollower = (fallbackModel: ModelDeclaration) => void;

const addressFollowers = new Set<{ onAddress: AddressFollower; onDocumentation?: DocumentationFollower }>();

/**
 * Hear every address from now on — the one the app opens on, a typed URL,
 * back and forward, a link the router follows, and the app's own navigation —
 * and return the way to stop. This is the address's path, which never asks
 * (ADR-0002 decision 32), so the app hands over the session's `setAddress`,
 * and after in-app navigation the session finds the model already current.
 * The app follows it from before the router loads the first address, so that
 * address is heard too, and heard before any page exists.
 *
 * An address that carries a share link's text is heard with it (decision 63,
 * rule 3). Only a document load carries one: the router's own navigation
 * writes no query string, and the parameter is removed once heard.
 *
 * Documentation's address is heard by `onDocumentation` alone (ADR-0003 rule
 * 1), and so is every topic's: it moves no session, so the app opens one only
 * where the tab has none yet, and a page has nothing to hear. Documentation's
 * screen hears it to go to the address's fragment.
 */
export function followAddress(onAddress: AddressFollower, onDocumentation?: DocumentationFollower): () => void {
  const follower = { onAddress, onDocumentation };
  addressFollowers.add(follower);
  return () => {
    addressFollowers.delete(follower);
  };
}

/**
 * The router's after-load hook, run once the address has moved and the route's
 * params are set, and before the page it loaded is drawn. An address that
 * names no model opens the default model on the Standard page, handed on here
 * so the page drawn meanwhile has a session, and is corrected to say so. The
 * correction happens here rather than before it loads, because only now are
 * its params known; it is one more navigation, whose own run of this hook
 * hands the same address on again.
 *
 * A share link's text is handed on with the address, read as it stands: the
 * router's own reader of the query string converts what looks like a number.
 * It is then removed with the same replace, readable or not, so the address
 * bar holds the path alone and no history entry keeps it (ADR-0002 decision
 * 63, rule 3).
 *
 * A topic's address is left as it is (ADR-0003 rule 1): it names no model to
 * correct it to, and a share parameter on it is not read. One below
 * Documentation's that names no topic is corrected to Documentation's own.
 */
function passAddressOn(): void {
  if (isOnDocumentation()) {
    for (const { onDocumentation } of addressFollowers) {
      onDocumentation?.(defaultModel());
    }
    if (!topicAt(route.pathname)) {
      void navigate(DOCUMENTATION_ROUTE, { replace: true });
    }
    return;
  }
  const address = addressFromRoute();
  const handedOn = address ?? { page: page.standard, model: defaultModel() };
  const link = new URLSearchParams(window.location.search).get(SHARE_PARAMETER) ?? undefined;
  for (const { onAddress } of addressFollowers) {
    onAddress(handedOn, link);
  }
  if (!address || link !== undefined) {
    moveTo(handedOn, { replace: true });
  }
}

/**
 * Whether the address is one the router draws Documentation at: its own or
 * any below it, in any letter case, as the router matches a route. Its
 * `isActive` compares a route without parameters exactly.
 */
function isOnDocumentation(): boolean {
  return `${route.pathname.toLowerCase()}/`.startsWith(`${DOCUMENTATION_ROUTE}/`);
}

/** The topic the current URL names: How it works until an address that names none is corrected. */
export function topicFromRoute(): Topic {
  return topicAt(route.pathname) ?? howItWorks;
}

/**
 * The path a link to Documentation is written with. Such a link needs no
 * click handler: the router follows a click on an anchor of the app's own
 * origin itself, with no document load, and nothing is asked on the way
 * (ADR-0003 rule 1).
 */
export const documentationPath = p(DOCUMENTATION_ROUTE);

/** The path `address` is written to: Explore's, or else the Standard page's, which throws for a model with no standard. */
export function pathTo(address: Address): string {
  return address.page === page.explore
    ? p(EXPLORE_ROUTE, { params: exploreSegmentsOf(address.model) })
    : p(STANDARD_ROUTE, { params: routeSegmentsOf(address.model) });
}

/**
 * The share link to `address` carrying `text` (ADR-0002 decision 63, rule 7):
 * the origin, the address's path and the one parameter.
 */
export function shareLinkTo(address: Address, text: string): string {
  const url = new URL(pathTo(address), window.location.origin);
  url.searchParams.set(SHARE_PARAMETER, text);
  return url.href;
}

/**
 * Put `address` in the URL as a new history entry, which is what following a
 * link has always done: back returns to the page and model the person came
 * from. Every address `inAppNavigation` tells goes through here, so how a
 * person navigated does not change what back does.
 */
export function navigateTo(address: Address): void {
  moveTo(address, { replace: false });
}

/**
 * Move the URL to `address`, with no query string. `replace` rewrites the
 * entry rather than pushing one: an address that never named a model, or
 * that still carries a share link's text, is not somewhere back should return
 * to.
 */
function moveTo(address: Address, { replace }: { replace: boolean }): void {
  if (address.page === page.explore) {
    void navigate(EXPLORE_ROUTE, { params: exploreSegmentsOf(address.model), replace });
    return;
  }
  void navigate(STANDARD_ROUTE, { params: routeSegmentsOf(address.model), replace });
}

/**
 * Take over an ordinary click on a link so the page can act before the address
 * moves, and report whether it was taken over. sv-router listens for clicks on
 * `window`, so a handler on the anchor itself runs first, and the router skips
 * a click whose default is already prevented — preventing it is therefore the
 * whole of the interception, and the link keeps its address.
 *
 * Left alone: a click the browser will act on itself (a modifier key, a button
 * that is not the primary one) and a click something else has already handled.
 * These are the router's own tests of the event, so a click this declines is
 * one the router declines too, and the browser opens the link elsewhere — an
 * address arrival, which is the path that never asks. The router also tests
 * the anchor (`target`, `download`, the href's shape and origin); that stays
 * with whoever writes the anchor, as the navigation's links do.
 */
export function interceptLinkClick(event: MouseEvent): boolean {
  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.defaultPrevented
  ) {
    return false;
  }
  event.preventDefault();
  return true;
}

/** The page and model the current URL names, or `undefined` when it names no model. */
export function addressFromRoute(): Address | undefined {
  const params = route.params;
  const onExplore = isActive(EXPLORE_ROUTE);
  const model = onExplore ? modelByExploreSegment(params.model) : modelBySegment(params.standard, params.model);
  return model && { page: onExplore ? page.explore : page.standard, model };
}
