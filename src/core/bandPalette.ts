import {
  DISCOMFORT_INDEX_INFO,
  HEAT_INDEX_ROTHFUSZ_INFO,
  HUMIDEX_INFO,
  PMV_PPD_ASHRAE_INFO,
  PMV_PPD_ISO_INFO,
  SPORTS_HEAT_STRESS_RISK_INFO,
  UTCI_INFO,
  type ClassifierBins,
} from "jsthermalcomfort";
import { classifierOf } from "./modelDeclaration";
import { lettering, palette } from "./palette";
import { quantities } from "./quantities";
import type { SlotHue } from "./slotAppearance";

/**
 * The band palettes of the app (ADR-0002 decisions 60 and 66). A classifier's
 * colours come from its palette in {@link classifierPalettes}, keyed by the
 * library's classifier object, by identity, as the quantity table is, and read
 * by its palette's rule; they are assigned by position in its bins, never by
 * label text, so the library owns the bands and the app owns only the colours.
 * The result table's Band badges read their fill and foreground from here
 * (`core/resultCell.ts`), as Explore's default Band list does its colours
 * (`core/bands.ts`), and both charts' chrome colours; a slot's own
 * colour is its hue (`core/slotAppearance.ts`).
 */

/** Colours by count, first first, as its source lists them. */
type ColorFamily = Readonly<Record<number, readonly string[]>>;

/*
 * RdBu and YlOrRd from ColorBrewer, at the counts the table reads,
 * copied from https://github.com/axismaps/colorbrewer (colorbrewer_schemes.js)
 * as hex. This product includes color specifications and designs developed by
 * Cynthia Brewer (http://colorbrewer.org/), licensed under the Apache License 2.0.
 */
const rdBu: ColorFamily = {
  7: ["#b2182b", "#ef8a62", "#fddbc7", "#f7f7f7", "#d1e5f0", "#67a9cf", "#2166ac"],
  11: ["#67001f", "#b2182b", "#d6604d", "#f4a582", "#fddbc7", "#f7f7f7", "#d1e5f0", "#92c5de", "#4393c3", "#2166ac", "#053061"],
};

const ylOrRd: ColorFamily = {
  5: ["#ffffb2", "#fecc5c", "#fd8d3c", "#f03b20", "#bd0026"],
  6: ["#ffffb2", "#fed976", "#feb24c", "#fd8d3c", "#f03b20", "#bd0026"],
  7: ["#ffffb2", "#fed976", "#feb24c", "#fd8d3c", "#fc4e2a", "#e31a1c", "#b10026"],
};

/** The colour families the table reads; the palette's test holds the slot hues apart from every colour of them. */
export const colorFamilies = { rdBu, ylOrRd } as const;

/**
 * A classifier's palette (ADR-0002 decision 66, rule 4). A sequential family
 * runs lightest first and is read at one more than the band count, its
 * lightest colour dropped, so no first band is near white. A diverging family
 * is read centred on the `neutral` band: at the odd count that covers the
 * longer side, the shorter side's surplus dropped from the neutral outward, so
 * each side keeps its darkest colours and the neutral its family's neutral.
 */
export type BandPalette =
  | {
      readonly kind: "sequential";
      readonly family: ColorFamily;
      /** The last band is outside every category, as ISO 7730's "none" is, and has no colour. */
      readonly lastBandUncoloured?: true;
    }
  | {
      readonly kind: "diverging";
      readonly family: ColorFamily;
      /** Read the family from its last colour to its first: RdBu runs hot to cold, a scale cold to hot. */
      readonly reversed?: true;
      /** The neutral band's index, 0 the first. */
      readonly neutral: number;
    };

/** The palettes {@link classifierPalettes} chooses from. */
export const palettes = {
  /** A scale around the neutral band `neutral`, cold blue to hot red. */
  diverging: (neutral: number): BandPalette => ({ kind: "diverging", family: rdBu, reversed: true, neutral }),
  /** A one-sided scale, safe to dangerous. */
  sequential: { kind: "sequential", family: ylOrRd },
  /** A one-sided scale of categories, whose last band, "none", is in none of them. */
  sequentialCategories: { kind: "sequential", family: ylOrRd, lastBandUncoloured: true },
} as const satisfies Record<string, BandPalette | ((neutral: number) => BandPalette)>;

/**
 * The colour of the one band an output without a Classifier starts on
 * (ADR-0002 decision 94, rule 2): the sequential palette's first band at the
 * fewest colours its family has, the safe end of a one-sided scale, so the
 * band reads as the values below its Edge.
 */
export const bandColorWithoutClassifier: string = (() => {
  const { family } = palettes.sequential;
  const fewest = Math.min(...Object.keys(family).map(Number));
  return sequentialColors((read) => family[read], fewest - 1)[0];
})();

/**
 * Every classifier the app paints, with its palette. A new classifier lands
 * here ahead of its model, its own commit with a test, as a new quantity lands
 * in the quantity table; a family gains the colours at a new count with it.
 * Each is read off its model info by the output it classifies, so an output
 * the info stops classifying fails here when the app loads.
 */
const classifierPalettes: ReadonlyMap<ClassifierBins, BandPalette> = new Map<ClassifierBins, BandPalette>([
  // Neutral is "Neutral", the fourth of seven.
  [classifierOf(PMV_PPD_ISO_INFO, quantities.tsv), palettes.diverging(3)],
  [classifierOf(PMV_PPD_ASHRAE_INFO, quantities.tsv), palettes.diverging(3)],
  [classifierOf(HEAT_INDEX_ROTHFUSZ_INFO, quantities.stress_category), palettes.sequential],
  [classifierOf(PMV_PPD_ISO_INFO, quantities.category), palettes.sequentialCategories],
  // Neutral is "no thermal stress", the sixth of ten.
  [classifierOf(UTCI_INFO, quantities.stress_category), palettes.diverging(5)],
  [classifierOf(DISCOMFORT_INDEX_INFO, quantities.discomfort_condition), palettes.sequential],
  [classifierOf(SPORTS_HEAT_STRESS_RISK_INFO, quantities.recommendation), palettes.sequential],
  [classifierOf(HUMIDEX_INFO, quantities.discomfort), palettes.sequential],
]);

/**
 * One colour per band of `bins`, in its order, read from its palette's family
 * by the palette's rule; `undefined` for a band its palette leaves unpainted.
 * Throws, naming the classifier by its first and last labels, when `table` has
 * no palette for it, its family has no colours at the count the rule reads, or
 * its neutral band is not one of its bands, rather than painting it half or
 * wrapping round. Only a test passes its own `table`.
 */
export function bandColors(
  bins: ClassifierBins,
  table: ReadonlyMap<ClassifierBins, BandPalette> = classifierPalettes,
): readonly (string | undefined)[] {
  const { labels } = bins;
  const count = labels.length;
  const name = `The classifier "${labels[0]}" … "${labels[count - 1]}"`;
  const bandPalette = table.get(bins);
  if (!bandPalette) {
    throw new Error(`${name} has no palette; add it to the band palette's table`);
  }
  const colorsAt = (read: number): readonly string[] => {
    const colors = bandPalette.family[read];
    if (!colors) {
      throw new Error(`${name} has ${count} bands, read at ${read} colours, a count its palette's colour family does not have`);
    }
    return colors;
  };
  if (bandPalette.kind === "sequential") {
    const ordered: (string | undefined)[] = [...sequentialColors(colorsAt, count)];
    if (bandPalette.lastBandUncoloured) {
      ordered[count - 1] = undefined;
    }
    return ordered;
  }
  const { neutral } = bandPalette;
  if (!Number.isInteger(neutral) || neutral < 0 || neutral >= count) {
    throw new Error(`${name} has ${count} bands, which cannot centre on a neutral band at index ${neutral}`);
  }
  const below = neutral;
  const above = count - 1 - neutral;
  const side = Math.max(below, above);
  const read = colorsAt(2 * side + 1);
  const colors = bandPalette.reversed ? [...read].reverse() : read;
  return [...colors.slice(0, below), colors[side], ...colors.slice(colors.length - above)];
}

/** A sequential family's colours for `count` bands, `colorsAt` reading it: at one more than `count`, its lightest dropped. */
function sequentialColors(colorsAt: (read: number) => readonly string[], count: number): readonly string[] {
  return colorsAt(count + 1).slice(1);
}

/**
 * Fill for the band labelled `label` in `bins`, as {@link bandColors} gives it;
 * `undefined` for a band left unpainted and for a label the classifier does
 * not name (NaN included — the model's own way of saying "past the last
 * Edge"). The app never calls `classifyFromBins` here: the value is already
 * the label the model returned, not a number to re-classify.
 */
export function colorForBand(bins: ClassifierBins, label: string | number): string | undefined {
  const index = bins.labels.indexOf(label as string);
  return index === -1 ? undefined : bandColors(bins)[index];
}

/** A `#rrggbb` hex as its three channels, 0 to 255. */
function channelsOf(hex: string): readonly number[] {
  return [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));
}

/** A `#rrggbb` hex's relative luminance, as WCAG 2 defines it (https://www.w3.org/TR/WCAG21/#dfn-relative-luminance). */
function relativeLuminance(hex: string): number {
  const [r, g, b] = channelsOf(hex).map((channel) => {
    const srgb = channel / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2's contrast ratio of two `#rrggbb` colours, 1 to 21. */
function contrastRatio(one: string, other: string): number {
  const [lighter, darker] = [relativeLuminance(one), relativeLuminance(other)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * The foreground of a Band badge filled with `fill` (ADR-0002 decision 85,
 * rule 3): the palette's foreground or white, the background's, whichever has
 * the higher contrast ratio with the fill; the foreground on a tie.
 */
export function foregroundOn(fill: string): string {
  return contrastRatio(palette.background, fill) > contrastRatio(palette.foreground, fill) ? palette.background : palette.foreground;
}

/**
 * Chart colours. Not bands — the Comfort zones and the markers are in their
 * slot's hue (`core/slotAppearance.ts`), the isolines are neutral chrome, and a
 * Band's Edge is one neutral line whatever the band's own colour. The chrome
 * is the interface's slate (`core/palette.ts`), so the page is one palette.
 */
export const chartColors = {
  /** A slot's marker: its hue. */
  marker: (hue: SlotHue): string => hue,
  /** A Comfort zone's outline: its slot's hue. */
  zoneLine: (hue: SlotHue): string => hue,
  zoneLineWidth: 1.5,
  /** A Band's Edge (ADR-0002 decision 62): darker than the isolines, so it reads over them, and thinner than a zone's outline. */
  bandLine: palette.mutedForeground,
  bandLineWidth: 1,
  /**
   * Fill of zone `level` of `levels` nested Comfort zones, 0 the outermost:
   * the slot's hue, its opacity rising evenly from 0.2 at the outermost, so
   * every zone shows on the background, to 0.4 at the innermost; a lone zone is
   * 0.4 (ADR-0002 decision 71).
   */
  zoneFill: (hue: SlotHue, level: number, levels: number): string =>
    `rgba(${channelsOf(hue).join(", ")}, ${0.2 + 0.2 * (levels === 1 ? 1 : level / (levels - 1))})`,
  /** The plot area's background, which a band painted nowhere shows: the palette's white `background`, as a card's. */
  plotBackground: palette.background,
  isoline: palette.lineStrong,
  isolineWidth: 1,
  saturationLine: palette.lineHeavy,
  saturationLineWidth: 1.5,
  markerEdge: palette.background,
  /** The hover readout on the pointer (ADR-0002 decision 67, rule 5): the page's text in its caption's size, on its background, bordered with a rule. */
  readoutFont: { family: lettering.family, size: lettering.captionSize, color: palette.foreground },
  readoutBackground: palette.background,
  readoutBorder: palette.border,
} as const;
