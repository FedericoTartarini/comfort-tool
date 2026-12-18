import { Standard } from "jsthermalcomfort";
import type { StandardId } from "jsthermalcomfort";
import { copy } from "$lib/text/copy";

/**
 * Label and route segment for a library `Standard`, its year included, derived
 * from its key rather than written down per standard (ADR-0002 decisions 6 and 86):
 * `iso_7730_2005` → "ISO 7730:2005", `iso-7730-2005`.
 */
export interface StandardEntry {
  readonly id: StandardId;
  /** As the sidebar, the Explore select's group heading and the Input summary write it. */
  readonly label: string;
  readonly routeSegment: string;
  /** Its publisher's own page for this edition, which Documentation links to (ADR-0003's note on topics). None where nobody has added one. */
  readonly officialAddress?: string;
}

/**
 * Each showed the edition its key names: the four earlier addresses were opened
 * and read 2026-12-16, and ISO 7243:2017 and ISO 11079:2007 were opened in a
 * browser by Yehui on 2026-12-18 (iso.org refuses automated fetches). CEN's
 * site refuses its address without the `cs` part.
 */
const officialAddresses: Partial<Record<StandardId, string>> = {
  [Standard.ashrae_55_2023]: "https://www.ashrae.org/technical-resources/bookstore/standard-55-thermal-environmental-conditions-for-human-occupancy",
  [Standard.iso_7730_2025]: "https://www.iso.org/standard/85803.html",
  [Standard.iso_7933_2023]: "https://www.iso.org/standard/78240.html",
  [Standard.iso_7243_2017]: "https://www.iso.org/standard/67188.html",
  [Standard.iso_11079_2007]: "https://www.iso.org/standard/38900.html",
  [Standard.en_16798_1_2019]:
    "https://standards.cencenelec.eu/ords/f?p=CEN:110:::::FSP_PROJECT,FSP_ORG_ID:41425,6138&cs=1C5518092AF3F3DB9EDE7044080D0CF08",
};

const STANDARD_KEY = /^([a-z]+)_(\d+)(?:_(\d+))?_(\d{4})$/;

/**
 * Reads a `Standard` key as body, number, an optional part, and year; a part
 * joins the number with a hyphen: `en_16798_1_2019` → "EN 16798-1:2019",
 * `en-16798-1-2019`. Throws, naming the key, for any other shape.
 */
export function parseStandardKey(key: string): Pick<StandardEntry, "label" | "routeSegment"> {
  const match = STANDARD_KEY.exec(key);
  if (!match) {
    throw new Error(`Cannot parse standard key "${key}" as "<body>_<number>[_<part>]_<year>"`);
  }
  const [, body, number, part, year] = match;
  const fullNumber = part === undefined ? number : `${number}-${part}`;
  return { label: copy.standardLabel(`${body.toUpperCase()} ${fullNumber}`, year), routeSegment: `${body}-${fullNumber}-${year}` };
}

/** Every standard the library names, in `Standard`'s own key order. */
export const standards: readonly StandardEntry[] = (Object.keys(Standard) as (keyof typeof Standard)[]).map((key) => {
  const parsed = parseStandardKey(key);
  return { id: Standard[key], ...parsed, officialAddress: officialAddresses[Standard[key]] };
});

/** Whether `standard`'s key reads with the body `ashrae`, as `ashrae_55_2023` does. */
export function isAshraeStandard(standard: StandardId): boolean {
  return (Object.keys(Standard) as (keyof typeof Standard)[]).some((key) => Standard[key] === standard && STANDARD_KEY.exec(key)?.[1] === "ashrae");
}

export function standardEntryFor(standard: StandardId): StandardEntry {
  const row = standards.find((entry) => entry.id === standard);
  if (!row) {
    throw new Error(`No entry declared for standard "${standard}"`);
  }
  return row;
}
