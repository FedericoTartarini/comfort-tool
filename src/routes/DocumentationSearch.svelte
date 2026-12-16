<!--
  Documentation's search (ADR-0003's note on topics, rules 5 and 6): the
  header's button, its label beside its icon on a desktop and the icon alone
  on a phone, and the dialog it opens. The dialog is the `command` primitive
  in the `dialog` primitive: MiniSearch finds and ranks, so the primitive's
  own filter is off. A result is a link to its place, which the router
  follows, and stands under its topic's name; the dialog gives the focus back
  to the button as it closes, before the router scrolls. The generated `Command.Dialog`
  is not used, as it draws its title outside the dialog, so in the screen
  while the dialog is closed.
-->
<script lang="ts">
  import SearchIcon from "@lucide/svelte/icons/search";
  import { Command as CommandPrimitive } from "bits-ui";
  import type { DocumentText } from "mdsvex";
  import { copy } from "$lib/text/copy";
  import { Button } from "$lib/ui/primitives/button";
  import * as Command from "$lib/ui/primitives/command";
  import * as Dialog from "$lib/ui/primitives/dialog";
  import * as Sidebar from "$lib/ui/primitives/sidebar";
  import { searchOver, searchRecordsOf, type SearchRecord } from "./documentationSearch";
  import { topicsOf } from "./topics";

  /** The words of each topic's Markdown file, per heading. */
  const texts = import.meta.glob<DocumentText>("../text/documentation/*.md", { eager: true, query: "?text", import: "default" });

  const sidebar = Sidebar.useSidebar();

  let open = $state(false);
  let query = $state("");
  /** Made when the search is first opened. */
  let find: ReturnType<typeof searchOver> | undefined = $state.raw();

  const found = $derived(find?.(query) ?? []);
  const groups = $derived(groupsOf(found));

  function onOpenChange(isOpen: boolean) {
    if (isOpen) {
      find ??= searchOver(searchRecordsOf(topicsOf(), ({ segment }) => texts[`../text/documentation/${segment}.md`]?.sections ?? []));
      query = "";
    }
  }

  /** `results` grouped by topic, in their order, the topic with the best one first. */
  function groupsOf(results: readonly SearchRecord[]) {
    return [...new Set(results.map(({ topic }) => topic))].map((topic) => ({
      topic,
      results: results.filter((result) => result.topic === topic),
    }));
  }
</script>

<Dialog.Root bind:open {onOpenChange}>
  <Dialog.Trigger>
    {#snippet child({ props })}
      <Button
        {...props}
        variant="ghost"
        size={sidebar.isMobile ? "icon-sm" : "sm"}
        aria-label={sidebar.isMobile ? copy.search : undefined}
      >
        <SearchIcon />
        {#if !sidebar.isMobile}{copy.search}{/if}
      </Button>
    {/snippet}
  </Dialog.Trigger>
  <Dialog.Content class="documentation-search">
    <Dialog.Header>
      <Dialog.Title>{copy.searchDocumentation}</Dialog.Title>
    </Dialog.Header>
    <Command.Root label={copy.searchDocumentation} shouldFilter={false}>
      <Command.Input bind:value={query} placeholder={copy.searchPlaceholder} />
      <!-- Always in the dialog, so a screen reader hears the words come into it. -->
      <div role="status">
        {#if query.trim() && found.length === 0}
          <Command.Empty forceMount>{copy.searchEmpty}</Command.Empty>
        {/if}
      </div>
      <Command.List>
        <!-- The generated list leaves this part out, and the box names its chosen result to a screen reader only with it. -->
        <CommandPrimitive.Viewport>
          {#each groups as { topic, results } (topic)}
            <Command.Group heading={topic}>
              {#each results as { address, heading } (address)}
                <Command.LinkItem value={address} href={address} onSelect={() => (open = false)}>{heading}</Command.LinkItem>
              {/each}
            </Command.Group>
          {/each}
        </CommandPrimitive.Viewport>
      </Command.List>
    </Command.Root>
  </Dialog.Content>
</Dialog.Root>
