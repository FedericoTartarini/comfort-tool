<!--
  The frame a topic of Documentation stands in (ADR-0003's note on topics):
  `SidebarFrame` with the topics for its navigation and no Session controls,
  and beside it the inset, the screen's `main`, holding the topic in one
  reading column of the stylesheet's prose. The column is the part that
  narrows with the window.
-->
<script lang="ts">
  import type { Snippet } from "svelte";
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
    /** The topic. */
    children: Snippet;
  }

  let { mark, documentation, search, navigation, children }: Props = $props();
</script>

<SidebarFrame {mark} {documentation} {search} {navigation}>
  <Sidebar.Inset class="min-w-0 bg-transparent">
    <div class="prose">
      {@render children()}
    </div>
  </Sidebar.Inset>
</SidebarFrame>
