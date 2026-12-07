/**
 * The design's named colours (ADR-0002 decision 66). The charts read them as
 * values, through the chart colours (`core/bandPalette.ts`) and the slot
 * appearances (`core/slotAppearance.ts`); the interface reads the same hex
 * values as the stylesheet's tokens (`app.css`), and a test holds the two
 * files to one another. Hue is spent on data alone: the slots' hues here, the
 * bands' in the band palette; the interface itself is the brand blue and
 * slate, with red, amber and green for its three marks, `destructive`,
 * `warning` and `success`, and the amber's tint for the beta notice's band.
 */

/** The text's ink, which slot 1 is drawn in too. */
const FOREGROUND = "#0f172a";

export const palette = {
  /**
   * UC Berkeley's blue, the one blue (decision 73, rule 3): the current navigation item, the primary button, the
   * focus ring, links.
   */
  brand: "#003262",
  /** Text. */
  foreground: FOREGROUND,
  /** Captions, bound text, legend text, a Band's Edge line. */
  mutedForeground: "#64748b",
  /** Input borders, table row lines, the sidebar's separator, the band an output without a Classifier starts on. */
  border: "#e2e8f0",
  /** The isolines. */
  lineStrong: "#cbd5e1",
  /** The saturation line. */
  lineHeavy: "#94a3b8",
  /** The page's background and a field's tint. */
  pageBackground: "#f8fafc",
  /** A panel's and the plot's background. */
  background: "#ffffff",
  /** An entry out of range, a refused Edge, a yes-or-no output's No (ADR-0002 decision 98, rule 2). */
  destructive: "#dc2626",
  /** A result row's violation icon (ADR-0002 decision 85, rule 5): the interface's second hue, beside `destructive`. */
  warning: "#d97706",
  /** The beta notice's band (ADR-0002 decision 97): the warning's amber as a pale tint, which the text's ink reads on. */
  warningTint: "#fef3c7",
  /** A yes-or-no output's Yes (ADR-0002 decision 98, rule 2): a green that reads as text on a panel and on the page. */
  success: "#15803d",
  /**
   * One hue per slot, by position: the text's ink, then Okabe–Ito's bluish
   * green and reddish purple, which colour-blind readers tell apart, and none
   * of them a colour of RdBu's or YlOrRd's. Slot 1 is the ink in place of
   * Okabe–Ito's blue, which met RdBu's blues on Explore (decision 93, rule 6).
   */
  slots: [FOREGROUND, "#009e73", "#cc79a7"],
} as const;

/**
 * The design's one family and its caption's size in px (the Phase 5c spec's
 * Type), which the charts letter in; the stylesheet writes them as
 * `--font-sans` and `--font-size-caption`, and the same test holds the two.
 */
export const lettering = {
  family: '"Geist Variable", ui-sans-serif, system-ui, sans-serif',
  captionSize: 12,
} as const;
