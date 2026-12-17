<!--
  Documentation figure on How it works (ADR-0003 rule 7): the six everyday
  factors that shape thermal comfort — four in the space around a person and
  two about the person — feeding into a model's results. Drawn by hand in the
  stylesheet's tokens. The outer region scrolls sideways on narrow screens and
  takes keyboard focus.
-->
<script lang="ts">
  const name = "What shapes how warm or cool a person feels";
  const textAlternative =
    "Six factors work together to set how warm or cool a person feels. Four are in the space around the person: " +
    "air temperature, warm or cool surfaces such as sun or cold windows, air movement such as a fan, and humidity. " +
    "Two are about the person: clothing and activity. A model combines some or all of them to calculate indoor comfort, " +
    "how hot weather feels, or how long a person can work in heat.";
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="documentation-figure" role="region" tabindex="0" aria-label={name}>
  <div role="img" aria-label={textAlternative}>
    <svg viewBox="0 0 760 226" aria-hidden="true">
      <defs>
        <marker id="comfort-factors-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" />
        </marker>
      </defs>

      <!-- Left panel: The space around you -->
      <rect class="panel" x="0.5" y="0.5" width="234" height="225" rx="6" />
      <text class="heading" x="16" y="26">The space around you</text>

      <rect class="panel-muted" x="14" y="40" width="206" height="38" rx="5" />
      <text class="label" x="26" y="57">Air temperature</text>
      <text class="note" x="26" y="72">Warm or cool air</text>

      <rect class="panel-muted" x="14" y="84" width="206" height="38" rx="5" />
      <text class="label" x="26" y="101">Surfaces</text>
      <text class="note" x="26" y="116">Sun, warm walls or cold glass</text>

      <rect class="panel-muted" x="14" y="128" width="206" height="38" rx="5" />
      <text class="label" x="26" y="145">Air movement</text>
      <text class="note" x="26" y="160">Still air, breeze or a fan</text>

      <rect class="panel-muted" x="14" y="172" width="206" height="38" rx="5" />
      <text class="label" x="26" y="189">Humidity</text>
      <text class="note" x="26" y="204">Dry or damp air</text>

      <!-- Plus connector -->
      <circle class="tile" cx="255" cy="113" r="13" />
      <text class="heading" x="255" y="118" text-anchor="middle">+</text>

      <!-- Middle panel: The person -->
      <rect class="panel-muted" x="276.5" y="0.5" width="198" height="225" rx="6" />
      <text class="heading" x="292" y="26">The person</text>

      <rect class="tile" x="290" y="52" width="170" height="64" rx="5" />
      <text class="label" x="302" y="75">Clothing</text>
      <text class="note" x="302" y="92">Light summer clothes</text>
      <text class="note" x="302" y="106">or heavy layers</text>

      <rect class="tile" x="290" y="132" width="170" height="64" rx="5" />
      <text class="label" x="302" y="155">Activity</text>
      <text class="note" x="302" y="172">Sitting at a desk</text>
      <text class="note" x="302" y="186">or physical work</text>

      <!-- Arrow to results -->
      <path class="connector" d="M475,113 H516" marker-end="url(#comfort-factors-arrow)" />

      <!-- Right panel: What a model calculates -->
      <rect class="panel" x="520.5" y="0.5" width="239" height="225" rx="6" />
      <rect class="accent-bar" x="520.5" y="0.5" width="239" height="4" rx="2" />
      <text class="heading" x="536" y="28">A model answers</text>

      <rect class="tile" x="534" y="44" width="212" height="50" rx="5" />
      <text class="label" x="546" y="64">Indoor comfort</text>
      <text class="note" x="546" y="81">Too warm, too cool, or right?</text>

      <rect class="tile" x="534" y="102" width="212" height="50" rx="5" />
      <text class="label" x="546" y="122">Hot weather</text>
      <text class="note" x="546" y="139">How hot does it feel outside?</text>

      <rect class="tile" x="534" y="160" width="212" height="50" rx="5" />
      <text class="label" x="546" y="180">Heat stress</text>
      <text class="note" x="546" y="197">How long can a person work?</text>
    </svg>
  </div>
  <span class="scroll-fade" aria-hidden="true"></span>
</div>
