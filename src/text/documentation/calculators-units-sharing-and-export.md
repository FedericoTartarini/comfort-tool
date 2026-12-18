<script>
  import { quantities } from "$lib/core/quantities";
  import ImageTable from "$lib/ui/documentation/ImageTable.svelte";
  import ExternalLink from "$lib/ui/layout/ExternalLink.svelte";
</script>

# Calculators, units, sharing and export

Estimate unknown inputs, switch unit systems, copy a link to your setup, or save a chart for a report. *Units* and
*Share* sit under *Settings* in the left navigation (menu button on a phone).

## *Input calculators*

An input calculator works out a value you may not know and writes it into that input's row.

1. Under *Inputs*, choose *Input calculators* below the rows (hidden on models with none).
2. Open a calculator's tab and enter its values.
3. Check the preview at the bottom. It shows the calculated value and the row's before-and-after values.
4. Choose *Apply* (closing any other way leaves the row unchanged).

| Calculator | What you enter | What *Apply* does |
| --- | --- | --- |
| *Solar gain on people* | Sun position, solar intensity, body exposure and posture | Adds solar warmth to <ExternalLink href={quantities.tr.wikipediaAddress}>mean radiant temperature</ExternalLink> (applying twice adds it again). |
| *Custom ensemble* | Garments worn and chair type | Replaces <ExternalLink href={quantities.clo.wikipediaAddress}>clothing insulation</ExternalLink> with the sum of their insulation. |
| *Clothing prediction* | Outdoor air temperature at 6 a.m. | Replaces <ExternalLink href={quantities.clo.wikipediaAddress}>clothing insulation</ExternalLink> with that of the clothes people are likely to wear that day. |

- If the result sits outside the row's limits, the preview shows the nearest limit that *Apply* will write.
- With [*Compare*](/documentation/standard-page#compare-inputs) on, tick each *Input* under *Apply to* to choose which
  ones receive the value.
- Your calculator entries stay until you reload the page. Choose *Restore defaults* (or *Clear* for garments) to start
  fresh.

## *Units*

| Choice | System | Temperature | Air speed |
| --- | --- | --- | --- |
| *SI* | Metric | Degrees Celsius (°C) | Metres per second (m/s) |
| *IP* | Inch-pound | Degrees Fahrenheit (°F) | Feet per minute (fpm) |

A vertical air temperature gradient shows in °C/m in *SI* and °F/ft in *IP*.

Switch *Units* at any time: the underlying conditions stay identical, and only the display changes (some units, such as
clo, are the same in both). The tool always calculates in SI, and the tables in *Documentation* follow your choice too.

## *Share* a link

Choose *Share* under *Settings* (it flashes *Link copied*), then paste the full link into a message.

| In the link | Not in the link |
| --- | --- |
| The page and the model | What you entered in an input calculator |
| The values of *Input 1*, and on the *Standard* page of every other *Input* you compare | Changes you make after copying, so copy a new link |
| The units and the *Atmospheric pressure* | |
| The chart type, the axes you chose and their ranges (from [*Chart settings*](/documentation/standard-page#chart-settings) or zooming) | |
| On the *Standard* page, any *Input* colours you changed | |
| On the *Explore* page, the output the chart shows and its bands | |

A session is everything you have set in one tab. What happens when someone opens the link depends on the tab:

| The link is opened in | What happens |
| --- | --- |
| A new tab | It opens at once. |
| A tab that already has a session | The tool asks first. *Yes, open the link* replaces the session, which cannot be undone. *No, keep mine* keeps your values and shows them with the link's model. |

A link that is cut short cannot be read, so copy all of it. A link made before a change to the tool may not open either. A
message then says so, and nothing from the link is used.

## *Export image*

Save the chart, with the axis ranges and colours it has on screen, for a report, slide or journal:

1. Choose *Export image* in the *Chart* heading row.
2. Edit *Title* (delete it for no title), then pick *Size* and *Format*.
3. Leave *Include input summary and footer* ticked to print the model, inputs, tool version, library version and date
   underneath, or untick it to leave them out.
4. Choose *Download*.

![The dialog for exporting a chart: a Title box reading PMV / PPD (ASHRAE 55) · Psychrometric, Size with Single column and Double column, Format with PNG and SVG, a ticked box Include input summary and footer, and the Download button.](../screenshots/calculators-units-sharing-and-export.png)

<ImageTable />

- The widths match Elsevier's single- and double-column journal sizes; height fits the content.
- Higher dpi (dots per inch) gives sharper print detail; pt (1/72 inch) measures the height of letters. Place the image at
  its own width, and its letters are printed at these sizes.

| Format | What it is | Best for |
| --- | --- | --- |
| *PNG* | An image made of dots | Reports, documents and slides |
| *SVG* | A drawing made of lines and letters, sharp at any size | Journals asking for more dpi than the PNG has, or converting to EPS/PDF in a drawing program such as Inkscape |

The SVG names its font, Arial, but does not hold it. A computer without Arial draws the letters in another font.
