import { copy } from "$lib/text/copy";
import type { ChartSpec } from "./charts/chartSpec";
import type { ChartType } from "./chartType";
import type { InputSummary } from "./inputSummary";
import type { ModelDeclaration } from "./modelDeclaration";

/**
 * The printed sizes of an Image (ADR-0002 decision 64, rule 5): Elsevier's
 * column widths, each with its plot area's ratio (decision 89, rule 5), a
 * choice, not a norm's: 4:3 in a single column, about 55 mm tall, and 16:9 in
 * a double one, about 97 mm. A closed set in the same shape as
 * `core/page.ts`'s, with no `id`: a size is in no link, so nothing ever
 * spells one.
 */
export interface ImageSize {
  readonly label: string;
  readonly widthMm: number;
  /** The plot area's width over its height. */
  readonly plotAspectRatio: number;
}

export const imageSize = {
  singleColumn: { label: "Single column", widthMm: 90, plotAspectRatio: 4 / 3 },
  doubleColumn: { label: "Double column", widthMm: 190, plotAspectRatio: 16 / 9 },
} as const satisfies Record<string, ImageSize>;

/** The file formats of an Image (decision 64, rule 5), with no `id`, as {@link ImageSize} has none. */
export interface ImageFormat {
  readonly label: string;
  /** The file name's, without its dot. */
  readonly extension: string;
}

export const imageFormat = {
  png: { label: "PNG", extension: "png" },
  svg: { label: "SVG", extension: "svg" },
} as const satisfies Record<string, ImageFormat>;

/** A PNG's pixels per printed inch (decision 64, rule 5). An SVG holds no pixels. */
export const PNG_RESOLUTION_DPI = 600;

/** The sizes of an Image's lettering in pt, at its printed width and at both sizes (decision 64, rule 5). */
export const imageLetteringPt = { title: 10, allOtherText: 8 } as const;

/** What Documentation's table of an Image's printed facts shows, and its search reads: each fact's name and value. */
export const imageReference = {
  /** The table's id, which an address's fragment names. */
  id: "image-sizes",
  label: copy.imageReference,
  rows: [
    ...Object.values(imageSize).map(({ label, widthMm }) => ({ name: copy.imageWidth(label), value: `${widthMm} mm` })),
    { name: copy.imageFormats, value: Object.values(imageFormat).map(({ label }) => label).join(", ") },
    { name: copy.imageResolution(imageFormat.png.label), value: `${PNG_RESOLUTION_DPI} dpi` },
    { name: copy.imageTitleLettering, value: `${imageLetteringPt.title} pt` },
    { name: copy.imageOtherLettering, value: `${imageLetteringPt.allOtherText} pt` },
  ],
} as const;

/**
 * What an Image shows, built at the click and handed to the chart adapter,
 * which draws it (decision 64, rule 7). It names nothing of Plotly.
 */
export interface ImageDescription {
  /** The chart the page shows, as the page holds it. */
  readonly chart: ChartSpec;
  /** Above the plot, or `null` for no title line at all. */
  readonly title: string | null;
  /** Under the chart, both or neither: `null` where the person left them out (decision 64, rule 2). */
  readonly summaryAndFooter: ImageSummaryAndFooter | null;
  readonly size: ImageSize;
}

/** The Input summary and, under it, the footer's lines of {@link imageFooter}. */
export interface ImageSummaryAndFooter {
  readonly summary: InputSummary;
  readonly footer: readonly string[];
}

/** `title` as the person left it: one that is empty or spaces alone is none (decision 64, rule 2). */
export function imageDescription(parts: {
  chart: ChartSpec;
  title: string;
  summaryAndFooter: ImageSummaryAndFooter | null;
  size: ImageSize;
}): ImageDescription {
  return {
    chart: parts.chart,
    title: parts.title.trim() === "" ? null : parts.title,
    summaryAndFooter: parts.summaryAndFooter,
    size: parts.size,
  };
}

/**
 * An Image's footer (decision 64, rule 4): the tool's name and version, then
 * the library's version and the day `madeAt` falls on in the machine's time
 * zone, as `CBE Thermal Comfort Tool 0.1.0` over
 * `jsthermalcomfort 1.4.0 · 2026-10-07`. Two lines at both sizes: as one, it
 * is wider than a single column's file. The versions are the package files'
 * at the build (`vite.config.js`).
 */
export function imageFooter(madeAt: Date): readonly string[] {
  const day = [madeAt.getFullYear(), madeAt.getMonth() + 1, madeAt.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");
  return [copy.footerTool(copy.appTitle, __APP_VERSION__), copy.footerLibrary(__LIBRARY_VERSION__, day)];
}

/**
 * The title an Image starts with (decision 64, rule 2): the model's label as
 * the model select shows it and the chart's, as `PMV / PPD (ASHRAE 55) · Psychrometric`.
 */
export function defaultImageTitle(model: ModelDeclaration, type: ChartType): string {
  return `${model.info.label} · ${type.label}`;
}

/** The file's name where its title leaves nothing to write (decision 64, rule 8). */
const FALLBACK_FILE_NAME = "thermal-comfort-chart";

/**
 * The downloaded file's name (decision 64, rule 8): the title, then the
 * size's label, each in lower case with every run of characters outside
 * `a-z` and `0-9` one hyphen, then the format's extension. A title that
 * leaves nothing, an empty one included, is {@link FALLBACK_FILE_NAME}.
 */
export function imageFileName(title: string, size: ImageSize, format: ImageFormat): string {
  return `${toFileNamePart(title) || FALLBACK_FILE_NAME}-${toFileNamePart(size.label)}.${format.extension}`;
}

function toFileNamePart(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
