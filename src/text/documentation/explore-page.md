# *Explore* page

On the *Explore* page you run any of the tool's models for one set of inputs and see its result on a chart. You can
choose what the chart shows and colour it your own way.

| | [*Standard* page](/documentation/standard-page) | *Explore* page |
| --- | --- | --- |
| Models | Those of one standard | Every model |
| Sets of inputs | Up to three, with *Compare* | One |
| The chart shows | The comfort zone: the conditions the standard accepts | The bands of one output: a colour for each range of its values |

## Choose a model

1. Under *Tools*, in the navigation on the left, choose *Explore*. It opens on the model you were on, with the values of
   *Input 1*. On a phone, the button at the left of the header opens the navigation.
2. Under *Inputs*, open *Model*. It lists every model by its standard. The models that belong to no standard are under
   *Other*, and [Other models](/documentation/other-models) has more on them.

You [enter the inputs](/documentation/standard-page#enter-the-inputs) and
[read the results](/documentation/standard-page#read-the-results) as on the *Standard* page. The tool also asks here
before it changes a value that a new model does not accept.

## Read the chart

A band is a range of an output's values, with a label and a colour. Each place on the chart has the colour of the band
its output is in, so you see where the result changes.

![The Chart card on the Explore page. A row above the chart names the colours from Cold, dark blue, to Hot, dark red. The chart has a coloured area for each band, side by side from cold air at the left to hot air at the right, and the Input's marker is in the Neutral band.](../screenshots/explore-page-chart.png)

- The marker is your *Input*.
- The line above the chart names the colour of each band.
- Point at the chart to read the conditions there, the output and its band.

An *Adaptive* chart has comfort zones in place of bands, as on the *Standard* page.

## Choose the axes

An axis is a line of values along an edge of the chart. You choose the axes on a *Dynamic* chart. The other
[chart types](/documentation/standard-page#read-the-chart) have fixed ones.

1. If the list beside *Chart* does not read *Dynamic*, open it and choose *Dynamic*.
2. Open *X axis* and choose the input to show along the bottom.
3. Open *Y axis* and choose the input to show up the side.

Each list leaves out the input that the other axis shows. The inputs on neither axis keep the values you entered. Each
model sets where its axes start and end.

## Choose the output and its bands

The *Bands* dialog sets which output the chart shows and how its values are divided.

1. Choose *Bands*, in the *Chart* heading's row.
2. Open *Output* and choose the output to show. A model with one output to show does not have this list.
3. Change the bands in the table.
4. Choose *Apply*. The chart changes only now. If you close the dialog another way, your changes are dropped.

![The Bands dialog. Output reads PMV. The table has a row for each band, from Cold to Hot, with its label, its colour, a No colour button, its upper edge, and the buttons Add and Remove. Reset bands and Apply stand below the table.](../screenshots/explore-page-bands.png)

| Control | What it does |
| --- | --- |
| *Label* | Names the band. A band with no label reads *Unlabelled band* on the chart. |
| *Colour* | Sets the band's colour. *No colour* leaves the band's area blank. |
| Upper edge | Sets the value where the band ends and the next one starts. |
| *Add* | Splits the band in two. The new lower part has no label and no colour yet. |
| *Remove* | Joins the band to the one above it, and the last band to the one below. A band on its own cannot be removed. |

For example, take two bands with the upper edges 10 and 20. The first holds every value below 10. The second holds the
values from 10 to 20. A value above 20 is in no band, and its place on the chart stays blank.

The edges must rise from one row to the next. The tool does not take an edge that breaks this order, and a message under
its box says why.

*Reset bands* brings back the bands the output started with. Choose *Apply* to show them on the chart.

Choose the output before you change the bands. If you choose another output, the changes you have not applied are dropped.

Some outputs have no bands to start with. The dialog then opens by itself, with one band to begin from. It does so each
time you come to that model, until you choose *Apply*.

Your bands change the chart on the *Explore* page alone. The labels under *Results* stay as they were. The tool keeps the
bands of each output until you close the tab or choose *Reset*, under *Settings*.

The *Bands* button is greyed out on a model whose chart is *Adaptive*, because that chart has no bands.
