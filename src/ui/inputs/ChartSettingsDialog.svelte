<!--
  The Chart settings dialog (ADR-0002 decision 102), opened by its gear button
  beside Export image on the chart card's heading row, on both pages. Each
  opening edits a fresh draft (rule 1). Axes: a From and a To per axis, typed
  in the axis's display unit and starting on the range drawn; an end typed
  past the axis range is cut to its end when it commits, as an entry is, and
  an axis whose From is not below its To is marked and holds Apply back (rule
  2). Colours, on Standard alone: a colour input per compared slot, as a
  band's in the Bands table, and a reset to the slot's palette colour (rule
  6). Reset to defaults, at the footer's left, resets the whole draft; Apply,
  at its right, writes it and closes; the corner's Close and Escape drop it.
  The chart never reads the draft. With no chart drawn the button is disabled.
-->
<script lang="ts">
  import SettingsIcon from "@lucide/svelte/icons/settings";
  import type { AxisSweeps } from "$lib/core/charts/axisSweeps";
  import { chartAxes, type ChartAxis } from "$lib/core/charts/shownRanges";
  import type { Range } from "$lib/core/modelDeclaration";
  import { slotLabels } from "$lib/core/slotAppearance";
  import { displayUnitFor, labelWithUnit } from "$lib/core/units";
  import type { UnitSystem } from "$lib/core/unitSystem";
  import type { SlotPosition } from "$lib/core/writtenSession";
  import type { ChartSettingsDraft } from "$lib/state/chartSettingsDraft.svelte";
  import type { Session } from "$lib/state/session.svelte";
  import { copy } from "$lib/text/copy";
  import Inline from "$lib/ui/layout/Inline.svelte";
  import Stack from "$lib/ui/layout/Stack.svelte";
  import { Button } from "$lib/ui/primitives/button";
  import * as Dialog from "$lib/ui/primitives/dialog";
  import * as Field from "$lib/ui/primitives/field";
  import { Input } from "$lib/ui/primitives/input";
  import { Label } from "$lib/ui/primitives/label";
  import NumberInput from "./NumberInput.svelte";

  interface Props {
    session: Session;
    /** The axes of the chart on screen, each across its whole axis range; `null` while no chart is drawn. */
    sweeps: AxisSweeps | null;
    unitSystem: UnitSystem;
  }

  let { session, sweeps, unitSystem }: Props = $props();

  const id = $props.id();
  let open = $state(false);
  /** The draft the open dialog edits, built at each opening; one left by a closed dialog is never read again. */
  let draft = $state.raw<ChartSettingsDraft | null>(null);

  function onOpenChange(isOpen: boolean) {
    if (isOpen && sweeps) {
      draft = session.draftChartSettings(sweeps);
    }
  }

  // A closing dialog keeps its Apply while it fades out; a click on it then would write a draft that was dropped.
  function apply() {
    if (!open) {
      return;
    }
    draft?.apply();
    open = false;
  }

  /** The slot's name in a row: its label while the slots are named, else the one input's word. */
  function slotName(position: SlotPosition): string {
    return session.slotsNamed ? slotLabels[position] : copy.unnamedMarker;
  }
</script>

<Dialog.Root bind:open {onOpenChange}>
  <Dialog.Trigger disabled={sweeps === null}>
    {#snippet child({ props })}
      <!-- A gear alone, named for assistive technology and the pointer, so the heading row keeps its one line. -->
      <Button {...props} size="icon-sm" variant="outline" aria-label={copy.chartSettings} title={copy.chartSettings}>
        <SettingsIcon aria-hidden="true" />
      </Button>
    {/snippet}
  </Dialog.Trigger>
  <Dialog.Content class="chart-settings">
    <Dialog.Header>
      <Dialog.Title>{copy.chartSettings}</Dialog.Title>
      <Dialog.Description>{copy.chartSettingsDescription}</Dialog.Description>
    </Dialog.Header>
    {#if draft}
      {@const openDraft = draft}
      <Stack gap="4">
        <Field.Set>
          <Field.Legend variant="label">{copy.chartSettingsAxes}</Field.Legend>
          <Stack gap="2">
            {#each chartAxes as axis (axis)}
              {@render axisRow(openDraft, axis)}
            {/each}
          </Stack>
        </Field.Set>
        {#if openDraft.positions.length > 0}
          <Field.Set>
            <Field.Legend variant="label">{copy.chartSettingsColours}</Field.Legend>
            <Stack gap="2">
              {#each openDraft.positions as position (position)}
                {@const name = slotName(position)}
                <Inline gap="2" align="center">
                  <Input
                    id="{id}-colour-{position}"
                    type="color"
                    value={openDraft.colorOf(position)}
                    oninput={(event) => openDraft.setColor(position, event.currentTarget.value)}
                  />
                  <Label for="{id}-colour-{position}">{name}</Label>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!openDraft.hasChosenColor(position)}
                    aria-label={copy.chartSettingsResetColourOf(name)}
                    onclick={() => openDraft.setColor(position, null)}
                  >
                    {copy.chartSettingsResetColour}
                  </Button>
                </Inline>
              {/each}
            </Stack>
          </Field.Set>
        {/if}
      </Stack>
      <Dialog.Footer>
        <Button variant="outline" class="footer-start" onclick={() => openDraft.reset()}>{copy.chartSettingsReset}</Button>
        <Button disabled={!openDraft.canApply} onclick={apply}>{copy.chartSettingsApply}</Button>
      </Dialog.Footer>
    {/if}
  </Dialog.Content>
</Dialog.Root>

<!-- One axis: its title with its unit, then its From and its To, each a number box held inside the axis range. -->
{#snippet axisRow(openDraft: ChartSettingsDraft, axis: ChartAxis)}
  {@const sweep = openDraft.sweeps[axis]}
  {@const unit = displayUnitFor(sweep.quantity, unitSystem)}
  {@const title = labelWithUnit(sweep.quantity, unit)}
  {@const range = openDraft.rangeOf(axis)}
  {@const invalid = !openDraft.rises(axis)}
  <Field.Field>
    <Field.Title>{title}</Field.Title>
    <Inline gap="2" align="center">
      {@render end(openDraft, axis, "min", copy.chartSettingsFrom, range.min, title, invalid)}
      {@render end(openDraft, axis, "max", copy.chartSettingsTo, range.max, title, invalid)}
    </Inline>
    {#if invalid}
      <Field.Error>{copy.chartSettingsNotRising}</Field.Error>
    {/if}
  </Field.Field>
{/snippet}

{#snippet end(
  openDraft: ChartSettingsDraft,
  axis: ChartAxis,
  side: keyof Range,
  word: string,
  value: number,
  title: string,
  invalid: boolean,
)}
  {@const sweep = openDraft.sweeps[axis]}
  <Inline gap="1" align="center">
    <Label for="{id}-{axis}-{side}">{word}</Label>
    <NumberInput
      id="{id}-{axis}-{side}"
      {value}
      unit={displayUnitFor(sweep.quantity, unitSystem)}
      bound={sweep.range}
      {invalid}
      isWithinBounds={(si) => si >= sweep.range.min && si <= sweep.range.max}
      ariaLabel={copy.chartSettingsEnd(title, word)}
      oncommit={(si) => openDraft.setEnd(axis, side, si)}
    />
  </Inline>
{/snippet}
