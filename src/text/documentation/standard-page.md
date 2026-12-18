<script>
  import { quantities } from "$lib/core/quantities";
  import ChartReadingFigure from "$lib/ui/documentation/ChartReadingFigure.svelte";
  import ExternalLink from "$lib/ui/layout/ExternalLink.svelte";
</script>

# *Standard* page

Run a model from one standard for up to three sets of inputs and read what it calculates.

| Word | What it means here |
| --- | --- |
| Standard | A published document of agreed rules, written with its year, such as [*ASHRAE 55:2023*](/documentation/standards/ashrae-55-2023). |
| Model | A calculation that takes inputs and returns outputs. |
| Input | A condition you enter, such as air temperature. |
| Output | A value the model calculates from your inputs. |

## Choose a standard and a model

1. Under *Standard* in the left navigation (menu button on a phone), choose a standard. Its first model opens.
2. Under *Inputs*, open *Model* to pick another model of that standard.

Your entered values carry over when you switch models. If the new model rejects a value, the tool asks first:
*Yes, cut and switch* moves it to the nearest limit; *No, stay here* changes nothing.

Models that belong to no standard are on the [*Explore* page](/documentation/explore-page).

## Enter the inputs

Each row shows an input's name, its unit and a box. If the input has limits, they are written under the box. Some models
also have a switch or a list of choices.

![The Inputs card. Model reads PMV / PPD (ASHRAE 55). Under it, each input has a row with its name, its unit, a box and its limits: dry-bulb air temperature 25 °C, with 10 – 40 °C under the box, down to clothing insulation 0.5 clo. Some rows have a Change button beside the name, and two boxes have a Presets button inside.](../screenshots/standard-page-inputs.png)

| To do this | Use this |
| --- | --- |
| Enter a number | Type in the box, or step it with ↑ and ↓ or the box's small arrows. Hold to keep stepping; after a second, steps get bigger. |
| Pick a typical value | *Presets*, inside boxes that offer ready-made values (such as summer indoor clothing). |
| Enter in another form | *Change*, beside the row's name. For example, enter the <ExternalLink href={quantities.dew_point_tmp.wikipediaAddress}>dew-point temperature</ExternalLink> instead of the <ExternalLink href={quantities.rh.wikipediaAddress}>relative humidity</ExternalLink>. The tool converts your current value. |
| Estimate an unknown value | *Input calculators*, below the rows. See [Calculators, units, sharing and export](/documentation/calculators-units-sharing-and-export). |
| Look up an input | Click its name where it is a link to open a Wikipedia article in a new tab. |

| Situation | What the tool does |
| --- | --- |
| You pause typing | Calculates on its own. There is no button to press. |
| A box turns red | The value is outside its limits, or would push another value outside its limits. Press Enter or leave the box to move to the nearest limit; if another value would still be out of range, the box reverts and a message names the input to change first. |
| *Atmospheric pressure* (under *Settings*) | Shared across every *Input*, used to convert humidity between some forms and passed to models that take atmospheric pressure. |
| *Reset* (under *Settings*) | Asks first, then returns inputs, units, *Compare* and charts to starting values. Cannot be undone. |

## Read the results

Each column under *Results* is one output.

| You see | It means |
| --- | --- |
| A number | The calculated output. Temperatures and percentages, such as *PPD*, have at most one decimal, and *PMV* at most two. |
| A name in a rounded label | The band the output falls in. A band is a named range of values, such as *Neutral*. |
| *Yes* or *No* | A yes-or-no output, such as whether the conditions meet a standard's requirement or whether heat strain is predicted. |
| Words, such as more than 8 | The model's answer where it gives words instead of a number. |
| A warning triangle | The calculation went outside a limit. Point at the triangle to see which one. Numbers still show, with a dash in place of *Yes* or *No*. |
| A warning triangle and dashes in every column | The model could not calculate a result from these inputs. |

A calculation can still break a limit when every box is within its own, because some limits check values derived from
several inputs or depend on other inputs.

## Read the chart

<ChartReadingFigure />

![The Results card above the Chart card. Results has one row: Neutral, PMV -0.24, PPD 6.1 % and Compliance Yes. The chart has dry-bulb air temperature along the bottom and humidity ratio at the right, with curved lines of relative humidity, a shaded comfort zone, and the Input's marker inside the zone.](../screenshots/standard-page-results-and-chart.png)

- Point anywhere on the chart to read its values. Drag a box on the chart, or use its zoom buttons and Pan, to narrow
  what it shows; double-click or choose *Reset axes* in the toolbar to see the whole axes again.
- The row above the chart names each colour.
- Your marker is hidden when your values sit past an axis end; if no point on the chart meets the standard,
  *No comfort zone at these inputs.* appears underneath.

Open the list beside *Chart* to switch chart types:

| Chart type | What its axes show |
| --- | --- |
| *Psychrometric* | Air temperature along the bottom and <ExternalLink href={quantities.hr.wikipediaAddress}>humidity ratio</ExternalLink> on the right; curved lines show constant relative humidity. |
| *Dynamic* | Two inputs you pick with *X axis* and *Y axis*. See [Choose the axes](/documentation/explore-page#choose-the-axes). |
| *Adaptive* | <ExternalLink href={quantities.t_running_mean.wikipediaAddress}>Prevailing mean outdoor temperature</ExternalLink> along the bottom and indoor <ExternalLink href={quantities.operative_tmp.wikipediaAddress}>operative temperature</ExternalLink> on the left. |

On a *Dynamic* chart with *Dry-bulb air temperature* or *Operative temperature* on one axis and no humidity on the
other, part of the chart can be blank if humidity is not entered as *Relative humidity*: a comfort zone stops where air
with your entered humidity is above saturation, and pointing there reads *—*. Entering humidity as *Relative humidity*
draws the whole axis (see [Choose the axes](/documentation/explore-page#choose-the-axes) for why).

A model with no comfort zone has no *Chart* here; use the [*Explore* page](/documentation/explore-page) instead.

## *Chart settings*

Narrow what the chart axes show, or change the colour of each *Input*:

1. In the *Chart* heading row, choose the gear button (*Chart settings*) just before *Export image*.
2. Under *Axes*, type *From* and *To* for each axis in the units on screen. A value past the model's axis range is cut
   to its end. If *From* is not below *To*, the dialog shows *From must be below To.* and *Apply* is disabled.
3. Under *Colours*, pick a colour for each *Input* shown, or choose *Reset* beside it to restore its starting colour.
4. Choose *Apply*. The chart changes only now, and closing the dialog any other way discards your edits.
   *Reset to defaults* puts the whole axes and the starting colours in the dialog; choose *Apply* to show them on the
   chart.

![The Chart settings dialog with Compare on. Under Axes, Dry-bulb air temperature (°C) reads From 15 and To 35, and Humidity ratio (g/kg) reads From 0 and To 30. Under Colours, Input 1 and Input 2 each have a colour box and a Reset button. Apply and Reset to defaults stand at the bottom.](../screenshots/standard-page-chart-settings.png)

| Situation | What happens |
| --- | --- |
| You zoom or pan the chart | It sets the same axis range as *From* and *To*, rounded, for example to 0.1 °C or 1 g/kg. |
| You switch model or chart type | Each model keeps its own axis range. Choosing another chart type clears it; on a *Dynamic* chart, picking another input for an axis clears that axis's range. |
| You change a colour | It is used for the marker, the comfort zone, the row above the chart, the *Results* row and the *Input*'s button, and stays with that *Input* on every model. |
| You reload, share or export | The axis range and the colours stay after a reload, and are in a [*Share*](/documentation/calculators-units-sharing-and-export#share-a-link) link and in the [image you export](/documentation/calculators-units-sharing-and-export#export-image). *Reset* under *Settings* clears both. |

## *Compare* inputs

*Compare* runs up to three sets of inputs side by side on the same model.

1. Turn on *Compare* beside the *Inputs* heading (*Input 2* switches on automatically the first time).
2. Choose *Input 2* or *Input 3* to toggle it on or off (*Input 1* stays on).
3. Enter each *Input* in its own column.

![The Inputs card with Compare on. The buttons Input 1, Input 2 and Input 3 each stand over a column, and the dry-bulb air temperature row holds 25, 26.5 and 28 °C.](../screenshots/standard-page-compare.png)

- Each *Input* uses one colour across its button, *Results* row, chart marker, comfort zone and the row above the chart.
  You can change these colours in [*Chart settings*](/documentation/standard-page#chart-settings).
- A new *Input* copies *Input 1* and shifts some values slightly so markers do not cover each other (humidity stays as
  it is). Turning an *Input* off keeps its values for later.
- *Change* converts every *Input* together so each row holds one kind of value.
