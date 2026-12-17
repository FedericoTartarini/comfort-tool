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

  A quantity is linked and not described (ADR-0003 rule 3): an `ExternalLink`
  to its `wikipediaAddress`, as `standard-page.md` has.

  The results the steps name are pinned in
  `tests/browser/documentation.behaviour.ts`, which follows them.
-->
<script>
  import ValuePathFigure from "$lib/ui/documentation/ValuePathFigure.svelte";
</script>

# How it works

Two rooms can have the same air temperature, and one can still feel warmer than the other. Moving air, damp air, the
clothes you wear and how active you are all change how warm you feel. This tool puts them together to answer questions
such as:

- Will the people in this room feel too warm, too cool or about right?
- How hot does this weather feel?
- How long can a person work in this heat?

You enter the conditions, and the tool calculates the result and shows it as numbers and on a chart. Each of its
calculations is called a model.

## The two pages

- On the [*Standard* page](/documentation/standard-page), you use the models of one standard, which is a published document
  of agreed rules, and you can compare up to three sets of conditions.
- On the [*Explore* page](/documentation/explore-page), you use any of the models and choose what its chart shows.

## Get a first result

Is air at 30 °C too warm for a person at a desk? Find out on the *Standard* page:

1. Choose *Go to the tool*, at the right of the header. On a phone, it is in the navigation, which the button at the left of
   the header opens. The boxes under *Inputs* already hold values. They stand for a person who types at a desk, in summer
   clothes, at 25 °C.
2. Look at *Results*. On a phone, it is below *Inputs*. *Thermal sensation* reads *Neutral*: the person feels neither warm nor
   cool. *Compliance* reads *Yes*: the conditions meet the standard's requirement.
3. Under *Inputs*, change *Dry-bulb air temperature* from 25 to 30. There is no button to press.
4. Look at *Results* again. *Thermal sensation* now reads *Slightly Warm*, and *Compliance* reads *No*.
5. Now give the person a fan: change *Air speed* from 0.1 to 0.5. *Thermal sensation* reads *Neutral* again, and *Compliance*
   reads *Yes*.

With these values, air at 30 °C is too warm without a fan, and about right with one.

If you see other results, the tool still has values you entered before. Choose *ASHRAE 55:2023*, then *Reset*, in the
navigation on the left, and start again from step 2.

The topic on the [*Standard* page](/documentation/standard-page) explains its other inputs, its results and its chart.

## Where the numbers come from

The tool has two parts. The app is the part you see and use. The library, jsthermalcomfort, is the part that calculates:
every number under *Results* comes from it.

The figure follows a value from the box you type it in to the result.

<ValuePathFigure />

|                 | The library | The app |
| --------------- | ----------- | ------- |
| Calculations    | Runs the model. Converts a value you enter [in another form](/documentation/standard-page#enter-the-inputs). | Chooses the settings the model runs with. |
| Limits          | Sets the limits of each model, and reports the ones a calculation went outside. | Keeps the values you type inside the limits. Adds limits of its own, such as 0 to 100 for a percentage. |
| Starting values | Gives a few, such as the *Formula* of the model *Humidex*. | Sets all the others. |
| Display         | Names the [band](/documentation/standard-page#read-the-results) a result is in, such as *Neutral*. | Converts the units, rounds the numbers and colours the bands. |

The topics under *Models*, such as [*ASHRAE 55:2023*](/documentation/standards/ashrae-55-2023), list each model's
inputs with their limits. The column *Limit set by* says whether the library or the app sets a limit. Some inputs have none.
