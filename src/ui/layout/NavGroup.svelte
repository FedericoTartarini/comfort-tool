<!--
  A group of the sidebar's menu (ADR-0002 decision 73, rule 6): shadcn-svelte's
  sidebar-16 block's `nav-secondary.svelte` (`npx shadcn-svelte add sidebar-16`,
  CLI 1.6.0, Nova), changed for the tool. Kept: a `Sidebar.Group` of a
  `Sidebar.Menu` whose items are `Sidebar.MenuButton`s with a link for their
  child. Changed: the group has a label, which names it (`role="group"`), an
  `h2` inside it as a card title's is, in the foreground colour (decision 87, rule 5); no
  icons, the item's label alone; an in-app item carries `aria-current`, is
  drawn active while it has one, and hands its click to the caller, while a
  plain link is neither and has no click of its own (decision 87, rule 2):
  Documentation's, which the router follows (ADR-0003 rule 1); an item may be
  a list that opens and closes, the generated collapsible around a
  `Sidebar.MenuSub`, as Documentation's standards are, and a group may have no
  label, as Documentation's first has none (ADR-0003's note on topics); the menu's
  items are `gap-1` (Vega's and Maia's sidebar menu; Nova's is `gap-0`); the
  buttons are the default size, not `sm`.
-->
<script lang="ts" module>
  import type { HTMLAnchorAttributes } from "svelte/elements";

  /** A link that keeps its address, and what its click does first: a menu item's, or the header's marks'. */
  export interface InAppLink {
    href: string;
    onclick: (event: MouseEvent) => void;
  }

  /** A menu item that is an in-app link: its label, its link, and whether it is current. */
  export interface InAppItem extends InAppLink {
    label: string;
    current: HTMLAnchorAttributes["aria-current"];
  }

  /** A menu item that is a plain link, with no click of its own: its label and its address. */
  export interface PlainItem {
    label: string;
    href: string;
  }

  /** A menu item that opens and closes a list of in-app links under it: Documentation's standards. */
  export interface NavList {
    label: string;
    items: readonly InAppItem[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
  }

  export type NavItem = InAppItem | PlainItem | NavList;
</script>

<script lang="ts">
  import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
  import * as Collapsible from "$lib/ui/primitives/collapsible";
  import * as Sidebar from "$lib/ui/primitives/sidebar";

  interface Props {
    /** The group's name; a group without one is its items alone. */
    label?: string;
    items: readonly NavItem[];
  }

  let { label, items }: Props = $props();

  const id = $props.id();
</script>

{#snippet list({ label, items, open, onOpenChange }: NavList)}
  <Collapsible.Root {open} {onOpenChange}>
    {#snippet child({ props })}
      <Sidebar.MenuItem {...props}>
        <Collapsible.Trigger>
          {#snippet child({ props })}
            <Sidebar.MenuButton {...props}>
              <ChevronRightIcon class={["transition-transform", open && "rotate-90"]} />
              <span>{label}</span>
            </Sidebar.MenuButton>
          {/snippet}
        </Collapsible.Trigger>
        <Collapsible.Content>
          <Sidebar.MenuSub>
            {#each items as item (item.href)}
              <Sidebar.MenuSubItem>
                <Sidebar.MenuSubButton
                  isActive={item.current !== undefined}
                  class="text-primary"
                  href={item.href}
                  aria-current={item.current}
                  onclick={item.onclick}
                >
                  <span>{item.label}</span>
                </Sidebar.MenuSubButton>
              </Sidebar.MenuSubItem>
            {/each}
          </Sidebar.MenuSub>
        </Collapsible.Content>
      </Sidebar.MenuItem>
    {/snippet}
  </Collapsible.Root>
{/snippet}

<Sidebar.Group role={label ? "group" : undefined} aria-labelledby={label && `${id}-label`}>
  {#if label}
    <Sidebar.GroupLabel id="{id}-label" class="text-foreground"><h2>{label}</h2></Sidebar.GroupLabel>
  {/if}
  <Sidebar.GroupContent>
    <Sidebar.Menu class="gap-1">
      {#each items as item ("items" in item ? item.label : item.href)}
        {#if "items" in item}
          {@render list(item)}
        {:else}
          {@const inApp = "onclick" in item ? item : undefined}
          <Sidebar.MenuItem>
            <!-- A label longer than the column wraps: the button is as tall as its lines, and one line's height at least. -->
            <Sidebar.MenuButton isActive={inApp?.current !== undefined} class="h-auto min-h-8 py-1.5">
              {#snippet child({ props })}
                <a {...props} href={item.href} aria-current={inApp?.current} onclick={inApp?.onclick}>
                  <span class="whitespace-normal!">{item.label}</span>
                </a>
              {/snippet}
            </Sidebar.MenuButton>
          </Sidebar.MenuItem>
        {/if}
      {/each}
    </Sidebar.Menu>
  </Sidebar.GroupContent>
</Sidebar.Group>
