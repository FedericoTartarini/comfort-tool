<!--
  A choice in the Input panel: a button showing the chosen value's label, that
  opens the value list of the choice's values (ADR-0002 decision 76, rule 1, as
  revised 2026-11-27), the counterpart of `RowMenuButton`. The list has a
  search box where it is long. It decides nothing: a pick is handed straight
  back, and the button shows the value it is given.

  Its look is the shared `.list-trigger` and `.choice-list-trigger` rules, the
  first the garment row's list button's too.
-->
<script lang="ts" module>
  /** The most values a list shows without a search box; a longer one has one. */
  const MOST_VALUES_WITHOUT_SEARCH = 8;
</script>

<script lang="ts">
  import ChevronDownIcon from "@lucide/svelte/icons/chevron-down";
  import { copy } from "$lib/text/copy";
  import { Button } from "$lib/ui/primitives/button";
  import * as Popover from "$lib/ui/primitives/popover";
  import ValueList from "./ValueList.svelte";

  interface Props {
    /** The button's id, for the label that names it. */
    id: string;
    /** The choice's values, each by its key and the label it is shown with. */
    values: readonly { readonly key: string; readonly label: string }[];
    /** The chosen value's key. */
    chosen: string;
    onchoose: (key: string) => void;
    /** The button's accessible name where no label names it alone: one of several slots' buttons under one label. */
    "aria-label"?: string;
  }

  let { id, values, chosen, onchoose, "aria-label": ariaLabel }: Props = $props();

  let open = $state(false);

  const label = $derived(values.find((value) => value.key === chosen)?.label);
  const groups = $derived([{ items: values.map((value) => ({ ...value, checked: value.key === chosen })) }]);
  const search = $derived(
    values.length > MOST_VALUES_WITHOUT_SEARCH ? { placeholder: copy.valueListSearchPlaceholder, empty: copy.valueListEmpty } : undefined,
  );

  function pick(key: string) {
    open = false;
    onchoose(key);
  }
</script>

<Popover.Root bind:open>
  <Popover.Trigger>
    {#snippet child({ props })}
      <Button {...props} {id} variant="outline" class="list-trigger choice-list-trigger" aria-label={ariaLabel}>
        <span>{label}</span>
        <ChevronDownIcon />
      </Button>
    {/snippet}
  </Popover.Trigger>
  <ValueList {groups} {search} align="start" onpick={pick} />
</Popover.Root>
