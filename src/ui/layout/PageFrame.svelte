<!--
  The page frame every page composes (ADR-0002 decision 65, rule 4; decision
  73, rules 1, 5 and 6): the sidebar-16 block's page (`sidebar-16/+page.svelte`,
  `npx shadcn-svelte add sidebar-16`, CLI 1.6.0, Nova), changed for the tool.
  Kept: the sidebar primitive's provider holding the header, then a row of
  the sidebar and the inset, with `--header-height` at the block's `3.5rem`.
  Changed: that height is the stylesheet's token, not set on a wrapper;
  the sidebar is `14rem`, not the primitive's `16rem`; the inset holds the
  three modules, Inputs, Results and Chart, each a generated card titled by
  its heading (decision 73, rule 4), not the block's sample panels; a footer
  of the brand's band follows the row, hand-made, as no block has one; the
  header's band carries the two universities' marks and the footer's the
  two laboratories' (decision 99, rules 1 and 3); the
  beta notice stands above the header, hand-made too, as shadcn-svelte's Alert
  is a bordered card with `role="alert"`, not a band (decision 97); below
  `md` the sidebar is the primitive's sheet, out of the row, and the inset
  takes the gutter its insets gave (decision 73, rule 10). The header
  and the footer run the page's width and scroll with it; wider than the
  content needs, the row and the bands' contents stand in one frame,
  `--frame-width`, centred in the window (rule 10 as revised again
  2026-10-12). The provider's Cmd/Ctrl+B is stopped at the window, so it
  writes no cookie (rule 6). On a desktop the header's toggle collapses the
  sidebar (decision 87, rule 1): the column goes and the inset takes its room
  in the unchanged frame, as its first child with the gutter on its left; the
  provider's `open` is never set, as its setter writes a cookie.
-->
<script module lang="ts">
  // Whether the sidebar's column stands on a desktop (decision 87, rule 1). Each page mounts its own frame, so the
  // module keeps it across a page switch and a rebuild by Reset or a link's yes, and a load opens it; it is not session
  // state, so no storage entry and no share link holds it.
  let sidebarOpen = $state(true);
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import { copy } from "$lib/text/copy";
  import * as Card from "$lib/ui/primitives/card";
  import { IsMobile } from "$lib/ui/primitives/hooks/is-mobile.svelte";
  import * as Sidebar from "$lib/ui/primitives/sidebar";
  import { SIDEBAR_KEYBOARD_SHORTCUT } from "$lib/ui/primitives/sidebar/constants";
  import AppSidebar from "./AppSidebar.svelte";
  import ExternalLink from "./ExternalLink.svelte";
  import { marks } from "./marks";
  import type { InAppLink } from "./NavGroup.svelte";
  import SiteHeader from "./SiteHeader.svelte";

  interface Props {
    /** The header's marks' link, which the page writes and follows as its navigation's (decision 73, rule 5). */
    mark: InAppLink;
    navigation: Snippet;
    sessionControls: Snippet;
    inputs: Snippet;
    /** The input panel's actions, at the right of its heading row as the chart card's are: Compare, on Standard. */
    inputsActions?: Snippet;
    /** The Results card's content, given the heading's id, which names the result table's scroll region. */
    results: Snippet<[headingId: string]>;
    /** The chart card's chart type, after its title in the heading row (decision 89, rule 6). */
    chartType: Snippet;
    /** The chart card's actions, at the right of its heading row (decision 73, rule 8 as revised 2026-10-12). */
    chartActions: Snippet;
    /** The chart card's content: the view row where the chart has one, then the legend and the plot. */
    chart: Snippet;
    /**
     * Whether the page shows the chart card at all: not where the model's charts paint nothing on the page
     * (`core/page.ts`'s `hasChartCardOn`; decision 93, rule 9).
     */
    hasChartCard?: boolean;
  }

  let {
    mark,
    navigation,
    sessionControls,
    inputs,
    inputsActions,
    results,
    chartType,
    chartActions,
    chart,
    hasChartCard = true,
  }: Props = $props();

  const id = $props.id();

  // A phone, the sidebar primitive's own check (decision 87, rule 2): the frame renders the provider, so it cannot
  // read the provider's state, and asks the class that state asks.
  const isMobile = new IsMobile();

  // The tool sets no cookie (decision 73, rule 6), and the sidebar provider's Cmd/Ctrl+B writes `sidebar_state`
  // whatever its `open`, and the header's toggle alone collapses the sidebar (decision 87, rule 1). The key stops at
  // the window, before the provider's listener hears it, and does what the browser does with it; below `md` it no
  // longer opens the sheet, which the toggle does.
  function stopSidebarShortcut(event: KeyboardEvent) {
    if (event.key === SIDEBAR_KEYBOARD_SHORTCUT && (event.metaKey || event.ctrlKey)) event.stopPropagation();
  }
</script>

<svelte:window onkeydowncapture={stopSidebarShortcut} />

<!-- The middle dot the copy separates with (the Image's footer, the legend), hidden from a screen reader. -->
{#snippet separator()}
  <span aria-hidden="true">·</span>
{/snippet}

<!--
  The frame: the sidebar and the main area's `76rem`, the main area's width at
  1440 px, so a wide monitor keeps those proportions (decision 73, rule 10 as
  revised again 2026-10-12). The results column's least width is the
  plot at its cap with the chart card's padding on both sides (decision 87,
  rule 3). On a desktop the page is at least as wide as its content needs, so
  a narrower window scrolls it sideways and the header's and footer's bands
  run under the whole of it.
-->
<Sidebar.Provider
  class={["flex-col", !isMobile.current && "min-w-min"]}
  style="--sidebar-width: 14rem; --frame-width: calc(var(--sidebar-width) + 76rem); --results-column-min: calc(var(--plot-width) + 2 * var(--space-page));"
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

  <SiteHeader {mark} bind:sidebarOpen />

  <div class="mx-auto flex w-full max-inline-(--frame-width) flex-1">
    <AppSidebar open={sidebarOpen} {navigation} {sessionControls} />
    <!--
      The inset is the block's content area, the page's `main`, on the page background:
      on a desktop two columns at every width, the input panel and the results
      and the chart beside them, the latter alone shrinking as the window
      narrows, down to its least width (decision 87, rule 3); on a phone one column, the
      input panel above the others (rule 2). The input panel is
      `28.75rem` at every width, the narrowest at which three slots show
      Presets beside a four-character value
      (`.scratch/input-gate/issues/04-…md` Comments); its column is `auto`,
      so the card's width is written once. The page
      gutter is the spacing token on three sides; on the fourth the sidebar's
      own insets make it, so its fills stand that far from the cards and its
      first group label's top is level with theirs. Below `md` the sidebar is
      a sheet out of the row, and on a desktop collapsed it is not rendered:
      the inset is then the row's first child, and the token makes the fourth
      side too.
    -->
    <Sidebar.Inset class="min-w-0 bg-transparent first:pl-(--space-page)">
      <div
        class={[
          "grid items-start gap-(--space-page) p-(--space-page) pl-0",
          isMobile.current ? "grid-cols-[minmax(0,1fr)]" : "grid-cols-[auto_minmax(var(--results-column-min),1fr)]",
        ]}
      >
        <Card.Root class="w-[28.75rem]">
          <Card.Header class="items-center">
            <Card.Title><h2>{copy.inputs}</h2></Card.Title>
            {#if inputsActions}
              <Card.Action class="row-span-1 self-center">
                {@render inputsActions()}
              </Card.Action>
            {/if}
          </Card.Header>
          <Card.Content>
            {@render inputs()}
          </Card.Content>
        </Card.Root>
        <div class="grid min-w-0 gap-(--space-page)">
          <Card.Root>
            <Card.Header>
              <Card.Title><h2 id="{id}-results">{copy.results}</h2></Card.Title>
            </Card.Header>
            <Card.Content>
              {@render results(`${id}-results`)}
            </Card.Content>
          </Card.Root>
          {#if hasChartCard}
            <Card.Root>
              <!--
                One row, not the primitive's grid (decision 89, rule 6): the heading, the chart type beside it, and the
                actions pushed to the right end; where they do not fit, the row wraps. Its items the page's spacing
                apart, as the view row's axis pickers are (decision 73, rule 2).
              -->
              <Card.Header class="flex flex-wrap items-center gap-(--space-page)">
                <Card.Title><h2>{copy.chart}</h2></Card.Title>
                {@render chartType()}
                <Card.Action class="ms-auto self-center">
                  {@render chartActions()}
                </Card.Action>
              </Card.Header>
              <Card.Content>
                {@render chart()}
              </Card.Content>
            </Card.Root>
          {/if}
        </div>
      </div>
    </Sidebar.Inset>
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
</Sidebar.Provider>
