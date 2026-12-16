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
| Limits         | Publishes the limit each model sets on an input, and reports the limits a calculation broke. | Holds a typed value to the model's limit and to the limit its quantity has by definition, as a percentage or a speed has. A value beyond its limit is cut to the nearest allowed value, and one that would put another value out of range is not taken. The app also sets the atmospheric pressure's limit and the dew point's lower limit. |
| Default values | Has none for an input you type, and sets the default of some options. | Sets the value each input starts from, the default of every other option, and the atmospheric pressure a session starts with. |
| Formulas       | Holds every model's calculation, and the formulas that convert between the ways of entering temperature, humidity, air speed and clothing. | Chooses the function and the settings each model is run with, and the clothing correction of the model's standard. |
| Display        | Returns a number unrounded where the app asks for it, and names the bands an output is sorted into. | Calls the library in SI units and converts to the system chosen under Units, rounds each number, colours the bands, and declares for each model how far a chart axis is drawn. |

Every number under Results is calculated by the jsthermalcomfort library: the app decides what the library is given
and how its answer is shown. A value typed under Inputs is held to its limit when you press Enter or leave the box,
before anything is calculated. The library checks the conditions again as it calculates: a result that broke a limit
is still calculated and its row is marked with a warning sign, but a yes-or-no output there shows a dash, which means
that no answer is given outside the limit.

</section>

<section id="inputs-chart-results">

## Choosing a model, entering inputs, reading the chart and the Result table

| Where | What you do | What the tool does |
| --- | --- | --- |
| Standard, in the navigation | Choose a standard. | Opens that standard's first model on its Standard page. |
| Model, under Inputs | Choose a model. | A Standard page offers the models of its standard, and Explore offers every model. |
| A box under Inputs | Type a value, or step it with ↑ and ↓ or the box's two arrows. | A value inside the limits written under the box is calculated after a short pause in the typing. A value outside them, or one that would put another value outside its limit, turns the box red instead; on Enter, or on leaving the box, it is cut to the nearest limit, or refused with a message where another value would still be outside its limit. |
| Change, beside a row's name | Choose another entry mode for temperature, humidity, air speed or clothing. | The value is converted, in every Input. |
| Presets, inside a box | Choose a named value. | Its number is entered. |
| Results | Read each output in its column. | A classified output is a badge with its band's label. A triangle marks a row calculated outside a limit, or one the model could not calculate, which shows dashes: point at it to read why. |
| Chart | Choose the chart type and, where the chart offers them, the X axis and the Y axis. | On a Standard page the shaded area is the comfort zone and the marker is the Input. |

![The Results card over the Chart card for PMV / PPD (ASHRAE 55): one row reading Neutral, PMV -0.24, PPD 6.15 % and Compliance Yes, above a psychrometric chart with the comfort zone shaded and the Input's marker inside it.](./screenshots/inputs-chart-results.png)

The Result table and the chart are calculated again after every change, and there is no button to press. Point at
the chart to read the values under the pointer. A model with no comfort zone has no Chart on its Standard page;
Explore draws a chart for every model.

</section>

<section id="compare-and-explore">

## Compare and Explore

| | Compare | Explore |
| --- | --- | --- |
| Where | The Compare switch beside the Inputs heading, on a Standard page | Explore, under Tools in the navigation |
| Models | The models of the page's standard | Every model |
| Inputs | Up to three, Input 1 to Input 3, each switched on by its button; Input 1 is always on | One |
| Result table | One row for each Input | One row |
| Chart | The comfort zone and the marker of each Input | The bands of one output, and the marker; an Adaptive chart has its comfort zones in place of bands |
| Bands | Not shown | The Bands button opens each band's Label, Colour and Upper edge, with Add, Remove and Reset bands; Apply paints them. The button is disabled on a model whose chart is Adaptive |

![The Inputs card with Compare on: the buttons Input 1, Input 2 and Input 3, each over its own column, and the dry-bulb air temperature row holding 25, 26.5 and 28 °C.](./screenshots/compare-and-explore.png)

The two pages share one session, so Explore opens on the model and the values the Standard page had. The first
time Compare is switched on it also switches on Input 2, and an Input switched on for the first time starts from
Input 1's values, moved a little within their limits to keep the markers apart, except the humidity and any value the
model has no chart axis for, which stay as they are. Bands you edit change the Explore chart alone: the Result table's
badges keep the library's bands.

</section>

<section id="calculators-units-share-export">

## Input calculators, units, the Share link and Export image

| | Where | What it does |
| --- | --- | --- |
| Input calculators | The button at the foot of Inputs, on a model that offers any | Each tab calculates a value from inputs of its own, and Apply writes it into a row: Solar gain on people raises the mean radiant temperature, and Custom ensemble and Clothing prediction give the clothing insulation. |
| Units | Settings, under the navigation | SI or IP: values and limits are shown in the chosen system, and the calculation stays in SI. |
| Share | Settings, under the navigation | Copies a Share link to the page as it is: its model, its inputs, the units and the chart settings. |
| Export image | The Chart heading's row | Opens a dialog that downloads the chart as an Image, as the next table sets out. |

| Export image | |
| --- | --- |
| Formats | PNG and SVG, and no others |
| Sizes | Single column, 90 mm wide, or Double column, 190 mm wide |
| Lettering | 8 pt at both sizes, and the title 10 pt, so a file placed at its width needs no scaling |
| PNG | Drawn at 600 dpi |
| Line art at 1000 or 1200 dpi | Use the SVG |
| EPS or PDF | Neither is written: convert the SVG once, in a vector editor such as Inkscape or Illustrator |
| The SVG's lettering | Names Arial and does not embed it, so the machine that opens or converts the file draws the text in its own Arial, or in Helvetica or a sans-serif where Arial is missing |
| Contents | The chart and its legend under a title you can edit; the input summary and the footer can be left out |

![The Export image dialog: a Title box reading PMV / PPD (ASHRAE 55) · Psychrometric, Size with Single column and Double column, Format with PNG and SVG, a ticked box Include input summary and footer, and the Download button.](./screenshots/calculators-units-share-export.png)

A Share link opened in a tab that already holds a session asks before it replaces it, and a link that cannot be
read opens nothing and says so. An input calculator's own inputs are in no Share link. The Image shows the chart
as the session gives it, not as you have zoomed it.

</section>

<section id="model-reference">

## Model reference

<ModelReference />

</section>
