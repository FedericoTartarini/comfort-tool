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
