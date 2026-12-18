<script>
  import BandsScaleFigure from "$lib/ui/documentation/BandsScaleFigure.svelte";
</script>

# *Explore* page

Run any model for one set of inputs, choose what the chart paints and edit its coloured bands.

| | [*Standard* page](/documentation/standard-page) | *Explore* page |
| --- | --- | --- |
| Models | Models of one standard | Every model |
| Inputs | Up to three sets (*Compare*) | One set |
| Chart | Shaded comfort zone the standard accepts | Coloured bands of one output |

## Choose a model

1. Under *Tools* in the left navigation (menu button on a phone), choose *Explore*. It opens on your current model with
   the values of *Input 1*.
2. Under *Inputs*, open *Model*. Models with no standard are grouped under *Other* (see [Other models](/documentation/other-models)).

You [enter the inputs](/documentation/standard-page#enter-the-inputs) and
[read the results](/documentation/standard-page#read-the-results) just as on the *Standard* page; switching to a model
that rejects a value asks first here too.

## Read the chart

A band is a named, coloured range of an output. Each point on the chart takes the colour of the band its output falls in. The example below shows *PMV / PPD (ISO 7730)*.

![The Chart card on the Explore page for PMV / PPD (ISO 7730). A row above the chart names the colours from Cold, dark blue, to Hot, dark red. Coloured areas stand side by side across the chart from Cold on the left to Slightly Warm at the upper right (Warm and Hot do not appear on the chart), and the Input's marker is in the Neutral band.](../screenshots/explore-page-chart.png)

- The marker is your *Input*, and the row above the chart names each band colour.
- Point anywhere on the chart to read the conditions there, the output and its band.
- Choose the gear button ([*Chart settings*](/documentation/standard-page#chart-settings)) in the *Chart* heading row to
  narrow the axes here too (colours on this page come from *Bands* below).
- An *Adaptive* chart draws comfort zones instead of bands, as on the *Standard* page.

## Choose the axes

You can pick your own axes on a *Dynamic* chart (other [chart types](/documentation/standard-page#read-the-chart) have
fixed axes):

1. Open the list beside *Chart* and choose *Dynamic*.
2. Pick the horizontal input under *X axis* and the vertical input under *Y axis*.

Each list hides the input already shown on the other axis. Inputs not on either axis keep the values you entered, and
each model sets where its axes start and end.

Part of a *Dynamic* chart can be blank when *Dry-bulb air temperature* or *Operative temperature* is on one axis, no
humidity is on the other, and humidity is entered as *Humidity ratio*, *Dew-point temperature*, *Wet-bulb temperature*
or *Water vapour partial pressure*. The chart keeps the humidity you entered while it changes the temperature on the
axis; below a certain temperature air cannot hold that much water vapour (it is above saturation, air that cannot
exist). Those points have no number: no band is painted there and pointing there reads *—*. Entering humidity as
*Relative humidity* draws the whole axis.

## Choose the output and its bands

<BandsScaleFigure />

Open *Bands* in the *Chart* heading row to pick which output is painted and edit its bands:

1. Open *Output* to choose an output (hidden when the model paints only one).
2. Edit the table rows.
3. Choose *Apply*. The chart changes only now, and closing the dialog any other way discards your edits.

![The Bands dialog. Output reads PMV. The table has a row for each band, from Cold to Hot, with its label, its colour, a No colour button, its upper edge, and the buttons Add and Remove. Reset bands and Apply stand below the table.](../screenshots/explore-page-bands.png)

| Control | What it does |
| --- | --- |
| *Label* | Names the band; an empty label shows as *Unlabelled band* on the chart. |
| *Colour* | Sets the fill colour; *No colour* leaves the band blank on the chart. |
| Upper edge | Sets where the band ends and the next begins. Edges must rise row by row, or the edit is refused with a reason underneath. |
| *Add* | Splits the band in two; the new lower half starts blank with no label or colour. |
| *Remove* | Joins the band to the one above (or below for the last band). A lone band cannot be removed. |
| *Reset bands* | Restores the output's starting bands; choose *Apply* to show them on the chart. |

| Situation | What happens |
| --- | --- |
| Switching *Output* before applying | Unapplied edits for the previous output are discarded, so pick *Output* first. |
| An output with no starting bands | *Bands* opens on its own each time you visit that model until you choose *Apply*. The one starting band runs up to a default edge: where a standard or source names a boundary for comfortable or no-risk conditions, that is the edge; otherwise it is a placeholder. Either way, you can change it in *Bands*. |
| *Results* table | Stays as it is. Your bands change the *Explore* chart alone. |
| Keeping your bands | Stored per output until you close the tab or choose *Reset* under *Settings*. |
| *Adaptive* chart | The *Bands* button is disabled because *Adaptive* charts draw comfort zones. |
