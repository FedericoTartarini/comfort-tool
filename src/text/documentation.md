<!--
  Documentation's text (ADR-0003 rules 2 and 6): five sections, each a
  heading, then a figure or a table, then three sentences at most. A section's
  id is its address's fragment, so it stays as it is when its heading is
  reworded. This file holds text and component tags and no logic: a figure or
  a table is a Svelte component, imported in the script block under its
  section's line, and whatever is computed is computed in that component.
-->
<script>
  // How the tool runs
  import ValuePathFigure from "$lib/ui/documentation/ValuePathFigure.svelte";

  // Choosing a model, entering inputs, reading the chart and the Result table

  // Compare and Explore

  // Input calculators, units, the Share link and Export image

  // Model reference
  import ModelReference from "$lib/ui/documentation/ModelReference.svelte";
</script>

<section id="how-the-tool-runs">

## How the tool runs

<ValuePathFigure />

|                | The library, jsthermalcomfort | The app |
| -------------- | ----------------------------- | ------- |
| Limits         | Publishes the limit each model sets on an input, and reports the limits a calculation broke. | Holds a typed value to the model's limit and to the limit its quantity has by definition, as a percentage or a speed has. A value beyond its limit is cut to the nearest allowed value, and one that would put another value out of range is not taken. The app also sets the atmospheric pressure's limit. |
| Default values | Has none for an input you type. It sets the default of one option, Humidex's Formula. | Sets the value each input starts from, the default of every other option, and the atmospheric pressure a session starts with. |
| Formulas       | Holds every model's calculation, and the formulas that convert between the ways of entering temperature, humidity, air speed and clothing. | Chooses the function and the settings each model is run with, and the clothing correction of the model's standard. |
| Display        | Returns a number unrounded where the app asks for it, and names the categories an output is sorted into. | Calls the library in SI units and converts to the system chosen under Units, rounds each number, colours the categories, and declares for each model how far a chart axis is drawn. |

Every number under Results is calculated by the jsthermalcomfort library: the app decides what the library is given
and how its answer is shown. A value typed under Inputs is held to its limit when you press Enter or leave the box,
before anything is calculated. The library checks the conditions again as it calculates: a result that broke a limit
is still calculated, and its row is marked with a warning sign.

</section>

<section id="inputs-chart-results">

## Choosing a model, entering inputs, reading the chart and the Result table

</section>

<section id="compare-and-explore">

## Compare and Explore

</section>

<section id="calculators-units-share-export">

## Input calculators, units, the Share link and Export image

Export image, beside the chart's controls, writes the chart as a file in two formats, PNG and SVG, and no others.
Each comes in two sizes, a single column 90 mm wide and a double column 190 mm wide, with its lettering at 8 pt, so
a file placed at its width needs no scaling. A PNG is drawn at 600 dpi; where a journal asks 1000 or 1200 dpi for
line art, use the SVG. A journal that asks for EPS or PDF takes neither: convert the SVG once, in a vector editor
such as Inkscape or Illustrator. The SVG names Arial for its lettering and does not embed it, so the machine that
opens or converts it draws the text in its own Arial, or in Helvetica or a sans-serif where Arial is missing.

</section>

<section id="model-reference">

## Model reference

<ModelReference />

</section>
