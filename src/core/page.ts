import { adaptiveChartOf, standardOf, type ModelDeclaration } from "./modelDeclaration";

/**
 * The app's pages (ADR-0002 decision 57). A closed set in the same shape as
 * `core/quantities.ts`'s table: `as const` objects referenced by identity,
 * never by string key.
 */
export interface Page {
  readonly id: string;
  readonly label: string;
}

export const page = {
  standard: { id: "standard", label: "Standard" },
  explore: { id: "explore", label: "Explore" },
  timeSeries: { id: "time-series", label: "Time-series" },
} as const satisfies Record<string, Page>;

/**
 * Whether the charts on `onPage` paint the Band list of the output the model
 * paints: on Explore alone (ADR-0002 decision 58). A share link carries the
 * output painted and the applied lists where they are painted (decision 63,
 * rule 5; decision 94, rule 7).
 */
export function paintsBandsOn(onPage: Page): boolean {
  return onPage === page.explore;
}

/**
 * Whether `onPage` shows `model`'s Chart card: wherever a chart of the model
 * paints something there (ADR-0002 decision 93 rule 9). Explore paints the
 * Band list, or the adaptive chart's zones, for every model. Standard paints
 * the scan's Comfort zones or the adaptive chart's zones, so a model with
 * neither, such as PHS, has a Standard page of the Input panel and the Result
 * table alone.
 */
export function hasChartCardOn(model: ModelDeclaration, onPage: Page): boolean {
  if (onPage !== page.standard) {
    return true;
  }
  return model.scan?.comfortZones !== undefined || adaptiveChartOf(model) !== undefined;
}

/** Where the address points: a page, and the model it is open on. */
export interface Address {
  readonly page: Page;
  readonly model: ModelDeclaration;
}

/**
 * The pages `model` has, in the set's order. Read, never declared: Standard
 * needs the model's standard, Explore every model has, and Time-series needs
 * the declaration's `timeSeries`.
 */
export function pagesOf(model: ModelDeclaration): Page[] {
  return [
    ...(standardOf(model) === undefined ? [] : [page.standard]),
    page.explore,
    ...(model.timeSeries ? [page.timeSeries] : []),
  ];
}
