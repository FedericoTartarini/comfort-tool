<script lang="ts">
  import TriangleAlertIcon from "@lucide/svelte/icons/triangle-alert";
  import { boundsBrokenLines } from "$lib/core/applicability";
  import { chartColors } from "$lib/core/bandPalette";
  import type { ModelDeclaration } from "$lib/core/modelDeclaration";
  import { formatResultCell, type ResultCell } from "$lib/core/resultCell";
  import type { UnitSystem } from "$lib/core/unitSystem";
  import type { SlotComputation } from "$lib/state/compute.svelte";
  import { copy } from "$lib/text/copy";
  import { Badge } from "$lib/ui/primitives/badge";
  import * as Table from "$lib/ui/primitives/table";
  import * as Tooltip from "$lib/ui/primitives/tooltip";

  interface Props {
    model: ModelDeclaration;
    /**
     * One row per compared slot, in slot order. While their appearances carry labels, the Input column names each row
     * beside its swatch; otherwise its heading is a screen reader's alone and its cell holds the row's bounds icon
     * alone, hidden where the row broke no bound.
     */
    rows: readonly SlotComputation[];
    unitSystem: UnitSystem;
    /** The id of the Results heading, which names the table's scroll region (ADR-0002 decision 70, rule 2). */
    labelledby: string;
  }

  let { model, rows, unitSystem, labelledby }: Props = $props();

  const namesRows = $derived(rows.some((row) => row.appearance.label !== undefined));
</script>

<!-- A slot's swatch is its chart marker's. -->
{#snippet slotSwatch(row: SlotComputation)}
  <span class="swatch swatch-marker" style:--swatch-color={chartColors.marker(row.appearance.hue)}></span>
{/snippet}

<!-- A Band badge's fill and foreground are its band's, set here as a swatch's colour is; a band without a colour is
     outlined. -->
{#snippet resultCell(cell: ResultCell)}
  {#if cell.kind === "text"}
    {cell.text}
  {:else if cell.colors}
    <Badge class="band-badge" style="--band-fill: {cell.colors.fill}; --band-foreground: {cell.colors.foreground}">{cell.label}</Badge>
  {:else}
    <Badge variant="outline">{cell.label}</Badge>
  {/if}
{/snippet}

<!-- A row whose run broke a bound carries an amber icon named by the bounds it broke, in the bound sentence's words,
     one per line: a mouse reads them in a tooltip the moment it hovers, where a `title` waited about a second
     (ADR-0002 decision 101, rule 3), a keyboard in the same tooltip once Tab focuses it, and a screen reader as the
     image's name. It does nothing when clicked (decision 85, rule 5): the tooltip's trigger renders the image's own
     `span`, not a button. The toast and the Image's Input summary carry the words for a touch. A row that broke none
     keeps it hidden, out of the Tab order, holding its room so no value column moves when it appears (decision 87,
     rule 9). A row whose run failed, the library throwing on its inputs, has no outputs and reads a dash in every
     column: it carries the same icon, named by the one sentence that says so, which its toast says too (decision 90,
     rule 7, as noted 2026-12-14). -->
{#snippet boundsIcon(row: SlotComputation)}
  {@const lines = row.outputs ? boundsBrokenLines(row.violations, unitSystem) : [copy.runFailed]}
  <Tooltip.Root delayDuration={0} disableCloseOnTriggerClick>
    <Tooltip.Trigger>
      {#snippet child({ props })}
        <span
          {...props}
          class="bounds-icon"
          class:bounds-icon-hidden={lines.length === 0}
          role="img"
          aria-label={lines.join(" ")}
        >
          <TriangleAlertIcon aria-hidden="true" />
        </span>
      {/snippet}
    </Tooltip.Trigger>
    <Tooltip.Content side="right" class="bounds-tooltip">
      {#each lines as line (line)}
        <span>{line}</span>
      {/each}
    </Tooltip.Content>
  </Tooltip.Root>
{/snippet}

<!-- The table scrolls inside its region, not the page, by keyboard too (ADR-0002 decision 70): a scroll region
     is focusable so the arrow keys reach the columns to the right, which Svelte's rule does not except. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="table-scroll" role="region" tabindex="0" aria-labelledby={labelledby}>
  <Table.Root class="result-table" style="--value-columns: {model.table.length}">
    <Table.Header>
      <Table.Row>
        <Table.Head>
          <span class:input-heading-hidden={!namesRows}>{copy.inputColumn}</span>
        </Table.Head>
        {#each model.table as quantity (quantity)}
          <Table.Head class="value">{quantity.label}</Table.Head>
        {/each}
      </Table.Row>
    </Table.Header>
    <Table.Body>
      <!-- A row's bounds icon stands first in its Input cell, before the swatch while the rows are named. -->
      {#each rows as row (row)}
        <Table.Row>
          <Table.Cell>
            {#if namesRows}
              <span class="swatch-label">
                {@render boundsIcon(row)}
                {@render slotSwatch(row)}
                {row.appearance.label}
              </span>
            {:else}
              {@render boundsIcon(row)}
            {/if}
          </Table.Cell>
          {#each model.table as quantity (quantity)}
            {@const cell = formatResultCell(model, row.outputs, quantity, unitSystem, row.violations)}
            <!-- A dash standing for a violation carries no icon of its own: the row's bounds icon explains it. A
                 yes-or-no output's Yes or No says whether it is the favourable answer, and the stylesheet colours it
                 (ADR-0002 decision 98, rule 1; decision 104, rule 8). -->
            <Table.Cell class="value" data-answer={cell.kind === "text" ? cell.answer : undefined}>
              {@render resultCell(cell)}
            </Table.Cell>
          {/each}
        </Table.Row>
      {/each}
    </Table.Body>
  </Table.Root>
  <span class="scroll-fade" aria-hidden="true"></span>
</div>

