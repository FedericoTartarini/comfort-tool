<!--
  Documentation figure on Calculators, units, sharing and export (ADR-0003 rule
  7): what a Share link carries, what it leaves out, and the three outcomes when
  someone opens one. Drawn in the stylesheet's colour tokens.
-->
<script lang="ts">
  const name = "What a Share link holds and what happens when it opens";
  const textAlternative =
    "Summary of a Share link. Inside the link: the page and model, Input 1 plus any compared inputs on the Standard page, " +
    "the units and atmospheric pressure, the chart type and chosen axes, and on the Explore page the chart output and its applied bands. " +
    "Not in the link: input calculator entries, chart zoom level, and later changes made after copying. " +
    "When someone opens a Share link: in a new tab it opens straight away; in a tab that already holds a session the tool asks first " +
    "whether to replace the session or keep your values with the link's model; if the link is cut short or outdated it is refused and nothing changes.";
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="documentation-figure" role="region" tabindex="0" aria-label={name}>
  <div role="img" aria-label={textAlternative}>
    <svg viewBox="0 0 760 256" aria-hidden="true">
      <!-- Top left: Inside the link -->
      <rect class="panel" x="0.5" y="0.5" width="424" height="150" rx="6" />
      <rect class="accent-bar" x="0.5" y="0.5" width="424" height="4" rx="2" />
      <text class="heading" x="16" y="28">Inside a Share link</text>

      <circle cx="22" cy="49" r="3" fill="var(--brand)" />
      <text x="34" y="53">Page and model</text>

      <circle cx="22" cy="71" r="3" fill="var(--brand)" />
      <text x="34" y="75">Input 1 (plus every compared Input on Standard)</text>

      <circle cx="22" cy="93" r="3" fill="var(--brand)" />
      <text x="34" y="97">Units and Atmospheric pressure</text>

      <circle cx="22" cy="115" r="3" fill="var(--brand)" />
      <text x="34" y="119">Chart type and chosen axes</text>

      <circle cx="22" cy="137" r="3" fill="var(--brand)" />
      <text x="34" y="141">Explore output and its applied bands</text>

      <!-- Top right: Not in the link -->
      <rect class="panel-dashed" x="440.5" y="0.5" width="319" height="150" rx="6" />
      <text class="heading" x="456" y="28">Not in the link</text>

      <circle cx="462" cy="52" r="3" fill="none" stroke="var(--muted-foreground)" stroke-width="1.5" />
      <text class="note" x="474" y="56">Entries inside an input calculator</text>

      <circle cx="462" cy="76" r="3" fill="none" stroke="var(--muted-foreground)" stroke-width="1.5" />
      <text class="note" x="474" y="80">How far you zoomed into the chart</text>

      <circle cx="462" cy="100" r="3" fill="none" stroke="var(--muted-foreground)" stroke-width="1.5" />
      <text class="note" x="474" y="104">Changes made after copying</text>

      <text class="note" x="456" y="137">Copy a new link after you edit inputs.</text>

      <!-- Bottom tier: When opened -->
      <text class="note" x="2" y="176">When someone opens the link:</text>

      <rect class="panel" x="0.5" y="185.5" width="244" height="70" rx="6" />
      <text class="label" x="14" y="208">New tab</text>
      <text class="note" x="14" y="227">Opens straight away with the</text>
      <text class="note" x="14" y="242">link's model and values.</text>

      <rect class="panel" x="258" y="185.5" width="244" height="70" rx="6" />
      <text class="label" x="272" y="208">Tab with an existing session</text>
      <text class="note" x="272" y="227">Asks first: replace your session,</text>
      <text class="note" x="272" y="242">or keep your values with its model.</text>

      <rect class="panel-muted" x="515.5" y="185.5" width="244" height="70" rx="6" />
      <text class="label" x="529" y="208">Cut short or outdated</text>
      <text class="note" x="529" y="227">Refused with a message;</text>
      <text class="note" x="529" y="242">nothing in your tab changes.</text>
    </svg>
  </div>
</div>
