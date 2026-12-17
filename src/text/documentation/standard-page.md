<script>
  import { quantities } from "$lib/core/quantities";
  import ExternalLink from "$lib/ui/layout/ExternalLink.svelte";
</script>

# *Standard* page

On the *Standard* page you run a model of one standard for up to three sets of inputs and read what it calculates.

| Word | What it means here |
| --- | --- |
| Standard | A published document of agreed rules, written with its year, such as [*ASHRAE 55:2023*](/documentation/standards/ashrae-55-2023). |
| Model | A calculation. It takes inputs and gives outputs. |
| Input | A value you enter, such as the air temperature. |
| Output | A value the model calculates from the inputs. |

## Choose a standard and a model

1. Under *Standard*, in the navigation on the left, choose a standard. Its first model opens. On a phone, the button at
   the left of the header opens the navigation.
2. Under *Inputs*, open *Model* to choose another model of that standard.

The values you entered stay when you change the model. If the new model does not accept one of them, the tool asks first.
*Yes, cut and switch* moves the value to the nearest limit. *No, stay here* changes nothing.

Each standard has a topic here that lists its models, and each model there links to the pages it is on. Models that belong
to no standard are on the [*Explore* page](/documentation/explore-page).

## Enter the inputs

Each input has a row with its name, its unit and a box. A limit is the lowest or the highest value the box accepts. If
an input has limits, they are written under the box.

![The Inputs card. Model reads PMV / PPD (ASHRAE 55). Under it, each input has a row with its name, its unit, a box and its limits: dry-bulb air temperature 25 °C, with 10 – 40 °C under the box, down to clothing insulation 0.5 clo. Some rows have a Change button beside the name, and two boxes have a Presets button inside.](../screenshots/standard-page-inputs.png)

| To do this | Use this |
| --- | --- |
| Enter a number | Type in the box, or step the number with the ↑ and ↓ keys or the two small arrows in the box. Hold one down to keep stepping. After a second, the steps get bigger. |
| Enter a typical value | *Presets*, in the boxes that have it. A preset is a ready-made value, such as the clothing insulation of typical summer indoor clothing. |
| Enter a value in another form | *Change*, beside the row's name. For example, you can enter the <ExternalLink href={quantities.dew_point_tmp.wikipediaAddress}>dew-point temperature</ExternalLink> in place of the <ExternalLink href={quantities.rh.wikipediaAddress}>relative humidity</ExternalLink>. The tool converts the value you had. |
| Work out a value you do not know | *Input calculators*, below the rows of some models. See [Calculators, units, sharing and export](/documentation/calculators-units-sharing-and-export). |
| Learn what an input is | Its name, where the name is a link. It opens a Wikipedia article in a new tab. |

Some models also have a switch or a list of choices among the rows.

There is no button to calculate. The tool waits for a short pause in your typing and then shows the new results.

A box turns red when its value cannot be used. The value is outside its limits, or it would put another value outside
its limits. Press Enter or leave the box, and the tool puts in the nearest limit. If another value would still be outside
its limits, the box goes back to the value it had, and a message says which value to change first.

Two controls under *Settings* also change the inputs:

- *Atmospheric pressure* is one value that every *Input* shares. The tool uses it to convert the humidity between some of
  its forms.
- *Reset* takes the inputs, the units, *Compare* and the chart back to how the tool starts. It asks first, because this
  cannot be undone.

## Read the results

Each column under *Results* is one output.

| You see | It means |
| --- | --- |
| A number | The output, rounded to two decimals at most. |
| A name in a rounded label | The band the output is in. A band is a range of values with a name, such as *Neutral*. |
| *Yes* or *No* | Whether the conditions meet the standard's requirement. |
| A warning triangle | The calculation went outside a limit. Point at the triangle to read which one. The numbers are still shown, but a dash stands in place of *Yes* or *No*. |
| A warning triangle, and a dash in every column | The model could not calculate a result from these inputs. |

A calculation can go outside a limit even when every box is inside its own. Some limits are on a value worked out from
several inputs, or depend on the other inputs.

## Read the chart

The chart shows many conditions at once. Each place on it stands for one pair of values, one for each axis. The other
inputs are the ones you entered.

![The Results card above the Chart card. Results has one row: Neutral, PMV -0.24, PPD 6.15 % and Compliance Yes. The chart has dry-bulb air temperature along the bottom and humidity ratio at the right, with curved lines of relative humidity, a shaded comfort zone, and the Input's marker inside the zone.](../screenshots/standard-page-results-and-chart.png)

- The marker is your *Input*. It is not drawn when your values are beyond the end of an axis.
- The shaded area is the comfort zone: the conditions the standard accepts. Where there are several limits, one zone
  is inside another, and the inner zone is darker.
- The line above the chart names each colour.
- Point at the chart to read the values there.
- Drag across the chart to zoom in. Double-click it to see the whole chart again.

If the standard accepts none of the conditions on the chart, the words *No comfort zone at these inputs.* stand under it.

The list beside *Chart* holds the chart types the model has:

| Chart type | What its axes show |
| --- | --- |
| *Psychrometric* | The air: its temperature along the bottom and its <ExternalLink href={quantities.hr.wikipediaAddress}>humidity ratio</ExternalLink> at the right. Each curved line joins the places with one relative humidity. |
| *Dynamic* | Two inputs you choose with *X axis* and *Y axis*. [Choose the axes](/documentation/explore-page#choose-the-axes) says how. |
| *Adaptive* | The <ExternalLink href={quantities.t_running_mean.wikipediaAddress}>prevailing mean outdoor temperature</ExternalLink> along the bottom, and the <ExternalLink href={quantities.operative_tmp.wikipediaAddress}>operative temperature</ExternalLink> indoors at the left. |

A model with no comfort zone has no *Chart* on this page. It has one on the
[*Explore* page](/documentation/explore-page).

## *Compare* inputs

*Compare* shows up to three sets of inputs side by side, all run on the same model.

1. Turn on *Compare*, beside the *Inputs* heading. The first time, *Input 2* is turned on with it.
2. Choose *Input 2* or *Input 3* to turn it on or off. *Input 1* is always on.
3. Enter the values of each *Input* in its own column.

![The Inputs card with Compare on. The buttons Input 1, Input 2 and Input 3 each stand over a column, and the dry-bulb air temperature row holds 25, 26.5 and 28 °C.](../screenshots/standard-page-compare.png)

Each *Input* has a colour. Its row under *Results*, its marker and its comfort zone all carry that colour.

A new *Input* starts from the values of *Input 1*. Some are moved a little, so that the markers do not cover each other.
Others stay as they are, such as the humidity. An *Input* you turn off keeps its values for when you turn it on again.

*Change* converts the value in every *Input*, so that one row always holds one kind of value.
