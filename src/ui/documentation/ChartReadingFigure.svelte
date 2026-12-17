<!--
  Documentation figure on Standard page (ADR-0003 rule 7): what a chart's
  marker, axes and shaded comfort zone mean, using the running app's default
  PMV / PPD (ASHRAE 55) values (25 °C, 50% RH -> 9.9 g/kg, Compliance Yes;
  30 °C, 50% RH -> 13.3 g/kg, Compliance No), beside a schematic of nested
  zones for standards with multiple limits.
-->
<script lang="ts">
  const name = "How to read a chart's marker and comfort zone";
  const textAlternative =
    "Two diagrams explaining how to read a Standard page chart. " +
    "Left: an example for PMV / PPD (ASHRAE 55) with dry-bulb air temperature along the bottom from 10 to 40 degrees Celsius " +
    "and humidity ratio on the right from 0 to 30 grams per kilogram. A shaded comfort zone marks the conditions the standard accepts. " +
    "A solid dot marks your Input at 25 degrees Celsius and 9.9 grams per kilogram (50 percent relative humidity), inside the zone, " +
    "so Compliance is Yes. A second point at 30 degrees Celsius sits outside the zone, where Compliance is No. " +
    "Every point tests a pair of axis values while your other inputs stay fixed. " +
    "Right: where a standard sets several limits, comfort zones nest inside one another, with the stricter inner zone drawn darker.";
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="documentation-figure" role="region" tabindex="0" aria-label={name}>
  <div role="img" aria-label={textAlternative}>
    <svg viewBox="0 0 760 264" aria-hidden="true">
      <!-- Left panel: Single comfort zone with real default example -->
      <rect class="panel" x="0.5" y="0.5" width="496" height="263" rx="6" />
      <text class="heading" x="16" y="26">Marker and comfort zone</text>
      <text class="note" x="184" y="26">PMV / PPD (ASHRAE 55) starting inputs</text>

      <!-- Plot frame: x 24..400 (10..40 C => 12.53 px/C), y 48..192 (30..0 g/kg => 4.8 px per g/kg) -->
      <rect class="tile" x="24" y="48" width="376" height="144" />

      <!-- Approximate saturation boundary from (10 C, 7.6 g/kg) to (31.6 C, 30 g/kg) -->
      <path class="curve" d="M24,156 Q160,136 295,48" />

      <!-- Shaded comfort zone: 25.5..31.6 C at 0 g/kg, 21.9..26.8 C along saturation -->
      <polygon class="zone-outer" points="218,192 173,113 235,85 295,192" />

      <!-- Dashed guides from Input marker (25 C -> x=212, 9.88 g/kg -> y=145) -->
      <line class="guide" x1="212" y1="145" x2="212" y2="192" />
      <line class="guide" x1="212" y1="145" x2="400" y2="145" />

      <!-- Callout line for Your Input -->
      <path class="connector-muted" d="M126,104 L206,142" />
      <text class="label" x="34" y="70">Your Input</text>
      <text class="note" x="34" y="85">25 °C, 50% RH (9.9 g/kg)</text>
      <text class="yes" x="34" y="100">Inside zone · Yes</text>

      <!-- Comfort zone label -->
      <text class="note" x="190" y="66">Comfort zone</text>
      <path class="connector-muted" d="M225,70 L215,98" />

      <!-- Outside point example (30 C, 50% RH -> x=275, y=128) -->
      <circle class="dot-outside" cx="275" cy="128" r="5" />
      <path class="connector-muted" d="M281,125 L302,110" />
      <text class="no" x="306" y="104">Outside · No</text>
      <text class="note" x="306" y="119">30 °C, 50% RH</text>

      <!-- Your Input marker on top -->
      <circle class="dot" cx="212" cy="145" r="5.5" />

      <!-- X axis ticks & label -->
      <text class="note" x="24" y="207" text-anchor="middle">10</text>
      <text class="label" x="212" y="207" text-anchor="middle">25</text>
      <text class="note" x="400" y="207" text-anchor="middle">40</text>
      <text class="note" x="212" y="224" text-anchor="middle">Dry-bulb air temperature (°C)</text>

      <!-- Y axis ticks & label (right side) -->
      <text class="note" x="408" y="196">0</text>
      <text class="label" x="408" y="149">9.9</text>
      <text class="note" x="408" y="54">30</text>
      <text class="note" x="462" y="116" text-anchor="middle">Humidity</text>
      <text class="note" x="462" y="130" text-anchor="middle">ratio</text>
      <text class="note" x="462" y="144" text-anchor="middle">(g/kg)</text>

      <text class="note" x="16" y="248">Every point tests a pair of axis values; all other inputs stay at the values you entered.</text>

      <!-- Right panel: Nested comfort zones -->
      <rect class="panel" x="512.5" y="0.5" width="247" height="263" rx="6" />
      <text class="heading" x="528" y="26">Nested comfort zones</text>
      <text class="note" x="528" y="42">Standards with several limits</text>

      <rect class="tile" x="528" y="54" width="215" height="138" />
      <!-- Outer wider zone -->
      <polygon class="zone-outer" points="564,192 596,74 708,74 676,192" />
      <!-- Inner stricter zone -->
      <polygon class="zone-inner" points="598,192 624,96 676,96 650,192" />

      <!-- Labels for nested zones -->
      <text class="label" x="636" y="142" text-anchor="middle">Stricter</text>
      <text class="note" x="636" y="156" text-anchor="middle">darker</text>

      <text class="note" x="536" y="70">Wider</text>
      <path class="connector-muted" d="M570,68 L595,88" />

      <text class="note" x="528" y="218">One zone sits inside another,</text>
      <text class="note" x="528" y="234">and the stricter inner zone</text>
      <text class="note" x="528" y="250">is drawn darker.</text>
    </svg>
  </div>
  <span class="scroll-fade" aria-hidden="true"></span>
</div>
