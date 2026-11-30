<script module lang="ts">
  import type { Verdict } from "$lib/core/applicability";
  import type { Quantity } from "$lib/core/quantities";
  import type { SlotComputation } from "$lib/state/compute.svelte";
  import type { InputSlot, SlotPosition } from "$lib/state/session.svelte";

  /** One compared slot: what the slot holds and what its computation says of it. */
  export interface ComparedSlot {
    inputSlot: InputSlot;
    computation: SlotComputation;
  }

  /** What judges and commits a value entered in a slot: the session's (ADR-0002 decision 84, rule 2). */
  export interface EntryWriter {
    judgeEntry(position: SlotPosition, quantity: Quantity, value: number): Verdict;
    commitEntry(position: SlotPosition, quantity: Quantity, value: number): Verdict;
  }
</script>

<script lang="ts">
  import { enteredBound } from "$lib/core/applicability";
  import { optionsReader } from "$lib/core/libraryInputs";
  import { choiceLabelOf, choiceValuesOf, type ChoiceOption, type ModelDeclaration, type OptionSpec, type SwitchOption } from "$lib/core/modelDeclaration";
  import { enteredValue, panelRows, rowEntryGroupOf, type PanelRow } from "$lib/core/slot";
  import type { UnitSystem } from "$lib/core/unitSystem";
  import { copy } from "$lib/text/copy";
  import Inline from "$lib/ui/layout/Inline.svelte";
  import SlotColumns from "$lib/ui/layout/SlotColumns.svelte";
  import Stack from "$lib/ui/layout/Stack.svelte";
  import { raiseVerdict } from "$lib/ui/layout/toasts";
  import { Label } from "$lib/ui/primitives/label";
  import { Switch } from "$lib/ui/primitives/switch";
  import ChoiceListButton from "./ChoiceListButton.svelte";
  import EntryGroupMenuButton, { type EntryModeSetters } from "./EntryGroupMenuButton.svelte";
  import QuantityInput, { type QuantityBox } from "./QuantityInput.svelte";

  interface Props {
    model: ModelDeclaration;
    /**
     * One per slot column, in slot order: slot 1 alone, or on Compare the
     * three, `null` for a slot not compared, whose column stays empty.
     */
    columns: readonly [ComparedSlot, ...(ComparedSlot | null)[]];
    unitSystem: UnitSystem;
    /** The session's, in Pa: a slot converts its humidity entry at it. */
    atmosphericPressure: number;
    /** The session's: a row's entry group menu button converts every slot (ADR-0002 decision 51). */
    entryModeSetters: EntryModeSetters;
    /** The session's: a box's value is judged and committed in its slot, and a refusal told by a toast. */
    entryWriter: EntryWriter;
  }

  let { model, columns, unitSystem, atmosphericPressure, entryModeSetters, entryWriter }: Props = $props();

  const id = $props.id();

  // Every slot is in the session's entry modes (ADR-0002 decision 51), so slot 1's rows and groups are every slot's.
  const firstSlot = $derived(columns[0].inputSlot);
  const rows = $derived(panelRows(model, firstSlot));
  /** Over several columns a switch's controls stand in the slot columns under its label, a layout question. */
  const inColumns = $derived(columns.length > 1);

  /** A row's key is what it lists, which stays the same object while the rows re-derive. */
  function keyOf(row: PanelRow): Quantity | OptionSpec {
    return "option" in row ? row.option : row.quantity;
  }

  function quantityBoxOf(slot: ComparedSlot, quantity: Quantity): QuantityBox {
    const { inputSlot, computation } = slot;
    const { position } = computation;
    const slotLabel = computation.appearance.label;
    return {
      value: enteredValue(inputSlot, quantity, model, atmosphericPressure) ?? Number.NaN,
      bound: enteredBound(model, quantity, inputSlot, atmosphericPressure),
      slotLabel,
      isWithinBounds: (si) => entryWriter.judgeEntry(position, quantity, si).kind === "written",
      oncommit: (si) => raiseVerdict(entryWriter.commitEntry(position, quantity, si), { quantity, slotLabel }, si, unitSystem),
    };
  }

  function quantityBoxesOf(quantity: Quantity): readonly [QuantityBox, ...(QuantityBox | null)[]] {
    const [head, ...rest] = columns;
    return [quantityBoxOf(head, quantity), ...rest.map((slot) => slot && quantityBoxOf(slot, quantity))];
  }
</script>

<!-- Always shown and always live: whether an option applies at the entered values is the library's to say.
     Addressed by its row's position: an option's key is the library's and the share link's string, not the markup's.
     An option that is on or off, taking effect at once, is shown as a switch control (ADR-0002 decision 76, rule 1);
     under Compare each column's control says its state beside it, its name already saying it to a screen reader
     (rule 2). -->
{#snippet switchRow(option: SwitchOption, index: number)}
  {#if inColumns}
    <Stack gap="1">
      <Label for="{id}-option-{index}-0">{option.label}</Label>
      <SlotColumns count={columns.length}>
        <!-- A column's index is its Slot's position, the only identity a slot not compared (`null`) has. -->
        {#each columns as slot, position (position)}
          <div>
            {#if slot}
              {@const isOn = optionsReader(slot.inputSlot.options)(option)}
              <Inline gap="2" align="center">
                <Switch
                  id="{id}-option-{index}-{position}"
                  aria-label={slot.computation.appearance.label && copy.slotControl(option.label, slot.computation.appearance.label)}
                  checked={isOn}
                  onCheckedChange={(checked) => slot.inputSlot.setOption(option, checked)}
                />
                <span class="caption" aria-hidden="true">{isOn ? copy.on : copy.off}</span>
              </Inline>
            {/if}
          </div>
        {/each}
      </SlotColumns>
    </Stack>
  {:else}
    <Inline gap="2" align="center">
      <Switch
        id="{id}-option-{index}-0"
        checked={optionsReader(firstSlot.options)(option)}
        onCheckedChange={(checked) => firstSlot.setOption(option, checked)}
      />
      <Label for="{id}-option-{index}-0">{option.label}</Label>
    </Inline>
  {/if}
{/snippet}

<!-- A choice is one of several named values, so a button that opens the value list, its search box by the list's
     length (ADR-0002 decision 76, rule 1 as revised 2026-11-27, and rule 4; decision 93, rule 10), one per compared
     slot under the option's label, each named for its slot under Compare as a number box is. Its values are the model
     info's or a library object's keys, each shown by `choiceLabelOf`. -->
{#snippet choiceRow(option: ChoiceOption, index: number)}
  {@const values = choiceValuesOf(model, option).map((value) => ({ key: value, label: choiceLabelOf(option, value) }))}
  <Stack gap="1">
    <Label for="{id}-option-{index}-0">{option.label}</Label>
    <SlotColumns count={columns.length}>
      <!-- A column's index is its Slot's position, the only identity a slot not compared (`null`) has. -->
      {#each columns as slot, position (position)}
        <div>
          {#if slot}
            <ChoiceListButton
              id="{id}-option-{index}-{position}"
              aria-label={slot.computation.appearance.label && copy.slotControl(option.label, slot.computation.appearance.label)}
              {values}
              chosen={optionsReader(slot.inputSlot.options)(option)}
              onchoose={(value) => slot.inputSlot.setOption(option, value)}
            />
          {/if}
        </div>
      {/each}
    </SlotColumns>
  </Stack>
{/snippet}

<Stack gap="4">
  <!-- An option's control stands where its declaration lists it among the rows, tucked under the row it qualifies
       (ADR-0002 decision 36). -->
  {#each rows as row, index (keyOf(row))}
    {#if "option" in row}
      <div class="option-row">
        {#if row.option.kind === "switch"}
          {@render switchRow(row.option, index)}
        {:else}
          {@render choiceRow(row.option, index)}
        {/if}
      </div>
    {:else}
      {@const group = rowEntryGroupOf(model, firstSlot, row.quantity)}
      <!-- A row that offers an entry group's modes has the group's menu button beside its label (ADR-0002 decision 72). -->
      {#snippet entryGroupMenuButton()}
        {#if group}
          <EntryGroupMenuButton {group} setters={entryModeSetters} />
        {/if}
      {/snippet}
      <QuantityInput
        quantity={row.quantity}
        {unitSystem}
        besideLabel={group ? entryGroupMenuButton : undefined}
        boxes={quantityBoxesOf(row.quantity)}
      />
    {/if}
  {/each}
</Stack>

