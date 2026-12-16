<!--
  The frame of a screen with a sidebar (ADR-0002 decisions 73, rule 6, and
  87, rule 1): the sidebar primitive's provider around `SiteFrame`, the
  header's toggle, and in the frame's region the sidebar, then the screen's
  own content, its `Sidebar.Inset`. A Page composes it through `PageFrame`
  and hands in its Session controls; a screen with none leaves them out. The
  provider draws no box of its own (`contents`), so the frame's column is the
  page's; the sidebar's `14rem`, not the primitive's `16rem`, is set by
  `SiteFrame` beside the frame's width. The provider's Cmd/Ctrl+B is stopped
  at the window, and its `open` is never set, as its setter writes a cookie:
  on a desktop the header's toggle collapses the sidebar, the column goes and
  the content takes its room in the unchanged frame, as its first child.
-->
<script module lang="ts">
  // Whether the sidebar's column stands on a desktop (decision 87, rule 1). Each screen mounts its own frame, so the
  // module keeps it across a page switch and a rebuild by Reset or a link's yes, and a load opens it; it is not session
  // state, so no storage entry and no share link holds it.
  let sidebarOpen = $state(true);
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import * as Sidebar from "$lib/ui/primitives/sidebar";
  import { SIDEBAR_KEYBOARD_SHORTCUT } from "$lib/ui/primitives/sidebar/constants";
  import AppSidebar from "./AppSidebar.svelte";
  import type { InAppLink } from "./NavGroup.svelte";
  import SidebarToggle from "./SidebarToggle.svelte";
  import SiteFrame from "./SiteFrame.svelte";
  import type { DocumentationEntry } from "./SiteHeader.svelte";

  interface Props {
    /** The header's marks' link, which the screen writes and follows as its navigation's (decision 73, rule 5). */
    mark: InAppLink;
    /** The header's Documentation entry, whose address the screen writes (ADR-0003 rule 1). */
    documentation: DocumentationEntry;
    /** The header's search button; a Page hands none. */
    search?: Snippet;
    /** The sidebar's groups, each a `NavGroup`. */
    navigation: Snippet;
    /** The Settings group's content; a screen without Session controls hands none, and the group is not drawn. */
    sessionControls?: Snippet;
    /** The screen's own content beside the sidebar, a `Sidebar.Inset`. */
    children: Snippet;
  }

  let { mark, documentation, search, navigation, sessionControls, children }: Props = $props();

  // The tool sets no cookie (decision 73, rule 6), and the sidebar provider's Cmd/Ctrl+B writes `sidebar_state`
  // whatever its `open`, and the header's toggle alone collapses the sidebar (decision 87, rule 1). The key stops at
  // the window, before the provider's listener hears it, and does what the browser does with it; below `md` it no
  // longer opens the sheet, which the toggle does.
  function stopSidebarShortcut(event: KeyboardEvent) {
    if (event.key === SIDEBAR_KEYBOARD_SHORTCUT && (event.metaKey || event.ctrlKey)) event.stopPropagation();
  }
</script>

<svelte:window onkeydowncapture={stopSidebarShortcut} />

<Sidebar.Provider class="contents">
  <SiteFrame {mark} {documentation} {search}>
    {#snippet sidebarToggle()}
      <SidebarToggle bind:open={sidebarOpen} />
    {/snippet}
    <AppSidebar open={sidebarOpen} {navigation} {sessionControls} />
    {@render children()}
  </SiteFrame>
</Sidebar.Provider>
