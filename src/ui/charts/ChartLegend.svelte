<script lang="ts">
  import type { LegendGroup } from "$lib/core/charts/chartSpec";

  interface Props {
    groups: readonly LegendGroup[];
  }

  let { groups }: Props = $props();
</script>

<!-- ADR §4.4: the whole chart has exactly one legend and it is always here,
     a row above the plot that wraps (ADR-0002 decision 89, rule 3). Plotly's
     own is off. Its items stand in one list, a rule before each group but the
     first (decision 93, rule 7); the rule is hidden from a screen reader, so
     the list reads as its items. -->
<ul class="chart-legend">
  {#each groups as group, groupIndex (group)}
    <!-- Keyed by the item, not its label: an edited Band list may hold two bands of one label, or two unlabelled. -->
    {#each group as item, itemIndex (item)}
      <li class="swatch-label">
        {#if groupIndex > 0 && itemIndex === 0}
          <span class="legend-rule" aria-hidden="true"></span>
        {/if}
        <span class="swatch swatch-{item.swatch}" style:--swatch-color={item.color}></span>
        {item.label}
      </li>
    {/each}
  {/each}
</ul>
