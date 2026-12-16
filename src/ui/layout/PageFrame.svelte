<!--
  The frame every Page composes (ADR-0002 decision 65, rule 4; decision
  73, rules 1, 5 and 6): the sidebar-16 block's page (`sidebar-16/+page.svelte`,
  `npx shadcn-svelte add sidebar-16`, CLI 1.6.0, Nova), changed for the tool.
  Kept: the sidebar primitive's provider holding the header, then a row of
  the sidebar and the inset, with `--header-height` at the block's `3.5rem`.
  Changed: that height is the stylesheet's token, not set on a wrapper;
  the header, the row and the footer are `SiteFrame`'s, which every screen
  stands in, and the provider draws no box of its own (`contents`), so the
  frame's column is the page's; the sidebar is `14rem`, not the primitive's
  `16rem`, set by `SiteFrame` beside the frame's width; the inset holds the
  three modules, Inputs, Results and Chart, each a generated card titled by
  its heading (decision 73, rule 4), not the block's sample panels; below
  `md` the sidebar is the primitive's sheet, out of the row, and the inset
  takes the gutter its insets gave (decision 73, rule 10). The provider's
  Cmd/Ctrl+B is stopped at the window, so it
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
  import type { InAppLink } from "./NavGroup.svelte";
  import SidebarToggle from "./SidebarToggle.svelte";
  import SiteFrame from "./SiteFrame.svelte";
  import type { DocumentationEntry } from "./SiteHeader.svelte";

  interface Props {
    /** The header's marks' link, which the page writes and follows as its navigation's (decision 73, rule 5). */
    mark: InAppLink;
    /** The header's Documentation entry, whose address the page writes (ADR-0003 rule 1). */
    documentation: DocumentationEntry;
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
    documentation,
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

<!--
  The results column's least width is the plot at its cap with the chart
  card's padding on both sides (decision 87, rule 3).
-->
<Sidebar.Provider class="contents" style="--results-column-min: calc(var(--plot-width) + 2 * var(--space-page));">
  <SiteFrame {mark} {documentation}>
    {#snippet sidebarToggle()}
      <SidebarToggle bind:open={sidebarOpen} />
    {/snippet}
    <AppSidebar open={sidebarOpen} {navigation} {sessionControls} />
    <!--
      The inset is the block's content area, the page's `main`, on the page background:
      on a desktop two columns at every width, the input panel and the results
      and the chart beside them, the latter alone shrinking as the window
      narrows, down to its least width (decision 87, rule 3); on a phone one column, the
      input panel above the others (rule 2). The input panel is
      `--input-panel-width` at every width, the narrowest at which three slots
      show Presets beside a four-character value
      (`.scratch/input-gate/issues/04-…md` Comments); its column is `auto`,
      so the card alone takes the token. The page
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
        <Card.Root class="w-(--input-panel-width)">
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
  </SiteFrame>
</Sidebar.Provider>
