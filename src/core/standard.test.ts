import { describe, expect, it } from "vitest";
import { Standard } from "jsthermalcomfort";
import { isAshraeStandard, parseStandardKey, standardEntryFor, standards } from "./standard";

describe("standards", () => {
  it("derives a label and a route segment, each with the year, from each Standard key", () => {
    const named = standards.map(({ id, label, routeSegment }) => ({ id, label, routeSegment }));

    expect(named).toContainEqual({ id: Standard.ashrae_55_2023, label: "ASHRAE 55:2023", routeSegment: "ashrae-55-2023" });
    expect(named).toContainEqual({ id: Standard.iso_7730_2005, label: "ISO 7730:2005", routeSegment: "iso-7730-2005" });
    expect(named).toContainEqual({ id: Standard.iso_7730_2025, label: "ISO 7730:2025", routeSegment: "iso-7730-2025" });
    expect(named).toContainEqual({ id: Standard.iso_9920_2007, label: "ISO 9920:2007", routeSegment: "iso-9920-2007" });
    expect(named).toContainEqual({ id: Standard.iso_7933_2004, label: "ISO 7933:2004", routeSegment: "iso-7933-2004" });
    expect(named).toContainEqual({ id: Standard.iso_7933_2023, label: "ISO 7933:2023", routeSegment: "iso-7933-2023" });
    expect(named).toContainEqual({ id: Standard.iso_7243_2017, label: "ISO 7243:2017", routeSegment: "iso-7243-2017" });
    expect(named).toContainEqual({ id: Standard.iso_11079_2007, label: "ISO 11079:2007", routeSegment: "iso-11079-2007" });
    expect(named).toContainEqual({ id: Standard.en_16798_1_2019, label: "EN 16798-1:2019", routeSegment: "en-16798-1-2019" });
    expect(standards).toHaveLength(Object.keys(Standard).length);
  });

  it("names every Standard key with its year, in its label and in its route segment", () => {
    for (const key of Object.keys(Standard) as (keyof typeof Standard)[]) {
      const year = key.slice(-4);
      const { label, routeSegment } = standardEntryFor(Standard[key]);
      expect(label, key).toMatch(new RegExp(`^[A-Z]+ \\d+(-\\d+)?:${year}$`));
      expect(routeSegment, key).toBe(key.replace(/_/g, "-"));
    }
  });

  it("gives no two standards one route segment", () => {
    const segments = standards.map((entry) => entry.routeSegment);
    expect(new Set(segments).size).toBe(segments.length);
  });

  it("preserves Standard's own key order", () => {
    expect(standards.map((entry) => entry.id)).toEqual(Object.values(Standard));
  });
});

describe("a standard's official address", () => {
  it("is an https address no other standard has, where a standard has one", () => {
    const addresses = standards.flatMap(({ officialAddress }) => officialAddress ?? []);

    expect(addresses).not.toEqual([]);
    expect(new Set(addresses).size).toBe(addresses.length);
    for (const address of addresses) {
      expect(new URL(address).protocol, address).toBe("https:");
    }
  });
});

describe("isAshraeStandard", () => {
  it("answers yes for the standard whose key body is ashrae, and no for every other", () => {
    for (const [key, standard] of Object.entries(Standard)) {
      expect(isAshraeStandard(standard), key).toBe(key.startsWith("ashrae_"));
    }
    expect(isAshraeStandard(Standard.ashrae_55_2023)).toBe(true);
  });
});

describe("parseStandardKey", () => {
  it("joins a part to the number with a hyphen, in the label and in the route segment", () => {
    expect(parseStandardKey("en_16798_1_2019")).toEqual({ label: "EN 16798-1:2019", routeSegment: "en-16798-1-2019" });
  });

  it("reads a key with no part as before", () => {
    expect(parseStandardKey("iso_7933_2023")).toEqual({ label: "ISO 7933:2023", routeSegment: "iso-7933-2023" });
  });

  it.each(["iso_7730", "ISO_7730_2005", "iso_7730_2005_extra", "iso__2005", "7730_2005"])("throws on %s, naming it", (key) => {
    expect(() => parseStandardKey(key)).toThrow(`"${key}"`);
  });
});
