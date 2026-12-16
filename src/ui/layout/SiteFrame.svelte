<!--
  The frame every screen of the app stands in (ADR-0003 rule 1; ADR-0002
  decision 73, rules 5 and 10): the beta notice, the header, one region for the
  screen's own content, and the footer, in a column at least the window's
  height. It holds no sidebar and no card and needs no sidebar provider: a
  screen with a sidebar hands in its toggle and puts the sidebar and its
  content in the region (`SidebarFrame`), and a screen without one hands in
  its content alone. The header and the footer run the page's width and scroll with it;
  wider than the content needs, the region and the bands' contents stand in
  one frame, `--frame-width`, centred in the window (rule 10 as revised again
  2026-10-12). Hand-made, as no block has a footer, and shadcn-svelte's Alert
  is a bordered card with `role="alert"`, not a band (decision 97). The
  header's band carries the two universities' marks and the footer's the two
  laboratories' (decision 99, rules 1 and 3).
-->
<script lang="ts">
  import type { Snippet } from "svelte";
  import { copy } from "$lib/text/copy";
  import { IsMobile } from "$lib/ui/primitives/hooks/is-mobile.svelte";
  import ExternalLink from "./ExternalLink.svelte";
  import { marks } from "./marks";
  import type { InAppLink } from "./NavGroup.svelte";
  import SiteHeader, { type DocumentationEntry } from "./SiteHeader.svelte";

  interface Props {
    /** The header's marks' link, which the screen writes and follows as its navigation's (decision 73, rule 5). */
    mark: InAppLink;
    /** The header's Documentation entry, whose address the screen writes (ADR-0003 rule 1). */
    documentation: DocumentationEntry;
    /** The header's search button; a screen without a search hands none. */
    search?: Snippet;
    /** The header's first item on a screen with a sidebar, its toggle; a screen without one hands none. */
    sidebarToggle?: Snippet;
    /** The screen's own content, between the header and the footer. */
    children: Snippet;
  }

  let { mark, documentation, search, sidebarToggle, children }: Props = $props();

  // A phone, the sidebar primitive's own check (decision 87, rule 2), asked of the class the primitive asks, so the
  // frame reads it with no sidebar provider around it.
  const isMobile = new IsMobile();
</script>

<!-- The middle dot the copy separates with (the Image's footer, the legend), hidden from a screen reader. -->
{#snippet separator()}
  <span aria-hidden="true">·</span>
{/snippet}

<!--
  The frame's width: the sidebar's `14rem` and the main area's `76rem`, the
  main area's width at 1440 px, so a wide monitor keeps those proportions
  (decision 73, rule 10 as revised again 2026-10-12), on a screen without a
  sidebar too, so the bands' contents stand where a Page's do. On a desktop
  the page is at least as wide as its content needs, so a narrower window
  scrolls it sideways and the header's and footer's bands run under the whole
  of it.
-->
<div
  class={["flex min-h-svh w-full flex-col", !isMobile.current && "min-w-min"]}
  style="--sidebar-width: 14rem; --frame-width: calc(var(--sidebar-width) + 76rem);"
>
  <!--
    The beta notice (decision 97): a band above the header at every width, in
    the warning's tint with the text's ink, its link the brand's blue as any
    link is, and underlined as the footer's are; nothing closes it. Its line
    is centred in the window, not in the band: the line is no wider than the
    window and sticks to the window's left edge, so it is in the window where
    the page is wider than the window and scrolls sideways. The window's width
    is the line's `max-width`, not its `width`, which would set the page's
    least width.
    shortcut: `100vw` counts the root's scrollbar gutter, so where the page
    scrolls sideways the line is that much wider than what shows of the page;
    upgrade when CSS can size a box to the window less the gutter.
  -->
  <aside class="bg-(--warning-tint) [&_a]:underline [&_a]:underline-offset-2">
    <p class="sticky left-0 max-w-screen px-(--space-page) py-(--space-field) text-center">
      {copy.betaNotice}
      <ExternalLink href={copy.feedbackAddress}>{copy.sendFeedback}</ExternalLink>
    </p>
  </aside>

  <SiteHeader {mark} {documentation} {search} {sidebarToggle} isMobile={isMobile.current} />

  <div class="mx-auto flex w-full max-inline-(--frame-width) flex-1">
    {@render children()}
  </div>

  <!--
    A band of the brand as the header is (decision 73, rule 5): decision 67
    rule 6's two lines at the left, its links in the band's white and
    underlined, as the CBE tools' footers draw them; the IEQ+ Lab's mark
    then the CBE's at the right, each 44 px high and a link to its
    laboratory's site (decision 99, rule 3); the two sides in the frame. The
    text narrows first, from no width of its own; where its longest word and
    the marks no longer fit side by side, the row wraps and the marks stand
    under it (decision 87, rule 8). Each link leaves the app, in a new tab
    (decision 89, rule 2).
  -->
  <footer
    class="bg-(--brand) text-(length:--font-size-caption) text-background [&_a]:text-background [&_a]:underline [&_a]:underline-offset-2 [&_a]:[--ring:var(--background)]"
  >
    <div class="mx-auto flex max-inline-(--frame-width) flex-wrap items-center justify-between gap-(--space-page) p-(--space-page)">
      <div class="flex-1">
        <p>
          {copy.footerTool(copy.appTitle, __APP_VERSION__)}
          {@render separator()}
          {copy.footerTool(copy.libraryName, __LIBRARY_VERSION__)}
          {@render separator()}
          <ExternalLink href={copy.licenceAddress}>{copy.licence}</ExternalLink>
          {@render separator()}
          <ExternalLink href={copy.codeAddress}>{copy.code}</ExternalLink>
        </p>
        <p>
          {copy.citation}
          <ExternalLink href={copy.citationAddress}>{copy.citationAddress}</ExternalLink>
        </p>
      </div>
      <div class="flex shrink-0 items-center gap-(--space-page)">
        <ExternalLink href={copy.ieqLabAddress}>
          <img
            src={marks.ieqLab.src}
            alt={copy.ieqLabName}
            width={marks.ieqLab.width}
            height={marks.ieqLab.height}
            class="h-11 w-auto"
          />
        </ExternalLink>
        <ExternalLink href={copy.cbeAddress}>
          <img src={marks.cbe.src} alt={copy.cbeName} width={marks.cbe.width} height={marks.cbe.height} class="h-11 w-auto" />
        </ExternalLink>
      </div>
    </div>
  </footer>
</div>
