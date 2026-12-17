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
  import ComfortFactorsFigure from "$lib/ui/documentation/ComfortFactorsFigure.svelte";
  import TwoPagesFigure from "$lib/ui/documentation/TwoPagesFigure.svelte";
  import ValuePathFigure from "$lib/ui/documentation/ValuePathFigure.svelte";
</script>

# How it works

Two rooms at the same air temperature can feel very different. Six factors work together to set how warm or cool a
person feels. Each calculation in this tool, called a model, combines some or all of them into numbers and a chart.

<ComfortFactorsFigure />

## The two pages

<TwoPagesFigure />

Read more on the [*Standard* page](/documentation/standard-page) or the [*Explore* page](/documentation/explore-page).

## Get a first result

Is air at 30 °C too warm for a person at a desk? Try it on the *Standard* page:

1. Choose *Go to the tool* in the header (or in the navigation menu on a phone). The starting boxes under *Inputs* stand
   for a person typing at a desk, in summer clothes, at 25 °C.
2. Check *Results* (below *Inputs* on a phone). *Thermal sensation* reads *Neutral*: the person feels neither warm nor cool.
   *Compliance* reads *Yes*: the conditions meet the standard's requirement.
3. Change *Dry-bulb air temperature* from 25 to 30. There is no button to press: *Results* updates on its own.
4. Change *Air speed* from 0.1 to 0.5, as if you turned on a fan.

| Step | What you set | *Results* (*Thermal sensation*, *Compliance*) |
| --- | --- | --- |
| Start | 25 °C, 0.1 m/s | *Neutral*, *Yes* |
| Warmer air | 30 °C, 0.1 m/s | *Slightly Warm*, *No* |
| Add a fan | 30 °C, 0.5 m/s | *Neutral*, *Yes* |

With these values, air at 30 °C is too warm without a fan, and about right with one.

See different results? You still have earlier inputs open. Choose *ASHRAE 55:2023*, then *Reset* in the left navigation,
and start from step 2.

## Where the numbers come from

Every number under *Results* is calculated by the library, jsthermalcomfort. The app is the part you see: it takes your
values and shows the answer.

<ValuePathFigure />

|                 | The library | The app |
| --------------- | ----------- | ------- |
| Calculations    | Runs the model and converts inputs entered [in another form](/documentation/standard-page#enter-the-inputs). | Chooses the settings the model runs with. |
| Limits          | Sets each model's limits and reports any limit a run breaks. | Holds typed values inside the limits and adds limits of its own, such as 0 to 100 for a percentage. |
| Starting values | Supplies a few, such as the *Formula* of *Humidex*. | Sets all others. |
| Display         | Names each [band](/documentation/standard-page#read-the-results), such as *Neutral*. | Converts units, rounds numbers and colours bands. |

Each topic under *Models*, such as [*ASHRAE 55:2023*](/documentation/standards/ashrae-55-2023), lists each model's
inputs with their limits and who sets them (*Limit set by*). Some inputs have no limit.
