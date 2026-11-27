<!--
  A popover's list of named items, each ending in its value where it has
  one: the list a row's menu opens, taken out of `RowMenuButton` so every such
  list is the same list (ADR-0002 decision 76, rule 4), and the one a garment
  row and a choice in the Input panel open. Searchable where the caller asks,
  in the list's own words. It sits inside the caller's `Popover.Root`, after its
  trigger, and hands the picked item's key back.
-->
<script lang="ts" module>
  /**
   * Something to choose by its key, shown by its label: what a value list's
   * item, a `ChoiceSelect`'s option and a `ChoiceListButton`'s value each are.
   */
  export interface LabelledKey {
    readonly key: string;
    readonly label: string;
  }

  /**
   * One item: its label, its value as shown, where it has one, whether it
   * cannot be picked, still shown, and whether it is the one in effect, marked
   * by the item's check mark and highlighted when the list opens.
   */
  export interface ValueListItem extends LabelledKey {
    readonly value?: string;
    readonly disabled?: boolean;
    readonly checked?: boolean;
  }

  /** A group of items, under a heading or none; an empty group is not drawn. */
  export interface ValueListGroup {
    readonly heading?: string;
    readonly items: readonly ValueListItem[];
  }
</script>

<script lang="ts">
  import { copy } from "$lib/text/copy";
  import * as Command from "$lib/ui/primitives/command";
  import * as Popover from "$lib/ui/primitives/popover";

  interface Props {
    groups: readonly ValueListGroup[];
    /** Whether the list has a search box, with the words for no match; none where not given. */
    searchable?: boolean;
    /** Which edge of the trigger the list stands at, its centre where none is given. */
    align?: "start" | "center";
    onpick: (key: string) => void;
  }

  let { groups, searchable = false, align, onpick }: Props = $props();

  let root: HTMLElement | null = $state(null);
  let list: HTMLElement | null = $state(null);

  /**
   * The item the list opens highlighted: the chosen one, so the arrow keys
   * start from the value in effect, or, where none is chosen, the first item,
   * the Command's own default. An item is known to the Command by its label.
   */
  const openingLabel = $derived(groups.flatMap((group) => group.items).find((item) => item.checked)?.label);

  /**
   * The list's root takes the arrow keys and Enter. With a search box, focus
   * opens in the box, inside the root; without one, the popover would focus
   * itself, outside the root, so focus goes to the root instead, the page not
   * scrolled to it.
   */
  function focusList(event: Event) {
    if (searchable || !root) {
      return;
    }
    event.preventDefault();
    root.focus({ preventScroll: true });
  }

  /**
   * On opening, the list scrolls itself, never the page, to bring the chosen
   * item into view. The list is the item's offset parent (`app.css`), so the
   * item's offset is the same wherever the popover stands and however it is
   * scaled while it zooms in.
   */
  $effect(() => {
    const item = list?.querySelector<HTMLElement>('[data-checked="true"]');
    if (!list || !item) {
      return;
    }
    const bottom = item.offsetTop + item.offsetHeight;
    if (bottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = bottom - list.clientHeight;
    }
  });
</script>

<Popover.Content class="list-popover" {align} onOpenAutoFocus={focusList}>
  <!--
    No initial scroll: on mount the list scrolls its first item into view
    while the popover is still unpositioned far above the page, which
    scrolled the whole window to the top. The effect above scrolls the list
    alone instead.
  -->
  <Command.Root bind:ref={root} value={openingLabel} disableInitialScroll>
    {#if searchable}
      <Command.Input placeholder={copy.valueListSearchPlaceholder} />
    {/if}
    <Command.List bind:ref={list}>
      {#if searchable}
        <Command.Empty>{copy.valueListEmpty}</Command.Empty>
      {/if}
      <!-- The items inside a Group, as every generated example has them: the group's inset parts them from the search box. -->
      {#each groups as group (group)}
        {#if group.items.length > 0}
          <Command.Group heading={group.heading}>
            {#each group.items as item (item.key)}
              <!-- `data-checked` is what the generated item's check mark is shown by. -->
              <Command.Item
                value={item.label}
                disabled={item.disabled}
                data-checked={item.checked ? "true" : undefined}
                onSelect={() => onpick(item.key)}
              >
                {#if item.value === undefined}
                  {item.label}
                {:else}
                  <span>{item.label}</span>
                  <span class="item-value">{item.value}</span>
                {/if}
              </Command.Item>
            {/each}
          </Command.Group>
        {/if}
      {/each}
    </Command.List>
  </Command.Root>
</Popover.Content>
