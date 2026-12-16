<!--
  The frame a topic of Documentation stands in (ADR-0003's note on topics):
  `SidebarFrame` with the topics for its navigation and no Session controls,
  and beside it the inset, the screen's `main`, holding the topic in one
  reading column of the stylesheet's prose, and its table of contents, which
  `@mdsvex/plugin-toc`'s component draws. On a desktop that stands to the right
  of the topic and stays in view; on a phone, the sidebar primitive's own
  check, it is one line above the topic that opens. The reading column is the
  part that narrows with the window.
-->
<script lang="ts">
  import type { TocHeading } from "@mdsvex/plugin-toc";
  // `Toc.svelte` by the package's other export of it: Vite 8's dependency scan cannot resolve a path that ends in `.svelte`
  // and is exported for the `svelte` condition alone, and then pre-bundles nothing.
  import { toc as Toc } from "@mdsvex/plugin-toc/directives";
  import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
  import type { Snippet } from "svelte";
  import { copy } from "$lib/text/copy";
  import { Button } from "$lib/ui/primitives/button";
  import * as Collapsible from "$lib/ui/primitives/collapsible";
  import { IsMobile } from "$lib/ui/primitives/hooks/is-mobile.svelte";
  import * as Sidebar from "$lib/ui/primitives/sidebar";
  import type { InAppLink } from "./NavGroup.svelte";
  import SidebarFrame from "./SidebarFrame.svelte";
  import type { DocumentationEntry } from "./SiteHeader.svelte";

  interface Props {
    /** The header's marks' link, which the screen writes and follows (decision 73, rule 5). */
    mark: InAppLink;
    documentation: DocumentationEntry;
    /** The header's search button. */
    search: Snippet;
    /** The sidebar's topics. */
    navigation: Snippet;
    /** What the table of contents lists: the topic's title, then its headings in their order. */
    headings: TocHeading[];
    /** The topic. */
    children: Snippet;
  }

  let { mark, documentation, search, navigation, headings, children }: Props = $props();

  const isMobile = new IsMobile();
</script>

<SidebarFrame {mark} {documentation} {search} {navigation}>
  <Sidebar.Inset class={["min-w-0 bg-transparent", !isMobile.current && "flex-row"]}>
    {#if isMobile.current}
      <!-- The frame stays mounted from topic to topic, and each opens with its list closed: the title's id names the topic. -->
      {#key headings[0]?.id}
        <Collapsible.Root class="px-(--space-page) pt-(--space-page)">
          <Collapsible.Trigger>
            {#snippet child({ props })}
              <Button variant="outline" class="group w-full justify-start" {...props}>
                <ChevronRightIcon class="transition-transform group-aria-expanded:rotate-90" />
                {copy.onThisTopic}
              </Button>
            {/snippet}
          </Collapsible.Trigger>
          <Collapsible.Content class="pt-(--space-page)">
            <Toc {headings} aria-label={copy.onThisTopic} />
          </Collapsible.Content>
        </Collapsible.Root>
      {/key}
    {/if}
    <div class="prose">
      {@render children()}
    </div>
    {#if !isMobile.current}
      <!-- Out of the browser's scroll anchoring, as the sidebar's column is. -->
      <div class="sticky top-0 max-h-svh w-48 shrink-0 self-start overflow-y-auto px-(--space-page) py-[calc(2*var(--space-page))] [overflow-anchor:none]">
        <Toc {headings}>
          {#snippet label()}{copy.onThisTopic}{/snippet}
        </Toc>
      </div>
    {/if}
  </Sidebar.Inset>
</SidebarFrame>
