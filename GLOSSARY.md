# CBE Thermal Comfort Tool (rewrite)

A front-end that declares thermal-comfort models, takes their inputs, and renders their outputs and charts. The numbers come from the `jsthermalcomfort` package; this app owns only presentation.

## Language

_Avoid_ lists bind prose, copy and the app's own names, persisted strings included. An avoided word marked "(in prose)" binds prose alone, comments and test titles being prose. A name another package owns (jsthermalcomfort, Plotly, the UI primitives), used as it is, is that package's. Screen text may differ where an entry says so.

**Quantity**:
A physical quantity a model or an input calculator takes or returns, defined once in the app's table with the library's key, a kind and a label. Referenced by object identity, never by its key string outside the library boundary.
_Avoid_: variable, field, parameter

**Key**:
The library's string name for a quantity (`tdb`, `vr`). Appears only where the app talks to the library or to a share link.
_Avoid_: id, wire string (in prose)

**Model**:
One function of the library's models module, the set pythermalcomfort lists as its models, with its model info. A function an input calculator also uses, as the clothing prediction and the solar gain are, is a model all the same.
_Avoid_: index, method

**Model name**:
The library's function name for a model (`pmv_ppd_iso`). Everything the app calls that model follows it: the share link carries it as written, the route carries it in kebab-case, the declaration's file and constant in camelCase.
_Avoid_: id, slug, path segment

**Model info**:
The library's published metadata for one model (`<MODEL>_INFO`): the model's name, label, standards, and per-quantity unit, default, applicability and classifier.
_Avoid_: schema, metadata object, model docs

**Applicability**:
The bounds within which a model's answer holds, published by the library per quantity. Every value a slot holds that the session's model reads is within them: a draft past its bound is cut to the bound's end when it is committed, and a draft that would put a held humidity entry outside its bound, or whose cut would, is refused. A value another model left in the slot is not judged until a model that reads it is switched to. An air speed or a clothing insulation is held to the model's bound for the relative air speed or the dynamic clothing insulation as it is, not converted; a run whose relative air speed or dynamic clothing insulation still breaks it is a violation. Where many values change at once, the values are cut to their bounds: a model switch lists the cut and asks first; an arrival by address cuts and says so in one toast, but a share link it would cut is refused; an entry-mode switch cuts what its conversion puts past a bound. A value a run derives or returns outside a bound is a violation, calculated and marked on its result row.
_Avoid_: limit, range check, validation, clamp (for the cut, say what it does: cut to the bound)

**Bound**:
The minimum and maximum a value is tested against; either may be absent. The library's word. On screen it is a limit, the standards' word.
_Avoid_: limit, range (that is an axis range)

**Out of range**:
Said of a value that breaks its bound: the model's applicability, narrowed by the bound the quantity's kind has by definition (a percentage is 0 to 100), in the entry mode the value is entered in; an entered air speed or clothing insulation by the model's bound for the relative air speed or the dynamic clothing insulation, not converted. A draft out of range turns its box red once the typing pauses and is never committed as it is. A value a slot holds is out of range only against bounds it is not yet held to, such as another model's at a model switch or another atmospheric pressure's, and is cut or refused before it is held so. Never said of an output.
_Avoid_: invalid (HTML's word, which the number box's own prop keeps), violation

**Violation**:
A bound a completed run broke, as the library reports it among the run's outputs, a range row of its warnings: either the model's applicability, on a value the run derives or returns, or a requirement the standard sets on the conditions, such as ASHRAE 55's air-speed limit without local control. The number is calculated and shown; its row in the result table is marked, a bound on a corrected value reported on the value entered, and no yes-or-no answer is given beside it.
_Avoid_: warning (the library's word for its rows), error, out of range, non-compliance

**Above saturation**:
Said of air that holds more water vapour than air at its dry-bulb temperature can: a humidity entry past what a relative humidity of 100 % converts to in its entry mode, a wet-bulb temperature above saturated air's included. Such air cannot exist. A slot never holds it, its humidity entry being out of range, and no chart gives a number for it: the psychrometric chart covers it, and a dynamic chart that sweeps the temperature under a held humidity entry leaves its cells without a number.
_Avoid_: supersaturated, over-saturated, out of range (that is the entry against its bound), violation

**Result table**:
The table under Results that shows a run's outputs: a row per compared slot, a column per output the declaration lists, a classified output as a Band badge, a row marked where its run broke a bound or failed. What it shows is the outputs, the library's word for what a model returns; "result" names only this table, its rows and the Results heading.
_Avoid_: output table, results (for the outputs themselves)

**Axis range**:
How far a quantity is drawn on a chart. A viewport, declared by the model file; falls back to the applicability bounds only when nothing is declared.
_Avoid_: limit, extent, domain

**Shown range**:
The part of an axis range a person chose to show, by typing it in the Chart settings dialog or by zooming. It lies inside the axis range, never past it, and is kept in the session and a share link; with none set the chart shows the whole axis range.
_Avoid_: zoom (that is one way to set it), viewport, window, axis range (that is the model's)

**Slot colour**:
The colour a slot is drawn in on the Standard page: its marker, its Comfort zones, its swatches and its note. It starts as the colour of its position in the design's palette, and a person may choose another in the Chart settings dialog; the colour stays with the position across a model switch. The Explore page draws slot 1 in the palette's colour, since its Bands colour its chart.
_Avoid_: hue (the code's word for the palette's default), theme, accent

**Standard**:
One published edition of a standard, as the library's `Standard` names it (`iso_7730_2025`), written with its year (`ISO 7730:2025`): what a sidebar item, a Standard page, a route segment and a model select's group are each one of. Its label and route segment are generated from the library's identifier. A model belongs to the standard its model info lists first; a model whose info lists none has no standard.
_Avoid_: norm, edition, family, version (two years of one standard are two standards)

**Declaration**:
The one file in `src/models/` that binds a model: its info, run call, defaults, axis ranges, table columns and charts. Its standard is not declared but read from its info.
_Avoid_: definition, config, registration (that is the one line in the registry)

**Entry group**:
A set of quantities the user may enter in more than one entry mode: temperature, humidity, air speed and clothing. Read from the model's inputs and, for clothing, from its standard; not declared.
_Avoid_: input mode, representation group

**Entry mode**:
One way of entering an entry group: which quantity the user types. Temperature has two (separate, operative), humidity five, air speed two (air speed, relative air speed) and clothing two (clothing insulation, dynamic clothing insulation). The entered quantity is the truth; what the model takes is derived from it. A session has one entry mode per entry group: changing it converts every slot. It is chosen on the row it changes, by a menu button beside the row's label that carries the entry group's label.
_Avoid_: input mode, representation, humidity type, toggle

**Activity-adjusted input**:
A quantity a model takes corrected for the occupant's activity: the relative air speed, from the air speed and the metabolic rate, and the dynamic clothing insulation, from the clothing insulation, each by the model's standard's rule. ISO 11079's rule takes the air speed as entered, since it carries the body's own movement in the walking speed. Each is an entry group whose two entry modes enter the uncorrected value, with the correction derived, or the corrected value itself. Switching into the corrected mode shows the derived value; switching back inverts the correction in both groups, so what the model takes does not change.
_Avoid_: derived input, self-generated air speed, activity-generated air speed, toggle

**Preset**:
A named reference value the library publishes for a quantity (a typical task for metabolic rate, a typical ensemble for clothing), offered beside free entry. Choosing one enters its number; the number is the truth and nothing remembers the preset.
_Avoid_: default, option, template

**Input panel**:
The card in which a person enters what the slots hold: the model, Compare and the slot buttons, one row per quantity the declaration lists, in the entry mode of its entry group, and the options; with Compare on, a column per compared slot. Its input calculators open from it. On screen: Inputs.
_Avoid_: input card, form, inputs (those are what a model takes)

**Input calculator**:
A one-shot helper on one input row: from inputs of its own it computes a value for that row and, on Apply, writes it into the slots chosen for it, converted into the entry mode each slot is in and cut to the row's bound. Those a model declares are offered together, apart from the rows they write, each in its own tab of one dialog. Three exist: the clothing ensemble summed from garments, the clothing predicted from the outdoor temperature at 6 a.m., and the solar gain that raises the mean radiant temperature. Its own inputs belong to nothing: not the slot, not the session, not the share link.
_Avoid_: modifier, tool, wizard, helper

**Option**:
An input a model takes beside its quantities that is not a number: a switch, yes or no, or a choice among named values; the library calls the one a Switch and the other a choice field. A choice's values are the choice field's allowed values, or, where the library takes an instance of an object it exports (the sport, from `Sports`), that object's keys, each shown by a label made from its key. It carries no unit and is never on a chart. Declared by the model, entered in the slot.
_Avoid_: setting, flag (the library's yes-or-no output kind), parameter

**Draft**:
A change the person has made that has not yet taken effect, from which nothing is calculated or painted. Two exist. The text in a number box, from the first keystroke until it is committed: after a pause in typing when it is within its bounds, and on Enter or on leaving the box whatever it is, when it is written, cut or refused; until then the Inputs, the Results and the Chart agree on what was last committed. And the Bands dialog's choice of output and that output's Band list, from its opening until Apply. A draft is not an input.
_Avoid_: pending value, uncommitted input

**Slot**:
One set of values to run a model on: what describes one air and one occupant, a value per quantity entered for the model, held in the entry mode it was entered in, and the options. It belongs to no model: it keeps what it holds across a model switch, and holds no humidity until a model or the user gives one. A session holds three. They are named by position, "Input 1" to "Input 3", while Compare is on; otherwise the one slot has no name, and reads "Input" where a word is needed. A slot that has never been enabled holds nothing until it is, when it takes what slot 1 holds, moved by its Slot offset. The test for what is a slot's: two slots could differ on it and the page would still read as one row, one chart and one table. What fails the test is the session's. The model-switch dialog's "Input" column lists quantities, not slots.
_Avoid_: scenario, case, column, inputs (those are what a model takes)

**Compare**:
Showing up to three slots side by side on the Standard page, each with its own outputs, its own comfort zones and its own marker. It is on or off. Slot 1 is always compared; slots 2 and 3 are each enabled by the person, and are compared while Compare is on and they are enabled. No slot is a reference for the others.
_Avoid_: baseline, active slot, scenario

**Slot offset**:
How far slot 2 or slot 3 starts from slot 1's values when it is first enabled: each value moved by a twentieth of its quantity's axis range per position past slot 1, a twentieth for slot 2 and two for slot 3, by one rule for every model, so that the compared slots' markers do not start on top of each other. The humidity and the options start as slot 1's.
_Avoid_: delta, variation, default (that is the model's own value)

**Session**:
What makes three slots one table, shared by the Standard and Explore pages: the model they run; the conventions they are read under (the unit system, one entry mode per entry group); the air they share (the atmospheric pressure); which of them are shown (whether Compare is on, and whether slots 2 and 3 are each enabled); and the chart settings, remembered per model: the chart, its axes, the output Explore paints and each output's Band list. A quantity a model names that the session holds is filled from the session, not entered in the slot. A session lasts as long as its tab, where the browser allows storage: it survives a reload and an address typed into the tab, and is replaced only on the person's yes, by a share link opened in the tab or by Reset, which returns it to what a new tab at the same address would show.
_Avoid_: store, app state

**Share link**:
An address that carries what one page shows to another tab or another person: its path names the page and the model, and its `share` parameter what that page is computed from, the model's inputs and settings, never an output. It opens exactly as it was written or not at all: a link that does not read back as written, or that holds a value outside its bound, is refused, nothing is opened from it, and one toast says so. In a tab that already holds a session it asks once, before it replaces that session.
_Avoid_: export link, permalink, state URL

**Atmospheric pressure**:
The pressure of the air every slot of a session describes: one value per session, entered by the user. It moves what is converted to or from humidity ratio, and a model whose info names it is given it.
_Avoid_: environment, barometric pressure, altitude, pressure (alone, which may be the vapour pressure)

**Comfort zone**:
A region of a chart where a standard accepts the conditions: inside one limit it draws, with no bound the run is checked against broken, a yes or no. A standard with several limits has one zone per limit, nested. Where a zone stops, at its limit, where a bound ends it or where a cell has no number, is its boundary. It is not thermal sensation, which describes how a value feels; the two coincide only where a standard happens to draw its limit at a band's edge.
_Avoid_: compliance zone, comfort region, neutral band, polygon (that is its rendering); edge for its boundary (an Edge is a band's)

**Band**:
One labelled, coloured interval of an output's scale (for example "Slightly Cool"). The bands start as the library Classifier's, and an output without a Classifier starts as one coloured band with no label, up to an Edge the model declares; on the Explore page the user may edit them. A band may have no colour, and is then filled nowhere but still names what falls in it, by its label or, with none, as an unlabelled band; its upper Edge is drawn either way.
_Avoid_: category (ISO 7730's Category is an output of its own; the library calls what a value falls in its label), class, level, threshold, unclassified (a band without a colour is uncoloured)

**Band list**:
The Bands of one output of a model as the Explore page paints them: a copy of the output's Classifier with a colour per band, contiguous Edges, the Classifier's own inclusivity, no gaps. One per output the model offers Explore to paint, for both of its charts; it starts as the Classifier's and may be edited, moved, added to and reset, each change taking effect when it is applied. It never holds fewer than one band. For an output without a Classifier it starts as one coloured band up to an Edge the model declares, and is unset until the person applies one: while it is unset, the Bands dialog opens by itself whenever Explore shows that output. Such a list has no Classifier's inclusivity to copy, so a value on an Edge belongs to the band above. The result table never reads it.
_Avoid_: thresholds, ranges, custom bands, scale

**Classifier**:
The library's bins that cut one output into categories: its Edges, its labels and which end of each interval is included. An output's default Band list is a copy of one, and a Band badge is read against one. An output is with a Classifier or without one; a yes-or-no output and ISO 7730's Category are outputs, not Classifiers.
_Avoid_: scale, interval scale, bins (in prose), model with categories, category model (say a model whose output has a Classifier)

**Band badge**:
How the result table shows a classified output: the label of the Classifier's band the value falls in (for example "Neutral"), on a pill filled with that band's colour from its Palette, in that output's own column. A band without a colour gives an outlined pill. ISO 7730's Category past IV, which the library labels "none", reads "Outside IV". It reads the Classifier, never the Explore page's Band list.
_Avoid_: swatch (that is a sample with no words), chip, tag, compliance (a yes or no is a column of its own)

**Palette**:
The colours a Classifier's Bands start with: one colour family per Classifier, diverging for a scale around neutral and sequential for a one-sided one, taken by band position, never by label; a sequential family is read without its lightest colour, a diverging one centred on its neutral band.
_Avoid_: colour scheme (that is the source family's word), theme

**Edge**:
The boundary between two bands, the library's word. Bands are contiguous, so editing bands is moving, adding or removing edges.
_Avoid_: threshold, limit, cut-off

**Page**:
One of the app's screens, each with its own address: Standard (a model under its standard, with Compare), Explore (any model, with the Band list editable) and Time-series. The page decides what the charts paint: Standard paints Comfort zones, Explore paints Bands. The Standard page of a model with no Comfort zone has no chart.
_Avoid_: workspace, surface, view, tab, mode

**Documentation**:
The app's screen that explains the tool, in **Topics**: how it works, how to use it, and a reference for each registered model drawn from its **Declaration** and its **Model info**. It is not a **Page**: it paints no chart, and reading it changes nothing in the **Session**, from which it takes the unit system and the Page its link to the tool leads back to. What another site already explains about a quantity or a model is linked from it, not restated.
_Avoid_: help, manual, user guide, docs page

**Topic**:
One part of **Documentation** with its own address and its own entry in Documentation's sidebar: a feature of the tool, one **Standard** with its models, or the models with no standard. A model is documented on one topic only.
_Avoid_: page (a **Page** is Standard, Explore or Time-series), section (a heading within a topic), chapter, article

**Scan**:
A model's output computed over a grid of two quantities, from which a chart traces its Bands or its Comfort zones. The dynamic chart and the psychrometric chart are scans; the adaptive chart is not: its Comfort zones are the limit lines the model itself returns, drawn across the chart.
_Avoid_: field (in prose), heatmap, grid (that is its resolution)

**Image**:
A file a person downloads of the chart a page shows: the chart and its legend and, unless left out, a title, an Input summary and a footer naming the tool, its version, the version of the library it calculates with and the date. It comes at the printed width of a single or a double column. It shows the chart as the page does, its **Shown range** and **Slot colours** among the rest.
_Avoid_: export (alone), screenshot, figure, download

**Input summary**:
The text in an Image that says what its chart is computed from: the model and its standard and, for each slot drawn, what it is calculated from: its values as they were entered, its options and its atmospheric pressure, and the bounds its run broke. On the Explore page it gives the Edges too. It never holds an output.
_Avoid_: parameters, inputs table, caption

**Swatch**:
The small colour sample that stands for one thing on the page: a slot or a band, drawn as a filled square, a line or a dot to match how the chart draws that thing. A slot's swatch appears in the legend, the result table and the slot buttons; a band's in the legend, as the result table shows a band by its Band badge.
_Avoid_: dot, chip, colour key (a key is a quantity's library name), marker (that is the slot's point on the chart, Plotly's word; a swatch drawn like it has the marker's shape, but is not one)

**Session controls**:
The settings that apply to every slot and every page: the unit system, the atmospheric pressure, Share (the button that copies the share link) and Reset. They stand together under the navigation in the left column, or beside it in the row a narrower page puts under the header. On screen: Settings, and the unit system Units.
_Avoid_: global settings, toolbar, header controls
