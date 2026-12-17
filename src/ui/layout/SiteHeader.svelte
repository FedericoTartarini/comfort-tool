<!--
  The header (ADR-0002 decision 73, rule 5): shadcn-svelte's sidebar-16
  block's `site-header.svelte` (`npx shadcn-svelte add sidebar-16`, CLI 1.6.0,
  Nova), changed for the tool. Kept: the header, its one row at
  `--header-height`, a toggle of the sidebar first, the vertical `Separator`.
  Changed: a band of the brand, its text in the background's white, with no rule
  under it and not sticky, so it scrolls away with the page; the row's inset
  and gap are the page's spacing token; the toggle is handed in,
  `SidebarFrame`'s `SidebarToggle` at every width (decision 87, rule 1), so
  the header reads no sidebar provider; the two universities' marks follow it (decision 99, rule 1), The University of
  Sydney's 44 px high then UC Berkeley's 160 px wide, 20 px apart, in one link
  that the screen follows as in-app navigation, on a Page to the default
  model's address (decision 73, rule 5 as revised again 2026-10-12), handed in
  as the navigation's items are; the separator stands after the marks, not the
  toggle, `h-6` in the band's white at 30 %; below `md` neither the link nor
  the separator is drawn (decision 99, rule 2), and the header is the toggle
  and the title; the
  breadcrumb is the title, the `h1`, which on a phone wraps to two lines; the
  search form goes, and Documentation, the last item, stands at the row's end
  (decision 84, rule 7: the app's notifications are toasts, so the header
  holds none), and below `md` leaves the header for the sheet's
  Tools group (decision 87, rule 2), an in-app link to the address a Page
  hands in (ADR-0003 rule 1). Documentation hands none, and is told from a
  Page by it: its title ends with its name and is no heading, as a topic has
  an `h1` of its own, and the link back to the tool, the marks' own, stands
  in the entry's place; before either, and
  at the row's end on a phone, stands the search button of a screen that hands
  one in, Documentation alone (ADR-0003's note on topics); the row stands in the page's frame,
  `--frame-width`, which `SiteFrame` sets, the
  band's background the window's width (rule 10 as revised again 2026-10-12).
  The band's own links ring in the background's white on focus,
  where the brand's ring would not show.
-->
<script lang="ts">
  import type { Snippet } from "svelte";
  import { copy } from "$lib/text/copy";
  import { Separator } from "$lib/ui/primitives/separator";
  import { marks } from "./marks";
  import type { InAppLink } from "./NavGroup.svelte";

  interface Props {
    /** The marks' link: its address, and what its click does first. */
    mark: InAppLink;
    /** Documentation's address, which the last item links to; none on Documentation itself. */
    documentation?: string;
    /** The search button; a screen without a search hands none. */
    search?: Snippet;
    /** The row's first item, the sidebar's toggle. */
    sidebarToggle: Snippet;
    /** Whether the window is a phone's, the sidebar primitive's check, which the frame asks. */
    isMobile: boolean;
  }

  let { mark, documentation, search, sidebarToggle, isMobile }: Props = $props();

  const lastItem = $derived(
    documentation ? { label: copy.documentation, href: documentation, onclick: undefined } : { label: copy.toTheTool, ...mark },
  );
</script>

<header class="flex w-full items-center bg-(--brand) text-background">
  <div class="mx-auto flex h-(--header-height) w-full max-inline-(--frame-width) items-center gap-(--space-page) px-(--space-page)">
    {@render sidebarToggle()}
    {#if !isMobile}
      <a href={mark.href} onclick={mark.onclick} class="flex shrink-0 items-center gap-5 [--ring:var(--background)]">
        <img
          src={marks.sydney.src}
          alt={copy.sydneyName}
          width={marks.sydney.width}
          height={marks.sydney.height}
          class="h-11 w-auto"
        />
        <img
          src={marks.berkeley.src}
          alt={copy.berkeleyName}
          width={marks.berkeley.width}
          height={marks.berkeley.height}
          class="h-auto w-40"
        />
      </a>
      <Separator orientation="vertical" class="bg-background/30 data-vertical:h-6 data-vertical:self-auto" />
    {/if}
    <!-- The one item that shrinks, wrapping between words: two lines fit the band on a phone. -->
    {#if documentation}
      <h1>{copy.appTitle}</h1>
    {:else}
      <p class="text-(length:--font-size-title) font-semibold">{copy.documentationTitle}</p>
    {/if}
    {#if search}
      <div class="ms-auto shrink-0 [--ring:var(--background)]">
        {@render search()}
      </div>
    {/if}
    {#if !isMobile}
      <a
        href={lastItem.href}
        onclick={lastItem.onclick}
        class={["shrink-0 text-background [--ring:var(--background)]", !search && "ms-auto"]}
      >
        {lastItem.label}
      </a>
    {/if}
  </div>
</header>
