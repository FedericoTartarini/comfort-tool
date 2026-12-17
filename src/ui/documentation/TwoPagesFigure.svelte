<!--
  Documentation figure on How it works (ADR-0003 rule 7): side-by-side visual
  guide to choosing between the Standard page (comfort zone, up to three
  compared inputs) and the Explore page (editable coloured bands, any model,
  one input). Reads slot hues from `core/palette.ts` and sample band colours
  from `core/bands.ts` so it invents no colours.
-->
<script lang="ts">
  import { PMV_PPD_ASHRAE_INFO } from "jsthermalcomfort";
  import { bandListOf } from "$lib/core/bands";
  import { classifierOf } from "$lib/core/modelDeclaration";
  import { palette } from "$lib/core/palette";
  import { quantities } from "$lib/core/quantities";

  const pmvBands = bandListOf(classifierOf(PMV_PPD_ASHRAE_INFO, quantities.tsv));
  // Five central bands (Cool to Warm) for the compact schematic of Explore's chart.
  const schematicBands = pmvBands.labels.slice(1, 6).map((label, position) => ({
    label,
    fill: pmvBands.colors[position + 1],
    position,
  }));
  const [slot1, slot2, slot3] = palette.slots;

  const name = "Choosing between the Standard page and the Explore page";
  const textAlternative =
    "Side-by-side comparison of the two pages. The Standard page uses the models of one standard: " +
    "it lists only that standard's models, compares up to three sets of inputs side by side, and draws a shaded comfort zone. " +
    "The Explore page shows how an output changes across conditions: it lists every model including models with no standard, " +
    "takes one set of inputs, and paints coloured bands that you can edit.";
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="documentation-figure" role="region" tabindex="0" aria-label={name}>
  <div role="img" aria-label={textAlternative}>
    <svg viewBox="0 0 760 236" aria-hidden="true">
      <defs>
        <clipPath id="two-pages-explore-clip">
          <rect x="410" y="58" width="330" height="94" rx="4" />
        </clipPath>
      </defs>

      <!-- Left card: Standard page -->
      <rect class="panel" x="0.5" y="0.5" width="368" height="235" rx="6" />
      <rect class="accent-bar" x="0.5" y="0.5" width="368" height="4" rx="2" />
      <text class="heading" x="18" y="27">Standard page</text>
      <text class="note" x="18" y="44">Use the models of one published standard</text>

      <!-- Mini Standard chart -->
      <rect class="tile" x="18" y="58" width="332" height="94" rx="4" />
      <polygon class="zone-outer" points="118,152 146,58 214,58 186,152" />
      <circle cx="164" cy="108" r="5" fill={slot1} stroke="var(--background)" stroke-width="1.5" />
      <circle cx="192" cy="96" r="5" fill={slot2} stroke="var(--background)" stroke-width="1.5" />
      <circle cx="242" cy="86" r="5" fill={slot3} stroke="var(--background)" stroke-width="1.5" />
      <text class="note" x="28" y="75">Comfort zone</text>
      <text class="note" x="254" y="90">Up to 3 inputs</text>

      <!-- Summary rows -->
      <text class="label" x="18" y="176">Models</text>
      <text class="note" x="80" y="176">Only models of the standard you chose</text>
      <text class="label" x="18" y="198">Inputs</text>
      <text class="note" x="80" y="198">One, or up to three side by side (Compare)</text>
      <text class="label" x="18" y="220">Chart</text>
      <text class="note" x="80" y="220">Shaded comfort zone the standard accepts</text>

      <!-- Right card: Explore page -->
      <rect class="panel" x="391.5" y="0.5" width="368" height="235" rx="6" />
      <rect class="accent-bar" x="391.5" y="0.5" width="368" height="4" rx="2" />
      <text class="heading" x="409" y="27">Explore page</text>
      <text class="note" x="409" y="44">See how an output changes across conditions</text>

      <!-- Mini Explore chart -->
      <g clip-path="url(#two-pages-explore-clip)">
        {#each schematicBands as { label, fill, position } (label)}
          <polygon
            points="{410 + position * 68 - 10},152 {410 + position * 68 + (position > 0 ? 14 : -10)},58 {410 + (position + 1) * 68 + 14},58 {410 + (position + 1) * 68 - 10},152"
            fill={fill ?? "var(--background)"}
          />
          {#if position > 0}
            <line
              class="band-edge"
              x1={410 + position * 68 - 10}
              y1="152"
              x2={410 + position * 68 + 14}
              y2="58"
            />
          {/if}
        {/each}
      </g>
      <rect class="axis" x="410" y="58" width="330" height="94" rx="4" />
      <circle cx="556" cy="108" r="5" fill={slot1} stroke="var(--background)" stroke-width="1.5" />
      <text class="label" x="566" y="112">1 input</text>

      <!-- Summary rows -->
      <text class="label" x="409" y="176">Models</text>
      <text class="note" x="471" y="176">Every model, including those with no standard</text>
      <text class="label" x="409" y="198">Inputs</text>
      <text class="note" x="471" y="198">One set of inputs</text>
      <text class="label" x="409" y="220">Chart</text>
      <text class="note" x="471" y="220">Coloured bands you can edit</text>
    </svg>
  </div>
  <span class="scroll-fade" aria-hidden="true"></span>
</div>
