<!--
  Documentation's first figure (ADR-0003 rules 2 and 7): the path of one typed
  value, the app's part above and the library's below. Drawn
  by hand, its colours the stylesheet's tokens; the picture's `aria-label` is
  its text alternative. Its box scrolls sideways where the column is narrower
  than the picture reads at, and takes the keyboard's focus so the arrow keys
  scroll it, as the Result table's region does.
-->
<script lang="ts">
  const name = "The path of a typed value";
  const textAlternative =
    "The app holds a value typed under Inputs to its limit, which it takes from the library's limits of each model and " +
    "from the one the app sets for some kinds of value, such as a percentage: a value beyond its limit is cut to the " +
    "nearest allowed value. The library converts the value in use with its conversion formulas, calculates the model, " +
    "and returns the outputs and the limits the calculation broke to the app, which shows them under Results.";
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="value-path-figure" role="region" tabindex="0" aria-label={name}>
  <svg viewBox="0 0 780 308" role="img" aria-label={textAlternative}>
    <defs>
      <marker id="value-path-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0,0 L10,5 L0,10 z" />
      </marker>
    </defs>

    <rect class="part" x="0.5" y="0.5" width="779" height="146" />
    <rect class="part library" x="0.5" y="161.5" width="779" height="146" />
    <text class="part-name" x="14" y="24">The app</text>
    <text class="part-name" x="14" y="185">The library, jsthermalcomfort</text>

    <rect x="10" y="66" width="164" height="52" rx="5" />
    <text x="92" y="88" text-anchor="middle">A value typed</text>
    <text x="92" y="105" text-anchor="middle">under Inputs</text>
    <rect x="209" y="66" width="164" height="52" rx="5" />
    <text x="291" y="96.5" text-anchor="middle">Held to its limit</text>
    <rect x="408" y="66" width="164" height="52" rx="5" />
    <text x="490" y="96.5" text-anchor="middle">Value in use</text>
    <rect x="606" y="66" width="164" height="52" rx="5" />
    <text x="688" y="96.5" text-anchor="middle">Results</text>
    <text class="note" x="390.5" y="50" text-anchor="middle">a value beyond its limit is cut to the nearest allowed value</text>

    <rect x="209" y="222" width="164" height="52" rx="5" />
    <text x="291" y="252.5" text-anchor="middle">Limits of each model</text>
    <rect x="408" y="222" width="164" height="52" rx="5" />
    <text x="490" y="252.5" text-anchor="middle">Conversion formulas</text>
    <rect x="606" y="222" width="164" height="52" rx="5" />
    <text x="688" y="252.5" text-anchor="middle">Model calculation</text>

    <path d="M174,92 H207" marker-end="url(#value-path-arrow)" />
    <path d="M373,92 H406" marker-end="url(#value-path-arrow)" />
    <path d="M291,222 V120" marker-end="url(#value-path-arrow)" />
    <text class="note" x="299" y="204">its limit</text>
    <text class="note" x="283" y="137" text-anchor="end">the app adds its own limit for some kinds of value</text>
    <path d="M490,118 V220" marker-end="url(#value-path-arrow)" />
    <text class="note" x="482" y="204" text-anchor="end">the value</text>
    <path d="M572,248 H604" marker-end="url(#value-path-arrow)" />
    <path d="M688,222 V120" marker-end="url(#value-path-arrow)" />
    <text class="note" x="680" y="194" text-anchor="end">the outputs, and the limits</text>
    <text class="note" x="680" y="208" text-anchor="end">the calculation broke</text>
  </svg>
  <span class="scroll-fade" aria-hidden="true"></span>
</div>
