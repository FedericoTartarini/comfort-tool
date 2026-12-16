<!--
  Documentation's first topic (ADR-0003's note on topics). One file per topic,
  its name the topic's segment in `routes/topics.ts`, its first heading the
  topic's title. A heading's id is made from its words, so rewording it moves
  its address's fragment. This file holds text and component tags and no
  logic: whatever a figure or a table computes is computed in its component.

  A name the interface shows is bold, in a heading too, and nothing else is.
  mdsvex's bold is one asterisk, `*Share*`. `../documentation.test.ts` checks
  every bold name against the interface's tables, so a name no table holds
  whole, such as "Upper edge, PMV", is written plain.
-->
<script>
  import ValuePathFigure from "$lib/ui/documentation/ValuePathFigure.svelte";
</script>

# How it works

## How the tool runs

<ValuePathFigure />

|                | The library, jsthermalcomfort | The app |
| -------------- | ----------------------------- | ------- |
| Limits         | Publishes the limit each model sets on an input, and reports the limits a calculation broke. | Holds a typed value to the model's limit and to the limit its quantity has by definition, as a percentage or a speed has. A value beyond its limit is cut to the nearest allowed value, and one that would put another value out of range is not taken. The app also sets the atmospheric pressure's limit and the dew point's lower limit. |
| Default values | Has none for an input you type, and sets the default of some options. | Sets the value each input starts from, the default of every other option, and the atmospheric pressure a session starts with. |
| Formulas       | Holds every model's calculation, and the formulas that convert between the ways of entering temperature, humidity, air speed and clothing. | Chooses the function and the settings each model is run with, and the clothing correction of the model's standard. |
| Display        | Returns a number unrounded where the app asks for it, and names the bands an output is sorted into. | Calls the library in SI units and converts to the system chosen under *Units*, rounds each number, colours the bands, and declares for each model how far a chart axis is drawn. |

Every number under *Results* is calculated by the jsthermalcomfort library: the app decides what the library is given
and how its answer is shown. A value typed under *Inputs* is held to its limit when you press Enter or leave the box,
before anything is calculated. The library checks the conditions again as it calculates: a result that broke a limit
is still calculated and its row is marked with a warning sign, but a yes-or-no output there shows a dash, which means
that no answer is given outside the limit.

## *Input calculators*, units, the Share link and *Export image*

| | Where | What it does |
| --- | --- | --- |
| *Input calculators* | The button at the foot of *Inputs*, on a model that offers any | Each tab calculates a value from inputs of its own, and *Apply* writes it into a row: *Solar gain on people* raises the mean radiant temperature, and *Custom ensemble* and *Clothing prediction* give the clothing insulation. |
| *Units* | *Settings*, under the navigation | *SI* or *IP*: values and limits are shown in the chosen system, and the calculation stays in SI. |
| *Share* | *Settings*, under the navigation | Copies a Share link to the page as it is: its model, its inputs, the units and the chart settings. |
| *Export image* | The *Chart* heading's row | Opens a dialog that downloads the chart as an Image, as the next table sets out. |

| *Export image* | |
| --- | --- |
| Formats | *PNG* and *SVG*, and no others |
| Sizes | *Single column*, 90 mm wide, or *Double column*, 190 mm wide |
| Lettering | 8 pt at both sizes, and the title 10 pt, so a file placed at its width needs no scaling |
| *PNG* | Drawn at 600 dpi |
| Line art at 1000 or 1200 dpi | Use the *SVG* |
| EPS or PDF | Neither is written: convert the SVG once, in a vector editor such as Inkscape or Illustrator |
| The SVG's lettering | Names Arial and does not embed it, so the machine that opens or converts the file draws the text in its own Arial, or in Helvetica or a sans-serif where Arial is missing |
| Contents | The chart and its legend under a title you can edit; the input summary and the footer can be left out |

![The Export image dialog: a Title box reading PMV / PPD (ASHRAE 55) · Psychrometric, Size with Single column and Double column, Format with PNG and SVG, a ticked box Include input summary and footer, and the Download button.](../screenshots/calculators-units-share-export.png)

A Share link opened in a tab that already holds a session asks before it replaces it, and a link that cannot be
read opens nothing and says so. An input calculator's own inputs are in no Share link. The Image shows the chart
as the session gives it, not as you have zoomed it.
