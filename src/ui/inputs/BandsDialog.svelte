<!--
  The Bands dialog on Explore, opened by its button on the chart card's
  heading row (ADR-0002 decision 73, rule 8): each opening edits a fresh draft
  of the output painted and its Band list in the Bands table (decision 84,
  rule 6). Above the table, where the model's scan lists more than one output,
  the Output select picks the output the draft holds, and the table shows that
  output's list (decision 94, rule 5). While that output is unset the dialog's
  description, under its title, says the model has no default bands for it
  (decision 94, rule 6; decision 98, rule 5); the page may also open the dialog
  itself, by `show`, and closes one left open when it shows another model's
  chart, by `close`. Reset bands, at the footer's left,
  resets the draft's list; Apply, at its right, writes the output and its list
  through the chart settings and closes; the corner's Close and Escape drop
  the draft, so the footer has no Close of its own. The chart never reads the
  draft. A model with no Band list has nothing to edit, and its button is
  disabled.
-->
<script lang="ts">
  import { scanOutputsOf, type ModelDeclaration } from "$lib/core/modelDeclaration";
  import type { UnitSystem } from "$lib/core/unitSystem";
  import type { BandListDraft } from "$lib/state/bandListDraft.svelte";
  import type { ChartState } from "$lib/state/session.svelte";
  import { copy } from "$lib/text/copy";
  import Inline from "$lib/ui/layout/Inline.svelte";
  import Stack from "$lib/ui/layout/Stack.svelte";
  import { Button } from "$lib/ui/primitives/button";
  import * as Dialog from "$lib/ui/primitives/dialog";
  import { Label } from "$lib/ui/primitives/label";
  import BandsTable from "./BandsTable.svelte";
  import ChoiceSelect from "./ChoiceSelect.svelte";

  interface Props {
    model: ModelDeclaration;
    chart: ChartState;
    unitSystem: UnitSystem;
  }

  let { model, chart, unitSystem }: Props = $props();

  const id = $props.id();
  let open = $state(false);
  /** The draft the open dialog edits, built at each opening; one left by a closed dialog is never read again. */
  let draft = $state.raw<BandListDraft | null>(null);

  // The outputs the select offers, an option's key its position here: a select's value is text, and an output is
  // compared by identity.
  const outputs = $derived(scanOutputsOf(model));
  const outputGroups = $derived([{ options: outputs.map((output, index) => ({ key: String(index), label: output.label })) }]);

  function onOpenChange(isOpen: boolean) {
    if (isOpen) {
      draft = chart.draftBands();
    }
  }

  /** The dialog opened without its button, on a fresh draft, as Explore opens it on an unset output (decision 94, rule 6). */
  export function show() {
    draft = chart.draftBands();
    open = true;
  }

  /**
   * The dialog closed without its Close, its draft dropped as Close drops it. Explore closes it so when back or
   * forward lands another model's chart behind it: the draft is of the chart that was left, and its Apply would write
   * that chart (decision 94, rule 6).
   */
  export function close() {
    open = false;
  }

  // A closing dialog keeps its content, Apply included, while it fades out. A
  // click on it then would write a draft that was dropped, so Apply writes
  // only while the dialog is open.
  function apply() {
    if (!open) {
      return;
    }
    draft?.apply();
    open = false;
  }
</script>

<Dialog.Root bind:open {onOpenChange}>
  <Dialog.Trigger disabled={chart.bands === null}>
    {#snippet child({ props })}
      <Button {...props} size="sm" variant="outline">{copy.bands}</Button>
    {/snippet}
  </Dialog.Trigger>
  <Dialog.Content>
    <Dialog.Header>
      <Dialog.Title>{copy.bands}</Dialog.Title>
      {#if draft?.unset}
        <Dialog.Description>{copy.bandsUnset(draft.output.label)}</Dialog.Description>
      {/if}
    </Dialog.Header>
    {#if draft}
      {@const openDraft = draft}
      <Stack gap="4">
        {#if outputs.length > 1}
          <Inline gap="2" align="center">
            <Label for="{id}-output">{copy.bandsOutput}</Label>
            <ChoiceSelect
              id="{id}-output"
              groups={outputGroups}
              chosen={String(outputs.indexOf(openDraft.output))}
              onchoose={(key) => openDraft.setOutput(outputs[Number(key)])}
            />
          </Inline>
        {/if}
        <BandsTable draft={openDraft} {unitSystem} />
      </Stack>
      <Dialog.Footer>
        <Button variant="outline" class="footer-start" onclick={() => openDraft.reset()}>{copy.bandsReset}</Button>
        <Button onclick={apply}>{copy.bandsApply}</Button>
      </Dialog.Footer>
    {/if}
  </Dialog.Content>
</Dialog.Root>
