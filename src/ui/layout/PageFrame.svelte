<!--
  The frame every Page composes (ADR-0002 decision 65, rule 4; decision
  73, rules 1, 5 and 6): the sidebar-16 block's page (`sidebar-16/+page.svelte`,
  `npx shadcn-svelte add sidebar-16`, CLI 1.6.0, Nova), changed for the tool.
  Kept: the sidebar primitive's provider holding the header, then a row of
  the sidebar and the inset, with `--header-height` at the block's `3.5rem`.
  Changed: that height is the stylesheet's token, not set on a wrapper;
  the provider, the header, the row, the sidebar and the footer are
  `SidebarFrame`'s, which every screen with a sidebar stands in; the inset holds the
  three modules, Inputs, Results and Chart, each a generated card titled by
  its heading (decision 73, rule 4), not the block's sample panels; below
  `md` the sidebar is the primitive's sheet, out of the row, and the inset
  takes the gutter its insets gave (decision 73, rule 10), as it does on a
  desktop while the header's toggle has collapsed the sidebar (decision 87,
  rule 1).
-->
<script lang="ts">
  import type { Snippet } from "svelte";
  import { copy } from "$lib/text/copy";
  import * as Card from "$lib/ui/primitives/card";
  import { IsMobile } from "$lib/ui/primitives/hooks/is-mobile.svelte";
  import * as Sidebar from "$lib/ui/primitives/sidebar";
  import type { InAppLink } from "./NavGroup.svelte";
  import SidebarFrame from "./SidebarFrame.svelte";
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

  // A phone, the sidebar primitive's own check (decision 87, rule 2): the provider is rendered below this component,
  // so it cannot read the provider's state, and asks the class that state asks.
  const isMobile = new IsMobile();
</script>

<SidebarFrame {mark} {documentation} {navigation} {sessionControls}>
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
    side too. The results column's least width is the plot at its cap with
    the chart card's padding on both sides (decision 87, rule 3).
  -->
  <Sidebar.Inset class="min-w-0 bg-transparent first:pl-(--space-page)">
    <div
      class={[
        "grid items-start gap-(--space-page) p-(--space-page) pl-0",
        isMobile.current ? "grid-cols-[minmax(0,1fr)]" : "grid-cols-[auto_minmax(var(--results-column-min),1fr)]",
      ]}
      style="--results-column-min: calc(var(--plot-width) + 2 * var(--space-page));"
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
</SidebarFrame>
