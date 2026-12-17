<!--
  Documentation figure on Explore page (ADR-0003 rule 7): how upper edges
  divide an output into coloured bands, and what Add and Remove do. Reads
  PMV / PPD (ASHRAE 55)'s real starting bands and colours from `core/bands.ts`
  and `core/bandPalette.ts` so every edge, label and colour matches the app.
-->
<script lang="ts">
  import { PMV_PPD_ASHRAE_INFO } from "jsthermalcomfort";
  import { bandListOf } from "$lib/core/bands";
  import { foregroundOn } from "$lib/core/bandPalette";
  import { classifierOf } from "$lib/core/modelDeclaration";
  import { formatNumber } from "$lib/core/numberFormat";
  import { quantities } from "$lib/core/quantities";

  const pmvBands = bandListOf(classifierOf(PMV_PPD_ASHRAE_INFO, quantities.tsv));
  const BAND_WIDTH = 86;
  const STRIP_START = 16;

  const segments = pmvBands.labels.map((label, position) => {
    const fill = pmvBands.colors[position];
    return {
      label,
      lines: label.includes(" ") ? label.split(" ") : [label],
      edge: formatNumber(pmvBands.edges[position]),
      fill: fill ?? "var(--background)",
      ink: fill ? foregroundOn(fill) : "var(--foreground)",
      x: STRIP_START + position * BAND_WIDTH,
    };
  });

  const lastEdge = segments[segments.length - 1].edge;
  const blankX = STRIP_START + segments.length * BAND_WIDTH;
  const [coldEdge, coolEdge, slightlyCoolEdge, neutralEdge] = pmvBands.edges;
  const neutralFill = pmvBands.colors[3] ?? "var(--background)";
  const neutralInk = foregroundOn(neutralFill);
  const slightlyCoolFill = pmvBands.colors[2] ?? "var(--background)";
  const slightlyCoolInk = foregroundOn(slightlyCoolFill);
  const coolFill = pmvBands.colors[1] ?? "var(--background)";
  const coolInk = foregroundOn(coolFill);

  const name = "How upper edges divide an output into bands";
  const textAlternative =
    "Three diagrams showing how bands work on the Explore page, with PMV's starting bands. " +
    `Top: the bands run from left to right up to their rising upper edges: ${segments.map(({ label, edge }) => `${label} up to ${edge}`).join(", ")}. ` +
    `Values above ${lastEdge} are in no band and stay blank on the chart. ` +
    "Bottom left: Add splits a band at its midpoint into an unlabelled blank lower half and an upper half that keeps the label and the colour. " +
    "Bottom right: Remove joins a band to the band above, which keeps its label and its colour; the last band joins the one below.";
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="documentation-figure" role="region" tabindex="0" aria-label={name}>
  <div role="img" aria-label={textAlternative}>
    <svg viewBox="0 0 760 272" aria-hidden="true">
      <defs>
        <marker id="bands-scale-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" />
        </marker>
      </defs>

      <!-- Top panel: Full band strip -->
      <rect class="panel" x="0.5" y="0.5" width="759" height="146" rx="6" />
      <text class="heading" x="16" y="25">How upper edges divide an output</text>
      <text class="note" x="256" y="25">Example: PMV starting bands</text>

      {#each segments as segment (segment.label)}
        <rect
          x={segment.x}
          y="40"
          width={BAND_WIDTH}
          height="44"
          fill={segment.fill}
          stroke="var(--border)"
        />
        {#if segment.lines.length === 1}
          <text
            x={segment.x + BAND_WIDTH / 2}
            y="66"
            text-anchor="middle"
            style:fill={segment.ink}
          >{segment.lines[0]}</text>
        {:else}
          <text
            x={segment.x + BAND_WIDTH / 2}
            y="59"
            text-anchor="middle"
            style:fill={segment.ink}
          >{segment.lines[0]}</text>
          <text
            x={segment.x + BAND_WIDTH / 2}
            y="74"
            text-anchor="middle"
            style:fill={segment.ink}
          >{segment.lines[1]}</text>
        {/if}
        <line class="band-edge" x1={segment.x + BAND_WIDTH} y1="84" x2={segment.x + BAND_WIDTH} y2="93" />
        <text class="label" x={segment.x + BAND_WIDTH} y="108" text-anchor="middle">{segment.edge}</text>
      {/each}

      <!-- Above last edge: blank tail -->
      <rect class="band-blank" x={blankX} y="40" width="126" height="44" />
      <text class="note" x={blankX + 63} y="59" text-anchor="middle">No band</text>
      <text class="note" x={blankX + 63} y="74" text-anchor="middle">(stays blank)</text>

      <text class="note" x="56" y="108" text-anchor="middle">← lower</text>
      <text class="note" x={blankX + 63} y="108" text-anchor="middle">above {lastEdge}</text>
      <text class="note" x="16" y="132">Upper edges rise from left to right. Each band holds values up to its upper edge.</text>

      <!-- Bottom left panel: Add -->
      <rect class="panel" x="0.5" y="158.5" width="372" height="113" rx="6" />
      <text class="heading" x="16" y="182">Add splits a band at its midpoint</text>

      <!-- Before Add -->
      <rect x="16" y="196" width="112" height="32" fill={neutralFill} stroke="var(--border)" />
      <text x="72" y="216" text-anchor="middle" style:fill={neutralInk}>Neutral</text>
      <text class="note" x="16" y="242">{formatNumber(slightlyCoolEdge)}</text>
      <text class="note" x="128" y="242" text-anchor="end">{formatNumber(neutralEdge)}</text>

      <path class="connector" d="M138,212 H166" marker-end="url(#bands-scale-arrow)" />

      <!-- After Add -->
      <rect class="band-blank" x="176" y="196" width="88" height="32" />
      <text class="note" x="220" y="216" text-anchor="middle">Unlabelled</text>
      <rect x="264" y="196" width="88" height="32" fill={neutralFill} stroke="var(--border)" />
      <text x="308" y="216" text-anchor="middle" style:fill={neutralInk}>Neutral</text>
      <text class="note" x="176" y="242">{formatNumber(slightlyCoolEdge)}</text>
      <text class="label" x="264" y="242" text-anchor="middle">{formatNumber((slightlyCoolEdge + neutralEdge) / 2)}</text>
      <text class="note" x="352" y="242" text-anchor="end">{formatNumber(neutralEdge)}</text>
      <text class="note" x="16" y="261">The new lower half starts blank with no label or colour.</text>

      <!-- Bottom right panel: Remove -->
      <rect class="panel" x="387.5" y="158.5" width="372" height="113" rx="6" />
      <text class="heading" x="403" y="182">Remove joins a band to its neighbour</text>

      <!-- Before Remove -->
      <rect x="403" y="196" width="56" height="32" fill={coolFill} stroke="var(--border)" />
      <text x="431" y="216" text-anchor="middle" style:fill={coolInk}>Cool</text>
      <rect x="459" y="196" width="100" height="32" fill={slightlyCoolFill} stroke="var(--border)" />
      <text x="509" y="216" text-anchor="middle" style:fill={slightlyCoolInk}>Slightly Cool</text>
      <text class="note" x="403" y="242">{formatNumber(coldEdge)}</text>
      <text class="note" x="459" y="242" text-anchor="middle">{formatNumber(coolEdge)}</text>
      <text class="note" x="559" y="242" text-anchor="end">{formatNumber(slightlyCoolEdge)}</text>

      <path class="connector" d="M569,212 H597" marker-end="url(#bands-scale-arrow)" />

      <!-- After Remove -->
      <rect x="607" y="196" width="136" height="32" fill={slightlyCoolFill} stroke="var(--border)" />
      <text x="675" y="216" text-anchor="middle" style:fill={slightlyCoolInk}>Slightly Cool</text>
      <text class="note" x="607" y="242">{formatNumber(coldEdge)}</text>
      <text class="note" x="743" y="242" text-anchor="end">{formatNumber(slightlyCoolEdge)}</text>
      <text class="note" x="403" y="261">Joins to the band above (the last band joins below).</text>
    </svg>
  </div>
  <span class="scroll-fade" aria-hidden="true"></span>
</div>
