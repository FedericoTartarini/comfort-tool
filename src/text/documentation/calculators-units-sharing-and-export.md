<script>
  import ImageTable from "$lib/ui/documentation/ImageTable.svelte";
</script>

# Calculators, units, sharing and export

The tool can work out some inputs for you and show its values in other units. It can also copy a link to your work and
save a chart as a picture.

*Units* and *Share* are under *Settings*, in the navigation on the left. On a phone, the button at the left of the header
opens the navigation.

## *Input calculators*

An input calculator works out a value you may not know, such as the insulation of the clothes a person wears. It then
writes the value into the row of that input.

1. Under *Inputs*, choose *Input calculators*, below the rows. The button names the calculators the model has. A model
   with no calculator does not have the button.
2. Choose the calculator's tab and enter what it asks for.
3. Read the lines at the foot of the dialog. They show what the calculator found, and the row's value before and after.
4. Choose *Apply*. The new value goes into the row. If you close the dialog another way, the row stays as it was.

| Calculator | What you enter | What *Apply* does |
| --- | --- | --- |
| *Solar gain on people* | Where the sun stands, how strong its light is, how much of it reaches the person, and the person's posture | Adds the warmth of the sun to the mean radiant temperature. |
| *Custom ensemble* | The garments a person wears, and the chair they sit on | Replaces the clothing insulation with the sum of their insulation. |
| *Clothing prediction* | The outdoor air temperature at 6 a.m. | Replaces the clothing insulation with that of the clothes people are likely to wear that day. |

Mean radiant temperature and clothing insulation are inputs. Under *Inputs*, the name of each is a link to an article that
explains it.

- *Solar gain on people* adds to the value in the row. If you choose *Apply* a second time, it adds the same warmth again.
- If the new value is outside the row's limits, the tool uses the nearest limit. The dialog shows this before you choose
  *Apply*.
- With [*Compare*](/documentation/standard-page#compare-inputs) on, *Apply to* lists each *Input*. Tick the ones that get
  the new value.
- The dialog keeps what you entered until you reload the page. To start again, choose *Restore defaults*, or *Clear* for the
  garments.

## *Units*

| Choice | What it is | Temperature | Air speed |
| --- | --- | --- | --- |
| *SI* | Metric units | Degrees Celsius (°C) | Metres per second (m/s) |
| *IP* | Inch-pound units | Degrees Fahrenheit (°F) | Feet per minute (fpm) |

You can change the units at any time. The conditions stay the same, and only the way their numbers are written changes. Some
units are the same in both, such as clo, the unit of clothing insulation.

The tool always calculates in SI units and converts the numbers it shows. The tables of inputs and outputs here in
*Documentation* follow your choice too.

## *Share* a link

A Share link opens the tool with the model and the values you have now.

1. Choose *Share*. The button reads *Link copied* for a moment.
2. Paste the link where you need it, such as in a message.

The link holds:

- the page and the model
- the values of *Input 1*, and on the *Standard* page those of every other *Input* you compare
- the units and the *Atmospheric pressure*
- the chart type and the axes you chose
- on the *Explore* page, the output the chart shows and its bands

It does not hold what you entered in an input calculator, or how far you zoomed into the chart. The link does not change
when you change a value later, so copy a new one.

In a new tab, the link opens at once. If the tab already has a session, the tool asks first. A session is everything you
have set in that tab. *Yes, open the link* replaces your session, and this cannot be undone. *No, keep mine* keeps your
values, and the page shows them with the link's model.

The tool cannot read a link that is cut short, so copy all of it. A link made before a change to the tool may not open
either. A message then says that the link could not be read, and nothing from it is used.

## *Export image*

*Export image* saves the chart as a picture, for a report or a journal.

1. Choose *Export image*, in the *Chart* heading's row.
2. Change the *Title*. If you delete it, the picture has no title.
3. Choose the *Size* and the *Format*.
4. *Include input summary and footer* adds lines under the chart. The summary lists the model and your inputs. The footer
   has the version of the tool, the version of the library it calculates with, and the date. Untick the box to
   leave them out.
5. Choose *Download*.

![The Export image dialog: a Title box reading PMV / PPD (ASHRAE 55) · Psychrometric, Size with Single column and Double column, Format with PNG and SVG, a ticked box Include input summary and footer, and the Download button.](../screenshots/calculators-units-sharing-and-export.png)

The picture always shows the whole chart, even when you have zoomed in.

<ImageTable />

- The two widths are those of one column and of two columns in the journals of the publisher Elsevier. The picture is as tall
  as its content needs.
- The unit dpi means dots per inch. A picture with more dots in each inch shows finer detail in print.
- The unit pt, the point, measures the height of letters. There are 72 points in an inch. Place the picture at its own
  width, and its letters are printed at these sizes.

Which format to choose:

| Format | What it is | Use it for |
| --- | --- | --- |
| *PNG* | A picture made of dots | Documents and slides |
| *SVG* | A drawing made of lines and letters, sharp at any size | A journal that asks for more dpi than the PNG has |

Some journals ask for an EPS or a PDF file. The tool does not write them. Download the SVG and convert it in a drawing
program, such as Inkscape.

The SVG names its font, Arial, and does not hold the font itself. A computer without Arial draws the letters in another
font.
