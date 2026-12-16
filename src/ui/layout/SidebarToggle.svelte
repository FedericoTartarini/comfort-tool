<!--
  The header's toggle of the sidebar (ADR-0002 decision 87, rule 1), which
  `SidebarFrame` hands the header and a screen without a sidebar does not: the generated
  button, ghost at its small icon size with the panel-left icon the sidebar
  primitive's trigger draws, in place of that trigger, which writes a cookie
  on a desktop and names itself in a string of its own; named from the copy,
  its `aria-expanded` the sidebar's state, on a desktop it collapses and
  reopens the sidebar's column, which `SidebarFrame` holds, and below `md` it
  opens and closes the primitive's sheet. It rings in the background's white
  on focus, where the brand's ring would not show on the header's band. It
  reads the sidebar provider's state, so it stands inside the provider.
-->
<script lang="ts">
  import PanelLeftIcon from "@lucide/svelte/icons/panel-left";
  import { copy } from "$lib/text/copy";
  import { Button } from "$lib/ui/primitives/button";
  import * as Sidebar from "$lib/ui/primitives/sidebar";

  interface Props {
    /** Whether the sidebar's column stands on a desktop, which the toggle flips there. */
    open: boolean;
  }

  let { open = $bindable() }: Props = $props();

  const sidebar = Sidebar.useSidebar();

  function toggleSidebar() {
    if (sidebar.isMobile) {
      sidebar.setOpenMobile(!sidebar.openMobile);
    } else {
      open = !open;
    }
  }
</script>

<Button
  variant="ghost"
  size="icon-sm"
  class="shrink-0 [--ring:var(--background)]"
  aria-label={copy.sidebar}
  aria-expanded={sidebar.isMobile ? sidebar.openMobile : open}
  onclick={toggleSidebar}
>
  <PanelLeftIcon class="cn-rtl-flip" />
</Button>
