# ADR-0002 · Library interface: the jsthermalcomfort main repository's `ModelInfo` replaces the fork contract

- Status: accepted (2026-09-13, decision taken with the project lead; details settled the same day); amended 2026-09-15 after the migration landed (decision 9 revised; decisions 15–19 recorded from the migration spec); decision 20 added 2026-09-15 while closing Phase 3.6 (presets); decisions 21–26 added 2026-09-17 from the library-boundary audit (`.scratch/library-boundary/spec.md`; 21 restated the same evening when the temporary library was decided); decisions 22 and 23 revised 2026-09-19 (integration branch retired, no PRs; what the `warnings` field shipped as); decisions 27–31 added 2026-09-21 from the grilling session on the Worker boundary and the band editor (`.scratch/numeric-scan-and-model-name/spec.md`); decision 27 revised 2026-09-22 when that spec landed (one constraint contour per Band; how `bands` is spelled); decisions 32–35 added 2026-09-22 from the grilling session on the four tickets that spec's close-out left behind (switching models, what the gate freezes, the shape of `run`, the unrounded `run`), with decisions 3 and 27 revised the same day; decision 32 revised 2026-09-22 when the model-switch feature landed (every in-app way of switching asks, not only the select; where the rehearsal lives); decision 36 added 2026-09-23 from the Phase 4b grilling (`.scratch/phase-4b/spec.md`) when the option contract landed, revising decision 34; decisions 34 and 36 revised 2026-09-25 when the app moved onto the library's params objects (`.scratch/library-v2-migration/`), and decision 30 the same day when it read the model's name from the model info, and decision 24 the same day when the zone solver took one params object, and decisions 8 and 31 the same day when the PMV (ISO 7730) page drew categories A, B and C; decision 35 revised 2026-09-26 at that pass's close-out, when `utci`'s `round_output` closed its upstream gap, and decision 3 the same day to point at decisions 30 and 34's notes; decision 37 added 2026-09-27 when the dynamic chart split into a scanned and a polygons shape, amending decision 27; decision 38 added the same day when the registry-wide tests were restated for a model with no scanned output and gained the silence test, amending decision 35; decision 24 revised the same day when the temporary library drew Adaptive's bands and its fence stopped barring model functions; decision 38 noted the same day at Phase 4b's close-out (the registry it describes); decisions 1, 9 and 13 noted the same day (`ADAPTIVE_ASHRAE_INFO` shipped without `offsets`); decision 39 added 2026-09-28 when the switch into operative entry took the model's standard (Phase 4b ticket 11); decision 37 amended and decision 39 noted the same day when the operative marker took the library's `t_o` (Phase 4b ticket 12); decisions 32 and 33 amended and decision 40 added the same day from the review after Phase 4b (`.scratch/review-after-4b/decisions.md`, Proposals 1 to 3); decisions 10, 31 and 37 noted, decision 29 amended, decisions 41 and 42 added and one Consequences bullet amended and one noted the same day from the same review (Proposals 12 to 23); decision 6 amended the same day when the ISO 7730 pin moved to 2025 (same review, Proposal 27); decision 43 added the same day when the address reached the session through the router's after-load hook (same review, Proposal 26); decision 24 amended the same day when the temporary library's tests took the library's imports and dropped their module mock (same review, Proposal 34); decision 4 noted the same day when the air-speed warning took the relative air speed's label (same review, Proposal 31); decision 8 noted the same day when PMV (ASHRAE 55)'s table took its `compliance` as Yes or No (same review, Proposal 29); decision 7 noted the same day when a classifier longer than the palette started to throw (same review, Proposal 32); decision 8 noted the same day when the stress category's label became "Thermal stress category" (same review, Proposal 33); decision 37 noted the same day when a polygons chart answered hover through a hover grid (same review, ticket 32); decision 44 added the same day when the zone legend's limit took the number formatter (same review, Proposal 25); decision 45 added the same day when humidity ratio took a display unit that tells its values apart (same review, Proposal 24); decision 46 added and decision 32 amended the same day when relative humidity was bounded 0 to 100 by its quantity kind (same review, Proposal 30); decision 41 amended the same day when its spelling was widened to the names the code has (same review, Proposal 36); decision 48 added and decision 3 revised the same day when whether a model takes the relative air speed was read from its model info (same review, round 16); decision 47 added and decisions 32 and 37 noted the same day when the slot took its own module in core (same review, round 16); decision 47 noted 2026-09-29 when the slot's two entries became read-only outside the class, and its module's reach narrowed to what the code holds (`.scratch/slot-shape/` ticket 08); decisions 23 and 32 noted the same day when `outOfRangeInputs` became `outOfRangeQuantities` (review after Phase 4b, round 17); decision 37 noted the same day when `ChartDeclaration` and its members became `DeclaredChart` and `Declared…Chart` (same review, round 17); decision 49 added the same day from the Phase 4c grilling, when atmospheric pressure became session state held in pascals (`.scratch/atmospheric-pressure/spec.md`), and decision 45 amended with it, when the psychrometric chart's humidity-ratio axis followed the pressure; decision 49 noted the same day at Phase 4c's close-out, where two of its sentences said more than the code (`.scratch/atmospheric-pressure/` ticket 05); decisions 50 to 53 added the same day from Compare's grilling, ahead of the code (Compare without a baseline, the session's entry mode, a gate per slot and one question per switch, no pressure-dependent bound at a pressure out of range), amending decisions 32, 33, 46, 47 and 49; decision 29 amended and decision 50 noted 2026-09-30 when three compared slots' scans were measured and v1 stayed synchronous (`.scratch/compare/` ticket 01); decisions 50 to 53 noted the same day at Compare's close-out, for the sentences written ahead of the code that said more than it, or less (`.scratch/compare/` ticket 09); decision 54 added 2026-09-30 from the grilling of `.scratch/activity-adjusted-inputs/` 01 and 02, ahead of the code (an activity-adjusted input is an entry group with two entry modes; the clothing correction is the standard's rule; the library's two clothing corrections first), with decision 48 revised and decision 51 amended (the link writes the entry modes once) the same day; decision 54 revised again 2026-09-30 from the third grilling of that folder, ahead of its tickets 08 and 09 (the ISO clothing correction at every metabolic rate; one converted-bound rule for both activity-adjusted groups; both groups invert on the switch back), with decisions 32 and 46 noted the same day; decision 55 added 2026-10-01 with the user after that folder's ticket 09, ahead of the code (a slot holds the number its row shows, at most two decimals in the displayed unit), amending ADR-0001 §4.6, with decisions 32, 39, 45, 46 and 54 noted the same day; decision 56 added 2026-10-01 with the user, the same day, withdrawing decision 55 before its tickets 03 to 06 landed (two decimals are the app's one precision: state stays full-precision SI, the gate compares at the formatter's precision in the SI display unit, a test of a shown number asserts at it), restoring ADR-0001 §4.6, with decision 55's five notes marked withdrawn the same day; decision 56 revised the same day (rule 3: a range end steps one shown digit inward where typing it back would be stopped) and noted the same day at its close-out (`.scratch/one-precision/` ticket 06), for the sentences written ahead of the code that said more than it, with its last sentence naming that folder's commits, decision 55's five withdrawn notes pointing at the commits that built them, and the first Consequences bullet amended; decisions 32, 48, 51 and 54 noted 2026-10-01 at the close-out of `.scratch/activity-adjusted-inputs/` (ticket 05), for the sentences written ahead of the code that say more or less than it; decisions 57 to 60 added 2026-10-01 from the grilling of Phase 5 item 3, ahead of the code (pages, the page decides what the charts paint, the Band list, the palette table), with decisions 8, 27, 31, 37, 51, 52 and 53 noted, revised or amended the same day; decision 61 added 2026-10-02 from the grilling of `.scratch/explore/` ticket 08's open point 1, ahead of the code (every chart not declared polygons is one scan, contoured; the scanned output is the model's), revised in place the same day before its first ticket landed, with decisions 24, 27, 29, 37, 58 and 59 amended, revised or noted the same day; decisions 7, 31, 53 and 57 to 61 noted and one Consequences bullet amended 2026-10-02 at the close-out of `.scratch/explore/` and `.scratch/one-scan/` (`.scratch/explore/` ticket 09), for the sentences written ahead of the code that say more or other than it; decision 62 added 2026-10-02 from the grilling of three chart changes, ahead of the code (the adaptive chart its own type and builder, the declaration hands limit lines, one drawing order from shared fills and outlines), with decisions 27, 37 and 61 amended the same day; decisions 27, 37, 38, 58, 61 and 62 noted 2026-10-06 at the close-out of `.scratch/three-chart-types/` (ticket 06), for the sentences written ahead of the code that say more or other than it; decision 63 added 2026-10-06 from the grilling of Phase 5 item 4, ahead of the code (the tab keeps its session, a share link carries what one page is computed from, one text for both, Reset), with decisions 32, 49, 50, 57 and 59 amended the same day; decision 63 amended the same day at `.scratch/share-link/` ticket 02 (a value, option or entry group a text lacks starts at its default, a key the app does not read is dropped, and a link that needed either says so); decisions 57 and 63 noted 2026-10-06 at the close-out of `.scratch/share-link/` (ticket 07), for the sentences written ahead of the code that say more or other than it; decision 64 added 2026-10-07 from the grilling of Phase 5 item 5, ahead of the code (an image is a figure built for the file from the page's `ChartSpec`, in two printed sizes, as PNG and SVG, with an input summary of what its chart is computed from); decision 64 revised the same day at its spec (the Input summary reads the runs alone; four of the spec's choices recorded) and noted the same day at the close-out of `.scratch/image-export/` (ticket 07), for the sentences written ahead of the code that say more or other than it; decisions 65 to 70 added 2026-10-08 from the grilling of Phase 5c, ahead of the code (appearance in tokens, primitives and layout components; one palette; the page; an entry mode on its row; several slots' Comfort zones as outlines; the result table's overflow rules), with decisions 49, 50, 51, 59, 60, 62, 63 and 64 amended or noted the same day; decision 71 added 2026-10-08 with the user, the same day, withdrawing decision 69 after its ticket 05 landed (Comfort zones are nested fills however many slots a chart draws, the outermost no fainter than 0.2), with decisions 50 and 62's amendments of that day marked withdrawn; decisions 36, 63 and 73 revised 2026-10-12 from the shell's second grilling, after `.scratch/shell/` tickets 01 to 10 and ahead of the code (an option stands where its declaration lists it among the inputs; a model-less address opens the page the tab kept; one radius on every control, the header's mark to the tool's root, a view row under the chart's heading row, a maximum width on the main area, and the tickets' open points settled); decision 63's revision of that date withdrawn the same day, before its ticket landed, and decision 73's rule 5 revised again (the header's mark is an in-app switch to the default model's address, asked as decision 32 asks); decision 74 added 2026-10-12 from the display-order grilling, after `.scratch/shell/` ticket 13 and ahead of the code (the registry is the one display order, a standard is a family and an edition is the model's, the Explore select grouped by standard, the default model PMV (ASHRAE 55)), with decision 57 revised and decisions 6 and 73 noted the same day; decision 73's rule 10 revised again the same day, before its ticket landed (the sidebar and the main area one frame centred in the window, the bands' contents in it); decisions 36, 59, 63 and 73 noted 2026-10-12 at the close-out of `.scratch/shell/` (ticket 11), decision 73's rule 5 pointer and decision 65's 2026-10-09 revision corrected in place, each marked; decision 74 noted 2026-10-12 at the close-out of `.scratch/display-order/` (ticket 05), for the sentences written ahead of the code that say more or other than it; decision 50 noted 2026-10-12 at the close-out of `.scratch/slot-naming/` (ticket 04), for the sentences written ahead of the code that say more or other than it; decision 75 added 2026-10-12 from the Phase 5b grilling, ahead of the code (three input calculators and no fourth, each a one-shot Apply on the row that opened it, declared on that row, its own inputs quantities, its bounds the library's `_INFO`, one conversion rule for every target, the library ported from pythermalcomfort first), amending ADR-0001 §4.1.5, with decisions 50, 54, 67 and 73 noted the same day; decision 75's rules 4, 5 and 8 revised in place the same day, before any ticket (the fraction kind's bound definitional and app-side; `SOLAR_GAIN_INFO` carries Table C-2's ranges of inputs, two of them stricter than upstream's code, said so; an upstream issue proposing `limit_inputs` for `solar_gain`); decision 75 noted 2026-10-13 when the library work was done, with rules 5, 7 and 8 and one rejected option corrected in place; decision 75's rule 6 revised 2026-10-14 after tickets 01 to 05 (the entry from the Inputs card, a tabbed dialog, the slot chosen in it), decisions 67 and 73 noted; revised again 2026-10-15 after the `prototype/calculator-entry` verdict (one button at the card's foot naming the calculators, a fixed-height dialog with a result dock, several slots by checkboxes), and decision 76 added the same day (a control by the question it answers: switch, segmented group or select, checkboxes), with decisions 36, 50, 65, 67 and 73 noted; decision 75 revised 2026-10-16 (the chair table's condition moves from a caption under the Chairs row into Custom ensemble's method line); decisions 75 and 76 noted the same day at the close-out of `.scratch/input-calculators/` (ticket 06), for the sentences written ahead of the code that say more or other than it, with decision 12 noted for the lint exception; decision 77 added 2026-10-17 in the grilling of the chart audit (`.scratch/chart-verification/audit.md`: a Comfort zone is what the standard accepts, the compliance column reads "—" under a violation, Adaptive's bands are the library's acceptable set, Heat Index's axis starts at 27 °C), with decisions 8, 61 and 62 amended and decisions 5, 31, 51, 57, 59 and 61 noted; decision 78 added 2026-10-18 in the grilling of the region engine (`.scratch/chart-verification/region-engine-notes.md`: a scan's Comfort zones and Bands are traced in core, a limit interpolated and a bound bisected), with decisions 27, 61, 62, 71 and 77 amended; decisions 77 and 78 noted 2026-10-19 at the close-out of `.scratch/chart-verification/` (ticket 06), for the sentences written ahead of the code that say more or other than it; decisions 79 to 81 added 2026-10-19 from the standard check of three chart findings, ahead of the code (`.scratch/chart-verification/standard-check-notes.md`: where the library, pythermalcomfort and the deployed tool disagree the pinned edition's text decides, then the chronology; ISO 7730's category bins per edition; ASHRAE 55's air-speed rule without local control checks the average air speed, which `pmv_ppd_ashrae` takes as `v`), with decision 77 rule 3 (Adaptive's bands the step), decision 62 and the Consequences' air-speed bullet amended, and decisions 4, 31, 54 and 77 noted or amended; decision 82 added 2026-10-21 after the library's scope reset (the app follows the library's values until a pythermalcomfort release), amending decision 79, noting decision 80, and withdrawing decision 81 and the amendments of 2026-10-19 on decisions 4, 54, 62 and 77 and on the Consequences; decision 82 noted the same day at its close-out; decision 83 added 2026-10-21 (applicability reported in one summary in the Results card, at two levels), noting decisions 33, 64 and 77 and revising decision 73 rule 9; decision 5 noted 2026-10-22 (the declared axis ranges are demonstration values: the deployed tool's where it holds what may be entered, else what may be entered, `hr` the exception), with decision 54's 2026-09-30 revision noted on PMV (ISO 7730)'s air-speed range; decision 83 noted the same day after `.scratch/applicability-display/` ticket 02 (the first level headed "Not calculated, outside these limits:", each level's lines one list, the sentence on the result after it), and again after ticket 08 (rule 4 withdrawn but for its last sentence: the summary is two static alerts), and again the same day (rule 1's line one sentence and not in the Image; rule 3's input-row icon withdrawn); decision 83 noted the same day at the close-out of `.scratch/applicability-display/` (ticket 07), for the sentences written ahead of the code that say less or other than it, with decision 64's note of 2026-10-21 withdrawn and decision 77's corrected in place; decision 85 added 2026-10-28 from the grilling of the result table (a classified output a column of `table` and its category a Band badge, labels abbreviated and without a standard's name, a violation an amber icon once per row), amending decisions 8, 66, 83 and 84 and the Consequences' third sanctioned read; decision 85 amended the same day after tickets 01 to 04 (the Input column in both Compare states, equal shares for the value columns, the heading cell's height), with decisions 50 and 70 amended; decision 85 noted the same day at the close-out of `.scratch/result-table/` (ticket 05), rule 5's accessible name checked in Chromium and the amendment's "does not shift" found to hold for the Input column but not for the value columns, rule 5 corrected in place; decision 86 added 2026-10-28 from the edition grilling (a standard is one edition, named with its year where the standard is named, and the result table's caption goes), revising decision 74 rules 2, 3 and 4 and withdrawing decision 6's pin and decision 25's edition pick; decision 86 noted 2026-10-29 at the close-out of `.scratch/edition/` (ticket 04), for the sentences that say less or other than the code, with decision 6's note of 2026-10-12 withdrawn in part and decision 67 noted; decision 87 added 2026-10-29 from the shell grilling (the sidebar collapses by the user's hand alone, a desktop keeps two columns and scrolls sideways before it shrinks the plot, the chart type a select, the sidebar's groups headings, the pressure in kPa, the entry-mode button "Change"), revising decisions 49, 67, 72, 73, 76, 84 and 85; decision 87 noted the same day at the close-out of `.scratch/shell-review/` (ticket 09), its two estimates measured and the sentences that say less or other than the code recorded, with ADR-0001's sentences on the three columns and the chart picker noted; decision 88 added 2026-10-29 from the link grilling (the text deflated by `fflate`, the kept text with it, `v1z.` withdrawn, a text taken only where it reads back as written, a link holding a value past its bound refused), revising decision 63 rules 1, 6 and 9 and withdrawing its amendment of 2026-10-06, and revising decision 84 rule 4 for a link; decision 88 noted the same day at the close-out of `.scratch/link/` (ticket 05), its lengths measured and the sentences that say less or other than the code recorded, with ADR-0001's Links row, its decision-84 note and §4.8 noted; decision 88 noted again the same day after a code review (rule 4 judged on the session a text reads, not its bytes; Reset bands no longer a second default); decision 89 added 2026-11-02 from the grilling of the frontend review's round 2 (links to other sites in a new tab and Documentation on `rewrite/v1` until the merge, the legend above a plot that fills the card, the Image's plot 4:3 in a single column and 16:9 in a double one, the chart type in the heading row, the humidity ratio on the right, Slot offsets, ISO 7730's temperatures drawn to 30 °C), revising decisions 5, 50, 64, 67, 73 and 87; decision 89 noted the same day at the close-out of `.scratch/frontend-review-round-2/` (ticket 08), naming its commits and the sentences that say more or other than the code, rule 8's cut among them, with decisions 83's and 87's notes on the legend under the plot and decision 5's note on ISO 7730's 30 °C cut read through it and ADR-0001's §4.4 legend rules, acceptance criterion 7 and §5's `--plot-width` noted; decision 89 rule 8 revised 2026-11-03 from the grilling of its close-out's open points (a Slot offset the app's one rule, each held value moved by a twentieth of its axis range per slot, no model declaring any), with decision 50 noted; that revision noted the same day at the close-out of `.scratch/slot-offsets/` (ticket 03), naming its commits and where it says other than the code, its humidity cut near saturation withdrawn; decision 90 added 2026-11-05 from the grilling of the move onto jsthermalcomfort's `v2-typescript` branch, ahead of the code (the lock on the branch, what the app reads off the model info, the temporary library as the library's helpers, Adaptive's bands kept on the model), with decisions 24 and 75 revised and decision 77 noted; decision 90 noted the same day at the close-out of `.scratch/library-v2-typescript/` (ticket 06), naming its commits and the sentences that say more or other than the code, with ADR-0001's two notes naming `t_o` noted; decision 90 amended the same day (rule 8 narrowed to the `warnings` read, `resultValue`'s one cast kept; rule 7 kept, B32 and B33 bugs against it); decision 92 added 2026-11-10 from the grilling of the library session's handoff (`.scratch/library-2.0.0-next.1-2026-11-10.md`) and built the same day (the exact published version `2.0.0-next.1` in place of the branch, no `allow-git`), with decision 90 rule 1 revised; decision 90's close-out note 6 revised 2026-11-23 when `v_relative_inverse` took a NaN check of its own (`6bc236a`); decision 93 added 2026-11-23 from the grilling of the frontend review's round 2 remaining items, ahead of the code (an entered air speed or clothing insulation held to the model's row, a cell a Comfort zone leaves out explained on hover, slot 1 in ink, the legend's groups separated, a scan without a classified output, a Standard page without a chart, an Option that is a choice, five models), with decisions 5, 27, 34, 54, 57, 61, 66, 84 and 89 revised; decision 93 noted 2026-11-24 at the close-out of `.scratch/frontend-review-round-2-remaining/` (ticket 12), naming its commits and the sentences that say more or other than the code; decision 94 added 2026-11-27 from the grilling after the library moved to `2.0.0-next.4`, ahead of the code (a scan's declared outputs, one declared band for an output without a Classifier, a Band list per output, the Bands dialog that opens by itself, what a link carries, two models), with decisions 27, 59, 61 and 63 revised; decision 94 noted the same day at the close-out of `.scratch/explore-outputs-and-default-band/` (ticket 08), naming its commits and the sentences that say more or other than the code, rule 6's "never over" the Image dialog unbuilt; decision 94's rule 2 revised 2026-11-27 with the user (`.scratch/explore-outputs-follow-up/` ticket 01: an output without a Classifier starts on one band of the interface's neutral grey, `#e2e8f0`), with its close-out's sentence naming `#fecc5c` and its second note's sentence on the sequential rule marked superseded; decision 76 noted 2026-11-27 with the user (`.scratch/explore-outputs-follow-up/` ticket 03: a select's content held to its available height, one rule in `app.css`), and its rule 1 revised the same day (ticket 05: a choice in the Input panel opens the value list, its search box by the list's length); decisions 48 and 94 noted 2026-11-27 with the user (`.scratch/explore-outputs-follow-up/` ticket 06: decision 48's rejected field not brought back, D37; the open questions of decision 94's close-out answered, D26, D33 to D35 and D39 to D41); decisions 76 and 94 noted 2026-11-28 with the user (`.scratch/explore-outputs-follow-up/` tickets 05 and 02: an open choice list highlights its chosen value and scrolls itself to it, never the page; UTCI's quantity label "UTCI"); decision 94 noted 2026-11-28 at the close-out of `.scratch/explore-outputs-follow-up/` (ticket 08), naming its commits, the three fix passes among them, and where tickets 01, 03, 05 and 06's notes say other than the code or less than the rulings; decision 94 noted 2026-11-30 with the user (the review before the merge into `dev`: UTCI's label heads its Result table column too); decision 95 added 2026-12-02 with the user in a grilling, ahead of the code (the temporary library's members move into jsthermalcomfort and the temporary library is retired; revises decisions 21 and 24); decision 95 revised in place the same day after the library session's reply (`.scratch/library-temporary-library-reply-2026-12-02.md`) and `2.0.0-next.5` (`.scratch/library-2.0.0-next.5-2026-12-02.md`): the three inverse functions move into jsthermalcomfort, the two zone functions stay in the app, replaced by one tracer, and rule C of decision 21 tells a number function from chart geometry; decision 62 revised, and the notes on decisions 21 and 24 brought in line; decision 96 added 2026-12-03 with the user in a grilling, ahead of the code (every region's boundary is bisected on the run, a limit and an Edge no longer interpolated; amends decisions 27 and 78); decision 97 added 2026-12-07 with the user (a beta notice above the header with the feedback survey's link); decision 98 added 2026-12-07 with the user in a grilling, ahead of the code (a yes-or-no output in green or red, the adaptive tables lead with theirs under shorter headings, the Bands dialog's notice names the model under the title; amends decisions 85 and 94); decision 94 noted 2026-12-07 (on jsthermalcomfort `2.0.0-next.6` the sports heat stress risk has no standard and is reached through Explore alone); decision 98 noted 2026-12-07 at the close-out of `.scratch/frontend-review-round-3/` (ticket 04), naming its commits, the width of Adaptive (ASHRAE 55)'s table in IP units, and where its rules say more or other than the code; decision 99 added 2026-12-08 with the user in a grilling, ahead of the code (the header carries the two universities' marks and the footer the two laboratories'; amends decisions 73 and 87); decision 97 revised 2026-12-09 with the user (the beta notice's line is centred in the window); decision 100 added 2026-12-14 and revised 2026-12-17 (a result shows the decimals the library rounds it to, a risk level rounded down; amends ADR-0001 §4.6 and decision 18, overrides in part decision 56 and decision 96's note of 2026-12-17); decision 94 noted 2026-12-14 from the review of that date, finding 8 (a Bands dialog left open while back or forward lands another model closes, its Draft dropped); decision 46 noted 2026-12-14 from findings 2 and 5 (dew-point entry has a lower end of −100 °C); decision 84 noted 2026-12-14 from finding 6 (the gate judges the values the session's model reads from a slot); decision 90 noted 2026-12-14 from findings 1 and 4 (a run the library throws on is caught and shown as failed; overrides decision 84 rule 9 and decision 85 rules 5 and 6); decision 101 added 2026-12-16 (a broken limit reads "between", a slot's run toast is a warning, the row's icon opens a tooltip; amends decisions 84 and 85); decision 56 noted 2026-12-17 from finding 3 (a humidity entry at its bound's end has that end as its relative humidity; overrides in part decision 84's note of 2026-10-28); decision 84 noted 2026-12-17 (a held step button or arrow repeats its step, two and then three steps at once on a long hold; overrides in part its rule 10 and its note of 2026-10-27); decisions 75, 90, 94 and 96 noted 2026-12-17 (jsthermalcomfort `2.0.0-next.8`: five garments and chairs join Custom ensemble; a PHS metabolic rate of 0 or below is a failed run; Humidex with no discomfort reads "—", overriding decision 94's note of 2026-11-27 on D34; Sports heat stress risk is unrounded); decision 102 added 2026-12-18 (a Chart settings dialog sets each axis's Shown range and, on Standard, each slot's colour, kept and shared; amends decisions 50, 61, 63, 64, 66, 73, 88, 89, 93 and 94); decision 103 added 2026-12-18 (the outputs a page shows are checked in a browser against the installed library's, and ISO 7730's category past IV reads "Outside IV"; overrides in part decision 85 rule 3 and, for the test alone, ADR-0001 §4.6); decision 61 amended 2026-12-18 from issue #57 (a dynamic chart gives no number to air above saturation, and a cell with no number reads "—"; amends decision 56's note of 2026-12-17 and decision 77 rule 1)
- Supersedes, in [ADR-0001](0001-architecture.md): §3 (the library column of the boundary table), §4.0 rule 1 (quantities), §4.1 in full, §4.3 (declaration shape), §4.4 (axis ranges), §5 (`core/compute` and the `standard.ts` / `modelDeclaration.ts` lines), §6 ("quantities, models and standards are all imported from the library"), §7 (v1 scope and acceptance criterion 1), §8 (the interface-drift row). ADR-0001 stays as the pre-meeting baseline; it carries "superseded by ADR-0002" markers and is not otherwise edited.

## Context

On 2026-09-13 the project lead settled that the app consumes the metadata interface the main
`jsthermalcomfort` repository (`../jsthermalcomfort`, branch `feat/v2-typescript-setup`) is building for
front ends — issue #184 as landed in 89f5d59 and extended by #193 in 12bf404:

- `ModelInfo` / `VariableInfo` / `Bound`, string-keyed records; `inputs` lists physical quantities only,
  `outputs` and `derived` are separate; `applicability` is a gate, not a clamp.
- One deep-frozen `<MODEL>_INFO` beside each model function, plus the `ClassifierBins` constants it
  references and `classifyFromBins`. Today: `PMV_PPD_ISO_INFO`, `HEAT_INDEX_ROTHFUSZ_INFO`.
- Versioned `Standard` identifiers (`Standard.iso_7730_2005 === "7730-2005"`), `LimitSet`, `is_iso_7730`;
  `pmv_ppd_iso` takes a `model` argument, defaulting to `iso_7730_2025`.
- Root-only imports; there is no `exports` map. The fork's `jsthermalcomfort/io`, `/reference` and
  `/charts` subpaths no longer exist.
- The rule: **numbers come from the package, presentation stays in the front end.** The package
  explicitly does not cover input defaults, which inputs are required, dependencies between inputs
  (`vr` from `v`), unit conversion, error wording, or translations.
- The interface is `@internal Experimental`; its shape may move before release.

The fork (`../../forked repo/jsthermalcomfort`, branch `typescript`) is abandoned. Its `io` /
`reference` / `charts` layers were ADR-0001 §4.1's contract; what the app still needs from them is
either upstreamed to the main repository or moved into the app, per the decisions below. The two
repositories share history (merge-base 35ca0ce), but the fork's commits are TypeScript rewrites of
files the main repository still holds as JavaScript, so nothing is cherry-picked; the fork is a reference.

## Decisions

1. **Library boundary.** The app reads applicability bounds, classifier bins and standard identifiers
   from the package and never transcribes a number. Defaults, input order, entry-group dependencies
   (`v → vr`, operative temperature), unit conversion, warning copy, display names and route segments
   are the app's. Anything a main-repository issue already promises (#199 violations, adaptive
   offsets per #184 §6) may live in the app temporarily and is deleted when the library ships it.
   **Noted 2026-09-27 (Phase 4b close-out).** The adaptive offsets never lived in the app, and #184 §6's field did
   not ship; see decision 9's note.
2. **Quantities are an app table.** `core/quantities.ts` holds `{ key, kind, label }` per quantity.
   `key` is the `ModelInfo` key and remains one of the two permitted boundary strings (ADR-0001 §4.0
   rule 2); `kind` keys the display-unit table as before (it is unrelated to the `Bound.kind` that
   #186 dropped). A test checks the table and every registered model's `_INFO` agree in both
   directions. No dependency is added: no package ships this table, and unit conversion is the few
   lines the app already has. ADR-0001 §4.0 rule 1 (one definition, dot access, `===`) is unchanged;
   only the owner of the definition moves.
3. **Declaration shape.** A model is
   `{ info, standard, run, pathSegment, inputs, relativeAirSpeed, axisRanges, table, charts } satisfies RegisteredModel`.
   `inputs` is `{ quantity, value }[]` and `axisRanges` is `{ quantity, min, max }[]` — named fields,
   not tuples, and arrays rather than `Record`s (a string-keyed record would lose identity and trip
   the wire-string lint rule). `run` is the model's positional call, written in the declaration file;
   it takes `Record<key, number>` (assembled by `core/libraryInputs.ts` from the resolved `Map`) and
   returns the model's own result object. `defineModel` and the `LibraryModel` interface are gone.
   Adding a model = the library's `_INFO` + one declaration file + one registry line.
   **Revised 2026-09-21:** `pathSegment` is replaced by `name`, the library's function name (decision 30).
   **Revised 2026-09-22:** `run` no longer takes `Record<key, number>`. It stays the positional call written in
   the declaration file, and reads its values by `Quantity` (decision 34).
   **Revised 2026-09-26 (pointing at decisions 30 and 34's notes of 2026-09-25):** `run` is no longer a positional
   call: it passes the model one params object, each key written by name (decision 34). `name` left the declaration
   too; the model's name is read from `info.name` (decision 30).
   **Revised 2026-09-28:** `relativeAirSpeed` left the declaration; whether a model takes the relative air speed is
   read from its model info (decision 48).
4. **Applicability is evaluated in the app.** `core/applicability.ts` reads `info.inputs` /
   `derived` / `outputs`: entered rows against their bound, `pa` computed as `rh / 100 × p_sat(tdb)`,
   `pmv` from the result. The entered `v` is gated through the derived `vr` and reported on the `v`
   row. A test pins the app's `pa` against the kernel at the 2700 Pa edge; if they disagree, this
   decision reverts to waiting for #199. When #199 lands, its rows replace this module.
   **Noted 2026-09-28 (review after Phase 4b, Proposal 31; `P003`).** The row the library reports on `vr` stays on the
   entered `v`, but its sentence names the quantity the bound belongs to: it reads the relative air speed's label and
   display unit, so an entered 0.15 m/s is not told that air speed must be at most 0.2 m/s.
   **Noted 2026-10-19 (decision 81).** Once the library checks the average air speed, the air-speed rule's rows
   without local control are on `v`, not `vr`, and read the air speed's own label; the note above stays true of the
   general 0–2 m/s row, which keeps reading `vr`. Where a row on `v` is shown under relative air speed entry, where `v`
   is not entered, is the app ticket's.
   *Withdrawn 2026-10-21 by decision 82.*
5. **Axis ranges: declared, else applicability, else error.** A declared range wins; an undeclared
   quantity falls back to `info.inputs[key].applicability` when both `min` and `max` exist; a quantity
   with neither cannot carry an axis and `requireAxisRange` throws. `axisRangeFor` is kept as the one
   place this rule lives. Risk accepted with eyes open: a missing declaration silently clips a chart to
   the standard's range — the failure ADR-0001 §4.4 avoided by declaring everything; for `pmvIso` six
   of eight quantities still need a declaration (`tdb`, `operative_tmp`, `hr`, `v`, `rh`, `met`).
   **Noted 2026-10-17 (decision 77's grilling, question 5; chart audit F5).** PMV's declared 10–40 °C and 0–2 m/s are
   ASHRAE 55's applicability (`ASHRAE_55_LIMITS`: `tdb` and `tr` 10–40, `vr` 0–2), not the deployed tool's extents,
   which are 10–36 °C on its psychrometric and temperature–humidity charts and 20–34 °C × 0–1.2 m/s on its air-speed
   chart (`psychchart.js:14-15`, `temphumchart.js:21-22`, `ASHRAE/vel-top-chart.js:18-19, 33`). The ranges stay;
   ADR-0001 §4.4's sentence is corrected and `pmvPpdIso.ts`'s comment with it (`5744f86`).
   **Noted 2026-10-22 (with the user: demonstration ranges).** The declared ranges are demonstration values, plain
   numbers in each declaration, and this note replaces the 2026-10-17 note's "The ranges stay". The rule, the user's
   in translation: where the deployed tool draws a quantity and its range holds what the gate lets the user enter
   (`enteredBound`), the deployed tool's range; otherwise what may be entered, so that no axis is narrower than its
   entry range ("an input that takes 10 to 40 with a chart of 10 to 35 is not acceptable"). One exception: `hr` keeps
   the deployed tool's 0–30 g/kg (`psychchart.js:16-17`), though PMV (ASHRAE 55) takes saturated air at 40 °C,
   48.9 g/kg. So PMV (ASHRAE 55) keeps 10–40 °C, 0–2 m/s, 1–4 met and 0–100 %, and draws `clo` and `clo_dynamic` to
   2.2, past the 2.14 clo the gate's converted bound reaches at 4 met. PMV (ISO 7730) draws `tdb` and `operative_tmp`
   10–35 °C, `tr` 10–40, `v` and `vr` 0–1, `met` 0.8–4 and `clo` and `clo_dynamic` 0–4, past the 3.13 clo the
   converted bound reaches where `vr` is 1 m/s; its temperatures end one short of the deployed EN page's 36 °C, where
   the single-column Image's 80 % and 90 % labels overlap (`psychrometricChart.test.ts`'s label test fails at 36 and
   passes at 35, 37 and 38). Adaptive (ASHRAE 55) draws `operative_tmp` 10–40, past the deployed 14–35
   (`ASHRAE/adaptive-chart-ashrae.js:16-17`), which would leave entered values off the chart; its running mean stays
   on the fallback, 10–33.5. Heat Index stays at 27–50 °C (decision 77 rule 4). `clo_dynamic` keeps `clo`'s range so
   the clothing entry-mode switch does not move the axis. Decision 77 rule 1's cuts stay inside the plot: PMV
   (ISO 7730)'s at 30 °C and 2 700 Pa, PMV (ASHRAE 55)'s at 1.5 clo. Rejected: padding every range by about 10 % and
   rounding outward, proposed and withdrawn by the user the same day; 0–0.06 for PMV (ASHRAE 55)'s `hr`, which the
   entry rule gives, declined for the exception above.
   **Revised 2026-11-02 by decision 89 (rule 9).** PMV (ISO 7730) draws `tdb` and `operative_tmp` 10–30 °C, its
   entry bound, no longer one short of the deployed EN page's 36 °C; `tr` stays 10–40.
   **Revised 2026-11-23 (decision 93, rules 1 and 2).** PMV (ASHRAE 55) draws `clo` and the dynamic clothing insulation
   0–1.5 clo and PMV (ISO 7730) 0–2: an entered clothing insulation is held to the model's row unconverted, so the axes
   no longer reach the converted bound's 2.2 and 4 clo. Axis ranges stay plain numbers in each declaration.
6. **Standards.** Membership is the declaration's `standard: Standard.<id>`, the same constant passed
   as the model argument, so there is one copy. `ModelInfo` has no membership field and the ASHRAE
   model functions take no standard argument, so the declaration line is what supplies it. Display
   name ("ISO 7730") and route segment (`iso-7730`) are generated in `core/standard.ts` from the
   `Standard` key name by reverse lookup of the value; nothing is written per standard. Reading
   `Object.keys(Standard)` is a boundary-string read under §4.0 rule 2. The ISO edition stays pinned to
   `iso_7730_2005`: both kernels use the pre-2025 `t_cla` form, so the reasoning in the rewrite plan
   (Phase 3.6 item 3) still holds.
   **Amended 2026-09-28 (review after Phase 4b, Proposal 27; `P023`).** The ISO edition is pinned to `iso_7730_2025`.
   The reason above no longer holds: the library's kernel now follows ISO 7730:2025 Annex D, and the library lists 2025
   first, so the 2005 pin captioned numbers computed the 2025 way as 2005.
   **Noted 2026-10-12 (decision 74).** "Nothing is written per standard" holds again: `navigationStandards`
   (`routes/routeModels.ts:34`), the one table written per standard since 2026-10-01, is deleted, and the sidebar's
   items come from the registry. `core/standard.ts`'s entry already carries both of decision 74's readings: `id` and
   `year` are the edition, `displayName` and `routeSegment` the family. *Withdrawn in part 2026-10-29 (decision 86's
   close-out): the entry is `id`, `name` and `routeSegment`, each the edition's; `year` and `displayName` are folded
   into `name` (`core/standard.ts:9-14`).*
   **Revised 2026-10-28 (decision 86).** The pin is withdrawn: a model's standard is its info's first, the library's
   default edition, and `run` passes none. The name and the route segment carry the year (`ASHRAE 55:2023`,
   `ashrae-55-2023`); nothing is written per standard still.
7. **Classification** uses `ClassifierBins` + `classifyFromBins`; `core/bandPalette.ts` indexes
   `labels`; Explore thresholds default from `edges`.
   **Revised 2026-09-21:** an Explore Band list is the `ClassifierBins` itself plus colours, a copy rather than a
   conversion (decision 31).
   **Noted 2026-09-28 (review after Phase 4b, Proposal 32; `S008`, `ST01`).** Painting by position no longer wraps round
   the seven-colour palette: a classifier with more labels than the palette has colours throws, naming the classifier
   by its first and last labels, where it painted its last bands in the first colours. No registered classifier is
   that long; UTCI's `stress_category`, with ten labels, is. Which palette a classifier gets is decided once, at
   Phase 5 item 3 (the Explore threshold editor), as an ADR-0002 decision of its own
   (`.scratch/review-after-4b/deferred.md`, `P004`). The fill function is `fillAtIndex`, so it no longer shares a name
   with the chart spec's `BandFill`.
   **Noted 2026-10-02 (`.scratch/explore/` ticket 09).** Decided as decision 60 and built as `e39791a`: the
   seven-colour palette and `fillAtIndex` are gone. Colours come from a table keyed by the classifier object
   (`bandColors`, `colorForBand`, `core/bandPalette.ts:84-115`), which throws, naming the classifier, when it has no
   entry or its colour family has no colours at the classifier's band count (`:92`, `:96`).
8. **Results** are the model's own return object; the table reads `result[key]` for each `table`
   entry; an output whose `VariableInfo` carries a `classifier` reports its category in that result
   field (`tsv` for PMV). There is no `Measure` / `Outcome` layer.
   **Revised 2026-09-25 (`.scratch/library-v2-migration/`, ticket 04):** the Compliance column prints each classified
   output as its quantity's `Quantity.label` and its category, `Thermal sensation: Neutral`, `ISO 7730 category: B`,
   each with a swatch from that output's own classifier. It rendered the category alone, so the ISO page's new
   `category` sat unlabelled beside `tsv`. One change to the table component, for every model (Heat Index reads
   `Heat stress category: caution`); ADR-0001 §4.3's Compliance sentence is amended with it.
   **Noted 2026-09-28 (review after Phase 4b, Proposal 29; `P029`).** A yes-or-no output is a column of the model's
   `table`, not a Compliance entry: its heading is its `Quantity.label` and its cell reads Yes or No, uncoloured, as
   Adaptive's `acceptability_80` and `acceptability_90` do. PMV (ASHRAE 55)'s `compliance` is one, listed after `pmv`
   and `ppd` in the library's order. ADR-0001 §4.3's clause colouring an `intervals` entry pass or fail is retired
   with it.
   **Noted 2026-09-28 (review after Phase 4b, Proposal 33; `S009`, `P005`).** `stress_category`'s `Quantity.label` is
   "Thermal stress category", so Heat Index reads `Thermal stress category: caution`. UTCI's `stress_category` shares
   the row and its classifier runs from extreme cold stress to extreme heat stress, which a heat-only label misreads;
   relabelling when UTCI lands would touch a third file.
   **Noted 2026-10-01 (decision 60).** The swatch's colours come from a palette chosen per classifier; ISO's "none" has
   no swatch; and the swatch is not matched to the chart's zone, which is in the slot's hue
   (`.scratch/compliance-column/` 01 and 02 closed).
   **Amended 2026-10-17 (decision 77 rule 2).** PMV (ASHRAE 55)'s `compliance` reads "—" wherever the result shows a
   violation row, and Yes or No elsewhere.
   **Amended 2026-10-28 by decision 85 (rules 2 to 4).** The Compliance column goes: a classified output is a column of
   the model's `table`, first, headed by its `Quantity.label` and holding its category alone as a Band badge, so the
   2026-09-25 revision's `Thermal sensation: Neutral` and the 2026-10-01 note's swatch are withdrawn. `compliance` is
   labelled "Compliance" and `category` "Category".
9. **Comfort-zone geometry moves into the app** (`core/compute/`), ported from the fork as pure
   functions: `psychrometricZone` with `trFollowsDb` and the bisect / secant root finders, together
   with their existing oracle tests. It is chart *algorithm*, not a chart; it may be extracted
   upstream when a second consumer appears. ADR-0001 §5's `core/compute/zoneBoundary.ts` returns; the
   rewrite plan's "do not write your own root finder" becomes "port the fork's, do not rewrite it".
   **Revised 2026-09-15:** the adaptive bands are *not* ported with the migration. Porting them now
   would transcribe the fork's offset labels and its 25 °C cooling-effect threshold into the app, and
   nothing in v1 consumes them. They arrive in Phase 4b with `ADAPTIVE_ASHRAE_INFO`, reading labels
   and offsets from it, and the fork's adaptive `describe` blocks are ported with them.
   **Superseded by decision 24 (2026-09-18):** the zone solver, the root finders and the oracle live in
   `src/temporary-library/`, and `core/compute/` is deleted. The solver is `pmv_psychrometric_zone`, and
   the closure it takes is a `PmvFunction`, built from `run` (decision 18 as revised 2026-09-18).
   **Noted 2026-09-27 (Phase 4b close-out).** The 2026-09-15 revision's "reading labels and offsets from it" did not
   happen: `ADAPTIVE_ASHRAE_INFO` shipped without an `offsets` field, and the app needs none. The bands are
   `adaptive_ashrae_zone` in `src/temporary-library/` (decision 24), which calls `adaptive_ashrae` at chosen points
   and reads only the running-mean bound from `ADAPTIVE_ASHRAE_INFO`. The band labels are the app's quantity labels
   for `acceptability_80` and `acceptability_90` (decision 2). One number is transcribed: the 25 °C cooling-effect
   onset, which the model applies but does not return. The oracle is the deployed chart's vertices, not the fork's
   `describe` blocks.
10. **Fork features that are numbers go upstream first.** The four humidity inverse functions
    (`hr_to_rh`, `rh_from_dew_point`, `rh_from_wet_bulb`, `rh_from_vapour_pressure`; fork 43d7e92) are
    a PR to the main repository and a prerequisite for the switch. Not migrated, because nothing reads
    them: `Quantity.siUnit` / `ipUnit`, `unitFor`, `quantityFor`, `Outcome.warnings` / `inputs`,
    `Measure.unit`, `model.description`, `model.editions`, `enCategoryPmvLimits`. Warning copy is
    templated in the app from the `_INFO` numbers.
    **Noted 2026-09-28 (review after Phase 4b, Proposal 12; `S100`).** `quantityFor` is not in that list any more: the
    app defines its own lookup from an `_INFO` key to its `Quantity`, `quantityFor(key)` in `core/quantities.ts`, added
    with the quantities table the day after this decision (`bf95aac`). It has three readers: `core/applicability.ts`
    twice, mapping a row's key to its quantity, and `classifiedOutputs` in `core/resultCell.ts`, finding a classified
    output's quantity, a read that was `ResultTable.svelte`'s until `284a30e` moved it into core. The rest of the list
    stands.
11. **Thin-wrapper rule.** A function is deleted only when both hold: it carries no app decision
    (no rule, invariant, error or derivation), and its removal scatters no rule and no lint boundary.
    Deleted: `defineModel`, `LibraryModel`, `limitFor` (absorbed by `core/applicability.ts`).
    Kept: `requireAxisRange`, `axisRangeFor` (decision 5), `hasHumidityGroup`, `hasTemperatureGroup`
    (the 2026-09-08 entry-group rule's only home), `core/libraryInputs.ts`, `core/units.ts`,
    `core/chartType.ts`, `core/entryModes.ts`. `core/standard.ts` is rewritten per decision 6.
12. **Lint.** Root-only imports make the subpath rule meaningless. The model-function boundary is
    enforced with `no-restricted-imports` `importNames` listing the model functions, so `Standard`,
    `classifyFromBins` and the psychrometrics remain importable anywhere. The wire-string rule reads
    its keys from `core/quantities.ts`. The `src/ui/charts` boundary is unchanged.
    **Amended 2026-09-27 (decision 24).** The model-function boundary no longer covers `src/temporary-library/`.
    **Noted 2026-10-16 (decision 75; `.scratch/input-calculators/` ticket 02, `436b834`).** `core/calculators.ts` may
    import `clo_tout` and `solar_gain`, two calculation functions the library lists among its models, and no other
    model function (`eslint.config.js:246`); the checklist's lint row says so.
13. **v1 scope** is the models whose `_INFO` the main repository ships at release. The second-model
    acceptance runs on `heat_index_rothfusz`, whose `_INFO` exists today and which exercises the
    humidity group without the temperature group, a classifier, and Explore-only navigation (no
    standard). PMV (ASHRAE 55) and Adaptive (ASHRAE 55) wait for their `_INFO` as Phase 4b. #182
    (shared `limits.json`) is invisible to the app: `_INFO` is the contract, how its constants are
    generated is not.
    **Noted 2026-09-27 (Phase 4b close-out).** Both `_INFO` shipped and both models are registered (`58ba1bb`,
    `c1ef5e1`). Neither carries what the Phase 4b prerequisite once asked for: the ±0.5 interval is the library's
    `PMV_COMPLIANCE_INTERVAL_ASHRAE`, and Adaptive's bands come from calling the model (decision 9's note).
    **Noted 2026-10-07 (the roadmap revised).** The main repository ships `UTCI_INFO` (`src/models/utci.ts:106`,
    `standards: []`), so UTCI is in v1 by this rule, and ADR-0001 §7's acceptance 1 runs twice: once when Phase 5
    closes, finally in Phase 6. `phs` ships no `_INFO` yet; Phase 5d ports it (decision 57's note of the same day).
14. **Linking.** `file:../jsthermalcomfort` to a local checkout of the main repository during the
    migration (on the branch carrying the decision-10 PR until it merges), then `jsthermalcomfort@next`
    pinned once the lead publishes it. The `.d.ts` bugs of #196 only surface against an installed
    package, so the published form is the final one.

## Amendments (2026-09-15)

Decisions taken while writing and executing the migration spec (`.scratch/adr-0002-migration/spec.md`,
commits `bf95aac` … `9c6df55`) that go beyond the fourteen above. The fourteen are left as written.

15. **Drift test, direction 2, checks every exported `_INFO`.** Decision 2's "every registered model's
    `_INFO`" is widened: every table key must appear in some `_INFO` the package root exports, registered
    or not. So the `hi` and `stress_category` rows pre-exist their model and Phase 4 stays a two-file change.
16. **The vapour-pressure entry quantity is keyed `pa`**, the ISO derived key, and is one quantity. The
    entered vapour pressure is `rh / 100 × p_sat(tdb)` by construction (`rh_from_vapour_pressure` is its
    inverse) and decision 4 defines the derived `pa` with the same formula. The fork's `p_vap` key is gone.
17. **The dynamic chart's `output` names the classified output** (`tsv` for PMV, `stress_category` for
    Heat Index). Its band list is `classifier.labels` in order; each grid cell's band is
    `labels.indexOf(result[output])`, `null` when NaN. The grid does not call `classifyFromBins`: the kernel
    already classified the unrounded value, and re-classifying a rounded output would disagree at the
    edges. `classifyFromBins` is for a number the model did not classify (Explore thresholds).
    **Revised 2026-09-21:** `output` names the numeric output and `bands` its classifier; the grid keeps the number
    (decision 27). The rounding this guarded against ended with decision 18's revision.
18. **The zone solver's model argument is a PMV closure** `(tdb, tr, vr, rh, met, clo) => number`,
    written in the declaration file beside `run` and binding the same standard constant, so the zone and
    the table cannot run different kernels.
    **Revised 2026-09-18:** the declaration no longer writes it. `run` returns unrounded output
    (`round_output: false`; `formatNumber` rounds for display, so PPD shows two decimals; *one since decision 100*), and the
    psychrometric chart builds the closure from `run` at the slot's resolved inputs, reading `pmv` off the
    result. The zone and the table now make the same call by construction, and a model declaring the chart
    must output `pmv`. `applicability.outputViolations` now also tests the unrounded `pmv` against its
    bound, which is the value the kernel's own `pmv` range check tests.
19. **A `category` kind** in `core/quantities.ts` for classified outputs (`tsv`, `stress_category`): no
    unit symbol, no step. `pmv` keeps `thermalSensation`.

Taken after the migration, while closing Phase 3.6 (spec `.scratch/presets-and-model-select/spec.md`):

20. **Presets hang off the Quantity, not the declaration.** ADR-0001 §4.3 made `presets` a declaration field; that
    clause falls with the rest of §4.3. `core/presets.ts` binds `met` to `met_typical_tasks` and `clo` to the library's
    typical ensembles once, and `presetsFor(quantity)` answers for every model, because no model wants a different list
    and a declaration field would be copied verbatim into every PMV declaration. The module reads the tables' keys as the
    list's labels — a §4.0 rule 2 boundary read, like `core/standard.ts` reading `Object.keys(Standard)` — and transcribes
    no label and no number: keys that are not human-readable, and a table published only as a function, are fixed
    upstream. A preset is never state: the slot holds the number a preset commits, and nothing remembers which preset it
    came from. `clo_individual_garments` is not a preset table; it is the Phase 5b custom-ensemble calculator's data.

Taken 2026-09-17, in the library-boundary audit (spec `.scratch/library-boundary/spec.md`), which sorted every export of
`src/core` and `src/models`:

21. **The boundary test, restated as four rules applied in order.** (A) What pythermalcomfort has, jsthermalcomfort
    must have: parity is the lead's roadmap (#203); the app records the gap in `.scratch/library-boundary/spec.md` and
    opens a ticket or PR only when a phase consumes an item, which is then ported upstream first on the integration branch
    and consumed from there, never copied into the app under any name. (B) What jsthermalcomfort has, the app imports.
    (C) A standalone calculation neither has — a pure function from SI numbers to SI numbers or geometry, reading no
    label, display unit, colour, route, slot or `Quantity` — is the app's *temporary library* (decision 24). (D)
    Everything that reads those is app code. Under these rules everything in `src/core` and `src/models` is app code
    except what decisions 22–24 name. Decision 9's "may be extracted upstream when a second consumer appears" is replaced
    by decision 24. ADR-0001 §3 exception 1 (unit conversion in the app) stands: all state is SI, only the UI converts,
    and `units_converter` produces fps and atm where the tool shows fpm, kPa and inHg. The operative split
    `tdb = tr = operative_tmp` is an entry convention, not an equation, and stays in `core/libraryInputs.ts`; the humidity
    modes are pairs of library calls.
    **Revised 2026-12-02 by decision 95 (rule 5).** Rule C reads: a standalone calculation neither library has that
    returns SI numbers is built in jsthermalcomfort through a handoff, and the app uses it from a prerelease. One that
    returns chart geometry is app code, reading every number off the library; a number the library holds unexported is
    asked for as data through a handoff. Where the library session declines a number function, its reply is recorded
    on the decision and the function is app code.
22. **Library changes the app needs are made upstream first, on the integration branch.** Decision 14's branch name is
    corrected: the app links `local/comfort-tool-integration` in `../jsthermalcomfort`, a local branch stacked on the tip
    of `feat/v2-typescript-setup` that carries every unmerged change the app consumes. On 2026-09-17: the four humidity
    inverses (`dcca8b9`, merged as PR #207 the same day), the `pmv_ppd_iso` JSDoc fix (`ea4a6f5`, merged as PR #208 the
    same day), the keyed preset tables under pythermalcomfort's three names (`1daa7d9` + `0c1ba4d`, squash-merged as
    PR #210 on 2026-09-18), decision 23, and decision 25 (`ece6dec`, merged as PR #211 on 2026-09-19, so the base is
    now `bd39652`). Each such change is consumed from the rebuilt `lib/esm`, opened as a PR by hand and never by an agent, and its ticket states the fallback if the lead
    declines, so a refusal is a planned move rather than a surprise. Decision 14's `jsthermalcomfort@next` pin applies once
    the lead publishes.
    **Revised 2026-09-19:** `local/comfort-tool-integration` is retired. Library changes the app needs, decision 23's
    and every later one, are committed directly to `feat/v2-typescript-setup`, which `../jsthermalcomfort` has checked
    out and the user pushes; no PR is opened for them, so the per-ticket fallback no longer applies. The app links that
    checkout as before, from its rebuilt `lib/esm`.
23. **Applicability warnings come from the result** (#199 option (a), the lead's own first choice). `pmv_ppd` gains an
    additive `warnings` field, `{ key, role: "input" | "derived" | "output", value, bound }[]`, built from the checks the
    kernel already runs and from the model's `_INFO`: empty when nothing broke, filled whether or not `limit_inputs` is on
    (with `limit_inputs: true` the numbers still become NaN; the rows say why). The `pa` row carries the kernel's own value,
    which ends the disagreement between the kernel's Fanger exponential and `psy_ta_rh`'s `p_sat` that decision 4's test
    tolerated within 0.1 % RH. Decision 4 then shrinks to what the screen owns: the bound shown beside an input (`tdb ∩ tr`
    under operative entry), the row colouring, and the sentence. `vapourPressure`, `boundFor`, `breaksBound`,
    `derivedViolations` and `outputViolations` leave `core/applicability.ts` when the field lands on the integration
    branch. Fallback if the lead declines: the walk returns to `core/applicability.ts` as app code and this decision
    records his reason.
    **Revised 2026-09-19:** landed as `e31a562` on `feat/v2-typescript-setup` (decision 22 as revised), so the fallback
    is moot. The rows' checks and bounds match pythermalcomfort 4.6.0, including ASHRAE 55's airspeed rules when the
    occupant cannot control the airspeed (so `vr` can have more than one row). Filling them whatever `limit_inputs` is
    stays the one deviation from Python, which warns only with `limit_inputs` on; the app needs it because it always
    passes `false`. The `limit_inputs` gate reads the rows, so a NaN and its explanation cannot disagree, and
    `check_standard_compliance` is unchanged. Ticket 05 is unblocked.
    **Revised 2026-09-19 (ticket 05, `faac928`):** `vapourPressure`, `derivedViolations` and `outputViolations` are
    gone. `boundFor` and `breaksBound` stay: the pre-call gate decision 4 keeps (`enteredBound`, `outOfRangeInputs`)
    checks entered values against `info.inputs` with them. No row of a completed run is evaluated in the app.
    **Noted 2026-09-29 (review after Phase 4b, round 17; `S083`).** `outOfRangeInputs` is now `outOfRangeQuantities`.
    What it returns is the quantity of each entered value out of range, which need not be one of a model's inputs: a
    dew-point entry out of range is returned as the dew point, which no model takes.
24. **Temporary library.** `src/temporary-library/` holds rule-C members until jsthermalcomfort ships them. Written to
    the library's conventions — snake_case names, positional SI arguments plus a kwargs object, JSDoc on the function,
    tests in the library's shape — so that a move upstream is a file cut, and lint-restricted to importing
    `jsthermalcomfort` alone, nothing from `src/`. First members: the psychrometric zone solver, the two CBE root finders
    it needs, the oracle fixture `chart-online.json`, and their tests. The root finders move with the zone because the
    chart is meant to reproduce the deployed tool vertex for vertex, defects included (`correctKnownDefects` stays
    opt-in); exporting the library's internal `brent` is not asked. A member may stay for good if the lead keeps the
    library at pythermalcomfort parity: the seam is the point, not the move.
    **Revised 2026-09-25 (`.scratch/library-v2-migration/`, ticket 03):** the library's convention is now one params
    object, and the temporary library's public solver follows it: `pmv_psychrometric_zone` takes `{ tr, vr, met, clo,
    pmv_function, pmv_limit, … }`, with `pmv_limit` required and no default, so every caller names its zone. The PMV
    closure stays positional (decision 18). The root finders stay positional, as the library's internal `brent` is: they
    are the solver's helpers, not models. "`correctKnownDefects` stays opt-in" is retired: the switch, its
    saturation-line `0.5` and the secant's `[0, 100]` clamp are deleted, and the bisection fallback stays. Measured
    2026-09-25 on every fixture zone at its own limit: no solved edge moved and the coolest root was 11.3 °C. The
    fixture's ISO ±0.2 and ±0.7 rows, the only ones the saturation-line defect fitted, were the deployed ASHRAE page's
    tracer run at EN limits, not a published chart, and were removed in ticket 01. Without the clamp the secant is
    started from −50 and 50 °C but not confined to them, so a target the kernel reaches only outside that range comes
    back as a root rather than as an unsolved row.
    **Revised 2026-09-27 (`.scratch/phase-4b/`, ticket 08):** the fence is the `src/` boundary alone. Decision 12's
    model-function rule no longer covers the temporary library: it is library code, and calls a model as the library's
    own functions do. Its second member, `adaptive_ashrae_zone`, draws Adaptive's acceptability bands by calling
    `adaptive_ashrae` at chosen points, so the standard's coefficients stay the library's. The PMV closure is unchanged:
    decision 18 keeps it so the zone and the table run one kernel, not to satisfy the lint. The app's wire-string rule
    still applies to its source, so a band is named by an object key, `acceptability_80`, not by a string literal.
    **Amended 2026-09-28 (review after Phase 4b, Proposal 34; `P022`).** The tests stay on vitest. "Tests in the
    library's shape" means a test moves upstream by its import lines and nothing else: it takes `describe`, `it` and
    `expect` from `vitest` where the library's take them from `@jest/globals`, writes a relative import with the file's
    own extension and a type on its own `import type` line, as the library's TypeScript tests do, and calls no API only
    vitest has, so it mocks no module. A test that needs a stand-in for a model passes it to an underscore-prefixed
    internal that takes the model as a parameter; the public function calls that internal with the library's model.
    **Amended 2026-10-02 (decision 61).** The first members are deleted: the zone solver and the two root finders go
    with the psychrometric chart's contouring, nothing having moved upstream. `chart-online.json` stays, read by the
    app's criterion-3b test. The members are `adaptive_ashrae_zone`, `v_relative_inverse` and `clo_dynamic_inverse`.
    **Revised 2026-11-05 by decision 90 (rule 12).** The library keeps the params object for its models and gives a
    helper positional scalar arguments (`../jsthermalcomfort/docs/adr/0022-input-rules.md`), so the three members
    follow the helper's conventions and the 2026-09-25 revision's params object no longer covers them. Two sentences
    above no longer hold: "positional SI arguments plus a kwargs object", and the library's tests taking from
    `@jest/globals`, the library now being on vitest. `clo_dynamic_inverse` becomes two functions, and
    `chart-online.json`, which only the app's test reads, leaves for `core/charts/`. GLOSSARY.md's **Temporary
    library** is corrected: pythermalcomfort draws Adaptive's bands in `AdaptivePlot`, which the library does not port.
    **Revised 2026-12-02 by decision 95.** "A member may stay for good if the lead keeps the library at
    pythermalcomfort parity" no longer holds: the three inverse functions move into jsthermalcomfort, in
    `2.0.0-next.5`, and the two zone functions stay in the app, replaced by one tracer in `core/charts/` (decision 95,
    rule 1). The temporary library is retired once the app imports the three inverse functions from `jsthermalcomfort`
    and the tracer has replaced the two zone functions. Until then the rest of this decision stands.
25. **`_INFO` carries its standards** (upstream, `.scratch/library-boundary/issues/06`). `ModelInfo` gains
    `standards: readonly Standard[]`: every edition the function accepts, the function's default first; the ASHRAE
    functions get a one-element list. A standard is a property a model declares and several models may share, defined
    once as `Standard` and referenced from `_INFO`; the constant keeps its name (pythermalcomfort's `Models` enum has the
    same keys and values; its `iso_9920_2007`, missing here, is a gap-record entry). The declaration keeps
    `standard: Standard.<id>` as its edition pick, and `core/modelDeclaration.test.ts` asserts the pick is in
    `info.standards`. The field landed as PR #211 on 2026-09-19, so decision 6's "ModelInfo has no membership field" no
    longer holds.
    **Revised 2026-10-28 (decision 86).** The declaration keeps no edition pick: a model's standard is
    `info.standards[0]`, and the test of the pick goes with it.
26. **Reference tables carry pythermalcomfort's names** (ticket 03 amended): `met_typical_tasks`,
    `clo_typical_ensembles`, `clo_individual_garments`, all table objects; the `clo_typical_ensembles` lookup function and
    the `clo_typical_ensembles_table` name go. `core/presets.ts` imports those names and stays app code, since
    pythermalcomfort has no preset concept. Fallback if the lead declines: the app keeps importing
    `clo_typical_ensembles_table`.

Taken 2026-09-21, in a grilling session on what the dynamic chart scans and how a model is named (spec and tickets in
`.scratch/numeric-scan-and-model-name/`, the two measurement scripts kept beside them):

27. **The dynamic chart scans the number; the declaration pairs it with its classifier.** Revises decision 17. `output`
    names the numeric output (`pmv`, `hi`), and a new `bands` field holds the `ClassifierBins` that cut it, referenced by
    dot access from the model's `_INFO` (`PMV_PPD_ISO_INFO.outputs.tsv.classifier`). It is an object reference: nothing in
    `_INFO` says which quantity a classifier cuts, and no key string pairs the two. Each grid cell keeps
    `result[output]`, and the surface is contoured at the edges. Decision 17's reason, that re-classifying a rounded
    output would disagree with the kernel at the edges, ended on 2026-09-18 when `run` became unrounded (decision 18 as
    revised): both kernels call `classifyFromBins` on the unrounded SI value, and the app imports the same function and
    the same bins. A drift test pins it for every registered model: `classifyFromBins(result[output], bands)` equals the
    result's own category, the classified output being the `info.outputs` entry whose `classifier === bands`, over a
    sample that includes the edges. Why the number: a band index carries no sub-cell information, so the drawn boundary
    sat half a cell from the true crossing whatever the grid (0.5 % of the axis at 100×100, 2.5 px on a 500 px plot),
    while interpolating the number places it within a pixel on a coarser grid (decision 28); and Explore's editable
    bands re-bin stored numbers instead of re-running the model. The result table is unchanged: it shows the kernel's
    own category (decision 8).
    **Revised 2026-09-22 (ticket 07, `042c0f7`).** "The surface is contoured at the edges" is implemented as **one
    constraint contour per Band, drawn on the model's number itself**. A single Plotly contour trace draws levels at
    one fixed spacing, and a classifier's Edges need not be evenly spaced (Heat Index's are 27, 32, 41, 54, 1000), so
    each Band names its own interval instead: its upper Edge, and its lower Edge except for the first, which is open
    below. Ticket 03's interim remap onto a band-position scale is gone, and with it its closing note that the remap's
    top knot was missing from this decision — there is no remap left to describe. Second: `bands` is written as
    `<MODEL>_INFO.outputs.<key>.classifier` only where that types as defined. `VariableInfo.classifier` is optional,
    so both declarations written so far name the library's exported bins constant instead
    (`PMV_THERMAL_SENSATION_VOTE_BINS_ISO`, `HEAT_INDEX_STRESS_CATEGORY_BINS`) — the same object either way, and
    never a cast or a `!`; the pairing is the object identity, which is what the drift test reads, so which spelling
    reaches it does not matter.
    **Revised 2026-09-22 (decision 35).** The drift test proves the bands are the kernel's. It does not detect a
    `run` that rounds, which this decision leaned on it for; that is pinned by a test of its own.
    **Amended 2026-09-27 (decision 37).** `output` and `bands` are the scanned chart's, one of the dynamic chart's two
    shapes; a polygons chart declares neither.
    **Amended 2026-10-01 (decisions 58 and 59).** "Explore's editable bands re-bin stored numbers" is the Band list of
    `core/bands.ts`, one per model; and on the Explore page the psychrometric chart is a scan of the same `output` too.
    **Amended 2026-10-02 (decision 61).** `output` and `bands` are the model's `scan`, not a chart's, `bands` named
    `classifier` there; both charts scan it, on every page.
    **Amended 2026-10-02 (decision 62).** "One constraint contour per Band" is one `contourFill` per Band, over the
    interval this decision gives it, and one `contourLine` at its upper Edge; the contiguous top is computed in
    `bandsFor`, not the Plotly adapter.
    **Noted 2026-10-06 (`.scratch/three-chart-types/` ticket 06).** Built as `6f61623` and `17f3380`. "One
    `contourFill` per Band" is one per painted Band: a band with no colour has its `contourLine` and no fill. The
    contiguous top is `contiguousTopOf` (`core/charts/specParts.ts:356`), beside `bandsFor`, which calls it.
    **Amended 2026-10-18 (decision 78).** "The surface is contoured at the edges" is each Band traced by the app over
    its interval and drawn as a filled path, its upper Edge as a line; no Plotly contour is left.
    **Revised 2026-11-23 (decision 93, rule 8).** `bands` is optional: a model whose scanned output the library does
    not classify declares `output` alone and starts with a Band list of one uncoloured band.
    **Revised 2026-11-27 (decision 94, rules 1 and 2).** A scan declares a list of outputs, each with its classified
    output or, without a Classifier, a default Edge its one coloured band reaches.
    **Amended 2026-12-03 (decision 96).** "The unrounded SI value" does not hold for two registered models, whose
    functions round their number, so "interpolating the number places it within a pixel" does not hold for them: an
    Edge is bisected on the run instead. "Explore's editable bands re-bin stored numbers instead of re-running the
    model" holds for the grid and the hover readout; applying an edited Band list runs the model at its Edges'
    crossings.
28. **`GRID = 51`.** Amends ADR-0001 §2 "Precision" (100×100). 51 points are 50 intervals, so the SI steps are round
    (0.6 °C, 0.06 met, 2 % rh). One count for every axis rather than a step per quantity: the accuracy that matters is
    on screen and a count gives every axis the same, the cost per chart is fixed (2,601 calls), and no per-quantity
    number has to be maintained. Measured 2026-09-21 on eight charts (ISO and ASHRAE PMV, Heat Index; five axis pairs):
    the error of the drawn boundary between grid lines against a bisected reference, in pixels of a 500 px plot, worst
    chart per row, with the ASHRAE `tdb × v` scan time on the development machine.

    | `GRID` | cell | p95 error | max error | ASHRAE scan |
    |---|---|---|---|---|
    | 21 | 25 px | 3.98 px | 15.6 px | 15 ms |
    | 31 | 16.7 px | 1.49 px | 16.7 px | 32 ms |
    | 41 | 12.5 px | 1.31 px | 9.8 px | 57 ms |
    | **51** | **10 px** | **0.74 px** | 8.6 px | **88 ms** |
    | 61 | 8.3 px | 0.65 px | 9.1 px | 129 ms |
    | 81 | 6.3 px | 0.60 px | 5.6 px | 224 ms |
    | 101 | 5 px | 0.54 px | 4.2 px | 349 ms |

    51 is the smallest grid whose worst chart is sub-pixel at p95. Past it the error floors near 0.5 px, because the
    ASHRAE surface jumps where the cooling effect switches on and no grid locates a jump better than one cell, while the
    cost grows with the square. The max column is pessimistic: it is measured along an axis, so a boundary running
    nearly parallel to that axis turns a small perpendicular error into a large one. A machine three times slower still
    runs 51 inside ADR-0001 §4.7's 300 ms line; 61 would not.
29. **No Worker in v1.** Supersedes ADR-0001 §2 "Computation" and §4.7's Worker, Comlink, stale-result stamp and
    "computing" indicator, and makes moot §6's note that the worker boundary must re-hydrate applicability rows. The
    Worker existed for one measurement, ASHRAE PMV at 340 ms per 100×100 scan; at decision 28's grid that scan is 88 ms.
    Staying synchronous also means no structured-clone boundary has to be designed for `ChartRequest`: the model's
    functions, its `Map<Quantity, number>`, `humidityMode`'s conversions and every identity comparison stay as they are.
    `state/compute.svelte.ts` is still redesigned, since its `$effect` assigns state and reaches for `untrack`, but as
    synchronous derivation; the unused `comlink` dependency is removed. Decision 12's lint boundary stands as written:
    model functions are importable only from `src/models/`. Reopened when a v1 model's 51×51 scan exceeds 300 ms; the
    choice then is between an abortable row-sliced scan on the main thread, which needs no clone boundary, and a Worker,
    and it is measured before it is made.
    **Amended 2026-09-28 (review after Phase 4b, Proposal 16; `P026`).** v1 has no grid cache either. ADR-0001 §4.7's
    cache key, model + output + non-axis parameters so that dragging an axis parameter does not recompute, is dropped
    with the Worker it was written beside: every valid edit is a new snapshot of the slot and a full scan, `GRID²` runs
    whichever quantity changed, which is the scan the 300 ms line above is measured on. A cache is reopened with the
    rest of this decision, and measured before it is made.
    **Amended 2026-09-30 (`.scratch/compare/` ticket 01).** The 300 ms line is one scan, as written above, and it
    stands. Three compared slots of PMV (ASHRAE 55), scanned one after another in the browser, took a median of
    328.3 ms; Input 1 alone took 98.0 ms, and PMV (ISO 7730)'s three took 42.4 ms. The slots with a higher `met` and
    `clo` scanned slower, so three scans are not three times one. v1 stays synchronous whatever three slots cost: no
    Worker, no row-sliced scan and no cache, because v1 puts a simpler app ahead of a faster one.
    **Noted 2026-10-02 (decision 61).** The psychrometric chart is a scan on every page, every cell run: 50.0 ms for
    one slot of PMV (ASHRAE 55) at its defaults and 219.8 ms for three (Chromium 154). The line stands as one scan.
30. **Model name.** Revises decision 3: the declaration's `pathSegment` is replaced by `name`, the library's function
    name for the model (`"pmv_ppd_iso"`), written once. Everything the app calls a model follows it, in three mechanical
    forms: the share link carries the exact name, like a quantity key; the route segment is its kebab-case
    (`pmv-ppd-iso`), generated as a standard's segment is (decision 6); the declaration's file and constant are its
    camelCase (`pmvPpdIso.ts`), by convention. A test proves the name against the package's exports by identity,
    `lib[name]` is a function and `lib[NAME + "_INFO"] === model.info`, and another that names are unique across the
    registry, which routing alone only needed within a standard. Rejected: looking the name up at runtime among the
    package's exports, as `core/standard.ts` does inside `Standard`, because that needs a namespace import and the 93 KB
    bundle is tree-shaken (tests are not bundled, so the drift test may); and an `id` the app invents. `ModelInfo`
    carrying its own name is recorded as an upstream gap, and the field is deleted when it does. `pmvIso` is renamed
    `pmvPpdIso`, and Phase 4's file is `heatIndexRothfusz.ts`.
    **Revised 2026-09-25 (`.scratch/library-v2-migration/`, ticket 02):** `ModelInfo` carries the model's name (library
    `af52abe`), so the declaration's `name` is deleted and every reader takes `model.info.name`: the route segment, the
    lookup by segment, and the share link when it lands. The two halves of the name test that proved it against the
    package's exports are deleted; the library's model-metadata test proves both for every model info. Uniqueness
    across the registry stays. The rejected runtime reverse lookup is moot: nothing is looked up.
31. **A Band list is the library's `ClassifierBins` plus colours, and the workspace decides the colouring.** Revises
    decision 7 and ADR-0001 §4.5's Explore-thresholds rule. The list keeps the library's shape, contiguous `edges`,
    `labels`, and the `right` flag of the classifier it started from, and adds a colour per band, so the default is a
    copy of `bands` rather than a conversion and `classifyFromBins` answers the hover readout on an edited list
    unchanged. The editor moves, adds and removes Edges; removing one merges two bands; a range is left uncoloured by a
    band with no colour; an overlap cannot be expressed. The library's edges are kept exactly, the final one included
    (`10`, `1000`: past it the kernel returns NaN, and an open top would colour a point the kernel's own category calls
    NaN); the first band is open below, as it is in the library. The app has no inclusivity rule of its own: ADR-0001's
    "lower inclusive, upper exclusive" contradicted the `right: true` of Heat Index and ASHRAE PMV. Edited bands colour
    the chart and nothing else; the result table always shows the kernel's category. **Standard draws the comfort zone
    only**, filled as the psychrometric chart fills it and blank outside; **Explore draws the bands**, defaulting to the
    classifier's, which Reset returns to. The comfort limit (|PMV| ≤ 0.5) is not thermal sensation: it coincides with the
    "Neutral" band for ASHRAE 55 and ISO 7730 category B, does not for EN 16798 categories I and III (0.2, 0.7), and is
    never found by matching a label. No `_INFO` publishes it (the deployed CBE tool writes `0.5` at a dozen call sites;
    `PMV_PPD_ASHRAE_INFO` is planned to carry the compliance interval), so under rule C it is one exported constant in
    `src/temporary-library/` beside the zone solver, read by the solver's default and, from Phase 5, by the Standard
    dynamic chart, and deleted when an `_INFO` carries the interval. One `output` per dynamic chart and no output
    selector: PPD is a function of |PMV|, so its contours are the same lines without the sign, and a second surface is a
    second `charts` entry. ADR-0001's `ChartState.output`, `bandsByOutput` and the share link's `"output"` go; bands are
    saved per (model, chart). Sequencing: what fixes the declaration's shape (decisions 27, 28, 30) lands before Phase 4,
    and the Standard page keeps drawing the classifier's bands until Explore exists in Phase 5, when the bands move there
    and Standard switches to the comfort zone, so no rendering code is ever without a caller.
    **Revised 2026-09-25 (`.scratch/library-v2-migration/`, ticket 04):** the comfort limit is no longer an app
    constant. The psychrometric declaration lists its `zones`, each `{ label, limit, inclusive }`, built by
    `core/comfortZones` from a library object: `categoryZones(PMV_CATEGORY_BINS_ISO)` gives ISO 7730's categories A, B
    and C, one zone per bin below the sentinel edge, and since Phase 4b (`58ba1bb`) the ASHRAE declaration has written
    `intervalZone(copy.comfortZone, PMV_COMPLIANCE_INTERVAL_ASHRAE)`. The Standard page draws the declaration's zones,
    nested, largest first, in one hue whose opacity rises inwards. A zone's inclusivity follows its source as
    pythermalcomfort reads it: a classifier's `right`, and strict at both ends for the compliance interval, so the limit
    above reads |PMV| < 0.5 and the deployed tool's `≤` is not ported. The "deleted when an `_INFO` carries the
    interval" trigger is closed by the library's `PMV_COMPLIANCE_INTERVAL_ASHRAE` (`fcd877e`) and
    `PMV_CATEGORY_BINS_ISO` (`ab8f6d5`), and the temporary library holds no limit (decision 24's note of the same
    date). The dynamic chart is unchanged: the category bins cut |PMV|, not the signed `pmv` it scans, so they cannot
    be its bands.
    **Noted 2026-09-28 (review after Phase 4b, Proposal 14; `S105`).** "A second surface is a second `charts` entry"
    holds across chart types only: v1 has one chart per chart type. Every reader finds a model's chart by its
    `ChartType`: `dynamicChartOf` and `psychrometricChartOf` return the first entry of their type, and the chart
    picker keys its entries by type, so a second dynamic entry is a Svelte duplicate-key error. A second surface of one
    type is a change to those readers first. A registry-wide test in `core/modelDeclaration.test.ts` asserts one chart
    per chart type; it was added with `cdff7ca`.
    **Revised 2026-10-01 (decisions 57 to 60, Phase 5 item 3's grilling).** "Standard draws the comfort zone only;
    Explore draws the bands" holds for every chart of a page, the psychrometric chart on Explore being a scan (58).
    "Saved per (model, chart)" is one list per model (59). "The workspace decides" is the page (57). "Colours assigned
    from the fixed palette by band position" is one palette per classifier, by position once at the default (60). The
    on-screen name is "Bands", not "threshold editor".
    **Noted 2026-10-02 (`.scratch/explore/` ticket 09).** The revision above holds as built (`47498cb`, `9f95582`,
    `e39791a`) but for two points. "Holds for every chart of a page" holds for a chart the model scans: Adaptive
    (ASHRAE 55)'s polygons chart draws its Comfort zones on Explore too, since a model without a scan has no Band list
    (decision 37's note of 2026-10-01; `state/session.svelte.ts:148`). And the phrase it quotes, "colours assigned from
    the fixed palette by band position", is the rewrite plan's Phase 5 item 3 (`docs/rewrite-plan.md:955`), rewording ADR-0001 §4.5's "by interval position" (`0001-architecture.md:434`), not this decision's.

Taken 2026-09-22, in a grilling session on the four tickets the numeric-scan close-out left behind (08–11 in
`.scratch/numeric-scan-and-model-name/issues/`), which widened to switching models and to the shape of `run`:
    **Noted 2026-10-17 (decision 77's grilling, question 17; chart audit F15).** ISO 7730:2025 Annex A Table A.1 names
    four categories, I to IV, IV at −1.0 < PMV < +1.0, where the 2005 edition has A to C (iTeh Standards' rendering of
    both texts; ISO's own preview stops before the annex). The library's `PMV_CATEGORY_BINS_ISO`, its own addition, since
    pythermalcomfort has no ISO category, carries the 2005 letters and three edges while the app runs the 2025 edition.
    The library is to carry the bins per edition first; the app then draws a fourth zone through `categoryZones` with
    no edit of its own.
    **Amended 2026-10-19 (decision 80).** The note above is decided as decision 80. The 2026-09-25 revision's
    "`categoryZones(PMV_CATEGORY_BINS_ISO)` gives ISO 7730's categories A, B and C" reads categories I to IV of ISO
    7730:2025 once it lands, and the note's "with no edit of its own" does not hold: the ISO declaration names its
    edition's bins.

32. **Switching models asks before it adjusts.** Revises ADR-0001 §4.5's "Switching models" rule. The dialog stays as
    specified there (title "Boundary Range Warning", a table Input / Current / Allowed range, "Yes, switch and
    adjust" / "No, stay here"); this settles what it left open. Its "hard range" is the model's Applicability as the
    pre-call gate reads it, so the rows are exactly `outOfRangeInputs(slot, newModel)` and "Allowed range" is
    `enteredBound`: the intersection of the `tdb` and `tr` bounds under operative entry, one-sided where the bound
    is. One definition of out of range, the gate's. A quantity the gate does not bound (the entered `v` of a model
    that takes `vr`, a humidity entered as anything but `rh`) is not listed and surfaces after the switch as a
    violation row. The switch is rehearsed on a copy of the slot, in this order: convert the slot to separate entry
    when the new model has no temperature entry group (`tdb = tr = operative_tmp`, lossy and one-way like
    `setTemperatureMode`); seed every quantity the new model takes and the bag lacks from the new model's declared
    defaults, keeping what is there (§4.5's "superset bag" made explicit: today `setModel` touches no slot, and
    Adaptive's `t_running_mean` would throw); then ask the gate. Nothing out of range: the copy lands and the app
    navigates, with no dialog. "Yes": the same, with each listed value moved to its nearest bound. "No": the slot is
    untouched, entry mode included, and there is no navigation to undo, because the check runs in the model select's
    handler, before it. This is the one place the app adjusts a value, and only on the user's yes; Applicability
    stays a gate (CONTEXT.md, revised the same day). A model reached by URL (typed, the back button, a share link)
    has no "here" to stay at, so it gets the conversion and the seeding but no dialog and no adjustment: it loads,
    the gate flags the entries, and the result is empty (decision 33). Slot 0 only until Compare exists; the
    rehearsal is a function of one slot, which Compare calls for all three as §4.5 says, so this is staging and not
    a deviation. The temperature entry group stays derived from `inputs` (2026-09-08): a declared flag was
    considered and dropped, because the case for it, UTCI, is offered operative entry by the old tool as well.
    Sequencing: the dialog moves from Phase 5 item 2 to a prerequisite of Phase 4b, where two models first share the
    Standard page and a switch that breaks a bound becomes an everyday event. Its look is still Phase 5c's.

    **Revised 2026-09-22 (the feature as built, `.scratch/model-switch/`: 01 `9c67d63`, 02 `0a35e39`, 03 `6e6c36d`,
    04 `2ffddfe`).** Four points this decision did not cover or worded too narrowly.

    **Every in-app way of switching asks, not only the select.** "The check runs in the model select's handler" was
    written when the select was the only control that switched models; the Standard page also has a model link per
    model in its navigation column, and an un-intercepted link would have treated a person who should have been
    asked as if they had arrived from outside. A link stays a link — it keeps its `href`, so a new tab, a copied
    address and assistive technology are untouched — and an ordinary click on it requests the model exactly as the
    select does. A click the browser will act on itself (a modifier key, the middle button, the context menu's "open
    in new tab") is left alone and arrives as an **address arrival**, which by this decision never asks and never
    adjusts: there is no previous page to stay on. So the rule is "every in-app switch asks, every address arrival
    does not", and which control was used does not enter into it.

    **Every in-app switch leaves a history entry.** Following from the above, since both ways of switching now go
    through the same request: `routes/navigation.ts` splits its one navigator in two, `navigateTo` pushing and
    `redirectTo` replacing, with `redirectTo` used only by the unknown-address fallback — an address that named no
    model is not somewhere back should return to. Back therefore returns to the previous model however the person
    switched, and the dialog's "Yes" needs no memory of which control asked.

    **Where the rehearsal landed, and the one definition of out of range.** `core/modelSwitch.ts` — a new file in
    `core/` that ADR-0001 §5's tree does not list, recorded here as decision 6 recorded `core/applicability.ts` —
    holds `rehearseSwitch(slot, model)` and `adjustToBounds(inputs, rows)`, the only place in the app that moves a
    value the person entered. The gate reports rows rather than quantities: `outOfRangeRows(slot, model)` returns
    `{ quantity, value, bound }` and `outOfRangeInputs` is a map over it, so the input panel's red boxes and the
    dialog's table are one list read two ways and cannot disagree. The conversion rule moved out of
    `InputSlot.setTemperatureMode` into `core/libraryInputs.ts`'s `withTemperatureMode`, because `core/` may not
    import `state/` (§5) and both paths must apply one statement of it. The session holds the question as
    `pendingSwitch` and answers it with `acceptSwitch` / `declineSwitch`; a private landing puts the model and the
    slot down together and clears whatever was pending, so no question outlives the act that asked it.

    **The dialog is at `src/ui/inputs/`, not `ui/dialogs/`.** ADR-0001 §5's tree reserves `ui/dialogs/`, and this is
    the app's first dialog. It is placed with the inputs because that is what it is about and where it renders — it
    reads the pending switch's rows and the current unit system and belongs to the input column's exchange, not to
    the page. `ui/dialogs/` stays reserved for a dialog that is not part of a panel. Decided 2026-09-22 with the
    project lead rather than resolved by moving the file.

    **Amended 2026-09-28 (review after Phase 4b, Proposal 1; `S050`, `PT02`).** A humidity entry counts as held only
    when a declaration's default or the user wrote it. A slot opened on a model that takes no humidity holds none, and
    the switch seeds it from the new model's declared default. Before this every slot started at `rh` 50, a value no
    declaration wrote, and the seeding step above kept it as held, so a session opened on Adaptive (ASHRAE 55) handed
    that 50 to every later model; it went unseen only because every declared `rh` is 50. Decided in meaning, open in
    code: how the slot says it holds no humidity, and the one core builder for a starting slot that replaces the
    session's 50 and the test slot's 0, are the slot's shape, which is review item 2's
    (`.scratch/review-after-4b/deferred.md`).
    **Noted 2026-09-28 (decision 47).** What the amendment above left open is settled by decision 47: a slot's
    `humidity` is absent until written, and a starting slot is the empty slot put through the seeding above,
    `seedDeclaredDefaults` in `core/slot.ts`, which `rehearseSwitch` calls. The temperature entry mode's conversion,
    `withTemperatureMode`, which the revision above placed in `core/libraryInputs.ts`, is in `core/slot.ts`, beside
    `withHumidityMode`, the humidity entry mode's, which moved there out of `InputSlot.setHumidityMode`. The adjuster is
    `adjustToBounds(slot, rows)`.

    **Amended 2026-09-28 (review after Phase 4b, Proposal 30; `P030`).** A humidity entered as anything but `rh` is no
    longer, as such, a quantity the gate does not bound. A humidity entry in any mode but wet bulb is held to relative
    humidity's bound, converted into its mode at the slot's dry-bulb temperature (decision 46), so the dialog lists it
    with that converted range and "Yes" moves it to the converted end, in the same mode. The rehearsal takes the
    temperatures first: it checks the humidity entry at the temperature a "Yes" would leave and lists it with the
    range it has there, so a "Yes" leaves nothing out of range. The gate still leaves unbounded the entered `v` of a
    model that takes `vr`, a wet-bulb entry, the humidity entry of a model without the humidity entry group, and a
    humidity entry at a temperature where the converted bound comes out inverted.
    **Noted 2026-09-29 (review after Phase 4b, round 17; `S083`).** `outOfRangeInputs`, named twice above, is now
    `outOfRangeQuantities`, for the reason decision 23's note of the same day gives.
    **Noted 2026-09-30 (the third grilling of `.scratch/activity-adjusted-inputs/`).** "The entered `v` of a model
    that takes `vr`" no longer surfaces after the switch: from ticket 09 of that folder the gate holds it to `vr`'s
    bound converted at the slot's metabolic rate (decision 54, third revision), so the dialog lists it. What still
    surfaces after the switch is only PMV (ASHRAE 55)'s three air-speed limits at the operative temperature, which are
    not in its info.
    **Noted 2026-10-01 (decision 55).** "Yes" moves a listed value to the end of its bound as the row shows it, the
    number of two decimals nearest the end and inside the bound, not to the end itself: a converted end has more
    decimals than a row shows. *Withdrawn the same day by decision 56: a "Yes" moves the value to the end itself,
    and the gate, comparing at the shown precision, passes it.* Built as `56bfbe2` (`.scratch/one-precision/`
    ticket 03).
    **Noted 2026-10-01 (`.scratch/activity-adjusted-inputs/` ticket 05).** "Convert the slot to separate entry when
    the new model has no temperature entry group" holds, since decision 54, for every entry group held among a slot's
    values: a slot bound for a model without a group returns to that group's default mode, each group by its own
    conversion (`convertEntryModes`, `core/modelSwitch.ts:112-117`). Unlike the temperature one, the two
    activity-adjusted conversions invert: the air-speed one inverts `v_relative`, so the model is given the same
    relative air speed on the way back, and the clothing one inverts the rule of the model the slot leaves, which the
    new model, having no clothing group, does not have. So the rehearsal takes that model too:
    `rehearseSwitch(slot, from, model, atmosphericPressure)` (`:49`, `dcc2909`), where the revision of 2026-09-22
    above writes `rehearseSwitch(slot, model)`. Where they do not give the same value back, a relative air speed finer
    than 0.001 m/s and, under ASHRAE 55's rounding, a clothing insulation moved by up to 0.001 clo, is decision 54's
    note of the same day.
    And "the rehearsal takes the temperatures first" (the amendment of 2026-09-28) became a loop: the gate is asked
    again at the slot with the rows so far adjusted until a pass lists what the pass before did (`:52-58`,
    `60f088f`), since an entered air speed's bound reads the metabolic rate and ISO 7730's clothing bound reads both.
    **Amended 2026-10-06 (decision 63).** "A model reached by URL (typed, the back button, a share link) … gets the
    conversion and the seeding but no dialog and no adjustment" now holds of a typed address as it does of the back
    button: the tab keeps its session across a document load, so an address typed into a tab converts and seeds the
    session that tab holds, where it used to start a new one. A share link's text names the model its session was
    written under, and a path that names another model is this same arrival, not a broken link. An arrival still
    asks about no value and adjusts none. It asks one thing: a share link reaching a tab that kept a session asks
    before it replaces that session, the tab now having a "here" to stay at (decision 63, rules 3 and 8).
    **Noted 2026-10-27 (decision 84 rule 4).** The dialog lists every slot the session holds, compared or not, and its
    yes cuts them all. An arrival by address now cuts each entry to its bound and lists what it cut in this dialog,
    with one button.
    *Revised 2026-10-28 by decision 84's note of that day, rule 4: an arrival cuts and raises one toast; it lists nothing
    and opens no dialog.*
33. **The gate freezes the result, not the screen.** Amends ADR-0001 §4.5's "Outputs are derived entirely from
    Inputs + Chart" and the compute contract decision 29 left unchanged. While an entered value is outside
    Applicability the last valid result stays on screen, as before. What is kept is the last valid *inputs* of the
    current model, a snapshot of slot 0, and nothing else: the result, its violation rows and the chart are derived
    from that snapshot and the session's current unit system and chart settings. So a unit switch, a chart-type
    switch and an axis change all take effect while the gate is closed, and the numbers do not move. Before, the
    blocked pass returned before it read any of the three, which left °C axes under an IP panel and chart tabs that
    did nothing. The marker is drawn at the snapshot, the state the kept numbers describe; the out-of-range entry is
    shown by its own input. The snapshot belongs to the model that produced it: a model change drops it, so one
    model's numbers never appear under another's name, and a model reached with an entry out of range shows an empty
    result until it has a valid run of its own. Reachable from Phase 4b, since Phase 4's Heat Index has no standard
    and so no route. No `$effect` and no `untrack`: the snapshot is the derivation's own last value, as the kept
    outputs are today.
    **Amended 2026-09-28 (review after Phase 4b, Proposal 2; `S074`).** The axis picker describes the chart on screen:
    its choices and its selection are resolved from the same snapshot the chart was drawn from, not from the live
    slot. The picker read the live slot's entry mode, so with the gate closed after a switch to operative entry it
    offered operative temperature above a chart still drawn on dry-bulb. Since `9ccbd63` it reads `Outputs.drawnAxes`
    in `state/compute.svelte.ts`, resolved from the same last valid inputs as the chart. Which slot decides the axes
    once Compare has three is Compare's to settle.
    **Noted 2026-10-21 (decision 83 rule 2).** The note that says a result is kept stands in the applicability
    summary, under the Results heading, not under the table, and names each entry out of range with its bound. A
    kept result's violation rows stand in the summary's second level.
    **Withdrawn 2026-10-27 by decision 84 rule 9.** A committed value is always within its bounds, so no result is
    kept and no slot is not calculated.
34. **`run` stays a function and reads its values by `Quantity`.** Revises decision 3. `run` is
    `(values) => result`, where `values(...quantities)` returns one number per `Quantity` asked for, as a tuple of
    the same length, spread at the head of the library's positional call:
    `pmv_ppd_iso(...values(q.tdb, q.tr, q.vr, q.rh, q.met, q.clo), 0, ISO_EDITION, { … })`. The keyed
    `Record<string, number>` and `core/libraryInputs.ts`'s `keyedInputs` go: `init.tdb` was a wire string as a
    property name in every declaration, and nothing checked its spelling. Three requirements decided the shape. A
    model whose call is shaped differently changes no other file. The compiler and the editor see the library's
    signature: arity, argument types, the spelling of a kwarg (checked: one quantity short, or a misspelt kwarg,
    fails to compile). And the library's coming TypeScript port improves the declarations with no change here. Only
    a direct call meets all three. Rejected: the call as data, either `libraryCall(fn, [...])` typed by `Parameters`
    or `libraryCall(fn, { tdb: q.tdb, … })` with its names proven by a test, because core would interpret it, a new
    kind of argument (Phase 4b's option value inside kwargs) would change core, and the object form loses
    per-argument types; typed destructuring, `({ tdb, tr, … }) => fn(tdb, tr, …)`, the most readable and the best
    end state, because nothing automatic checks positions today; and deriving the call from `_INFO.inputs`, whose key
    order is not the call order (`PMV_PPD_ISO_INFO` lists `met, clo, rh`; the function takes `rh, met, clo`).
    Position is proven by a registry-wide test: the keys of the quantities `values` was asked for equal the leading
    parameter names of the library function, read off its source in the unminified `lib/esm`. Tests only: a
    production build renames them, which is also why `fn.name` cannot replace `name` (decision 30). The spread goes
    first by convention, which the test cannot see. The rounding switch is written by the declaration's author in
    the call, under whatever name the function gives it (`round_output` in kwargs, `round` in options, a positional
    boolean); decision 35 checks the outcome. Upstream gap: an object parameter,
    `pmv_ppd_iso({ tdb, tr, … }, options)`, the faithful translation of pythermalcomfort's keyword call, recorded for
    the TypeScript port. When it lands a declaration writes `tdb: …` by hand, the names become the compiler's to
    check, and the position test is deleted.
    **Revised 2026-09-23:** `run` takes a second reader, for the model's options (decision 36).
    **Revised 2026-09-25 (`.scratch/library-v2-migration/`, ticket 01):** the object parameter landed with the library's
    v1 models (through `ae656a7`). `run` is `(values, options) => result`, where `values` is an object typed off the
    quantity table, `{ readonly [K in keyof typeof quantities]: number }`, whose getters throw naming a quantity the
    slot does not hold. The declaration writes the library's params object, each quantity by name, then the app's fixed
    policy: `wme: 0`, `standard`, `limit_inputs: false`, `round_output: false`, and no `units` (the library's default is
    SI, decision 1). The names are the compiler's: a misspelt key is an excess property and a forgotten quantity a
    missing required one, each pinned by a `@ts-expect-error`. The position test and the source-parsing parameter-name
    reader are deleted, and with them the spread-first convention and the switch written under whatever name the
    function gives it (it is `round_output` in every declaration). What the compiler cannot see, two quantities in each
    other's place, is caught by a registry-wide test on decision 36's recording harness: every quantity key of the
    params object the library received carries the number the values object gave for that quantity. Proven red by
    swapping `tdb` and `tr` in the ISO declaration, which compiles.
    **Revised 2026-11-23 (decision 93, rule 3).** `wme: 0` leaves the fixed policy: the model files no longer pass it
    and the library's default applies.
35. **An unrounded `run` is pinned by its own test.** Amends decision 27, which retired decision 17's rounding rule
    on the strength of the drift test. Measured in ticket 06: with Heat Index at the library's default rounding the
    whole suite stays green, because the probes bisect on whatever `run` returns and land on the rounding step, where
    both sides agree. The drift test still proves the bands are the kernel's, and its comment is corrected to claim
    only that. That `run` returns the unrounded number (decision 18 as revised) is asserted directly, for every
    registered model, by a test that samples the chart's axis and fails when no output carries more decimals than a
    rounded one would; proven red with a fixture whose `run` rounds. It will fail the day `utci` is registered:
    `utci` rounds to one decimal with no switch. That is recorded as an upstream gap, to close before Phase 6.
    **Revised 2026-09-26 (`.scratch/library-v2-migration/`, ticket 05):** the upstream gap is closed: `utci` gained
    `round_output` with the library's one params object (`41f1348`), so the day it is registered its declaration
    writes `round_output: false` as every declaration does, and this test passes on it with no edit.
    **Amended 2026-09-27 (decision 38).** The test samples the table's first column rather than the chart's output.
36. **A model's options are declared objects, and `run` reads them through a second reader.** Revises decision 34
    and ADR-0001 §4.3's options sentence and §4.5's `InputSlot.options`. An option is `{ key, label, default }`
    (`OptionSpec`), declared in the model's own declaration file and referred to by identity, as a `Quantity` is:
    `key` is what the share link will carry, `label` what the panel shows, `default` what a slot starts from.
    `RegisteredModel.options` lists them, empty for a model with none, and every declaration says so. The slot holds
    `options: Map<OptionSpec, boolean>` beside `values`. `run` is `(values, options) => result`, where
    `options(spec)` answers the boolean the slot holds and throws for one it does not, as `values` does, so the
    declaration writes it into the library's own kwargs: `{ airspeed_control: options(airSpeedControl), … }`. The
    compiler checks the kwarg where the library types it: `pmv_ppd`'s `Pmv_ppdKwargs` types `airspeed_control` as a
    boolean, pinned by a `@ts-expect-error` in the run tests. Checked 2026-09-23: `pmv_ppd_ashrae`'s published
    declaration types its positional parameters `any` and its kwargs `{}`, so that check does not yet hold for the
    function PMV (ASHRAE 55) will call. The option's `key` and the kwarg it feeds are spelled separately, so a
    registry-wide test runs each option on and off with the library's functions wrapped to record their arguments,
    and fails unless the one kwarg that changed is the option's `key`. The `key` is therefore a boundary string of
    ADR-0001 §4.0 rule 2's kind, the library's name for the switch and the share link's, written in the declaration
    beside the option rather than in a table; nothing in the app looks an option up by it. Booleans only: a kind field waits for a second kind of option. Across a
    switch the map is a superset bag like `values`: the rehearsal seeds every option the new model declares and the
    map lacks at its default, keeps everything else and removes nothing. An option has no range, so the gate never
    reads one and the switch dialog never lists one. On screen, one checkbox per declared option under the quantity
    rows, labelled from `label`, always shown and always live, since whether it applies at the entered values is
    the library's to say. Rejected: a string-keyed record, `Record<string, OptionValue>`, as the old draft had it,
    because the key would be a string the declaration, the panel and `run` each spell, with nothing checking they
    agree, where an object is spelt once and passed around; and an option as a new `Quantity` kind, because
    everything that reads a `Quantity` (the axis picker, the gate, the dialog's rows, the display-unit table, the
    quantity table's drift test against `_INFO`) would have to learn to skip it, and it is not in any `_INFO`.
    **Revised 2026-09-25 (decision 34's note of the same date):** an option is written inline under its library
    key, `airspeed_control: options(airSpeedControl)`, never through a spread: a spread into an object literal is
    exempt from the excess-property check, so a misspelt optional key inside one compiles silently (compiler probe,
    2026-09-25). The `@ts-expect-error` now pins `pmv_ppd_ashrae`'s `PmvPpdAshraeParams`, which types
    `airspeed_control` as a boolean, so the 2026-09-23 note that its declaration types its kwargs `{}` is retired.
    `pmv_ppd` is off the library's public surface; the fixtures that called it call `pmv_ppd_ashrae` with
    `suppress_warnings: true`.
    **Revised 2026-10-12 (the shell's second grilling), ahead of the code:** an option stands where its declaration
    lists it, not under the rows. `inputs` is the panel's list in panel order, each element a quantity with its
    default, `{ quantity, value }`, or an option, `{ option }`; `RegisteredModel.options` goes, and
    `modelDeclaration.ts` exports the two readers, `inputsOf(model)` and `optionsOf(model)`, which every reader of
    either list calls. The panel draws an option's checkbox at its place among the rows, and the entry-group
    replacement of `enteredQuantities` passes an option element through unchanged, so PMV (ASHRAE 55) lists
    `airSpeedControl` after `v` and its checkbox follows the air speed row in either air-speed mode. Rejected: an
    `after: Quantity` field on `OptionSpec`, because order by reference needs a rule for the row that is absent under
    another entry mode, where one ordered list needs none; a reference is the form for items contributed from
    outside the list's owner, and here one file owns both.
    **Noted 2026-10-12 (`.scratch/shell/` ticket 11).** Built as `e7e55cb` (`.scratch/shell/` ticket 12). Read against
    the code at `b365056`, these sentences say more or other than it. The element types are `DeclaredQuantity` and
    `DeclaredOption`, `inputs` a `readonly DeclaredInput[]` of the two (`src/core/modelDeclaration.ts:285`).
    `inputsOf(model)` answers the quantities alone (`:372`), while `model.inputs` is the mixed list, so the reader
    names half of what its name says; `quantitiesOf` would read truer and needs this decision revised first, for the
    user to rule on. "The entry-group replacement of `enteredQuantities`" is now the private `enteredRows`
    (`src/core/slot.ts:358`), which passes an option through; the panel reads `panelRows` (`:396`), and
    `enteredQuantities` and `panelQuantities` answer the quantities among those rows. The input summary still lists
    the options after the quantities, so the Image is unchanged, and the share link still writes an option under its
    model's name. Under `src/state/` only five tests changed, reading the option through `optionsOf`.
    **Revised 2026-10-15 by decision 76.** An option's control is a switch, not a checkbox, tucked under the row it
    qualifies at the field gap; under Compare one per slot column with "On" or "Off" beside it.
37. **The dynamic chart is declared in one of two shapes: scanned, or drawn from polygons on locked axes.** Amends
    ADR-0001 §4.4's `chartType.dynamic` row and decision 27. The dynamic member of `ChartDeclaration` splits in two
    under the same `chartType.dynamic`: a scanned chart declares `axes`, `output` and `bands`, as decision 27 has it; a
    polygons chart declares `axes` and `zones` and nothing else, and `isPolygonsChart` tells the two apart. Each member
    marks the other's fields `never`: the shared `type` discriminates nothing, and an object literal checked against a
    union has only the keys no member knows reported as excess, so without it a polygons chart with an invented
    `output` compiles. A `@ts-expect-error` proof in the declaration tests refuses a scanned chart without `bands` and a
    polygons chart with an `output` or `bands`. A polygons chart locks its axes: the picker offers no quantity for it,
    so the chart controls show none; `ChartState.setAxes` does nothing; and the spec builder draws on the declared
    axes without mapping them to the entry mode, so an operative-temperature axis stays operative under separate
    entry. There the slot is marked at `operativeTemperatureOf(slot)` in `core/libraryInputs.ts`, beside the
    relative-humidity resolution: the entry itself under operative entry, else the plain mean `(tdb + tr) / 2`, and
    `enteredValue` answers `operative_tmp` through it in every mode, as it answers `rh`. It reads a slot, so it is an
    entry-group convention under decision 21's rule 4, like `tdb = tr = operative_tmp`, not a temporary-library
    calculation. The mean is the deployed
    tool's reading and not the library's `t_o`, which weighs the air temperature by air speed (√(10v) under ISO 7726;
    0.5, 0.6 or 0.7 under ASHRAE 55, so the two agree only below 0.2 m/s); the difference is noted at the definition.
    Against decision 27: `output` and `bands` belong to a scanned chart only, so a model whose chart is polygons no
    longer names an output and a classifier the chart never reads. The registry-wide drift and unrounded tests read a
    scanned chart and throw on a polygons one until they are restated for it (Phase 4b ticket 06). Rejected: keeping `zones` optional beside a scan, as Phase 3 left it, because the
    compiler could then refuse neither a polygons chart's invented output nor a scanned chart's forgotten bands.
    **Amended 2026-09-27 (decision 38).** Both tests are restated for a polygons chart: the drift test skips it, and
    the unrounded test reads the table's first column.
    **Amended 2026-09-28 (Phase 4b ticket 12).** Under separate entry the slot is marked at the library's
    `t_o(tdb, tr, v, model.standard)`, not the plain mean: `operativeTemperatureOf` takes the model, and
    `withTemperatureMode` converts through it, so the marker and the switch into operative entry cannot differ
    (decision 39). The marker now sits off the deployed chart's whenever `tdb ≠ tr`, except under ASHRAE 55 below
    0.2 m/s and under ISO 7726 at exactly 0.1 m/s. The app follows the library; what the library has, the app does
    not write again.
    **Noted 2026-09-28 (review after Phase 4b, Proposal 23; `S031`, `PT01`).** Decision 31's one-hue rule covers a
    polygons chart's zones: they are Comfort zones on the Standard page, nested largest first, and are painted as the
    psychrometric chart paints its own, in one hue whose opacity rises inwards, outlined in the same zone line. Adaptive
    (ASHRAE 55)'s 80 % and 90 % acceptability regions were painted in the first two hues of the thermal-sensation
    palette, as if they were two bands. Since `930ca55` they take the one zone hue, `chartInk.zoneFill`, outlined in
    `chartInk.zoneLine`, as the psychrometric chart's zones do (`core/charts/dynamicChart.ts`).
    **Noted 2026-09-28 (review after Phase 4b, ticket 32; `P008`).** A polygons chart answers hover through a hover grid
    its spec builder lays over the locked axes: each GRID×GRID cell reads both axis values and the innermost Comfort zone
    containing it, because Plotly's fill hover reports no pointer position; the zones' own hover is off. Hover text on
    the dynamic chart is written by the spec builder as "Label: value unit" lines (axes, output, band).
    **Noted 2026-09-28 (decision 47).** `operativeTemperatureOf` and the relative-humidity resolution beside it,
    `relativeHumidityOf`, moved with the slot's other readers from `core/libraryInputs.ts` into `core/slot.ts`.
    **Noted 2026-09-29 (review after Phase 4b, round 17; `S079`, `S106`).** `ChartDeclaration`, named above, is now
    `DeclaredChart`, and its members `PsychrometricDeclaration`, `DynamicDeclaration`, `ScannedDeclaration` and
    `PolygonsDeclaration` are `DeclaredPsychrometricChart`, `DeclaredDynamicChart`, `DeclaredScannedChart` and
    `DeclaredPolygonsChart`. A Declaration is the one file that binds a model, so a chart it lists is called a chart,
    as `psychrometricChartOf`, `dynamicChartOf` and `isPolygonsChart` already called it. "Declared" keeps it apart
    from the drawn chart, which is a `ChartSpec`.
    **Noted 2026-10-01 (decisions 58 and 59).** On the Explore page a polygons chart draws its zones as it does on
    Standard and has no Band list and no Bands panel.
    **Amended 2026-10-02 (decision 61).** A scanned chart declares `axes` alone; `output` and `bands` are the model's
    `scan`, `bands` named `classifier` there. The polygons chart's `zones` is named `comfortZones`, since its polygons
    are Comfort zones; the two shapes are still told apart by it, and the `never` marks stay.
    **Amended 2026-10-02 (decision 62).** The polygons chart leaves `chartType.dynamic`: it is `chartType.adaptive`,
    declared with `axes` and `limits`, each Comfort zone's two limit lines, and `dynamic` has one shape again.
    `isPolygonsChart`, `DeclaredPolygonsChart` and the axes lock go; the `never` marks stay, three types being three
    object identities. What this decision says of the locked axes and the marker holds for the adaptive chart.
    **Noted 2026-10-06 (`.scratch/three-chart-types/` ticket 06).** Built as `fd36196` and `ede7891`. "Locked" names
    no state any longer: the adaptive chart is drawn on the axes it declares (`core/charts/adaptiveChart.ts:36`), the
    state hands it none (`state/compute.svelte.ts:409`), the axis picker is offered for the dynamic chart alone
    (`drawnAxesOf`, `:419`), and `ChartState.axes` is `null` for a model that declares no dynamic chart, which
    `setAxes` leaves alone (`state/session.svelte.ts:142, 161`). The comments in `core/slot.ts` and
    `models/adaptiveAshrae.ts` say "in every entry mode" where they said "locked".
38. **What the table shows first is what must come back unrounded; the registry-wide tests hold for a polygons chart
    and prove silence.** Amends decision 35, and restates the two tests decision 37 left throwing on a polygons chart.
    The unrounded test samples the table's first column, which every model declares (ADR-0001 §4.3), along the
    dynamic chart's x axis in either shape, rather than a scanned chart's `output`, which a polygons chart does not
    name. A tighter statement of decision 35, not a looser one: what the table shows must be unrounded, and for both
    models registered today the first column is the number their chart scans (`pmv`, `hi`). A first column that is
    not a finite number throws naming it, since a category or a yes-or-no answer has no decimals to check. The ISO
    rounding fixture still fails it; a fixture whose chart is polygons passes it. The drift test (decision 27) skips a
    dynamic chart with no `bands`, proven on a polygons fixture whose `run` throws if called. A third test draws every
    registered model's dynamic chart at `GRID` and its psychrometric chart where it declares one, at the model's
    defaults, with `console.warn`, `console.log` and `console.error` spied, and fails on any write: the deployed front
    end logs nothing, and one line a kernel writes per call is thousands per chart. Proven red by making the ISO
    declaration log above 39 °C (234 writes), and pinned by a fixture whose `run` logs once. Each test loops over the
    registry inside one `it`, so a model's arrival changes no test count.
    **Noted 2026-09-27 (Phase 4b close-out).** "both models registered today" describes the registry the day this
    was written. Four are registered now: PMV (ASHRAE 55)'s first column is `pmv`, the number its chart scans, and
    Adaptive (ASHRAE 55)'s is `tmp_cmf`, which its polygons chart does not scan, the case this decision restated the
    test for. Both arrived with the test unchanged (`58ba1bb`, `c1ef5e1`).
    **Noted 2026-10-06 (decision 62; `.scratch/three-chart-types/` ticket 06).** Built as `fd36196`. "The dynamic
    chart's x axis in either shape" is the x axis of the model's dynamic chart, else of its adaptive chart
    (`chartAxesOf`, `core/modelDeclarationRun.test.ts:58`); a model whose only chart is psychrometric has neither and
    is skipped (`:249`), and none is registered. "Draws every registered model's dynamic chart … and its
    psychrometric chart where it declares one" draws every chart a model declares, the adaptive one included
    (`core/charts/consoleSilence.test.ts:37-46`). The drift test skips a model that scans nothing or declares no
    dynamic chart (`core/modelDeclarationRun.test.ts:130`).
39. **The switch into operative entry weighs by the model's own standard.** `withTemperatureMode` converts separate →
    operative with the library's `t_o(tdb, tr, v, model.standard)`; a model that declares no standard passes none, and
    the library's default decides. The app follows the library, and the library follows pythermalcomfort, whose models
    pass their own standard to `operative_tmp`. Before this no standard was passed, so every page converted by ISO 7726,
    which was right only while PMV (ISO 7730) was the one model with a temperature entry group. On Adaptive (ASHRAE 55)
    the click now leaves the run's answers where they were. The deployed tool converts nothing: its checkbox relabels
    the air-temperature box and copies it into mean radiant, so the comments' "as in the old tool" was wrong. Unchanged:
    the library's air-speed rule without occupant control reads `t_o` at its ISO default, as upstream does.
    **Noted 2026-09-28 (Phase 4b ticket 12).** Decision 37's marker is no longer the plain mean: the conversion is
    `operativeTemperatureOf`'s answer, the one `t_o` call in the app, and the marker is read through the same function,
    so the click no longer moves it.
    **Noted 2026-10-01 (decision 55).** The operative temperature the switch stores is `t_o`'s answer at the two
    decimals the row shows, so the click may move the marker and the run's answers by what those decimals leave out.
    *Withdrawn the same day by decision 56: the switch stores `t_o`'s answer at full precision.* Holds at
    `c59b51b` (`.scratch/one-precision/` ticket 01): decision 55's rounding never reached a write, and the unit
    system `2e45c2b` laid on every writer for it is reverted.
40. **A declaration file never imports another declaration file.** Taken 2026-09-28 in the review after Phase 4b
    (Proposal 3, `ST03`). Two models on the same inputs each write their own `inputs`, `table`, axis ranges and
    params mapping, and that copy is the accepted price of the one rule: a model is added, changed or removed in its
    own declaration file and one registry line, which an import between two declarations would break by making one
    model's file a dependency of another's. PMV (ASHRAE 55) and PMV (ISO 7730) are the case today: `pmvPpdAshrae.ts`
    writes the same inputs, table, dynamic axes and output as `pmvPpdIso.ts`, and the same six quantities at the head
    of its params object. Lint has enforced it on `src/models/` since `f85a69a`, with the registry file,
    `src/models/index.ts`, which imports every declaration by design, outside the rule. Before that it held by
    inspection, as no declaration imported another.
41. **A function starts with a verb, or is an accessor named `…For`, `…Of` or `with…`.** Amends ADR-0001 §6's
    "functions start with a verb", which its own examples break (`pathSegmentFor`, `displayUnitFor`, `axisRangeFor`)
    and which 35 of the 52 functions in `core/` outside `charts/` broke when the review counted. Taken 2026-09-28 in
    the review after Phase 4b (Proposal 17; `S107`, `ST02`). An accessor names what it returns and what it is read
    from: `displayUnitFor(quantity, system)` is the display unit for a quantity, `dynamicChartOf(model)` the dynamic
    chart of a model, `withTemperatureMode(slot, mode, model)` the slot's inputs in another mode. A function that acts
    or answers a question starts with a verb, as before (`rehearseSwitch`, `formatNumber`, `isPolygonsChart`).
    `axisRangeFor` and `hasHumidityGroup`, which decision 11 kept, fit the rule as they are. An accessor's name must not read like the
    language's own: the input panel's `valueOf` did, and was renamed `shownValueFor` with `d03781e`.
    **Amended 2026-09-28 (review after Phase 4b, Proposal 36; `BS09`).** The spelling above is widened to the names
    the code has. A function that acts or answers a question starts with a verb, as before. A function that only
    returns a value is named for what it returns, a noun phrase (`enteredQuantities`, `violationRows`), with a
    preposition where the name must say what the value is read from or made of: `…For`, `…Of` and `with…` as before,
    and any other (`modelBySegment`, `labelWithUnit`, `pathTo`). A conversion is named `to…`, and a callback is named
    `on…` after its event. Counted at the branch review (`.scratch/review-after-4b/branch-review.md`, `BS09`), of the
    118 distinct `function` declarations in production code, with tests, test helpers, generated primitives and the
    temporary library left out, 26 were spelled `…For`, `…Of` or `with…`, 38 started with a verb, five were `to…`
    conversions, one was an `on…` handler, and 48 were a noun phrase or used another preposition. No function is
    renamed. This reverses the answer given in the review's ticket 14 (`.scratch/review-after-4b/issues/14`), "no ADR
    edit", which was given before the count.
42. **Copy inside a generated primitive is the one exception to the one-dictionary rule.** Amends ADR-0001 §2's "UI
    copy centralised in one dictionary module". Taken 2026-09-28 in the review after Phase 4b (Proposal 22, `S091`).
    The shadcn-svelte CLI writes its components' own copy into `ui/primitives/`, which is never hand-edited (ADR-0001
    §2), so that copy stays where the CLI put it. The case today is the dialog's close button, whose screen-reader label
    is `Close` in `dialog-content.svelte`; `ModelSwitchDialog` keeps the button, which story 12 of
    `.scratch/model-switch/spec.md` gives its meaning, "No, stay here". Every string the app writes itself, a
    primitive's props and children included, is still in `text/copy.ts`.
43. **The address reaches the session through the router's after-load hook, never an effect.** Taken 2026-09-28 in
    the review after Phase 4b (Proposal 26; `S044`, `P013`). The Standard page followed the address in an `$effect`
    that called `session.setModel`, which assigns state, the one thing ADR-0001 §6 says an effect never does. Lint
    did not see it, for two reasons: the effect-purity rule covered only `state/`, and it is syntactic, so it sees an
    assignment written inside an effect but not one made through a call, as `setModel` made it.
    `routes/navigation.ts` now gives its routes an `afterLoad` hook, which sv-router runs after every arrival: a
    typed address, back and forward, a link the router follows, and the app's own `navigateTo`. The hook hands the model the address names to each listener
    registered with `followAddress(onModel)`, which returns the way to stop listening. The Standard page registers
    `(model) => session.setModel(model)` in its script and stops in `onDestroy`, so the page has no effect and
    `navigation.ts` imports nothing from `state/`. The address the page opens on is not handed over, because the
    router runs the hook before the page mounts; the page reads it with `modelFromRoute()` when it builds its session,
    as before. An address that names no model is corrected in the same hook with `redirectTo`, which replaces the
    entry as decision 32 says; a `beforeLoad` redirect was not used, because the route's params are not yet set when
    `beforeLoad` runs. The routes also name `/hooks`, on the same page as `*`, only to work around an sv-router
    matcher bug (0.18.1 and 0.19.0): `match-route.js` treats the `hooks` key as a path, so without that entry a typed
    `/hooks` throws and leaves the page blank; with it, `/hooks` is corrected like any address that names no model.
    Decision 32's rule is unchanged: the session hears the address only through `setModel`, the
    address's path, which never asks, and an in-app switch still requests first and navigates after, so the hook
    finds that model already current. The effect-purity lint rule now covers pages, `src/routes/**/*.svelte`, as
    well as `state/`; `ui/` stays outside it, since an effect there may write to what it synchronises, a DOM node for
    one, and the rule's selector matches any assignment written inside an effect. The example it gave went with
    `ac93984`. It is still syntactic: in a page it now catches an assignment written inside an effect, and still not
    one made through a call, so the old effect would pass it. A call that assigns stays with the review, under the
    code-quality checklist's question whether every `$effect` synchronises something external.
44. **The zone legend's `|PMV|` is the one quantity symbol the app writes.** Amends ADR-0001 §6's "the app never
    writes one" for the zone legend alone. Taken 2026-09-28 in the review after Phase 4b (Proposal 25; `S062`,
    `P015`). A Comfort zone's legend is its label and the limit it is drawn at, "Category A (|PMV| < 0.2)". The name
    `Quantity.label` gives `pmv` is "Predicted Mean Vote", not a symbol, and the library publishes no symbol to read,
    so `zoneLegend` in `text/copy.ts` writes `|PMV|` itself. The exception is that one string: every other quantity
    name the app shows, in a legend, an axis, the table or a warning, still comes from `Quantity.label`. The limit in
    it is written by `formatNumber`, as every number on screen is. A symbol on the library's variable info is
    requested in `.scratch/library-boundary/spec.md`; when the library ships one, the legend reads it and this
    exception ends.
45. **Humidity ratio is shown in g/kg in SI and in lb/klb in IP.** Adds the humidity-ratio row that ADR-0001 §4.2's
    list of display units lacks. Taken 2026-09-28 in the review after Phase 4b (Proposal 24; `P001`, `P009`). The
    value is still stored as the library's kg/kg at full precision (ADR-0001 §4.6); only its display unit converts, by
    a factor of 1000 in both systems, with a step of 1, the deployed tool's input step of 0.001 kg/kg. Shown in kg/kg,
    the one formatter's two decimals read 0.01 for 30, 50 and 70 % relative humidity at 25 °C, so the humidity-ratio
    entry mode could not show the value the user entered. The IP unit is the deployed tool's: its psychrometric chart
    plots 1000 times the ratio and labels it "g / kg" in SI and "lb / klb" in IP, on the axis and in the readout box
    (`../comfort_tool/static/js/psychchart.js:53`, `:490-491`, `:505-506`, `:731-737`). Its input box shows kg/kg
    and klb/klb (`static/js/global.js:818-834`), which this decision does not follow: klb/klb is the same number as
    kg/kg, the unit this decision replaces. The psychrometric chart's humidity axis takes the same unit, 0 to 30 in
    either system, and drops its `.3f` tick format, which printed three decimals where §4.6 allows two; with it goes
    `AxisSpec.tickFormat`, which no other axis set.
    **Amended 2026-09-29 (Phase 4c grilling; decision 49).** "0 to 30 in either system" holds at 101 325 Pa. The
    range a declaration writes for humidity ratio is the range at that pressure, and the psychrometric chart draws
    its upper end multiplied by 101 325 / `p_atm`: 101.3 g/kg at 30 000 Pa and 27.6 at 110 000. At 30 000 Pa the
    humidity ratio of 25 °C and 50 % is 34.7 g/kg (`psy_ta_rh(25, 50, 30000).hr`), above a fixed axis, so a pressure
    inside its bound would draw a chart without its marker. The declarations do not change and say nothing of the
    pressure. Rejected: a fixed axis, for that reason; a lower bound of 60 000 Pa, which would narrow a quantity's
    bound to suit one chart.
    **Noted 2026-10-01 (decision 55).** "Stored … at full precision" no longer holds: the stored humidity ratio is
    the kg/kg of the two decimals of g/kg (or lb/klb) the row shows. *Withdrawn the same day by decision 56: "stored
    … at full precision" holds again.* Holds at `c59b51b` (`.scratch/one-precision/` ticket 01), as decision 39's
    note says; and the gate judges a humidity ratio at two decimals of g/kg, this decision's display unit
    (`36573db`; named `gateUnitFor` in `e45c686`).
46. **Relative humidity is bounded 0 to 100 by its quantity kind, and the bound gates the humidity entry.** Closes the
    question the rewrite plan left open at Phase 2b ("`rh` has no applicability row, so 0..100 is not enforced"), and
    amends decision 32. Taken 2026-09-28 in the review after Phase 4b (Proposal 30; `P030`). The library publishes no
    applicability on `rh` for any registered model, so a PMV was shown for 150 % and for −20 % with no warning, and a
    humidity ratio of 0.05 kg/kg at 25 °C resolved to 238 %. 0 to 100 is the definition of the percentage kind, not
    one model's applicability, so the app holds it once, by kind: `kindBounds` in `core/quantities.ts`, beside
    `QuantityKind`, with `percentage` its only entry. It is not a field on `Quantity`, and not in `core/units.ts`,
    which holds display units. The pre-call gate reads it in `core/applicability.ts`: `enteredBound` intersects a
    kind's bound with the model's own row, and only for a quantity the model takes, so a model without the humidity
    entry group (Adaptive (ASHRAE 55)) is not bounded by a humidity it ignores, and a library row on `rh` would narrow
    the bound, never widen it. The humidity entry is held to that bound in the mode it is entered in: each end is
    converted into the mode by the mode's own `fromRelativeHumidity` at the slot's dry-bulb temperature (the operative
    temperature under operative entry, as the entry itself resolves), and an end that comes out non-finite is dropped.
    At 25 °C that is a humidity ratio of 0 to 20.08 g/kg, a dew point of at most 24.8 °C and a vapour pressure of 0 to
    3.17 kPa. The range shown under the box therefore moves with the temperature, and `enteredBound` takes the slot,
    not only its temperature mode. The box, the gate and the switch dialog read that one bound, and the dialog's "Yes"
    moves the entry to its converted end, in the mode it was entered in.

    Three limits. The switch rehearsal takes the temperatures first (decision 32 as amended): it checks the humidity
    entry against the bound at the temperature a "Yes" would leave and lists it with that range, so after a "Yes" the
    gate is open. Where the library's conversion stops rising with relative humidity the converted ends come out
    inverted, and the entry has no bound at that temperature: the humidity ratio of saturated air turns negative from
    100 °C, which Heat Index accepts. A wet-bulb entry is not bounded: `rh_from_wet_bulb` clamps to 0 to 100, so the
    entry cannot resolve outside the range, while the library's `t_wb` at 0 % is approximate (1.9 °C at 10 °C, which
    reads back as 16 %), so a converted bound would stop valid entries.

    The dew point's bound carries two library artefacts, both accepted as the library's answer. `rh_from_dew_point` is
    not clamped, and at 25 °C it reads a 25 °C dew point as 100.95 %, so a dew point equal to the air temperature is
    out of range. And the maximum is `psy_ta_rh`'s dew point of saturated air, which the library rounds to 0.1 °C, so
    an entry at that maximum can resolve slightly above 100 %, up to about 100.3 % between 10 and 40 °C. Two requests
    are recorded in `.scratch/library-boundary/spec.md`: an applicability on `rh`, and `rh_from_dew_point` at
    saturation.
    **Noted 2026-09-30 (the third grilling of `.scratch/activity-adjusted-inputs/`).** `kindBounds` has three entries
    now, not one: `percentage`, `atmosphericPressure` (decision 49) and `airSpeed` (decision 54 as revised). And the
    rule this decision states for the humidity entry, the model's bound converted into the entered quantity at the
    slot's own values, is the rule of the two activity-adjusted entry groups too (decision 54, third revision): an
    entered air speed is held to `vr`'s bound and an entered clothing insulation to the dynamic `clo`'s, each
    converted by the correction's inverse.
    **Noted 2026-10-01 (decision 55).** The converted end a "Yes" moves the entry to is taken as the row shows it,
    inside the bound (decision 32's note), and the range beside the row is written the same way. The library's
    `psy_ta_rh` gives the dew point to 0.1 °C, so the dew-point bound at saturation reads back as 99.7 to 100.3 %;
    accepted. *The first sentence is withdrawn the same day by decision 56: a "Yes" moves the entry to the end
    itself, and the range is the end formatted as any number is. The dew-point sentence stands; it is the library's.*
    Built as `56bfbe2` (the "Yes") and `36573db` (the range; `.scratch/one-precision/` tickets 03 and 02); from
    `2e78fa0` (ticket 05) a range end steps one shown digit inward where typing it back would be stopped (decision
    56, rule 3 as revised).
    **Noted 2026-12-14 (the review of 2026-12-14, findings 2 and 5; closes open point B32).** Dew-point entry has a
    lower end of −100 °C. This decision dropped that end because air at 0 % has no dew point
    (`psy_ta_rh(tdb, 0).dew_point_tmp` is NaN), and two faults followed. A relative humidity of 0 % switched to
    dew-point entry stored the NaN, so every model was handed `rh = NaN` and threw, against decision 90 rule 7 (open
    point B32). And a typed dew point had no lower end, while `rh_from_dew_point` reads 0 % only down to about −243 °C
    and Infinity or a huge number below it (4.4e41 % at −300 °C), so PMV (ISO 7730) showed a PMV of 3.4e39. Federico
    proposed it on 2026-12-14 and Yehui agreed on 2026-12-15: dew-point entry accepts −100 °C and above; 0 % switched
    to dew-point entry shows −100 °C, which at 25 °C reads back as 0.00009 % and so shows as 0 %; a lower entry is cut
    to −100 °C, as any value past its bound is; and the line under the box shows both ends ("-100 – 25 °C", "-148 – 77
    °F"). The end is the app's own, as the atmospheric pressure's bound is (decision 49), and it is the dew-point
    entry mode's, not the temperature kind's, so no other temperature has it: `DEW_POINT_LOWER_END` in
    `core/entryModes.ts`, written once. Decision 94's note of 2026-11-27 says that "the app writes no input ranges of
    its own (D35, D26)"; for the dew-point entry this later note overrides it. The mode's own `fromRelativeHumidity`
    answers it where the library has no finite dew point, so the rule above stands as written: relative humidity's 0
    converted into the mode is −100 °C, and `core/applicability.ts` gains no check on the mode's identity. Every
    mode's `fromRelativeHumidity` now answers a finite number for a relative humidity from 0 to 100, and a switch
    between any two entry modes leaves a finite entry within its bound under every model with humidity
    (`core/entryModes.test.ts`, `state/sessionHumidityMode.svelte.test.ts`). A finite dew point below the end, a
    humidity too small to show, is cut at the entry-mode switch as any converted entry past its bound is (decision
    84). A share link holding a dew point below the end is refused, and a kept session holding one is cut on arrival
    with the toast (decision 88, rule 5). Two consequences stay open. At a dry-bulb temperature of about −30 °C and
    below, −100 °C reads back as 0.01 % or more (0.04 % at UTCI's −50 °C), so a 0 % switched to dew-point entry and
    back returns as that. And below a dry-bulb temperature of −100 °C, which only a model with no dry-bulb row
    accepts, the converted ends come out inverted and the entry has no bound, as the second paragraph says of the
    humidity ratio. The wet bulb of 0 % stays approximate (`.scratch/open-points.md` B28).
47. **The slot has its own module in core, may hold no humidity, and is written only through core.** Settles the shape
    that decision 32's amendment of 2026-09-28 left open (`S050`, `PT02`, `ST05`, `S014`, `S053`).
    `core/slot.ts` holds `Slot`, renamed from `SlotInputs`, with every function that reads or writes what the person
    entered; `core/libraryInputs.ts` keeps what turns a slot into the library's params. `InputSlot` keeps its name and
    declares `implements Slot`. A field that holds a slot is named `slot`, so `inputs` never names a slot.
    `humidity` is absent until a declaration's default or the person writes it. A read that has to compute from it
    throws and names it, as `requireValue` does; a read that only asks answers that there is none.
    A starting slot is the empty slot put through the switch's own seeding, so starting and switching are one rule. The
    session's `rh` 50 and the test slot's 0 are gone.
    Every write is a core function from a slot to a slot, and `InputSlot` lands the answer: entering a value, setting an
    option, and changing either entry mode. Its two maps are read-only outside the class. Entering any humidity mode's
    quantity sets the humidity entry in that mode, of which the two earlier branches were cases.
    Built in `.scratch/slot-shape/`: 01 `5ddf4b3` (the module), 02 `0eecf04` (the names), 03 `855e174` (any humidity
    mode's quantity), 04 `c824ce1` (no humidity, and starting as seeding), 05 `ea10260` (the humidity entry mode
    converts in core) and 06 `12c7a1f` (the write path).
    Rejected: a humidity entry that keeps a mode and no value, because no mode can be chosen while the humidity row is
    not shown; a flag beside a placeholder number, because the number no one wrote is what `S050` removes.
    **Noted 2026-09-29 (`.scratch/slot-shape/` ticket 08).** The two entries are read-only outside the class too, as
    the two maps are: `InputSlot` holds `humidity` and `temperature` in private fields behind getters. `replaceWith`
    stays public, because the session lands a rehearsed switch through it and what it lands is a whole slot core
    returned. "Every function that reads or writes what the person entered" above says more than the code does:
    `core/slot.ts` holds every change to a slot and the reads that more than one module shares. The pre-call gate,
    `outOfRangeRows` in `core/applicability.ts`, reads a slot's values and its humidity entry itself, to list what was
    entered. ADR-0001's two markers for this decision already name the changes so, as "the changes a person makes to a
    slot".
48. **Whether a model takes the relative air speed is read from its model info.** Revises decision 3:
    `relativeAirSpeed` leaves the declaration (`ST08`, `S018`). `takesRelativeAirSpeed(model)` in
    `core/modelDeclaration.ts` answers whether the model info's inputs name `vr`, reconciled through `quantityFor`,
    and is the one reader. Checked 2026-09-28 on the library's build output: the four declared values matched. A
    registry-wide test fails for a model whose info names `vr` and whose declaration lacks `v` or `met`, which
    `v_relative` needs.
    Rejected: an optional field that overrides the derivation, because one fact would have two sources. A model that
    takes `vr` and must not derive it from `v` brings the field back, with that model as the case.
    **Revised 2026-09-30 (decision 54):** the derivation applies under the air-speed entry group's first entry mode;
    under the second the person enters `vr` and nothing is derived. What the reader answers, whether the model has
    the group, is unchanged.
    **Noted 2026-10-01 (`.scratch/activity-adjusted-inputs/` ticket 05).** The revision holds as built (`4610891`):
    `relativeAirSpeedOf` (`core/slot.ts:250-255`) derives under the first mode and hands the entered `vr` over under
    the second, and `takesRelativeAirSpeed` is the air-speed group's `appliesTo` (`:143`) and the condition the control
    is shown on (`ui/inputs/EntryModeControls.svelte:28`). The registry-wide test of `v` and `met` stands
    (`core/modelDeclaration.test.ts:154`); `met` is also what the switch back to air speed entry inverts at.
    **Noted 2026-11-27 with the user (`.scratch/explore-outputs-follow-up/` ticket 06; open-points D37).** The
    rejected option's field is not brought back. Its case came with the sports heat stress risk, which takes `vr` and
    no `met`, so `v_relative` cannot derive its `vr`; the case is read off the Model info instead (`9ea94e6e`).
    `hasAirSpeedGroup` (`core/modelDeclaration.ts:549`), `takesRelativeAirSpeed` renamed in `72c413d1`, answers yes
    only where the info's inputs name both `vr` and `met`, and `underEntryModes` (`core/slot.ts:183`) holds a
    declared `vr` as entered. The registry-wide test of `v` and `met` now runs under that reader
    (`core/modelDeclaration.test.ts:266-270`).
49. **The session holds one atmospheric pressure, in pascals, and no model takes it.** Settles the two conflicts
    ADR-0001 carried into Phase 4c: §4.1.5 lists "Set pressure" among the one-shot input calculators, against §4.5
    and §7.2, and §4.8's example writes `p_atm` in kPa. Decided 2026-09-29 in the Phase 4c grilling
    (`.scratch/atmospheric-pressure/spec.md`), ahead of the code, which that folder's tickets build.
    Atmospheric pressure is session state, one value for every slot, and the share link carries it. It is not a
    calculator: a calculator writes its answer into a target input, and no registered model takes atmospheric
    pressure, so there is no input to write into. The session holds `atmosphericPressure` directly. ADR-0001 §4.5's
    `environment` wrapper is dropped: it would hold one member, and the word also names the air a slot describes.
    It is stored, and written to the link, in Pa, the library's unit. It is shown in Pa in SI and in inHg in IP, in
    steps of 100 Pa and 0.01 inHg. In kPa, the display unit of vapour pressure, the one number formatter would show
    the default as 101.33, and typing that back would store 101 330 Pa. `p_atm` is a quantity in `core/quantities.ts`
    with a kind of its own, `atmosphericPressure`, so its input, its unit and its bound are read as any other
    quantity's are. No model info names it, so the drift test lists it among the app-owned quantities.
    The bound is 30 000 to 110 000 Pa, held by the app in `kindBounds`: neither the library nor pythermalcomfort
    (4.6.0, `a424402`) bounds `p_atm`. It is the range three of the deployed tool's four pages use
    (`static/js/EN/en.js:197-198`, `compare/compare.js:488-489`, `ranges/ranges.js:469-470`, at `e809c96`); its
    ASHRAE page uses 60 000 to 108 000 (`ASHRAE/ashrae.js:298-299`). There is one range for every model, because the
    pressure does not change on a model switch. A pressure outside it is marked and nothing is calculated, as for an
    entered value that is out of range, but it is judged apart from `outOfRangeRows`: that list is what a model
    switch asks about and adjusts in the slot, and the pressure is neither held in a slot nor dependent on the model.
    Every library call that takes `p_atm` reads the session's pressure, which core takes as a parameter: the
    humidity-ratio entry mode's two conversions, the psychrometric chart's relative-humidity curves and its marker,
    and the zone solver. The chart's humidity-ratio axis follows the pressure too, by decision 45 as amended. An
    entry mode's conversions are `(value, tdb, p_atm)`. The entered quantity stays the truth:
    a change of pressure keeps an entered humidity ratio and moves the relative humidity derived from it, and keeps
    an entered relative humidity and moves only the psychrometric chart.
    No model is passed the pressure. None of the four registered models takes `p_atm`, and the library fixes it at
    101 325 Pa inside `cooling_effect`, as pythermalcomfort does (`models/cooling_effect.py:19`). Input resolution
    starts to fill `p_atm` from the session with the first registered model whose info names it.
    Three differences from the deployed tool are recorded, not ported. There a wet-bulb entry moves with the
    pressure (`static/js/psychrometrics.js:145`), and here it does not, because the library's `t_wb` takes no
    pressure, as pythermalcomfort's `wet_bulb_tmp` takes none. There PMV at elevated air speed moves with the
    pressure, through the SET inside its cooling effect (`static/js/comfort-models.js:804`), and here it does not.
    There the pressure is neither saved nor shared (`static/js/global.js:9-18`).
    Two rules wait for their phases: Reset returns the pressure to 101 325 Pa (Phase 5c), and a share link that
    carries no pressure means 101 325 Pa, while one that carries a pressure out of range shows it as out of range
    and does not replace it (Phase 5).
    Rejected: a pressure per slot, because one psychrometric chart has one humidity-ratio axis; a bound per
    standard, because a model switch could then put the pressure out of range; kPa, for the rounding above; the
    pressure as a row of `outOfRangeRows`, because `adjustToBounds` writes to a slot.
    **Noted 2026-09-29 (Phase 4c close-out; `.scratch/atmospheric-pressure/` ticket 05).** Two sentences above were
    written ahead of the code and say more than it does. "Every library call that takes `p_atm` reads the session's
    pressure": the dew-point, wet-bulb and vapour-pressure modes' `fromRelativeHumidity` call `psy_ta_rh` without it.
    They read its `t_dp`, `t_wb` and `p_vap`, which it computes without `p_atm` (the library's
    `src/psychrometrics/psy_ta_rh.js:34-39`, at `cee6893`). Every call whose answer depends on the pressure reads it.
    "An entry mode's conversions are `(value, tdb, p_atm)`": in core the third parameter is `atmosphericPressure`, as
    in every function that takes the pressure, and `fromRelativeHumidity`'s first is the relative humidity
    (`core/entryModes.ts:64-66`). `p_atm` is its name only where core hands it to the library.
    **Amended 2026-10-06 (decision 63).** Of the two rules that waited for their phases: "a share link that carries
    no pressure means 101 325 Pa" is withdrawn, since the text always writes the pressure and one without it is
    refused whole (decision 63, rule 6); a pressure out of range still arrives, is shown as out of range and is not
    replaced. Reset no longer waits for Phase 5c: it is built with the link, as a new session on the defaults
    (rule 8).

Taken 2026-09-29, in Compare's grilling session (review item 4 between Phase 4b and Phase 5), ahead of the code. Its
input was the "Phase 5 item 1" rows of `.scratch/review-after-4b/deferred.md` (`S055`, `S074`, `S036`) and the open
question in the Comments of `.scratch/atmospheric-pressure/issues/04`. The deployed tool is read at `e809c96`, from
the local `../comfort_tool` checkout:

    **Noted 2026-10-08 (decision 67).** The pressure's input stands among the session controls in the left column
    (decision 67, rule 2).
    **Revised 2026-10-29 by decision 87 (rule 6).** In SI the pressure is shown in kPa, in steps of 0.1 kPa, the
    default reading 101.33; the session and the link keep pascals. The cost this decision named is accepted: 101.33
    typed back stores 101 330 Pa.
50. **Compare shows up to three slots, and no slot is a baseline.** Revises ADR-0001 §4.3's "Baseline decides which
    row the difference highlighting is relative to", §4.4's "marker points for the three slots", §4.5's
    `compare: { enabled, activeSlot, baselineSlot }` and §4.8's `"compare"` object.
    The session holds whether Compare is on, and whether slot 2 and slot 3 are each enabled. Slot 1 cannot be
    disabled. A slot is compared while Compare is on and it is enabled, and slot 1 always is. The first time Compare
    is switched on, slots 1 and 2 are enabled; after that the session keeps what the person chose, and switching
    Compare off and on changes none of it. There is no active slot, no baseline and no difference highlighting.
    "Difference highlighting" was never defined: ADR-0001 §4.3 and the rewrite plan name it and nothing says what is
    highlighted.
    A slot holds nothing until it is first enabled, when it takes a copy of what slot 1 holds at that moment. After
    that it keeps its own values, enabled or not. Reset (Phase 5c) returns slots 2 and 3 to never enabled.
    The inputs are three columns side by side, one row per quantity. While Compare is on, each slot's column takes a
    third of the width whether it is enabled or not, with the slot's button at its head, so enabling a slot moves no
    other column; a disabled column is empty below its button. While Compare is off, slot 1 takes the whole width and
    there are no slot buttons. How it looks is Phase 5c's. With no active slot, a Phase 5b calculator names the slot
    it writes into when it is applied.
    Both charts draw, for every compared slot, the declaration's comfort zones solved at that slot's own values, and
    one marker. A standard with several zones draws all of them for each slot, nested, in the slot's hue with the
    opacity rising inwards, as the one slot's are drawn today. A slot's name is fixed, "Input 1" to "Input 3", and its
    name and its hue follow its position. Both are given in one place, which the input columns, the table's rows and
    the chart's zones and markers read (`S055`).
    Compare is the Standard page's. Explore draws the bands of slot 1 and has no Compare button; Compare stays as it
    was on the way back to Standard. A band field is scanned at one slot's values, so it cannot be drawn for three, and
    a model with bands and no comfort zone has nothing to draw per slot. A model without a standard is therefore not
    compared.
    `ChartRequest` carries a list, one entry per compared slot with that slot's last valid run, its name and its hue,
    beside the one unit system and the one atmospheric pressure. It moves to `core/charts/chartRequest.ts`, so
    `chartSpec.ts` holds only what the chart component reads (`S036`).
    The share link carries whether Compare is on and which slots are enabled, both, so that it restores a session
    whose Compare is off while slot 2 holds values of its own. A slot never enabled is `null` in the link, as in
    ADR-0001 §4.8's example. `core/shareLink.ts` fixes the schema in Phase 5.
    The dynamic chart's zone is a contour of the scanned number (decision 27), so three compared slots are three
    scans. PMV (ASHRAE 55)'s scan was measured at a median of 90.5 ms (rewrite plan, 2026-09-27); three were not
    measured. Compare's first ticket measures them, and decision 29 reopens by its own terms past 300 ms.
    Three differences from the deployed tool's Compare page are recorded, not ported. There input 1 can be unticked
    as well (`static/js/compare/compare.js:43-73`); the three inputs start at three different sets of values
    (`compare.js:691-753`); and the result table has a column per input (`templates/compare.html:350-490`), where
    ADR-0001 §4.3's one row per slot stands. What is ported is its chart: a zone and a point per input, each at that
    input's own values (`static/js/compare/temphumchart-compare.js:149-208, 230-262`,
    `compare/psychchart-compare.js:569, 600`), with no baseline anywhere on the page.
    Rejected: a baseline that decides what the chart is drawn of, because the other slots' markers would lie on a
    zone solved at another slot's values; one input panel with an active slot, because comparing is reading across a
    row; a set of starting values per slot, because a declaration would write its defaults three times; bands of
    slot 1 in Explore with markers for the others, which is the baseline under another name.
    **Noted 2026-09-30 (`.scratch/compare/` ticket 01).** "Decision 29 reopens by its own terms past 300 ms" held
    three scans to a line decision 29 draws for one. Three were measured at 328.3 ms and Input 1 alone at 98.0 ms, so
    decision 29 did not reopen, and its amendment of the same day keeps v1 synchronous whatever three slots cost.
    **Noted 2026-09-30 (Compare's close-out; `.scratch/compare/` ticket 09).** The sentences above were written ahead
    of the code (`.scratch/compare/` tickets 02 to 07). These are the ones that say more than it does, or less.
    "A slot holds nothing until it is first enabled": nothing is `null`. `Session.slots` is `[InputSlot, InputSlot |
    null, InputSlot | null]` (`state/session.svelte.ts:160`), and the session holds `compare` and an `enabled` per
    slot beside it. No flag records the first switch-on: a switch-on is the first while slots 2 and 3 are both `null`
    (`setCompare`, `:225-230`), so Reset returning them there makes the next one a first again.
    "Slot 1 cannot be disabled": its button is pressed and does nothing when pressed; it is not `disabled`, and stays
    in the tab order (the user, 2026-09-30; `routes/StandardPage.svelte:84-89`).
    "One row per quantity": each column is an `InputPanel` of its own and carries its own labels. Nothing ties a row
    across the columns; they list the same quantities in the same order because the three slots are entered under one
    model and in one entry mode. While Compare is on, the input columns' track of the page widens from 24rem to 40rem.
    The result table's first cell is the slot's name, beside a swatch of its hue while Compare is on; while it is off
    the one row reads "Input 1" with no swatch.
    "Both charts draw, for every compared slot, the declaration's comfort zones ... and one marker": for every
    compared slot that has a last valid run. A slot whose gate has been closed ever since it came under the session's
    model has none: one that reached the model with an entry out of range, or one first enabled as a copy of slot 1
    while slot 1's gate is closed. It has no zone and no marker, and the chart is drawn of the others, whether slot 1
    is among them or not (`state/compute.svelte.ts:109-111`). On the scanned dynamic chart, one drawn slot still draws
    the bands, as before Compare; Phase 5 item 3 takes them to Explore. Two or more draw no bands: each slot's zones
    are contours of its own scan, and one hover grid reads every slot's number
    (`core/charts/dynamicChart.ts:189-229`). Those zones are the ones the declaration's psychrometric chart lists, and
    they are cut only from a scan of `pmv` (`contouredZonesOf`, `:259-264`); a scanned chart of another output would
    draw markers alone, and no model with a standard has one. In the legend a zone is named by its slot, "Input 2 ·
    ...", only while more than one slot is drawn.
    "Both are given in one place": `core/slotBadge.ts`, `slotBadges`, one `{ name, hue }` per position, a file
    ADR-0001 §5's tree does not list. A hue is three inks (marker, zone line, zone fill). Slot 1's are the inks the
    charts had, and slots 2 and 3's are placeholders for Phase 5c.
    "`ChartRequest` carries a list, one entry per compared slot with that slot's last valid run": an entry is a
    `ChartedSlot`, the run's slot with the name and the hue (`core/charts/chartRequest.ts:11-13`). The run's model and
    pressure are not per entry. The request holds the session's model, since a kept run belongs to no other, and one
    pressure, that of the first drawn slot's run. It also holds the session's temperature entry mode (decision 51).
    `chartSpec.ts` imports nothing, and lint bars `ui/charts/` from the request module (`eslint.config.js:72`).
    "Three were not measured": in the running app, an edit to what the three slots share redrew PMV (ASHRAE 55)'s
    dynamic chart in a median of 332.8 ms, beside ticket 01's 328.3 ms, and an edit to one slot's clothing, one scan,
    in 149.0 ms (ticket 05).
    Explore, the share link, Reset and the calculators are not built. Their sentences above are rules for their
    phases, and nothing in the code contradicts them.
    **Amended 2026-10-06 (decision 63).** "The share link carries whether Compare is on and which slots are enabled,
    both, so that it restores a session whose Compare is off while slot 2 holds values of its own" was written when
    the link was the only thing that could carry a session across a load. Restoring the whole session is now the
    tab's: the text it keeps holds every slot that holds values, Compare and both enabled flags. A share link
    carries the compared slots alone: a slot that is not compared is `null` in it and not enabled, and a link
    copied on Explore has Compare off (decision 63, rule 5).
    **Noted 2026-10-07 (`.scratch/open-points.md` D4).** "In the legend a zone is named by its slot … only while
    more than one slot is drawn" is refined: a legend entry or readout line names its slot unless the chart draws
    slot 1 alone, which reads as with Compare off. A compared slot 1 with no run leaves the chart to the others
    (`state/compute.svelte.ts:96`), so slot 2 drawn alone and unnamed would read as the one slot while the table's
    caption names slot 1 as not calculated, and an exported image would carry that. The code is not yet written
    (`core/charts/specParts.ts:249`). Accepted as they are, the same day: the chart drawing the other slots when
    slot 1 has no run, and the not-calculated note as a caption line rather than in the slot's row (decision 52's
    note), which the image export does not carry.
    **Noted 2026-10-12 (`.scratch/open-points.md` D4, B15).** "A slot's name is fixed, "Input 1" to "Input 3"" holds
    while Compare is on. While it is off, and on every page but Standard, the one slot has no name: the result table
    has no Input column, the legend's marker reads "Input", and no label, caption, heading or accessible name carries
    a number. Whether slots are named is decided once, where the badge is given (`state/compute.svelte.ts`), and read
    by everything that prints it. Withdrawn: the 2026-09-30 note's "while it is off the one row reads "Input 1" with
    no swatch", and the 2026-10-07 note's "unless the chart draws slot 1 alone". The name follows the toggle, not what
    the chart draws, so slot 2 drawn alone while Compare is on is named.
    **Withdrawn in part 2026-10-28 (decision 85's amendment of that date):** "the result table has no Input column";
    the column stays, unnamed, while the slots are not named.
    **Noted 2026-10-12 (`.scratch/slot-naming/` ticket 04).** Built in three commits: `d307194` (the session's answer,
    the badge, the result table and the chart), `31a112a` (the Input summary, and the drawn-count rule deleted) and
    `f77916d` (the model-switch dialog and the input panel). The note above holds as built, with CONTEXT.md's
    **Slot**. What it and two notes of this date say other than the code: "decided once, where the badge is given
    (`state/compute.svelte.ts`)" is two places, one answering. `Session.slotsNamed` answers it, the page is Standard
    and Compare is on, beside `comparedPositions` (`state/session.svelte.ts:371`); each slot's outputs derive its
    badge from that answer (`state/compute.svelte.ts:261`), so the badge follows the toggle and the page. ADR-0001's
    result-table note ("holds while Compare is on") and decision 52's note ("that is while Compare is on", "while
    Compare is off") read "on the Standard page while Compare is on" and its negation: Explore keeps the session's
    Compare and draws the result table and the dialog (`routes/ExplorePage.svelte:72`, `:83`) with no slot named. The
    2026-09-30 note's "`slotBadges`, one `{ name, hue }` per position" is `slotBadge(position, named)`
    (`core/slotBadge.ts:31`), whose `name` is absent while the slots are not named; `ChartedSlot` extends that badge
    (`core/charts/chartRequest.ts:11`), and `DrawnRun`'s name is optional with it (`core/inputSummary.ts:18`).
    `slotNames` keeps the named text by position, which `slotBadge` gives and the slot buttons read
    (`routes/StandardPage.svelte:96`); the buttons exist only while Compare is on. The marker's "Input" is its own
    text, `copy.unnamedMarker` (`text/copy.ts:144`), beside the result table's and the dialog's "Input" headings.
    Every consumer prints what the badge holds: the result table's column and swatches while its rows' badges have
    names (`ui/outputs/ResultTable.svelte:40`), its caption line per row (`:47`, `:128`); a zone entry or readout
    line (`labelFor`, `core/charts/specParts.ts:252`) and the marker (`markerFor`, `:290`); a heading in the Input
    summary (`core/inputSummary.ts:56`); the dialog's slot column (`ui/inputs/ModelSwitchDialog.svelte:47`, `:58`);
    and the input panel's accessible names (`ui/inputs/InputPanel.svelte:62`, `:91`). `namesSlots`, the drawn-count
    rule, is deleted, and with it the result table's `compare` flag, the dialog's `namesSlots` prop and the panel's
    column-count rule for names; the preset button's compact form still follows the column count, a layout question
    (`ui/inputs/QuantityInput.svelte:88`). The two internal errors that named a slot name its position
    (`state/compute.svelte.ts:255`, `:304`). Tested by the badge's cases (`core/slotBadge.test.ts:7`), the session's
    (`state/sessionCompare.svelte.test.ts:274`) and the browser's "the slots' names"
    (`tests/browser/layout.behaviour.ts:330`).
    **Amended 2026-10-08 (decisions 66, 67 and 69; Phase 5c's grilling).** Slots 2 and 3's hues are no longer
    placeholders: one hex per slot from `core/palette.ts` (decision 66, rule 2). "Nested, in the slot's hue with the
    opacity rising inwards" was narrowed to a chart drawing one slot by decision 69, *withdrawn the same day by decision
    71: it holds for every count of slots, the outermost fill no fainter than 0.2.* "How it looks is Phase 5c's" is
    decision 67, rule 3.
    **Noted 2026-10-12 (decision 75).** "A Phase 5b calculator names the slot it writes into when it is applied" is
    answered by the box that opened it: a calculator is an entry of its row's in-box menu, one per slot, and the
    dialog's title carries that slot's badge's name while the slots are named (decision 75, rule 6).
    **Noted 2026-10-15 (decisions 75 and 76).** Compare is a switch with its label at the right end of the Inputs
    heading row on Standard, one place on every model; the slot buttons stay (76, rule 5); a calculator's dialog
    chooses the slots it writes by checkboxes while the slots are named (75's note of this date).
    **Revised 2026-11-02 by decision 89 (rule 8).** A slot first enabled takes slot 1's values with the Slot offsets
    its model declares added, a value past its bound cut to it; a model that declares none still copies slot 1.
    Reset still returns slots 2 and 3 to never enabled, so the next enabling applies the offsets again.
    **Noted 2026-11-03 (decision 89's revision of rule 8).** The offsets are now the app's, not the model's: every
    model moves a slot first enabled, and none copies slot 1.
    **Amended 2026-12-18 by decision 102 (rule 6).** A slot's hue starts as its position's, and a person may choose
    another on the Standard page; it stays with the position.
51. **An entry mode is the session's, and every slot is entered in it.** Amends decision 47, whose `Slot` keeps its
    shape: each slot still holds its humidity and temperature entry, and the session keeps the three in step.
    Changing an entry mode converts every slot, compared or not, each by the rule `core/slot.ts` states and at its
    own values. The deployed tool's Compare page has one humidity select and one operative switch for its three
    inputs (`templates/compare.html:182-188, 313`). A row of the input columns has one label, so its three inputs are
    one quantity.
    The chart's axes are resolved from the session's entry mode. A slot whose gate is closed keeps its last valid
    inputs in the entry mode they were entered in (decision 52); its marker is converted into the session's entry
    mode by the function the entry-mode change converts with, so the marker and the change cannot differ. This
    settles what decision 33's amendment of 2026-09-28 left to Compare (`S074`): no slot decides the axes.
    Rejected: an entry mode per slot, because three columns could not share a row and the chart's axis would need a
    slot to follow.
    **Noted 2026-09-30 (Compare's close-out; `.scratch/compare/` ticket 09).** "Converts every slot, compared or not":
    every slot that holds values. A slot never enabled is `null` and is not converted; it takes the entry modes when
    it copies slot 1 (`Session.setTemperatureMode` and `setHumidityMode`, `state/session.svelte.ts:270-285`).
    "The session keeps the three in step": the session holds no entry mode of its own. `session.temperatureMode` and
    `session.humidityMode` read slot 1's (`:252-262`), and the second is `undefined` while slot 1 holds no humidity.
    `InputSlot` has no entry-mode setter, and only the session hands `replaceWith` a converted slot (`:272, 283`).
    "A row of the input columns has one label": each column carries its own labels (decision 50's note of the same
    day). What appears once is the pair of entry-mode controls, `ui/inputs/EntryModeControls.svelte`.
    "Its marker is converted": the whole kept slot is, by `withTemperatureMode`, in both builders, so its scan, its
    zones and its marker are all of the converted slot (`core/charts/dynamicChart.ts:73, 157, 233`,
    `psychrometricChart.ts:111`). Only the temperature entry mode moves an axis.
    "The chart's axes are resolved from the session's entry mode" changes a session whose Compare is off as well. With
    the gate closed and the temperature entry mode changed, the chart and the picker move to the new mode's axes,
    where decision 33's amendment of 2026-09-28 kept both on the kept run's (ticket 06).
    **Amended 2026-09-30 (the grilling of `.scratch/activity-adjusted-inputs/`).** The share link writes the entry
    modes once, beside the model, one per entry group, and decoding hands them to every slot; ADR-0001 §4.8's example
    writes them per slot and is noted. The slot keeps its entries, as above: a value is read by the mode it was
    entered in, and a kept run is a whole slot (decision 52), so the mode stays with the value and the session is
    its only writer. The invariant that every held slot is in slot 1's mode is stated at the session's readers and
    pinned by a test, which nothing does today. This is the reading `CONTEXT.md`'s Slot and Session entries give
    every piece of state: a slot holds what describes one air and one occupant, the session what makes three slots
    one table, and the link writes the first per slot and the second once. Checked the same day against everything
    the session and the slot hold, the entry modes were the one row where the decision, the code and the link's
    example disagreed. Rejected: the mode on the session and off the slot, because every core reader of a slot would
    take a mode and a kept run would carry one beside its slot; the mode per slot in the link, because a link could
    then restore three columns in three modes, which the page cannot show.
    **Noted 2026-10-01 (`.scratch/activity-adjusted-inputs/` ticket 05).** "So the marker and the change cannot
    differ" names the marker's agreement with the entry-mode change, not with the kept run. Where the change is lossy
    the drawn slot differs from the run it was kept with: a slot kept in separate entry and drawn on an operative chart
    is drawn at `tdb = tr` = its operative temperature, where its run was given the two temperatures apart
    (`core/charts/comparedSlots.test.ts`, "is drawn on the session's axes, at the temperature the entry-mode change
    converts it to"). The spec of that folder names a kept dynamic clothing entry in a clothing-insulation session as a
    second case; since `dcc2909` the clothing switch back inverts, so that slot is drawn at the dynamic clothing
    insulation its run was given, as a kept relative air speed is since `6267385` (the same file's two "…its run was
    given" tests), but for the cases decision 54's note of the same day names. The two new groups' conversions are
    applied by the builders as the temperature one is, through `withEntryModes` (`core/slot.ts:557-559`), and both
    groups move an axis: the dynamic chart offers the quantity the mode enters.
    The amendment above, as built (`150fae9`, `4610891`, `edcf6f2`): "the share link writes the entry modes once" is a
    rule for Phase 5 item 4, whose link does not exist yet. "The session is its only writer": the session's four
    setters and a switch's landing write a mode, each through `InputSlot.replaceWith`, which stays public; an
    `InputSlot.setEntered` of another humidity mode's quantity would move one slot's humidity mode, which no row
    offers. "Stated at the session's readers and pinned by a test": `Session.entryModes`
    (`state/session.svelte.ts:273-296`), which the four per-group readers point at, and "keeps every slot that holds
    values in slot 1's entry modes after every operation" (`state/sessionCompare.svelte.test.ts:498`), over all four
    groups. It does not hold through a question left standing: a mode changed or a slot first enabled while a switch
    question is pending is not in what a "Yes" lands; the dialog is modal, so no person reaches that, as the reader's
    comment says (`:296-298`).
    **Noted 2026-10-01 (Phase 5 item 3's grilling).** The dynamic chart's humidity axis is the library's `rh` in every
    humidity entry mode, a rule and not an omission (`core/slot.ts`, `panelQuantities`): following the mode would take
    an axis range per humidity quantity in every declaration, a conversion to `rh` at each cell's dry-bulb temperature
    and a rule for the cells above saturation, for a view nobody asked for. Left out of v1; the "Unscheduled" row of
    `.scratch/review-after-4b/deferred.md` is closed by this note.
    **Amended 2026-10-08 (decision 68).** "What appears once is the pair of entry-mode controls,
    `ui/inputs/EntryModeControls.svelte`" no longer holds: the one control of each group is the select that is its
    row's label, and the component goes. The mode is still the session's and still converts every slot.
    **Amended 2026-10-08 (decision 72).** That one control is the menu button beside the row's label, not the label
    itself; the rest of the note holds.
    **Noted 2026-10-17 (decision 77's grilling, question 4; chart audit F9).** Separate entry stays the default. The
    deployed ASHRAE page opens on its operative psychrometric chart, its air-speed chart is solved at `tr = tdb`, and
    choosing either sets the entered `tr` to `ta` (`ASHRAE/ashrae.js:85, 525-532`); the app changes no entered value on
    its own (GLOSSARY.md, Applicability). Under operative entry the app draws the deployed charts' geometry, within
    0.006 °C on the air-speed chart; under separate entry its dynamic chart sweeps `tdb` at the entered `tr`.
    **Noted 2026-12-18 (decision 61's amendment of this date; issue #57).** The note of 2026-10-01 stands: the dynamic
    chart's humidity axis is `rh`. A rule for the cells above saturation exists now, for a humidity entry the chart
    holds while it sweeps a temperature: such a cell has no number.
52. **Each slot has its own gate, and a switch asks once for every compared slot.** Amends decisions 32 and 33, which
    were written for slot 1 alone.
    The gate is asked per slot. A slot with an entry out of range keeps its own last valid run, and its row, its
    zones and its marker are of that run, while the other slots are calculated. An atmospheric pressure out of range
    still stops every slot (decision 49). A kept run belongs to the model that made it, as before.
    A requested switch is rehearsed on every slot. The dialog lists what the gate would flag in the compared slots,
    grouped by slot, with the slot's name in a column of its own. There is one question: a yes adjusts every listed
    value and lands the three slots with the model in one step, and a no leaves all three untouched. A slot that is
    not compared is converted and seeded and lands with the others, but it is not listed and not adjusted; when it is
    next compared the gate flags what it holds. That is the rule decision 32 gives a model reached by the address,
    which converts and seeds all three slots and asks nothing.
    Rejected: a question per slot, because the session has one model and a yes to one slot and a no to another leaves
    none to land; listing a slot that is not compared, because the person would be asked about values they cannot
    see.
    **Noted 2026-09-30 (Compare's close-out; `.scratch/compare/` ticket 09).** "Its row, its zones and its marker are
    of that run": the row is. The zones and the marker are of the run's slot, drawn at the chart's one pressure, the
    first drawn slot's run's, and in the session's entry mode (decision 51). So a slot kept from a run at another
    pressure shows a row calculated at its run's pressure and zones solved at the chart's
    (`state/compute.svelte.ts:75-80`; the user, 2026-09-30: the pressure is global).
    Whether a slot was calculated is said in a caption line under the table, named by the slot while Compare is on,
    not in the slot's row (`ui/outputs/ResultTable.svelte:36-39, 89`).
    "Rehearsed on every slot", "lands the three slots" and "all three slots": every slot that holds values. A slot
    never enabled stays `null` through a switch. The pending question is `{ model, slots }`, one `RehearsedSlot` per
    held slot, whose `listedRows` are empty for a slot not compared (`state/session.svelte.ts:130-151, 348-357`).
    "With the slot's name in a column of its own": while more than one slot is compared. With one, the dialog has no
    such column and reads as it did. The column has no heading: "Input" already heads the quantity's column.
    **Noted 2026-10-12 (decision 50's note of the same day).** "While more than one slot is compared" is withdrawn:
    the dialog has its slot column while the slots are named, that is while Compare is on, whatever the count, and
    it reads the names from the slots' badges, deciding nothing itself. Decision 67's note's "with one slot the
    not-calculated line has no swatch" reads "while Compare is off" likewise.
    **Amended 2026-10-01 (decision 57).** On the Explore page the compared slots are slot 1 alone: the dialog lists its
    rows, and slots 2 and 3 are converted and seeded as a slot not compared is.
    **Noted 2026-10-27 (decision 84 rules 4 and 9).** A slot keeps no last valid run; a switch asks once for every
    slot the session holds, compared or not.
53. **A bound that depends on the pressure is not taken while the pressure is out of range.** Amends decisions 32, 46
    and 49, and answers the question `.scratch/atmospheric-pressure/issues/04` left open. While the atmospheric
    pressure is outside its bound, a humidity-ratio entry has no bound: it is not marked, a requested switch does not
    list it, and a yes does not move it. Nothing is calculated then in any case, and the gate judges the entry again
    once the pressure is back in range. The other humidity entry modes are judged as before, since their conversions
    do not read the pressure (decision 49's note of 2026-09-29).
    The gate converted the bound at the session's pressure whatever it was, so above 110 000 Pa the bound tightened,
    an entry that was in range was marked, and a yes moved it to a bound taken at a pressure the app calls out of
    range (ticket 04's Comments give `psy_ta_rh(25, 100, p).hr` as 0.01845 at 110 000 Pa and 0.01687 at 120 000;
    not recomputed for this decision). The deployed tool never holds such a pressure: it refuses one at entry
    (`static/js/compare/compare.js:475-500`), where decision 49 marks it and keeps it.
    Decision 32's "a 'Yes' then leaves nothing out of range" (`core/modelSwitch.ts`) does not hold while the
    pressure is out of range: a humidity-ratio entry may be out of range once the pressure returns.
    Rejected: the bound at the nearest pressure in range, because the app would test an entry against a pressure
    nobody entered; refusing a switch while the pressure is out of range, because the pressure does not depend on the
    model.
    **Noted 2026-09-30 (Compare's close-out; `.scratch/compare/` ticket 09).** How the gate knows which entry mode's
    bound depends on the pressure: an identity check on `humidityMode.humidityRatio` in `humidityEntryBoundFor`
    (`core/applicability.ts:124`), the second such check beside wet bulb's, and `HumidityMode` gains no field. Whether
    that reopens `BS04` is deferred to a later grilling (`.scratch/review-after-4b/deferred.md`, "Unscheduled").
    "Not recomputed for this decision": ticket 08 computed `psy_ta_rh(25, 100, p).hr` as 0.018451 at 110 000 Pa and
    0.016872 at 120 000, which agree.
    "The other humidity entry modes are judged as before": a wet-bulb entry had no bound before and has none now.
    "Decision 32's 'a "Yes" then leaves nothing out of range' (`core/modelSwitch.ts`) does not hold while the pressure
    is out of range": the exception is written where the sentence is, in `rehearseSwitch`'s comment
    (`core/modelSwitch.ts:40-43`). Since decision 52 it is also a sentence about the compared slots alone: a slot not
    compared is not adjusted by a yes.
    **Noted 2026-10-01 (`BS04`, Phase 5 item 3's grilling).** The two checks on a humidity mode's identity in
    `humidityEntryBoundFor` (`core/applicability.ts:154-172`) move onto the mode: `HumidityMode` gains `bounded` (false
    for wet bulb) and `readsPressure` (true for humidity ratio), and the gate reads them. The behaviour is unchanged
    (decision 46's bound, this decision's exception); a ticket of its own before Phase 5 item 3's. Closes the
    "Unscheduled" row of `.scratch/review-after-4b/deferred.md`.
    **Noted 2026-10-02 (`.scratch/explore/` ticket 09).** Built as `d71f9a4` (`.scratch/explore/` ticket 01), with no
    test's expected value changed. The flags are `HumidityMode.bounded` and `readsPressure` (`core/entryModes.ts:84,
    86`); the gate reads them in `humidityEntryBoundFor`, now at `core/applicability.ts:156-166`, where the note above
    cites `:154-172` and the note of 2026-09-30 `:124`. The comment on why wet bulb is unbounded sits on its
    `bounded: false` (`core/entryModes.ts:126-129`).
54. **An activity-adjusted input is an entry group with two entry modes.** Taken 2026-09-30 in the grilling of
    `.scratch/activity-adjusted-inputs/` tickets 01 and 02, ahead of the code. Amends ADR-0001 §4.1.5 ("Relative air
    speed → an option"; "Dynamic predictive clothing" as a calculator) and §4.5's `v → vr` rule, revises decision 48
    and settles the rewrite plan's Phase 5b item 2. The deployed tool is read at `e809c96`, the library at `cee6893`,
    pythermalcomfort at its `master` (the local checkout, identical for the files cited).
    Two inputs the library takes are corrected for the occupant's activity, and the library corrects neither:
    `pmv_ppd_ashrae` and `pmv_ppd_iso` hand `vr` and `clo` to the kernel as given
    (`src/models/pmv_ppd_ashrae.ts:181-195`), as pythermalcomfort's do (`models/pmv_ppd_ashrae.py:140-184`), whose
    docstrings say "vr can be calculated using the function `v_relative`" and "The dynamic clothing insulation, clo,
    can be calculated using the function `clo_dynamic_ashrae`" (`:42-51`, `:57-66`; the ISO one points at
    `clo_dynamic_iso`, `models/pmv_ppd_iso.py:55-64`), and whose examples correct both before the call. The app
    derives `vr` (decision 48) and passes `clo` through, so above 1.2 met it runs the models on an intrinsic clo
    where the library's `clo` is the dynamic one, and its clo presets are intrinsic values. That is the misuse the
    docstring names, not a difference between tools.
    Each is an entry group, as temperature and humidity are (decision 51), with two entry modes. The first, the
    default, enters the uncorrected value and the model gets the corrected one: "Air speed", `v`, from which
    `vr = v_relative(v, met)`; "Clothing insulation", the intrinsic `clo`, from which the model's standard's rule
    derives the dynamic one. The second enters the corrected value, which the model gets unchanged: "Relative air
    speed", `vr`; "Dynamic clothing insulation". A model has the air-speed group when its info names `vr`
    (decision 48) and the clothing group when its info names `clo` and its standard has a correction. The
    corrections are the standards' rules, not the models': ASHRAE 55 corrects `clo × (0.6 + 0.4/met)` above 1.2 met
    (`clo_dynamic_ashrae`) and ISO 7730 Annex C by ISO 9920 (`clo_dynamic_iso`, which also takes the air speed and an
    air-layer insulation defaulting to 0.7), and pythermalcomfort names the functions after the standards. So a
    table in core, keyed by `Standard`, holds one row per standard that corrects; a model whose standard has no row
    passes `clo` through; a standard's row lands in core ahead of its first model, as a quantity does. The air-speed
    correction is one equation for both standards (`environment/v_relative.py:9-31`) and needs no table.
    An entry mode is the session's (decision 51): one control per group beside the temperature and humidity
    controls, converting every slot that holds values, and the share link writes it once. Every call of the model
    takes the corrected value, the run, the scan and the zone alike, as `vr` does today. Under the second mode the
    row the library reports on `vr` is the `vr` row, with no mapping to `v` (`core/applicability.ts:238` applies
    under the first mode alone), and the dynamic chart's air-speed axis is the mode's quantity. Switching into the
    corrected mode derives, so the person sees the number the model gets; switching back keeps the number, an entry
    convention of decision 21's kind, not an equation. No output row shows a derived value: the switch is the
    readout, and what the outputs block shows is Phase 5c's.
    The library first (decision 22): the main repository at `cee6893` has neither `clo_dynamic_ashrae` nor
    `clo_dynamic_iso`, only the old `clo_dynamic(clo, met, standard)` whose ISO branch is pythermalcomfort 2.10.0's
    ASHRAE formula at a moved threshold (`src/utilities/utilities.js:589-609`); the rewrite plan's alignment table
    records the split in the fork (`3292f0b`), which the main repository did not take. The feature's first ticket
    ports both from pythermalcomfort (`clothing/clo_dynamic_ashrae.py:8-51`, `clothing/clo_dynamic_iso.py:13-84`)
    and settles there what the ISO correction takes while the app holds `vr`, since the library's signature decides.
    The old `clo_dynamic` is the library's own call.
    The rewrite plan's Phase 5b item 2 named "Dynamic predictive clothing" and wired it to `clo_dynamic_ashrae` /
    `clo_dynamic_iso`. The deployed button of that name predicts the clo from the outdoor temperature at 6 a.m.
    (`comf.schiavonClo`, `static/js/ASHRAE/ashrae.js:384-389`), the library's `clo_tout`; that is the calculator,
    and the item is rewritten to it. The activity correction is not a calculator: its input is its target, so Apply
    would overwrite the intrinsic clo with the dynamic one, and the next change to met would correct a corrected
    value.
    The deployed tool: one flag per page, `comf.useSelfGeneratedAirSpeed` (`static/js/comfort-models.js:9-17`), and
    a checkbox "Include activity-generated air speed" in the "Relative air speed" dialog
    (`templates/ashrae.html:616-634`), on the ASHRAE, EN, Compare and Ranges pages since 2.5.10; Compare's one
    checkbox drives its three inputs (`compare/compare.js:453-464`). Unticked, the entered "Air speed" is passed as
    `vr`: this decision's second mode under the first mode's label. Clothing it corrects unconditionally above 1.2 met
    on the ASHRAE, Compare and Ranges pages (`comfort-models.js:19-25, :95`), for PMV, the cooling effect and every
    zone, not SET, and shows the result on the ASHRAE page alone (`ASHRAE/ashrae.js:569-574`); its EN page corrects
    nothing and takes a "Dynamic clothing insulation" the person computes (`templates/en.html:182-193, 525-536`).
    Its "Relative air speed" dialog is where ADR-0001 §4.1.5 saw an option.
    Four differences are recorded, not ported. There the toggle is neither saved nor shared (`global.js:9-18`,
    `ASHRAE/ashrae.js:215-243`), and here the mode is in the link. There the row stays "Air speed" while the entry is
    `vr`, and here it is named. There the Compare page corrects clothing and shows nothing of it. There ASHRAE 55's
    air-speed limit is checked on the raw `v` where the library checks `vr` (`ashrae.js:699`; `pmv_ppd.ts:399-407`),
    already recorded at `src/models/pmvPpdAshrae.ts:22-28`. The ISO correction exists nowhere in the deployed tool.
    Where it lands: Phase 5 item 9, built before items 3 and 4, so the link's schema is written once.
    Rejected: a boolean on the session, the deployed tool's shape, because the row's label would be wrong while it
    is off and the session would hold a kind of state, a derivation rule, that Slot and Session's entries have no
    place for; an option, because an option's key is a kwarg (decision 36) and neither correction is one; the
    declaration naming the clothing correction, because it would restate its standard's rule; correcting always
    with no second mode, because the two groups would then differ in shape for no reason and the EN page's practice
    would have no equivalent; passing `clo` through under the label "Dynamic clothing insulation", because the
    presets would then be wrong above 1.2 met; inverting on the switch back where an inverse exists, because the
    ISO clothing has none and the two standards would then behave differently on one switch; output rows for the
    derived values, because a row that reads an input back is not a result.
    **Revised 2026-09-30 (the grilling of `.scratch/activity-adjusted-inputs/` ticket 03's open points).** The switch
    back to air speed entry inverts the correction, `v = vr − 0.3·(met − 1)` and `v = vr` at or below 1 met, the
    exact inverse of the library's `v_relative` to its rounding of 0.001; so the model takes the same relative air
    speed before and after a switch either way, and the chart's zones, its result and its band do not move, only the
    axis's quantity. The clothing group keeps the number on the switch back, as above, because the ISO correction has
    no closed inverse; the rule is per group, never per standard, so "switching back keeps the number" is the clothing
    group's. The rejection of "inverting … where an inverse exists" stands as a rejection of an inverse for one
    standard's clothing. An inverse may give a negative air speed, when the entered relative air speed is below the
    activity's share; the air speed is bounded at 0 by its kind (`kindBounds`, decision 46), which the gate reads in
    every model and a switch lists. The mode is the slot's: through a model without the group the slot returns to the
    default mode by the same conversion, as decision 32 says for temperature; through Adaptive the relative air speed
    the model takes comes back unchanged and only the row's label is lost. The second mode's axis quantity has a
    declared axis range, as `operative_tmp` has, and a registry-wide test holds that a model declaring a group's
    default axis declares every mode's; the group itself is still not declared.
    **Revised 2026-09-30 (the third grilling of `.scratch/activity-adjusted-inputs/`: the open points of tickets 04,
    06 and 07, before ticket 05).** Four things change, three are recorded, and four are kept with their reasons.
    *The ISO clothing correction corrects at every metabolic rate.* ISO 7730 Annex C, as ISO 9920 gives it, has no
    threshold: the library's `clo_dynamic_iso` moves 0.5 clo at 1.1 met and 0.1 m/s to 0.424, and 2 clo at 1 met in
    still air to 2.069; only ASHRAE 55's rule is the identity at or below 1.2 met. So "a person below 1.2 met sees
    their numbers as they are today" is true of PMV (ASHRAE 55) alone, and the ISO page's default PMV, −0.24 before
    the clothing group and −0.41 after, is the standard's answer. pythermalcomfort's two docstrings both require the
    dynamic value; its ASHRAE example computes it with `clo_dynamic_ashrae` (`pmv_ppd_ashrae.py:118-121`) and its ISO
    example passes a value named `clo_dynamic` without computing it (`pmv_ppd_iso.py:115-124`), so "whose examples
    correct both before the call" above is true of the ASHRAE one. The deployed EN page treats the default 0.5 as
    the dynamic value; here 0.5 is the intrinsic one.
    *One bound rule for both activity-adjusted groups*, the humidity group's rule (decision 46) applied to them: a
    model info bounds only the quantity the model takes, `vr` and the dynamic `clo`; an entry in the corrected mode
    is held to that bound as it is; an entry in the uncorrected mode is held to that bound converted into the entered
    quantity by the correction's inverse, at the slot's own other values, so the range beside the row, the gate and
    the switch dialog read one bound and a "Yes" moves the entry to its converted end. The air-speed inverse is closed
    (`v = vr − 0.3·(met − 1)`, the revision above). The clothing inverse is a bisection over the standard's own rule
    from the table, so the app transcribes neither standard's formula; the rule is monotone in the clothing insulation
    (checked on a grid of metabolic rates 1 to 4 and relative air speeds 0 to 2). Both inverses are the app's, in
    `src/temporary-library/` by decision 21's rule C. At 1 met in still air an entered 2 clo on PMV (ISO 7730) is
    therefore stopped (the bound is 1.934), where before the run reported it; at 2 met on PMV (ASHRAE 55) an entered
    1.6 clo passes (the bound is 1.875, the model is given 1.28), where before the gate stopped it. PMV (ASHRAE 55)'s
    three air-speed limits at the operative temperature are not in its info and stay reported after the run.
    *Both groups invert on the switch back.* The clothing group no longer keeps the number: with one inverse for any
    rule in the table, the reason the revision above gave, that the ISO correction has no closed inverse and one
    standard's clothing would behave differently, no longer holds, and "into derives, back inverts" is the rule of
    both activity-adjusted groups. The rejection above of "inverting on the switch back where an inverse exists" is
    withdrawn with it. A slot switched to dynamic clothing entry and back gives the model the same dynamic clothing,
    so nothing on the chart moves but the row's quantity, and a round trip no longer ratchets the clothing down
    (1 → 0.84 → 0.71 at 2 met on ISO, as built by ticket 04). Through a model without the group the dynamic clothing
    comes back unchanged too, as the relative air speed does through Adaptive (ASHRAE 55).
    *Recorded:* an entered relative air speed finer than 0.001 m/s (any whole fpm in IP) is given to the model as
    entered and comes back rounded after a round trip, the library's rounding of `v_relative`, below the displayed
    precision; the ISO row of the clothing table is one row per edition the library names, 2005 and 2025, since both
    give the same Annex C; the "≥ 0" every air-speed row shows on the PMV pages since the revision above is the kind
    bound alone, shown until the converted bound replaces it.
    *Kept, with the reasons:* the default air-speed mode enters the air speed, because the deployed tool's default
    page does (its checkbox is on, `comfort-models.js:9`, and the entered 0.1 m/s reaches the model as 0.13 at
    1.1 met) and both of pythermalcomfort's PMV examples compute `vr` from `v`; a relative air speed default would
    either change the default page's PMV (0.1 as `vr`: ISO −0.29, ASHRAE −0.13) or write a met-dependent number into
    a declaration (0.13). The second mode's axis range is declared, not converted from the first's or from the
    applicability: a converted range would move with the metabolic rate and go negative on the air speed, and the
    applicability's would shrink PMV (ISO 7730)'s to 0 – 1, which ticket 06 was opened to stop. *(Noted 2026-10-22:
    PMV (ISO 7730)'s `v` and `vr` are now drawn 0–1 on purpose, its demonstration range (decision 5's note of that
    date); the second mode's range is still declared, beside the first's.)* Both controls stay:
    the deployed tool's air-speed checkbox is the second mode under the first mode's label, and its EN page is the
    clothing group's second mode alone; among the main models only the two PMV models take the dynamic clothing
    (pythermalcomfort's `set_tmp`, `two_nodes_gagge` and `phs` do not name it), and the table keyed by standard already
    gives it to no other. The clothing stays two quantities, `clo` entered and `clo_dynamic` derived, because the
    entry-group machinery tells modes apart by the quantities they put among the values, as `v`/`vr` and
    `tdb`,`tr`/`operative_tmp` do; one quantity whose label follows the mode would need a clothing-shaped branch at
    every reader of `Quantity.label`. The work is `.scratch/activity-adjusted-inputs/` tickets 08 (the inverses; both groups invert back)
    and 09 (the converted bound), ahead of 05.
    **Noted 2026-10-01 (decision 55).** Three sentences above hold to the precision a row shows and no further: "the
    model takes the same relative air speed before and after a switch either way, and the chart's zones, its result
    and its band do not move", "a slot switched to dynamic clothing entry and back gives the model the same dynamic
    clothing", and "a 'Yes' moves the entry to its converted end". A conversion stores the two decimals the row
    shows, so a switch may move a result in its last shown digit. The *Recorded* relative air speed finer than
    0.001 m/s no longer arises: an entry is held at two decimals from the moment it is committed. As built by ticket
    09 (`60f088f`, `174de5a`) the converted end is what the inverse returns (1.934059254 clo at 1 met in still air
    under ISO 7730, which the rule gives the model as 2.0000000004) and a "Yes" lands on 1.93. *Withdrawn the same
    day by decision 56: the three sentences hold again at full precision, as ticket 09 built them; the finer relative
    air speed arises again and is accepted; a "Yes" lands on 1.934059254, which the gate passes at the shown
    precision, and the library's warning on the 2.0000000004 it then computes is dropped by the same comparison.*
    Built as `36573db` (the dropped warning) and `56bfbe2` (the "Yes"; `.scratch/one-precision/` tickets 02 and
    03), pinned in SI and IP by `state/sessionClothingMode.svelte.test.ts`'s "leaves, on a yes, the converted end
    itself, which ISO 7730's run reports nothing of".
    **Noted 2026-10-01 (`.scratch/activity-adjusted-inputs/` ticket 05).** Read sentence by sentence, with both
    revisions, against the code at `758d272`. Built as `150fae9` (the entry-group table), `4610891` (the air-speed
    group), `6ea791b` (the relative air speed's axis range and the registry-wide axis check), `6267385` (the air-speed
    switch back inverts; `kindBounds.airSpeed`), `a0c7e16` and `edcf6f2` (the `clo_dynamic` quantity; the clothing
    group), `dcc2909` (both inverses in `src/temporary-library/`; the clothing switch back inverts) and `60f088f` (the
    converted bound), on the library's `76a570d` (on `origin/feat/v2-typescript-setup`). A sentence not named here
    stands. Those that say more or less than the code:
    "ISO 7730 Annex C by ISO 9920 (`clo_dynamic_iso`, which also takes the air speed …)": the app calls
    `clo_dynamic_iso_vr(clo, met, vr)` (`core/clothingCorrection.ts:37`), at the relative air speed a slot resolves to
    in either air-speed mode. The port added it, a deviation pythermalcomfort does not have that changes no value:
    `clo_dynamic_iso(clo, met, v)` is it at `v_relative(v, met)`, and handing `clo_dynamic_iso` a `vr` would add the
    activity's share twice. "ASHRAE 55 corrects `clo × (0.6 + 0.4/met)`": rounded to 0.001, as upstream's
    `np.around`, so the rule is a step function (the clothing inverse below). The port also removed the old
    `clo_dynamic`, which answers "the library's own call", and made `v_relative` round half to even, as upstream does.
    "A table in core, keyed by `Standard`, holds one row per standard that corrects": three rows, ASHRAE 55-2023 and
    both ISO 7730 editions (`core/clothingCorrection.ts:39-44`), as the third revision records; the group is read by
    `clothingCorrectionOf` and `hasClothingGroup` (`core/modelDeclaration.ts:338-346`).
    "The share link writes it once", and "here the mode is in the link" among the recorded differences: rules for
    Phase 5 item 4, whose link does not exist yet.
    "(`core/applicability.ts:238` applies under the first mode alone)": the mapping is `reportedRow`
    (`core/applicability.ts:350-355`), which reports a `vr` row on the air-speed quantity the session's mode enters.
    Since `60f088f` the gate holds an entry of either mode to the info's `vr` row, so what reaches it is PMV
    (ASHRAE 55)'s operative-temperature limits alone, and no `clo` row is mapped (`:312-313`). "Already recorded at
    `src/models/pmvPpdAshrae.ts:22-28`": at `:21-27`.
    "Every call of the model takes the corrected value, the run, the scan and the zone alike": through one
    resolution, `resolveQuantities` (`core/libraryInputs.ts:29-51`), which `toLibraryInputs` (the run, the scan, the
    polygons zones) and the psychrometric builder (`core/charts/psychrometricChart.ts:111`) read. Its `clo` is the
    library's key, the dynamic value. So the third revision's "the clothing stays two quantities, `clo` entered and
    `clo_dynamic` derived" is not how the code holds them: both are entries, `clo` the first mode's and `clo_dynamic`
    the second's (`core/entryModes.ts:61-64`), `clo_dynamic` app-owned and listed by the drift test
    (`core/quantities.test.ts:19`); the value the first mode derives is never held, only handed to the model under
    `clo` (ticket 04's Comments).
    The second revision's inverse, "`v = vr − 0.3·(met − 1)` and `v = vr` at or below 1 met": `v_relative_inverse`
    (`src/temporary-library/v_relative_inverse.ts:48-53`) first asks whether still air gives `vr` and answers 0, and
    keeps nine decimals of the subtraction, so still air comes back 0 and not a hair either side (ticket 07's
    Comments). "Which the gate reads in every model and a switch lists": in every model whose declaration enters `v`
    (`everyBoundFor`, `core/applicability.ts:110-115`): both PMV models and Adaptive (ASHRAE 55), not Heat Index. In a
    model with the group the kind's bound is intersected with the converted one, and holds alone where the two leave no
    entry (`correctedEntryBoundFor`, `:187-201`), past 4.3 met on PMV (ISO 7730). An entered `vr` is held to the info's
    row alone, without its kind's bound; both PMV rows start at 0.
    "The clothing inverse is a bisection over the standard's own rule": and then a step neither revision names.
    ASHRAE 55's rule rounds, so the bisection lands on the lower edge of a run of clothing insulations corrected to
    one value, not on the entry; `clo_dynamic_inverse` returns the roundest decimal beside it that the rule corrects
    to exactly the target, and else the search's own answer raised to nine decimals
    (`src/temporary-library/clo_dynamic_inverse.ts:82-88`). So "a slot switched to dynamic clothing entry and back
    gives the model the same dynamic clothing" holds for an entry of two decimals under either rule. Under ASHRAE 55
    an entry of three decimals may come back as its neighbour, with the same dynamic value, and a dynamic value the
    rule never gives comes back as the next one it does, up to 0.001 clo more (ticket 08's open points 2 and 3). The
    second arises from a model switch: 1 clo at 2 met in still air on PMV (ISO 7730) is given as 0.8402 clo; carried in
    dynamic entry to PMV (ASHRAE 55) and through Adaptive (ASHRAE 55), it comes back as 1.050625001 clo, which ASHRAE
    55's rule gives as 0.841 (computed against the library; walked, the PPD read 17.92 % before and 17.95 % after).
    "Through a model without the group the dynamic clothing comes back unchanged too": by the rule of the model the
    slot leaves, which `rehearseSwitch` now takes (decision 32's note of the same day).
    "A 'Yes' moves the entry to its converted end": each bound is read at the values the "Yes" would leave, the gate
    asked again at the adjusted slot until a pass lists what the pass before did (`core/modelSwitch.ts:52-58`).
    *Recorded*'s "the '≥ 0' every air-speed row shows … until the converted bound replaces it": `60f088f` replaced it
    (walked: "0 – 0.97" on PMV (ISO 7730) at 1.1 met, "0 – 2" on Adaptive (ASHRAE 55)). A row shows "≥ 0" again only
    where the kind's bound holds alone, past 4.3 met on PMV (ISO 7730) (`core/applicability.ts:200, 397`), a metabolic
    rate its own row already marks out of range.
    "The work is … tickets 08 … and 09 …, ahead of 05": `dcc2909` and `60f088f`.
    The first paragraph's "switching back keeps the number, an entry convention of decision 21's kind, not an
    equation" is superseded by both revisions: each group inverts (`core/slot.ts:508, 545`).
    **Noted 2026-10-12 (decision 75).** The `clo_tout` calculator is decision 75 rule 1's, and what a calculator
    writes under dynamic clothing entry, left to Phase 5b above, is its rule 3: the clothing insulation, converted by
    the clothing group's switch, the same rule for every target.
    **Noted 2026-10-19 (decision 81).** The fourth of the four differences recorded above, ASHRAE 55's air-speed limit
    checked on the raw `v` where the library checks `vr`, closes in the library, not in the app: the library is to
    check the average air speed, which the app passes as `v` under either air-speed entry mode. The other three stand.
    *Withdrawn 2026-10-21 by decision 82: the difference stays recorded, not closed.*
    **Noted 2026-10-28 (decision 84's note of that day, rule 2).** The gate no longer holds an entered air speed or
    clothing insulation to the model's `vr` or dynamic clothing row converted into it: the entry is held to its kind's
    bound alone, and a run past the model's row is a violation on the entered row. An entered `vr` or dynamic clothing
    insulation is held to its row as it is. Both inverses stay, read by the entry-mode switch back.
    **Revised 2026-11-23 (decision 93, rule 1).** An entered air speed or clothing insulation is held to the model's
    row for `vr` or `clo`, unconverted; a run past the row after the correction is still a violation on the entered
    row.
    **Noted 2026-12-18 (IREQ's air speed).** Yehui decided. Overrides the first paragraph's "The air-speed correction
    is one equation for both standards … and needs no table": the air-speed correction is a rule per standard, one row
    per standard in `core/airSpeedCorrection.ts`, read by the standard the model's info lists first, as the clothing
    correction is. A standard without a row, and a model with no standard, keep `v_relative(v, met)`, so ASHRAE 55,
    ISO 7730 and every other registered model are given the `vr` they were. ISO 11079:2007's row passes the entered
    air speed to `vr` unchanged, and its inverse is the identity too, so under IREQ the relative air speed entry holds
    the number the air speed entry did. No declaration field (decision 104) and no library change.
    The evidence. ISO 11079:2007, read through its identical adoption GOST R ISO 11079-2015
    (https://meganorm.ru/Data/622/62292.pdf), names the input `va`, "air velocity", and carries the body's own movement
    in `vw`, the walking speed: A.14, "If walking speed is unknown or not applicable (stationary work), the air speed
    around the body from movements may be calculated: vw = 0.0052·(M − 58)". The standard's Annex F program (Lund
    IREQ 2008 ver 4.2) and R's `comf::calcIREQ`, from which pythermalcomfort's `ireq` was ported (pythermalcomfort
    issue #216), use the air speed as entered and add activity through the walking speed alone; pythermalcomfort's
    example call passes `vr=2, walk_sp=1.1`. The activity-generated air speed `0.3·(met − 1)` that `v_relative` adds
    is defined for the PMV function (ASHRAE 55-2020 addendum f, Normative Appendix B). Deriving IREQ's `vr` with
    `v_relative` therefore counted the activity twice. IREQ's default air speed is the example's 2 m/s as entered,
    where it was `v_relative_inverse(2, 175/58.15)`, 1.40 m/s.
    Across a model switch a slot keeps its entry and each model is given it by its own standard's rule: an air speed
    of 0.4 m/s at 2 met reaches IREQ as 0.4 and PMV (ISO 7730) as 0.7; an entered relative air speed reaches both as
    entered. The entry-mode switch converts by the rule of the session's model.
55. **A slot holds the number its row shows: at most two decimals in the displayed unit.** *Withdrawn 2026-10-01 by
    decision 56, before its tickets 03 to 06 landed; kept as written for the record.* Taken 2026-10-01 with the
    user after `.scratch/activity-adjusted-inputs/` ticket 09, ahead of the code. Amends ADR-0001 §4.6 ("the stored
    value keeps full precision and only the display text is formatted; therefore switching SI ↔ IP back and forth
    does not drift"), and notes decisions 32, 39, 45, 46 and 54.
    Three rules, the user's. The number a row shows and the number the library is given are the same number. Where
    a conversion's answer is finer than a row shows, no exact agreement is sought: the answer is taken at the row's
    precision, inside the bound where there is one. Where a conversion's answer is further outside the bound than
    that, it is left as it is, and the gate marks the row for the person to change.
    So every number written into a slot, and the session's atmospheric pressure, is first taken to two decimals of
    the unit the row is shown in, and stored as the SI of that number; state stays SI and the library is still
    called in SI alone. The writes are the person's entry when committed, a preset, a declared default, each entry
    group's conversion (temperature, humidity, air speed, clothing), a "Yes" on a model switch, and the unit-system
    switch, which rewrites every slot that holds values, compared or not, to two decimals of the new unit. One
    function in `core/` does it for all of them, and the precision is the one constant `core/numberFormat.ts`
    formats by; no second number is written for it. It rounds to the nearest; where the quantity has a bound and
    the nearest lies outside it, it takes the neighbour inside; a value further out is kept and marked.
    The range beside a row and in the switch dialog is written inside-rounded as well ("0 – 1.87" for a bound of
    1.875), so the range a person reads is the range the gate accepts.
    Not covered: a result, which is calculated at full precision and formatted when shown (decision 35), and the
    values a chart sweeps along its axes, which are not entries. `src/temporary-library/`'s inverses are unchanged;
    their nine decimals and their agreement with the library's rounding of 0.001 are that code's own.
    Why: ticket 09 met the difference three times. A bound's converted end was given to the model a hair over the
    bound (2.0000000004 clo), the range read "0 – 1.88" where 1.88 was stopped, and an entry of a fourth decimal
    was stopped though the model would have been given the bound. Each wanted its own rule while a slot held
    digits no row shows. With the slot holding the shown number all three go, and tests of exact restoration across
    a switch give way to tests at the row's precision.
    The deployed tool (live, version 2.5.10, read 2026-10-01; code at `e809c96`): its state is the input box, so
    what is shown is what is calculated (`static/js/global.js:779-783`), and an entry keeps the decimals it was
    typed with (0.6149 clo gives PMV −0.18, 0.61 gives −0.19). What the tool itself writes is rounded by the
    spinner to the box's step: a humidity-mode switch shows 14, 18, 0.01 and 1.6 for 50 %, and a unit switch there
    and back turns 0.15 m/s into 0.1 and 25.3 °C into 25.5. This decision keeps its principle and fixes the
    precision at two decimals for the person's entry and the tool's alike, so a unit switch there and back moves
    a value by no more than the last shown digit.
    Accepted with it: a result may move in its last shown digit on an entry-mode or unit-system switch; a
    vapour-pressure entry is as coarse as its unit, 10 Pa in kPa and about 34 Pa in inHg (0.3 % and 1.1 % of
    relative humidity at 25 °C), as the deployed tool's is (`global.js:610`), and a person who wants finer enters
    the humidity another way; the dew point's 0.1 °C is the library's (decision 46's note).
    Rejected: two decimals shown and three calculated, because the third is a digit the person cannot see that
    moves the result, and the range, a "Yes" and an entry would again differ by half a shown step; keeping full
    precision and making each conversion land inside its bound by its own arithmetic (an end parameter, an
    `at_most` on the inverse, both tried in ticket 09 and taken out), because it is machinery for a difference no
    row shows; rounding in the SI unit whatever the row shows, as `174de5a` does for a "Yes", because in IP the row
    would then show a rounding of another number.
    The work is a spec and tickets to follow; `174de5a` is its first piece.
56. **Two decimals are the app's one precision: for what a row shows, for what the gate judges, and for what a test of
    a shown number asserts.** Taken 2026-10-01 with the user, the same day as decision 55, withdrawing it before its
    tickets 03 to 06 landed (`.scratch/shown-precision/`; ticket 03's abandoned diff is kept there as
    `ticket-03-abandoned.patch`) and restoring ADR-0001 §4.6: a slot holds the full-precision SI number, and only the
    display converts and formats.
    Rules. (1) State stays full-precision SI; nothing written into a slot or the session's atmospheric pressure is
    rounded. (2) The gate compares a value and its bound's ends at the formatter's precision in the quantity's SI
    display unit (`Math.round(unit.fromSi(x) · STEPS_PER_UNIT)`, the unit `displayUnitFor(quantity, unitSystem.si)`,
    g/kg for the humidity ratio and not kg/kg), so a difference no row shows never closes it; `violationRows` drops a
    library warning whose value passes that comparison, since the library judges its bounds exactly, and drops it
    silently: the app's rule is at work, not a fault, and the console stays clean. (3) The range beside a row and in
    the switch dialog is the bound's ends formatted as any number is, nearest: "0 – 1.88" for 1.875, and the gate
    accepts what it reads. Where the unit shown is coarser than the SI display unit the gate judges in (inHg against
    kPa or Pa), the nearest end typed back could be stopped: so each end is asked of the gate's own comparison as if
    typed, and steps one shown digit inward when it would be stopped ("≤ 0.79 inHg" for 2700 Pa, whose nearest 0.8
    is 2709 Pa). One step suffices, since a coarser step crosses the finer one. *(Revised 2026-10-01 with the user
    after ticket 02's open point 1; a gate in the displayed unit was rejected as a parameter on every reader and a
    verdict that changes with the unit system.)* (4) A "Yes" moves a listed entry to the bound's end itself. (5) A test of a number a person
    can see asserts at the shown precision in SI (`toBeCloseTo(x, 2)` or `formatNumber` equality); a test of the
    app's own arithmetic (`core/units.ts`, `src/temporary-library/`) may pin tighter, because it verifies a formula,
    not a precision. The three tests that pin exact restoration across an entry-mode switch are rewritten at the
    shown precision; other tight pins are rewritten when touched.
    Why: decision 55's rule was one sentence but its mechanism was not. Rounding at every write needs the display
    unit and the gate's bound at each write, and the bound lives above the slot in the import graph, so the slot
    module took a callback (`Entry.boundFor`) and a two-pass write, and the unit-system switch became a write over
    every slot, trading zero drift for drift within the last digit. The three symptoms ticket 09 met were one fact:
    the gate compared exactly what a row shows rounded. One rounding in the comparison removes all three where 55
    needed a rounding at ten writes.
    Accepted: shown ≠ held below the shown precision (0.42 shown, 0.4238 given to the model) after a conversion or
    an IP entry, as the deployed tool for a typed entry; the gate's step in IP is the SI display unit's, so an air
    speed shown 394 fpm passes a range reading "0 – 393.7", and a pressure within the last inHg digit below its
    bound shows above a range end that stepped inward (0.8 beside "≤ 0.79"), not marked, reachable by a conversion
    only; a conversion truly outside its bound is marked and left to the person (decision 32). Withdrawn with 55: `shownNumber` and the inside-rounded range text (`11dad2a`,
    `b3abf9e`), the "Yes" on the shown end (`174de5a`), the unit-system parameter `2e45c2b` put on every writer.
    Kept: `formatNumber`, the one formatter, and its one constant.
    The work is `.scratch/one-precision/`, a commit per ticket: 01 `c59b51b` reverts `2e45c2b`, 02 `36573db` the
    gate, the pressure's check and the violation rows judge at the shown precision (`isShownBeyond`) and the range
    reads nearest, 03 `56bfbe2` a "Yes" lands on the end itself and `shownNumber` is removed, 04 `33c17d9` seven
    tests of a bound's end or a restoration assert at two decimals, 05 `2e78fa0` a range end steps inward where
    typing it back would be stopped; then `e45c686` names the gate's unit once and `fda8a9f` rewrites an eighth pin;
    06 read the documents against the code.
    **Noted 2026-10-01 (`.scratch/one-precision/` ticket 06).** Read against the code at `fda8a9f`. Rule 1 holds:
    outside tests and `src/temporary-library/`, `core/numberFormat.ts` is the only file that rounds (`git grep -nE
    "Math\.(round|floor|ceil|trunc)|toFixed|toPrecision" -- src ':!src/temporary-library' ':!*.test.ts'`), and no
    write calls it.
    Rule 2: the unit is named once, `gateUnitFor(quantity)` in `core/applicability.ts` (`e45c686`), and
    `violationRows` asks it of the row's `bounded` quantity, the one the warning's value and bound are of (`vr`
    under air-speed entry; both m/s). Rule 3 said more than the code in two places. The step is not only for a unit
    coarser than the one the gate judges in: rounding twice steps a finer unit's end too, where the end has more
    decimals than its SI display unit shows (a maximum of 10.0049 °C reads 10 in °C, its nearest 50.01 °F is
    10.0056 °C, which reads 10.01, so the range reads "≤ 50"). At each model's starting values the one range text
    the step changes is the water vapour partial pressure's in IP (ticket 05's review); a converted bound that
    moves with the entries, as the air speed's does with the metabolic rate, can land on such an end. And one step
    suffices for any unit, not because a coarser step crosses the finer one: the stepped number lies inside the end
    itself, and every display conversion is increasing, so the gate never shows it beyond the end. The step reaches
    the violation sentence as well, which writes its bound through the same `formatBound`. Rule 4: the end is
    picked by an exact `<` / `>` (`nearestEnd`, `core/modelSwitch.ts`), a direction for a row the gate already
    listed and not a second verdict on in or out of range; since conversions are increasing, a value shown beyond an
    end is beyond it exactly. Rule 5's "three tests" became eight assertions in five files: the three, four pins of
    ISO 7730's converted end at three decimals, and one bound's end at four (`33c17d9`, `fda8a9f`). What pins
    tighter outside `src/temporary-library/` is unit conversion, one humidity-mode conversion and chart geometry:
    23 lines in 5 files by `git grep -nE "toBeCloseTo\(.*, *([3-9]|1[0-9])\)" -- src ':!src/temporary-library'`
    (31 in 10 at `e37b217`), with `core/libraryInputs.test.ts`'s humidity round trip, whose digits are a table. In
    *Accepted*, the pressure is the water vapour partial pressure, and "a conversion" includes a value entered in SI
    and read in IP (walked: at 25 °C, 3.174 kPa typed in SI reads 0.94 inHg beside "0 – 0.93" and passes).
    **Noted 2026-12-17 (the review of 2026-12-14, finding 3).** A humidity entry the gate reads as its bound's end has
    that end as its relative humidity. Federico proposed on 2026-12-14, in pull request 45, that the model is given the
    end; Yehui decided on 2026-12-17 that the rule stands in `relativeHumidityOf` (`core/slot.ts`), so every reader of
    the slot's relative humidity has it. Rules 2 to 4 let a slot hold an entry that converts back a little past 100 %:
    at 25 °C the vapour pressure's bound reads "0 – 3.17 kPa", and 3.17 kPa is 100.02 %; a dew point or a humidity
    ratio cut to its end converts back to 100.00000000000001 % at some temperatures. `humidex`, `heat_index_schoen` and
    `sports_heat_stress_risk` throw for any relative humidity outside 0 to 100, and so does `psy_ta_rh`, through its
    dew point, so a switch of the humidity entry mode threw under every model with a humidity. The rule: where the
    relative humidity lies past an end of its kind's bound (decision 46) and the entry, in its own mode and by
    `isShownBeyond`, is not shown beyond either end of that bound, converted into its mode, the relative humidity is
    the end it is past. The slot keeps the entry at full precision (rule 1). The entry is judged in its own mode
    because 100.02 % reads beyond 100 %.

    This overrides, for such an entry alone, what decision 84's note of 2026-10-28 rejected, "running a relative
    humidity clamped at 100 %, a value no box shows": here the box shows the bound's end. Decision 61 rule 3 stands: an
    entry shown beyond its bound keeps its own relative humidity, so a scan still runs a supersaturated cell above
    100 %. Rejected: clamping every relative humidity to 0 to 100, which moved the Comfort zones' boundaries next to the
    saturation line past criterion 3b's tolerance and failed criterion 3c, and painted air that cannot exist as
    saturated air. Accepted: the relative humidity moves by up to half a shown step of the entry, 0.3 % for a vapour
    pressure at 15 °C and about 5 % at −20 °C. A model's own narrower `rh` row is not read; UTCI's, the only one today,
    is 0 to 100. The unit of the comparison is named here as well as in `gateUnitFor`, since `core/applicability.ts`
    imports `core/slot.ts`.
    **Amended 2026-12-18 (decision 61's amendment of this date; issue #57).** In the note of 2026-12-17, "a scan still
    runs a supersaturated cell above 100 %" holds for the psychrometric chart's scan alone: on a dynamic chart a cell
    whose held humidity entry is above saturation has no number.

Taken 2026-10-01, in the grilling of Phase 5 item 3 (the Explore page, the Bands panel and the Standard / Explore
split), ahead of the code; it also decided the two "Unscheduled" rows of `.scratch/review-after-4b/deferred.md`, as
notes under decisions 51 and 53:
    **Amended 2026-12-17 by decision 100.** For a result, a cell of the result table or a line of a chart's hover
    readout, two decimals are no longer the precision of what is shown; for an entry, a bound and the gate they are.

57. **Pages: Standard, Explore and Time-series are the app's pages, `core/page.ts` is their closed set, and one
    Session serves them all.** Taken 2026-10-01 with the user in the grilling of Phase 5 item 3, ahead of the code;
    renames ADR-0001 §4.2's `workspace.ts` sketch and §4.8's `"workspace"` key, and CONTEXT.md gains **Page**. A fact
    first: the deployed CBE tool has no Explore and no threshold editor. Its `/ranges` page varies one input over a
    min–max range by a step and overlays one fixed PMV ±0.5 zone per step, PMV only, saving nothing (`comfort_tool` at
    `e809c96`: `comfort.py:173-175`, `ranges.js:642-650`, `psychchart-ranges.css:1-17`). The only behaviour reference
    for Explore is the `refactor-draft` prototype's `ChartBandEditor.svelte`
    (`../comfort-tool-old/src/ui/components/chart/`), whose half-open intervals decision 31 already overrules, so
    nothing in this item is owed to parity.
    Rules. (1) `core/page.ts` holds `page.standard`, `page.explore` and `page.timeSeries` in the closed-set style.
    Which pages a model has is read, never declared: Standard needs `model.standard`, Explore every model has, and
    Time-series reads an optional `RegisteredModel.timeSeries?: true`, which no registered model writes, so the four
    declarations do not change. The route `/explore/:model` joins `/standard/:standard/:model`. (2) One `Session`,
    created once in `App.svelte` and handed to every page, so Compare, the three slots, the entry modes and the
    per-model chart settings survive a page change (`.scratch/compare/spec.md`, story 46). (3) Navigation is two
    groups of links, each link a (page, model) address: under Standard one link per standard, opening that standard's
    first registered model; Explore one link, keeping the current model. A link to where the person is does nothing.
    The model select lists the standard's models on Standard and every registered model, flat and in registry order,
    on Explore. There is no page switch apart from the links and no disabled state. (4) The Explore page shows the
    session's controls as Standard does (unit system, atmospheric pressure, the four entry modes), slot 1's input
    panel with no Compare button and no slot columns, the result table with one row, the chart controls with both
    declared charts selectable and the Bands panel (decision 59), and the charts of slot 1 alone. (5) A model switch
    asked for on Explore treats slot 1 as the one compared slot: the dialog lists its rows only, and slots 2 and 3 are
    converted and seeded as decision 52 treats a slot not compared. (6) Time-series is in v1, with PHS, and has no
    phase yet (the user, 2026-10-01: it may be scheduled later); its page, its own session and the PHS declaration
    are a grilling of their own, and the set's member and the optional field are all this decision lands of it.
    Rejected: Explore as a switch on the Standard page, like Compare, because the address must be able to name Heat
    Index, which has no Standard page; a disabled Standard tab for a standard-less model, because every link is an
    address and needs no state; remembering the last model used under a standard, one more table for a small gain.
    Why "page" and not "workspace": the documents already say "the Standard page" (23 times against 24 "workspace"
    by `git grep`), "surface" is the scanned chart's surface in this repository, "mode" is the entry modes' word,
    and "view" reads as a layer.
    **Noted 2026-10-02 (`.scratch/explore/` ticket 09).** Built as `eb9ecd4` (the page set, the Explore route, the
    session created in `App.svelte` and offered through `state/openSession.ts`) and `c6a38ae`, `e2877db`, `2ccbf7c`,
    `5e33d7e` (the navigation and the select), `.scratch/explore/` tickets 02 and 03. Read against the code at
    `3e397c8`, five sentences say more or other than it. Rule 1's "read, never declared" is `pagesOf(model)`
    (`core/page.ts:30`), which nothing outside its test calls: the navigation and the routes read the model's
    standard directly. Rule 2's "survive a page change" holds for a change made in the app, by a link, the select or
    the back and forward buttons; a typed address or a new tab is a document load, which starts a new session, and
    nothing carries one across a load until the share link (Phase 5 item 4). Rule 3's "one link per standard" is one
    link per standard an app table lists, in the table's order: `navigationStandards` (`routes/routeModels.ts:34`)
    names ASHRAE 55, then ISO 7730, the user's order (ticket 03's Comments); a standard it does not list has no link,
    and its models are reached by address and by the select. The table is written per standard, against decision 6's
    "nothing is written per standard", and names editions, so a model moved to another edition drops out of the
    navigation. Rule 3's "a link to where the person is does nothing" holds for a link whose address is the current
    one (`routes/inAppSwitch.ts:38-41`); a standard's link is marked current on any of its models (`isCurrentLink`,
    `routes/routeModels.ts:58`), and followed from one that is not the standard's first, it opens the first. And an
    Explore address naming no model (`/explore/<typo>`) opens the Standard page on the default model, as any address
    naming no model does.
    **Amended 2026-10-06 (decision 63).** Rule 2's "one `Session`, created once in `App.svelte`" is one session per
    tab at a time: the first address builds it from a share link, from the text the tab kept or from the model's
    defaults, and Reset, or a share link the person says yes to, replaces it with a new one. The note of 2026-10-02's "a typed address or a new tab is a
    document load, which starts a new session" holds for a new tab alone: a reload and an address typed into the
    tab keep the session.
    **Noted 2026-10-06 (`.scratch/share-link/` ticket 07).** Built as `a9daa48`, `44e41e1` and `fcb2ca8`,
    `.scratch/share-link/` tickets 03, 04 and 06. The session is not created in `App.svelte`: `Tab`
    (`state/tab.svelte.ts:101-123`) opens it at the first address and replaces it, and
    `App.svelte` creates the `Tab` and offers its open session through `state/openSession.ts`, as before. Where the
    browser refuses storage, a reload and a typed address still start a new session on the defaults
    (`state/keptText.ts:13-37`). A link opened
    from the app with a modifier key starts a new tab on the defaults (`window.opener` `null`; Chrome alone, ticket
    03).
    **Noted 2026-10-07 (the roadmap revised).** Rule 6's phase is the plan's Phase 5d, after Phase 5b and before
    Phase 6, with Phase 5c brought ahead of both; the grilling rule 6 asks for opens Phase 5d, and the library's PHS
    port (decision 22) follows it. The user, 2026-10-07: the calculators first, Time-series is not urgent.
    **Revised 2026-10-09 by decision 73.** The navigation is a sidebar menu, so the place reserved for Time-series is a
    line added to the menu's Tools group when the page exists; no placeholder item is shown (decision 73, rule 6).
    **Revised 2026-10-12 by decision 74.** Rule 3's "one link per standard" is one item per standard that has a
    registered model, in the order the registry first names each; the table the 2026-10-02 note describes is
    deleted. Rule 3's "flat and in registry order" on Explore is grouped by standard, in registry order, the models
    with no standard last; the Standard page's select stays one group.
    **Noted 2026-10-17 (decision 77's grilling, question 11; chart audit F12).** The deployed `/ranges` page, one PMV
    zone per step of one varied input and the inner and outer temperature range, has no counterpart in the app. It is
    scheduled, a grilling of its own after the remaining models and before Phase 6 (the rewrite plan's order of this
    date).
    **Revised 2026-11-23 (decision 93, rules 12 and 13).** Rule 6: `phs` is registered in the frontend review's round
    2, with a Standard page and an Explore page; Time-series stays in v1 as Phase 5d, PHS its first model.
58. **The page decides what the charts paint: Standard paints Comfort zones on every chart, Explore paints Bands on
    every chart, and a spec builder is told which by being given a Band list or not.** Revises decision 31's split,
    extending it to the psychrometric chart, and amends decisions 27 and 37. Rules. (1) On Standard the dynamic
    chart paints its Comfort zones for one drawn slot as it does for two or more, as contours of that slot's scan
    (`contouredZonesOf`); the one-slot band field goes (`core/charts/dynamicChart.ts`, the `request.slots.length ===
    1` branch). The psychrometric chart is unchanged. (2) On Explore the dynamic chart paints the Band list where it
    painted the classifier's bands, and the psychrometric chart becomes a scan: the model's `output` at every cell of
    a `GRID × GRID` field over the chart's temperature axis (`tdb`, or `operative_tmp` under operative entry) and the
    humidity ratio, each cell's `hr` converted to `rh` at the chart's atmospheric pressure, the cells above saturation
    (`rh` > 100) left unpainted, contoured by the same Band list. No Comfort zone is drawn on Explore. (3) The
    mechanism is data, not a flag: `ChartRequest.bands: BandList | null`. A builder given a list paints Bands, given
    none paints Comfort zones, and knows no page; the state layer writes "Explore ⇒ the model's Band list" once.
    (4) Hover: on Explore both charts read the two axis values, the number and the band the library's
    `classifyFromBins` puts it in on the edited list; on Standard the dynamic chart reads the two axis values and
    each slot's number, and the psychrometric chart still reads nothing until Phase 5 item 8. Cost: one scanned spec
    for the psychrometric chart and a saturation mask; the machinery (`scannedField`, `psy_ta_rh`, `BandTrace`) is
    there, and the scan is the dynamic chart's size, about 90 ms for PMV (ASHRAE 55). Rejected: keeping Comfort
    zones on Explore's psychrometric chart, which would make "Explore paints Bands" a sentence about one chart, and
    a `ChartRequest.page`, a branch in core on a word core need not know.
    **Revised 2026-10-02 (decision 61).** Rule 1's "the psychrometric chart is unchanged" and rule 4's "reads nothing
    until Phase 5 item 8" are superseded: on Standard the psychrometric chart paints its Comfort zones as contours of
    each drawn slot's scan and reads the temperature, the humidity ratio and each slot's number. Rule 2's "the cells
    above saturation left unpainted" is a cover over a field that is run everywhere.
    **Noted 2026-10-02 (`.scratch/explore/` ticket 09).** Rule 1 is built as `2a397c4`, rule 2 as `47498cb` (the
    dynamic chart) and `92d5408` (the psychrometric chart), and both are reshaped by decision 61's `d13fe36` and
    `76589c0`. "Explore paints Bands on every chart" and "no Comfort zone is drawn on Explore" hold for a chart the
    model scans: Adaptive (ASHRAE 55)'s polygons chart draws its Comfort zones on Explore as on Standard, since a
    model without a scan has no Band list (decision 37's note of 2026-10-01; pinned in
    `state/sessionPage.svelte.test.ts:143`). The cost paragraph's "one scanned spec for the psychrometric chart and a
    saturation mask" is one painting both builders share and a cover (decision 61, rules 2 and 3); `psy_ta_rh` draws
    the cover and the isolines and is not part of the scan, whose cells take their `rh` from the slot's own
    conversion; and "about 90 ms" measured 33.1 ms while the supersaturated cells were skipped (ticket 08) and 50.5 ms
    with every cell run (`.scratch/one-scan/` ticket 03), for one slot of PMV (ASHRAE 55) in Chromium 154.
    **Noted 2026-10-06 (decision 62; `.scratch/three-chart-types/` ticket 06).** The cost paragraph's `BandTrace` is
    gone (`6f61623`): a Band is a `contourFill` and a `contourLine` (decision 62's note).
59. **A Band list is the library's classifier plus a colour per band, built and changed only in `core/bands.ts`, one
    per model, edited in place in a panel named Bands.** Revises decision 31's "saved per (model, chart)" to one list
    per model, since both charts cut the same `output`, and replaces ADR-0001 §4.5's "Explore thresholds" rule.
    Rules. (1) Shape: `BandList` is a read-only copy of `ClassifierBins` — `edges`, `labels`, `right` — with
    `colors: readonly (string | undefined)[]`, `undefined` a band painted nowhere; the three arrays are of one length,
    pinned by a test; the edited list is handed to `classifyFromBins` as it is, so the app writes no inclusivity rule.
    (2) Home: `core/bands.ts`, pure functions from a list to a list — `bandListOf(bins)` (the default: a copy,
    coloured by position from the classifier's palette, decision 60), `moveEdge`, `addEdge`, `removeEdge`, `setLabel`,
    `setColor` — held by `ChartState.bands`, so it is kept per model across a model switch as the axes are, carried
    by the share link for the current model (Phase 5 item 4), and returned to `bandListOf` by the panel's Reset; the
    page's Reset (Phase 5c) returns it with the rest. (3) The panel: inline beside the chart, every edit effective at
    once (ADR-0001 §2: Standard and Explore have no calculate button; the prototype's modal, Apply and Cancel are not
    ported). One row per band with its label, its colour (a native colour input and a "no colour") and its upper
    Edge; the first band has no lower Edge; the last Edge (10, 1000) is editable and kept by default. Add inserts an
    Edge at the midpoint of the chosen band: the upper half keeps the label and colour, the lower half has an empty
    label and no colour. Remove deletes a band's upper Edge, merging it into the band above; the last band merges
    into the one below. An Edge typed must fall strictly between its neighbours, else it is refused and the old value
    kept, marked as an out-of-range entry is; it is typed in the display unit at two decimals (decision 56). Colours
    are assigned by position once, at the default; after that each band carries its own, so an Add recolours
    nothing. (4) A polygons chart has no Band list and no panel. (5) On screen the panel is "Bands"; the glossary's
    exception for "threshold editor" is removed, and the plan's item title stays as history. Rejected: a record per
    band (`{ label, color, upper }`), more readable but converted back to the library's shape at every
    classification; reassigning colours by position after an edit, which recolours every band on an Add; sorting
    what was typed, as the prototype did.
    **Noted 2026-10-02 (decision 61).** "Both charts cut the same `output`" is now the declaration's shape: the
    classifier the list copies is `model.scan.classifier`.
    **Noted 2026-10-02 (`.scratch/explore/` ticket 09).** Built as `47498cb` (`core/bands.ts`, the list on
    `ChartState`, `ChartRequest.bands`) and `9f95582` (the panel, `ui/inputs/BandsPanel.svelte`), tickets 06 and 07.
    Read against the code at `3e397c8`, these sentences say more or other than it. Rule 2's `addEdge` takes the
    classifier too, for the first band: that band is open below, so the new Edge is the midpoint between its upper
    Edge and the classifier's default Edge next below it, else one unit below its upper Edge (`core/bands.ts:46-63,
    95-98`). It reads the default, not the edited list: Add on PMV's first band splits it at −3.5, and after its upper
    Edge is moved to −2, at −2.25, halfway to the default's −2.5. "Carried by the share link" and "the page's Reset"
    are not built (Phase 5 item 4, Phase 5c). Rule 3's "inline beside the chart": the panel sits under the chart's
    legend (`routes/ExplorePage.svelte:80-84`), where Phase 5c places it. "Refused and the old value kept": the box
    commits at every keystroke (`ui/inputs/NumberInput.svelte:62`), as every number box does, so a typed prefix that
    falls between the neighbours moves the Edge before the whole number is refused; typing 1.6 for Neutral's Edge at
    0.5 moves it to 1, and 1.6 is then refused. "Typed in the display unit at two decimals (decision 56)": the Edge is
    shown and typed through the one formatter, but the refusal is `moveEdge`'s strict comparison at full precision
    (`core/bands.ts:40`), not `isShownBeyond`'s; in IP, 129.2 °F for Heat Index's Edge at 41 °C converts to
    53.99999999999999 °C, under the Edge at 54, so it is accepted and two Edges read 129.2. The user chose to keep the
    full-precision refusal (ticket 07's Comments). Rule 4's "a polygons chart has no Band list and no panel" is read
    off the model: a model with a scan has a list (`state/session.svelte.ts:148`) and the panel shows under both its
    charts, and a model without one offers polygons charts only (decision 61, rule 1).
    **Amended 2026-10-06 (decision 63).** Rule 2's "carried by the share link for the current model" is a link
    copied on the Explore page: Standard reads no Band list, so its link carries none, and the text the tab keeps
    holds the list of every model the session has been on. "The page's Reset (Phase 5c) returns it with the rest"
    is built with the link (decision 63, rule 8); its look and place stay Phase 5c's.
    **Noted 2026-10-08 (decision 67).** Rule 3's "inline beside the chart": the panel stays under the legend as a compact
    table, and its heading row is where B6's dialog will be opened from (decision 67, rule 4).
    **Noted 2026-10-12 (`.scratch/shell/` ticket 11).** Rule 3's "inline beside the chart" and rule 2's "the panel's
    Reset" are superseded by decision 73, rule 8: since `4128fc0` the panel is the table alone inside a generated
    dialog opened by the Bands button on the chart card's heading row, titled Bands, with Reset bands and Close in its
    footer; every edit is still effective at once, under the open dialog, until B6's grilling decides otherwise. Rule
    4's "no Band list and no panel": on such a model the Bands button is disabled, not hidden, so the heading row's
    controls keep their places across a model switch (decision 73's note of this date).
    **Noted 2026-10-17 (decision 77's grilling, question 14; chart audit F13).** A band whose label is empty reads
    "Unlabelled band" in the legend and the hover, one entry in `text/copy.ts`; it read as a blank swatch and a blank
    last line.
    **Noted 2026-10-27 (decision 84 rule 6).** An edit is no longer effective at once: the Bands dialog edits a copy,
    written by Apply and discarded by Close.
    **Revised 2026-11-27 (decision 94, rules 3 and 4).** One Band list per output a model's scan declares, not one
    per model, and never fewer than one band.
60. **A classifier's colours come from a palette table keyed by the classifier object, one colour family per
    classifier read at its band count; the colours are ColorBrewer's, copied, not a dependency.** Closes `P004`,
    ticket 17's note on the "none" swatch and `.scratch/compliance-column/` 01 and 02; amends decision 8 and
    ADR-0001 §4.3. Facts: three of `core/bandPalette.ts`'s seven fills (`#0571b0`, `#92c5de`, `#f4a582`) are
    ColorBrewer RdBu's, so the CBE palette already drew on it; the registry's classifiers are the thermal-sensation
    bins (7, shared by both PMV models), Heat Index's (5), ISO 7730's categories A, B, C and none (4, the table's
    swatch only) and, in Phase 6, UTCI's (10), on which the seven-colour palette throws today. Rules. (1)
    `core/bandPalette.ts` holds a table keyed by the library's bins object, by identity as the quantity table is,
    whose entry names a colour family and whose colours are read at `labels.length`: diverging (RdBu) for a scale
    around neutral — thermal sensation, UTCI — and sequential (YlOrRd) for a one-sided one — Heat Index, the ISO
    categories. (2) The ColorBrewer arrays the table needs are copied into the file with their attribution (Apache
    2.0); no `d3-scale-chromatic` (AGENTS.md: no dependency for a few lines). (3) The thermal-sensation entry keeps
    the CBE fills for now; whether it becomes RdBu's seven is Phase 5c item 3's one palette. (4) A classifier not in
    the table throws, naming it, as today; a new classifier lands in the table ahead, its own commit with a test, as
    a new quantity lands in `core/quantities.ts`. (5) ISO's "none" has no swatch: a category past the last Edge is
    unclassified, not neutral. The table's category swatch and the chart's zones, painted in the slot's hue, are not
    made to match; the legend is the key. Rejected: the declaration naming its palette, which puts appearance in the
    one file a model author writes; a ramp interpolated by band count, which cannot say that Heat Index's first band
    is "no risk" and not "neutral".
    **Noted 2026-10-02 (`.scratch/explore/` ticket 09).** Built as `e39791a` (ticket 05). Read against the code at
    `3e397c8`, five sentences say more or other than it. The facts' "the thermal-sensation bins (7, shared by both PMV
    models)" are two library objects, ISO's with `right: false` and ASHRAE's with `right: true`; what they share is
    the table's entry. "On which the seven-colour palette throws today" no longer holds: there is no seven-colour
    palette, and UTCI's bins throw because the table has no entry for them (`core/bandPalette.ts:92`). Rule 1's
    "diverging (RdBu) for … thermal sensation, UTCI" is rule 3's exception and Phase 6's entry: thermal sensation keeps
    the CBE fills (`palettes.cbeSensation`), UTCI is not in the table, so the diverging entry
    (`palettes.diverging`, `:58`) paints no registered classifier yet, only a test's. The ISO categories are read at
    `labels.length`, four, with the fourth, "none", unpainted (`palettes.sequentialCategories`, `:62`), so A, B and
    C are YlOrRd-4's `#ffffb2`, `#fecc5c`, `#fd8d3c`. `bandColors(bins, table)` (`:84`) takes the table as an optional
    parameter, which only the ten-label test passes. And "closes `.scratch/compliance-column/` 02" closes its swatch
    half: a category of `NaN` (|PMV| ≥ 10) still prints "ISO 7730 category: NaN", now with no swatch; whether it
    reads a dash or is left out is undecided.
    **Noted 2026-10-07 (`.scratch/open-points.md` D2).** Decided: a classified output whose category is none of its
    classifier's labels reads "—" (`copy.notAvailable`), with no swatch. Today that is only ISO 7730's `NaN` at
    |PMV| ≥ 10, which the library returns with `limit_inputs: false` for inputs inside the standard's applicability
    (pmv −31.45, `tsv` "Cold" at tdb 10, tr 10, vr 1, rh 0, met 0.8, clo 0). A dash keeps a compared slot's row in
    line with the others, where leaving the entry out cannot tell "no category" from "no such output". Rejected: an
    `Infinity` final edge in the library, since a Band list copies the classifier's edges, the share link refuses a
    non-finite one (`core/shareLink.ts:360`) and JSON cannot write it. This closes `.scratch/compliance-column/` 02's
    text half; the code is not yet written.

    **Amended 2026-10-08 (decision 66).** Rule 3's "for now" is closed: thermal sensation reads RdBu-7. Rule 1's
    reading at `labels.length` is refined by decision 66's rule 4, a sequential family read at one more than the count
    without its lightest colour, a diverging family centred on the band its table entry names as neutral; that is
    `.scratch/open-points.md` D15's answer.
61. **Every chart that is not declared polygons is one scan, contoured: the psychrometric chart's Comfort zones are
    contours of the same scan its Bands are, the zone solver and the root finders are deleted, and the scanned
    output is declared once, on the model.** Taken 2026-10-02 (`.scratch/explore/` ticket 08's open point 1;
    `.scratch/one-scan/`). Revises decision 58's rule 1 ("the psychrometric chart is unchanged") and rule 4 ("reads
    nothing until Phase 5 item 8"); amends decisions 24, 27, 37 and 59, ADR-0001 §3's boundary table, §4.4, §4.7, §5
    and acceptance criterion 3. Facts. On Explore the psychrometric scan left its supersaturated cells `NaN`, so the
    bands stopped at cell resolution under the saturation line while Standard's solved polygons met it exactly: two
    accuracies for one boundary, and two mechanisms to carry. Measured 2026-10-02 (ticket 08's Comments): a 51×51
    contour of the library's PMV sits within 0.0093 °C of the deployed tool's vertices for every ISO 7730 zone, within
    0.0149 °C for three of the four ASHRAE 55 zones and 0.0228 °C for the fourth, where the two-decimal
    `cooling_effect` makes PMV a staircase (a step of up to 0.0048 PMV, about 0.016 °C) that no grid locates
    (0.0333 / 0.0210 / 0.0169 °C against bisection at 51 / 101 / 201 points); the full scan, supersaturated cells run
    too, is 50.0 ms for one slot of PMV (ASHRAE 55) and 219.8 ms for three (Chromium 154); PMV is finite and smooth
    above 100 % (25 °C: −0.10 at 90 %, 0.74 at 200 %). pythermalcomfort 4.6.0 ships `plots.PsychrometricPlot`, whose
    boundaries are bisected row by row (`plots/matplotlib/_boundaries.py`: "Rasterising the whole plane and
    contouring it makes every edge out of grid cells") and which hides the supersaturated region under a white fill
    from the smooth saturation curve; jsthermalcomfort has no plots module. Rules. (1) The scanned output is the
    model's: `scan: { output, classifier, comfortZones? }` on the declaration, one per model, each field named for the
    CONTEXT.md term it holds and not for the page that paints it, which decision 58 decides. A psychrometric chart
    declares nothing but its type; a scanned dynamic chart its `axes`; a polygons chart `axes` and its
    `comfortZones` function, renamed from `zones` because Adaptive's acceptability zones are Comfort zones drawn as
    polygons. A registry-wide test holds that a model declaring a psychrometric chart has `scan.comfortZones`.
    *(Revised 2026-10-02 with the user before ticket 01 landed: `bands` → `classifier` and `zones` → `comfortZones`,
    on the scan and on the polygons chart; naming the fields for the page, `exploreBands` and `standardZones`, was
    rejected as tying the declaration to the page decision 58 decides, and `complianceZones` as a word CONTEXT.md
    avoids.)*
    `DeclaredScannedChart` goes; `core/bands.ts`, the session's classifier and the Standard page's zones read
    `model.scan`. (2) One `ScanFrame` — the model, the output, the two swept quantities each with its range, the
    entry modes and the pressure — one `scannedField`, and one painting of a field, Bands given a list and else the
    Comfort zones as contours, with its hover grid, that both builders share; a builder adds its axes and its chrome.
    The psychrometric frame locks x to `temperatureMode.axis`, y to `hr` over the range drawn at the pressure, and
    the humidity entry mode to `humidityMode.humidityRatio`, so the slot's own conversion gives each cell its `rh`
    and the scan knows no psychrometrics. The state keeps one frame and one scan per slot; `chartSpecOf`'s
    `scanned` boolean goes. (3) A supersaturated cell is run at its true `rh` above 100. The region above the
    saturation line is covered by one path filled in `chartInk.ground`, with no legend entry and hover off, drawn
    under the saturation line, on both pages; the hover grid reads "—" and no band at `rh` > 100. A zone's outline
    runs on under the cover, so its top edge is the saturation line itself. A model that returns `NaN` above
    saturation falls back to the cell-resolution edge, alone. (4) On Standard the psychrometric chart scans every
    drawn slot and paints each slot's Comfort zones as contours of its own scan, as the dynamic chart does (decision
    50); its hover grid reads the temperature, the humidity ratio and each slot's number, which is Phase 5 item 8,
    landed; where the readout sits stays Phase 5c item 6. On Explore the readout is unchanged. (5)
    `pmv_psychrometric_zone.ts`, `root_finding.ts` and their tests are deleted; `chart-online.json` stays in
    `src/temporary-library/` as the deployed tool's record. The app does not follow pythermalcomfort's `plots`
    here: one app draws one boundary one way, and `plots` is presentation, not a calculation decision 21's test
    would send to the library. (6) ADR-0001 acceptance criterion 3 becomes two. 3a, rendering, against the library:
    on every grid row, the library's PMV at the contour's crossing of a zone's limit differs from the limit by at
    most a bound in PMV, per model — a candidate 0.005 for PMV (ISO 7730), whose kernel is smooth, and 0.01 for PMV
    (ASHRAE 55), one staircase step plus interpolation — measured in the ticket before it is fixed, as the
    2026-09-28 widening was. 3b, oracle, against the fixture: the crossing on each fixture vertex's row differs from
    the deployed tool's vertex by at most 0.02 °C for ISO 7730 and 0.03 °C for ASHRAE 55, a loose bound that holds
    the kernel difference and the rendering together and catches a wrong binding, not a precision. (7) Decisions 28
    and 29 stand: `GRID = 51`, and the 300 ms line is one scan. Rejected: keeping the solver for the Standard page,
    two accuracies for one boundary; clamping supersaturated cells to `rh` = 100 as `plots` does, which needs a hook
    the shared scan has no place for; a top edge in the zone's own line along the saturation line, which needs the
    crossings, which is root finding again; `GRID = 101`, which halves nothing on the staircase; an `output` on the
    psychrometric chart, a field with one legal value; a scan per chart with the psychrometric frame borrowing the
    dynamic chart's `output`, which keeps three cross-reads between the two chart declarations where the glossary
    says a Band list and a Comfort zone are the model's.
    **Noted 2026-10-02 (`.scratch/explore/` ticket 09).** Built as `.scratch/one-scan/` tickets 01 to 04: `c5bcbf0`,
    `bbc7c08`, `21edd69` and `c6acfbc` (the scan on the model), `d13fe36` (one frame, one scan per slot, the cover),
    `76589c0` (Standard's psychrometric zones as contours, its hover grid) and `3e397c8` (the solver deleted, criterion
    3 as two tests). Read against the code at `3e397c8`, these sentences say more or other than it. The facts' "PMV is
    finite and smooth above 100 %" holds for PMV (ISO 7730) only. PMV (ASHRAE 55) is finite there but not smooth: its
    two-decimal `cooling_effect` returns 0, 0.01, 0.05, 0.02 and 0.07 across 0.3 °C at 30 g/kg, and the step in PMV per
    0.01 °C departs from its neighbours' by at most 0.0005 at 90 to 100 % but by 0.034 at 105 %, 0.055 at 120 % and
    0.105 at 150 % (ticket 04's Comments). The cover hides that region, and 3a compares at or below saturation only.
    Rule 1's "`core/bands.ts` … read `model.scan`": `core/bands.ts` takes the classifier, and `ChartState` reads it off
    `model.scan` (`state/session.svelte.ts:148`); the registry-wide test is at `core/modelDeclaration.test.ts:86`, and
    "a model declaring `comfortZones` scans `pmv`" is held by the field's JSDoc alone (`core/modelDeclaration.ts:137`),
    since the `pmv` check went with the solver. Rule 2's "locks … the humidity entry mode to
    `humidityMode.humidityRatio`": the frame has no humidity field; sweeping `hr` makes `withEnteredValues` put each
    cell in the humidity-ratio mode. "The state keeps one frame": it does (`state/compute.svelte.ts:134`), and each
    builder builds the frame again from the request (`core/charts/dynamicChart.ts:128`,
    `core/charts/psychrometricChart.ts:84`). Rule 3's order, as drawn: the paint, the hover grid, the cover, the
    isolines with the saturation line last, the markers; the mask is `hr_to_rh > 100` (`:88`) and the cover's edge
    `psy_ta_rh` at 100 %. Rule 3's "a model that returns `NaN` above saturation falls back to the cell-resolution
    edge": a `NaN` cell is drawn as no number (`core/charts/specParts.ts:138`), but no registered model returns one
    there and no test pins the fallback above saturation. Rule 6 is two tests in
    `core/charts/psychrometricChartAccuracy.test.ts`: 3a on every grid row at or below saturation, its bounds fixed at
    the candidates, 0.005 and 0.01, and kept in the test beside the two PMV models it imports, so the next model
    declaring a psychrometric chart edits that file; 3b on each side's eleven recorded vertices, the 100 % corner
    included and the saturation-line run between the corners not. The measurements are in ADR-0001 §7's note. The full
    scan as built, PMV (ASHRAE 55) at its defaults, is 50.5 ms for one slot and 234.2 ms for three (Chromium 154,
    ticket 03), against the 50.0 and 219.8 ms measured for this decision; the 300 ms line stands.
    **Amended 2026-10-02 (decision 62).** "Every chart that is not declared polygons" is every chart but the adaptive
    chart. Rule 2's one painting hands over its fills, its outlines and its hover grid apart, and rule 3's order is
    decision 62 rule 3's: the fills, the isolines at 10 to 90 %, the outlines, the hover grid, the cover, the
    saturation line, the markers.
    **Noted 2026-10-06 (`.scratch/three-chart-types/` ticket 06).** Built as `fd36196` and `c1186a9`. The painting
    hands over its legend entries beside the three groups (`FieldPaint`, `core/charts/specParts.ts:97`), and the order
    is the spec's (`core/charts/psychrometricChart.ts:146`), drawn so on screen by the Plotly adapter's `zorder`
    (`4f97433`; decision 62's note).
    **Amended 2026-10-17 (decision 77 rule 1).** On the Standard page a zone leaves out every cell whose run breaks a
    bound; the hover grid still reads the cell's number.
    **Noted 2026-10-17 (decision 77's grilling, questions 9, 15 and 16; chart audit F10, F11 and F16).** (a) The
    dynamic chart's zone runs down to 0 m/s, where the deployed air-speed chart starts its polygon at 0.1 m/s
    (`ASHRAE/vel-top-chart.js:241, 281, 354`), its tracer's starting point and no bound of the standard: there PMV is
    Fanger's, the grid's crossing lies within 0.0003 °C of the library's root and the library's within 0.0005 °C of
    the deployed kernel's (`.scratch/chart-verification/evidence/scripts-merge/lowv.cjs`). (b) Rule 6's bounds hold on
    the fixture's conditions. Off them PMV (ASHRAE 55) lies 0.0375 °C from a deployed vertex at 1.2 m/s, and a 3a
    residual reaches 0.051 PMV where `cooling_effect` jumps along a row near 91 % rh, so PMV crosses its limit three
    times; the library, pythermalcomfort and the deployed tool jump alike. The case goes upstream; the fixture is not
    widened. (c) The hover grid reads no wet-bulb temperature, dew point or enthalpy, which the deployed box reads at
    the pointer; rule 4 lists all it reads. (d) The rewrite plan's Verification tolerances, 0.01 and 0.02 °C, were
    older than rule 6's 0.02 and 0.03 °C, and now read them.
    **Amended 2026-10-18 (decision 78).** "Contoured" is traced by the app (decision 78 rules 1 and 2). Rule 3's
    fallback to the cell-resolution edge for a model returning `NaN` goes: where the number stops being finite, the
    boundary is bisected like a bound. Rule 6's 3a reads the traced vertices on a limit, and a criterion 3c joins it
    (decision 78 rule 7).
    **Revised 2026-11-23 (decision 93, rules 4 and 8).** A scan whose output the library does not classify paints
    nothing on Explore until the person adds an Edge. A cell a Comfort zone leaves out for a broken bound reads the
    Violation's sentence in the hover readout.
    **Revised 2026-11-27 (decision 94, rules 1 and 2).** A scan declares the outputs Explore may paint, the first
    the one Standard scans; an output without a Classifier paints one band up to its declared Edge.
    **Amended 2026-12-18 by decision 102 (rule 5).** A frame's two quantities are swept over the Shown range, where
    the axis has one.
    **Amended 2026-12-18 (issue #57).** A dynamic chart gives no number to air above saturation. Yehui decided on
    2026-12-18, in the grilling of issue #57. This amends rule 3 here, decision 56's note of 2026-12-17 and decision 77
    rule 1, notes decision 51's note of 2026-10-01, and states the one rule that the hover of decision 58 (rule 4), the
    line under the plot of decision 83 (rule 1) and the Violation's sentence of decision 93 (rule 4) each follow.
    GLOSSARY.md gains **Above saturation**. The evidence is in `.scratch/issue-57-saturation/`.

    Facts. A dynamic chart with a temperature on one axis and no humidity on the other holds the slot's humidity entry
    while it sweeps the temperature, so the entry is above saturation at every temperature below its dew point; rule 3
    ran those cells and the dynamic chart has no cover. Measured at `2bc52afe` and 101 325 Pa on each model's default
    slot, over every pair of axes the picker offers and both temperature entry modes (`measure.out.txt`): of 2 601
    cells, 357 for PMV (ASHRAE 55), 510 for PMV (ISO 7730), 459 for PHS, 408 for the sports heat stress risk and 1 632
    for UTCI under humidity-ratio, dew-point and vapour-pressure entry; and 714, 1 020, 918, 816 and 1 734 under
    wet-bulb entry, where the wet bulb is above the dry bulb and `rh_from_wet_bulb` answers 100 %. Under
    relative-humidity entry there are none. In every row the cells are those whose humidity entry `outOfRangeRows`
    lists, the entries the input panel refuses. Their Violations name other bounds, `v` for PMV (ASHRAE 55) and `pmv`
    for PMV (ISO 7730); UTCI alone has an `rh` row, and it reports none under wet-bulb entry. A Comfort zone took such
    cells in: at the defaults under humidity-ratio entry, 18 on PMV (ASHRAE 55)'s `tdb` × `tr` chart and 50 on its `tdb`
    × `clo` chart, and 52, 186 and 247 on PMV (ISO 7730)'s `tdb` × `tr`, `tdb` × `met` and `tdb` × `clo` charts. On
    screen, PMV (ASHRAE 55) at 70 % and 1.0 clo, switched to humidity-ratio entry (13.92 g/kg), drew its `tdb` × `v`
    zone from about 14.6 °C, and the hover at 17.8 °C read "PMV: -0.07" and no sentence. On Explore, UTCI under
    humidity-ratio entry read "UTCI: 123.4 °C" and "extreme heat stress" at −20 °C. The sports heat stress risk already
    drew its cells blank and read "—" under humidity-ratio entry, the library throwing for a relative humidity above
    100.

    The deployed tool and pythermalcomfort hold the relative humidity over such a sweep. The deployed tool
    (`comfort_tool` at `e809c96`) converts the entry to relative humidity once, at the entered air temperature
    (`static/js/ASHRAE/ashrae.js:553`), and its air-speed, heat-loss and SET charts pass that value at every temperature
    (`ASHRAE/vel-top-chart.js:227`, `ASHRAE/heat_loss_pmv.js:31-39`, `ASHRAE/set_output_chart.js:49`): run locally with
    0.018 kg/kg entered at 25 °C, a dew point of 23.23 °C, its air-speed chart's zone ran from 19.75 to 26.55 °C.
    pythermalcomfort (`48b8be6`) fixes only arguments of the model function (`plots/matplotlib/_base.py:296-304`), which
    takes `rh`: `set_params(hr=…)` raises `ValueError`. Both draw the psychrometric zone's corner on the saturation
    curve: the deployed tool solves a vertex at 100 % (`static/js/psychchart.js:677-690`), and `PsychrometricPlot` runs
    the cells above saturation at 100 %, covers them in white and clips its boundary lines along the curve
    (`plots/matplotlib/psychrometric.py:309-312, 436-463`). ASHRAE 55-2023's Figure 5-4 is captioned "at humidity ratio
    0.010", as `.scratch/chart-verification/evidence/parts/B-research-ashrae-airspeed.md:36` quotes it.

    Rules. (1) A cell of a scan is above saturation where the slot holds a humidity entry the scan does not sweep and
    that entry, in its own mode and by the gate's comparison (`isShownBeyond`), is shown beyond the end that a relative
    humidity of 100 % converts to in that mode, at the cell's dry-bulb temperature, the operative temperature under
    operative entry, and at the atmospheric pressure. The entry is judged, not the relative humidity it converts to, so
    a wet bulb above saturated air's is included. The end is relative humidity's own, its kind's 0 to 100: a model's
    narrower `rh` row stays a bound of decision 77 rule 1. (2) Such a cell has no number, as a failed run has none: the
    model is not run there, at a grid point and between grid points alike. So no Band paints it and no Comfort zone
    takes it in, slot by slot, on Standard and on Explore, and a region ends there where decision 78 rule 1 bisects the
    end of a finite number. (3) Rule 3 stands where the scan sweeps the humidity, on the psychrometric chart: its cells
    above saturation are run at their true `rh` and covered. (4) The humidity entry stays held over the sweep
    (GLOSSARY.md, **Entry mode**). (5) What a chart says of a cell follows one rule. A chart has one hover grid, which
    reads the two axis values and then, slot by slot, what the chart drew at the cell. A cell with a number reads it,
    and on Explore its Band. A sentence is added only where the number alone would contradict the drawing: where a
    Comfort zone leaves out a cell that has a number, the readout gives the Violation's sentence. A cell with no number
    reads "—" and nothing more, whatever took the number away: air above saturation on either scanned chart, or a failed
    run. A line under the plot appears only where none of a slot's Comfort zones has a region. So the dynamic chart
    gains no cover, no saturation line and no sentence.

    Decision 77 rule 1's "paint the whole field" is the whole field less the air above saturation. Decision 56's note of
    2026-12-17, "a scan still runs a supersaturated cell above 100 %", holds for the psychrometric chart's scan alone.
    Decision 51's note of 2026-10-01 stands: the dynamic chart's humidity axis is `rh`.

    Accepted: under humidity-ratio, dew-point or vapour-pressure entry a chart is blank below the entry's dew point: at
    UTCI's defaults, 1 632 of its 2 601 cells. A Comfort zone's corner where its limit meets that boundary inside a cell
    is cut within the cell, as decision 78 rule 3 cuts it at a bound. Rejected: leaving the cells to their Violations,
    which name other bounds; holding the relative humidity over the sweep, as the deployed tool and pythermalcomfort do,
    which gives a cell another air than the input panel gives at the same temperature, 50 % where the entry is 113 % at
    12 °C under the defaults; one cover as the psychrometric chart's, where each compared slot has its own dew point; no
    number above saturation on the psychrometric chart as well, its cover removed, since its regions would then end at
    the saturation line as they end at a bound, where decision 78 rule 3 cuts a corner inside a cell, and criterion 3b
    compares the zone's 100 % corner with the deployed tool's vertex; a reason on hover or a saturation line on the
    dynamic chart, each outside rule 5; asking the library to refuse a relative humidity above 100, which
    pythermalcomfort's `pmv_ppd_ashrae` takes, returning a PMV of −1.02 at 113 %.

    **Noted 2026-12-18 (`.scratch/issue-57-saturation/` tickets 01 to 03).** Built on
    `fix/dynamic-chart-above-saturation`. `22c5b625` gives `core/slot.ts` the one answer, `isAboveSaturation`;
    `8c01c759` has `scannedField` (`core/charts/scan.ts`) leave a point above saturation unrun; `e5821f3e` and
    `41cfa074` are two code reviews' fixes to tests and to comments; `65a803ca` and `bfb396dc` are the paragraphs in the
    Standard page's and the Explore page's Documentation topics, written by Gemini; `641b468c` has GLOSSARY.md's
    **Comfort zone** say a zone also stops where a cell has no number. The tests are
    `core/charts/scanAboveSaturation.test.ts` and `core/slot.test.ts`; one case reads the registry and names no model,
    and since `262c356a` it walks the pairs of axes that sweep the air temperature and no humidity. What the note above
    says more or other than the code:
    "Where the slot holds a humidity entry the scan does not sweep" (rule 1): the scan reads its frame, not the slot.
    Where neither swept quantity is a humidity quantity (`isHumidityQuantity`), each point's slot is asked
    `isAboveSaturation`, which is false of a slot that holds no humidity and of one under relative-humidity entry.
    "By the gate's comparison (`isShownBeyond`)" (rule 1): the comparison is the gate's; the bound is not.
    `isAboveSaturation` converts relative humidity's own 0 and 100, with the function `relativeHumidityOf` converts
    them with, where the gate converts the model's `rh` rows (`humidityEntryBoundFor`, `core/applicability.ts`). It
    repeats the gate's rule that an entry has no bound where the converted ends come out inverted. It does not repeat
    the gate's rule that a mode which reads the atmospheric pressure has no bound while that pressure is out of range;
    the atmospheric pressure box cuts a typed value to its range.
    "At a grid point and between grid points alike" (rule 2): one function in `scannedField`, `outputsAt`, answers a
    cell, a bisection step and a saddle cell's centre.
    "Air above saturation on either scanned chart" (rule 5): two mechanisms give the one reading. The psychrometric
    chart's cells are run and its hover is masked (`fieldPaintFor`'s `isMasked`, unchanged); the dynamic chart's cells
    have no number.
    The measurement of the Facts paragraph was taken again at `8c01c759`: in every row, none of the cells counted there
    has a number (`.scratch/issue-57-saturation/measure.out.after.txt`). Walked in a browser at the same commit: UTCI
    on Explore under humidity-ratio entry reads "UTCI: —" at −20 °C, and PMV (ASHRAE 55) at 70 % and 1.0 clo, switched
    to humidity-ratio entry, reads "PMV: —" at 17.8 °C and draws its `tdb` × `v` zone from about 19 °C (`after-*.png`
    in the same folder).

62. **Three chart types, each with its own builder: the adaptive chart leaves the dynamic chart, Adaptive's declaration
    hands over its limit lines, and every chart is drawn in one order from the same fills and outlines.** Taken
    2026-10-02 with the user (the grilling of three chart changes), ahead of the code. Amends decisions 27, 37 and 61,
    and ADR-0001 §4.4's table and hover rules. Facts. `chartType` is a closed set of two, `psychrometric` and `dynamic`,
    each with a user-visible `title` the chart picker shows, keyed by type (`ui/inputs/ChartControls.svelte`). The
    polygons chart decision 37 declared lives under `chartType.dynamic`, told apart by `isPolygonsChart` at five sites
    outside its own branch: the axes, the paint and the picker's quantities in `core/charts/dynamicChart.ts`, the frame
    in `state/compute.svelte.ts`, the axes lock in `state/session.svelte.ts`; `dynamicAxisQuantities` returns an empty
    list as the sign that there is no picker, and `ChartState` throws for a model without a dynamic chart. The
    prototype's closed set had `adaptive` beside `psychrometric` and `dynamic`, labelled "Adaptive"
    (`../comfort-tool-old/src/catalog/chartTypes.ts`), and the deployed tool draws the chart in
    `adaptive-chart-ashrae.js`. Adaptive's polygon is the temporary library's closing of two limit lines, the upper out
    and the lower back (`adaptive_ashrae_zone.ts`), so its two vertical sides, at the ends of the x range, are no limit
    the model returns; the step at 25 °C is part of the upper line. The psychrometric chart draws the paint, the hover
    grid, the cover, the isolines and the markers in that order, so the relative-humidity isolines lie over every
    Comfort zone; a zone is one Plotly contour that fills and outlines in one trace; a Band is an opaque contour with no
    outline, filled from its lower Edge to the top of the contiguous bands above it so that no seam shows
    (`ui/charts/PlotlyChart.svelte`). Wanted: the isolines visible on both pages, interrupted only where an outline
    crosses them. Rules. (1) `chartType` gains `adaptive = { id: "adaptive", title: "Adaptive" }`, named for the chart
    the deployed tool and the prototype draw under that name and not for a model: an EN 16798 adaptive model declares
    the same type. `DeclaredChart` has three members, one per type, and `dynamic` has one shape, scanned, so
    `DeclaredPolygonsChart`, `isPolygonsChart`, `ChartState`'s axes lock and the empty list go. The chart is built in
    `core/charts/adaptiveChart.ts` and found by `adaptiveChartOf`; `state/compute.svelte.ts` dispatches on the type
    where it dispatched on two. The picker stays as it is: a model with one chart shows one button. `ChartState.axes`
    is `ChartAxes | null`, `null` for a model without a dynamic chart, which `setAxes` leaves alone. (2) The adaptive
    chart is declared as `{ type: chartType.adaptive, axes, limits }`, `limits: (request: ZoneRequest) => readonly
    ZoneLimits[]`, where `ZoneLimits { label, lower, upper }` are one Comfort zone's two limit lines in SI along the
    chart's axes, as the temporary library's `upper_limit` and `lower_limit` give them. The builder strokes each line,
    fills between them, and reads the pointer against the polygon it closes itself, so the closing sides at the ends of
    the x range are never stroked. The temporary library's `polygon` stays as its oracle's shape; the app stops reading
    it. (3) One drawing order for every chart: the fills, the chrome (the psychrometric chart's isolines at 10 to
    90 %), the outlines, the hover grid, then on the psychrometric chart the cover and the saturation line, then the
    markers. An isoline shows through nothing and is cut only by an outline; the saturation line stays the cover's
    edge, drawn over it, and the cover still hides an outline that runs on above saturation. (4) A Comfort zone and a
    Band are one thing to the painter: a region of the scanned field between two values, filled once and outlined once.
    `BandTrace`, `BandFill` and `ContourZoneTrace` become `contourFill` and `contourLine`, two kinds with the same
    geometry (`x`, `y`, `z`, `lower?`, `upper`), one filled in a colour, the other its boundary stroked; a
    `contourLine` without `lower` is one line, and it is a constraint contour with a transparent fill and `showlines`,
    the mechanism `contourZoneData` measured on plotly.js 4.0.0. A zone is a fill over `[−limit, limit]` and a line at
    both ends; a band is a fill from its lower Edge to the contiguous top, as decision 27 has it, and a line at its own
    upper Edge, so n bands stroke the n Edges once each. `contiguousTopOf` moves from the Plotly adapter into
    `bandsFor`; the adapter draws fills and lines and knows no band. One constructor in `specParts.ts` makes a region's
    fill, line and legend entry for both; `FieldPaint` hands over `fills`, `outlines` and the hover grid apart, and
    each builder lays them in rule 3's order, the adaptive chart with `path` traces. A band's outline is one neutral
    colour, `chartInk.bandLine`, a shade darker than the isolines, 1 px; a zone's outline keeps the slot's zone line.
    (5) A page that one day paints a Band list and Comfort zones together puts the zones' fills after the bands' fills
    and the zones' outlines after the bands' outlines, so a zone is over a band in both groups and the isolines stay
    between the groups; `FieldPaint`'s shape does not change for it. Rejected: moving the polygons branch into a file
    of its own under `chartType.dynamic`, which relocates the five predicates and removes none; `limits` or
    `polygons` as the type's name, the one a word the reader of the single button on Adaptive's page would not know,
    the other the rendering the glossary avoids; hiding the picker on a one-chart model; translucent bands with the
    isolines under every paint, which breaks the stacked fills that hide the seams; an order per paint kind, under
    zones and over bands, two orders for one chart; stripping the polygon's sides by their x coordinate, which infers
    from the geometry what the declaration can say; `contours.coloring: "none"` for a line-only contour, unmeasured.
    **Noted 2026-10-06 (`.scratch/three-chart-types/` ticket 06).** Built as `fd36196` (rule 1), `ede7891` and
    `04d48f6` (rule 2), `6f61623` (rule 4's two kinds and one constructor), `4f97433` and `c1186a9` (rule 3) and
    `17f3380` (rule 4's Edge lines), tickets 01 to 05; the tests went from 736 to 781. Read against the code at
    `17f3380`, these sentences say more or other than it. The facts describe the code at `a12f64f`: the order they
    give, the isolines over every fill, is the one rule 3 replaced. Rule 2's "reads the pointer against the polygon
    it closes itself" reads a point on that polygon's outline, a limit line or a closing side, as in the zone:
    `containsPoint` tests the outline before the even-odd rule (`core/charts/polygon.ts:14`), since `adaptive_ashrae`
    is inclusive at both limits (`jsthermalcomfort/src/models/adaptive_ashrae.ts:260-261`; `04d48f6`, decided with the
    user). Rule 3's order is each builder's own spread of the
    groups (`core/charts/psychrometricChart.ts:146`, `dynamicChart.ts:67`, `adaptiveChart.ts:77`), not one shared
    function. And the order alone drew nothing new: plotly.js 4.0.0 draws a subplot's traces by type, every heatmap
    under every contour under every scatter, whatever their order (its `traceLayerClasses`), so the isolines stayed
    over the outlines until the Plotly adapter opened a new `zorder` wherever the next trace's kind would fall under
    the one before (`ui/charts/PlotlyChart.svelte:94-118`, `4f97433`): three groups on the psychrometric chart, two on
    the dynamic and the adaptive chart, a mechanism this decision does not name. Rule 4's two kinds are
    `ContourFillTrace` and `ContourLineTrace` over a private `ContourRegion` (`core/charts/chartSpec.ts:82-114`);
    `BandTrace`, which decision 58's cost paragraph names as machinery, is gone. "The mechanism `contourZoneData`
    measured" was measured again for a line alone before it was relied on (ticket 03; Chrome 154.0.8037.98, the
    pinned `plotly-cartesian` 4.0.0): a constraint contour with `fillcolor` `rgba(0, 0, 0, 0)` and `showlines`
    strokes where the field crosses the values and nothing else, for an interval and for a single value, with no side
    along the field's edge or round a hole of `null` cells; a fill followed by that line is pixel-identical to the old
    one contour with its fill and lines. "n bands stroke the n Edges once each" is every band of the list, painted or
    not, the reading the user confirmed 2026-10-06: an unpainted band is its line alone, with no fill and no legend
    entry (`bandsFor`, `core/charts/specParts.ts:341`), the constructor's fill being optional (`paintedRegionFor`,
    `:312`). "One constructor … for both" is the scanned charts': the adaptive chart writes its fills and lines as
    `path` traces in its own builder (`adaptiveChart.ts:63-73`). `contiguousTopOf` moved into `specParts.ts` (`:356`),
    beside `bandsFor`. `chartInk.bandLine` is `#64748b`, slate-500, two shades darker than the isolines' `#cbd5e1`,
    not one: the shade between, `#94a3b8`, is the saturation line's, so an Edge is the darkest neutral line on the
    chart, darker than the saturation line too; its width is a second entry, `chartInk.bandLineWidth`. Rule 5 is not
    built: `fieldPaintFor` paints a Band list or the Comfort zones, never both (`specParts.ts:154-170`), and the shape
    it hands over holds as the rule says. The cost, from the input event to `plotly_afterplot` on a production build,
    a warm-up then three runs, the median of each of two passes per build (Chrome 154.0.8037.98): three slots of PMV
    (ASHRAE 55) on Standard's psychrometric chart, each zone two contours where it was one (`6f61623` against
    `04d48f6`), 77.6 / 80.7 ms before and 80.6 / 71.7 ms after for an edit that rescans one slot, 174.0 / 174.7 and
    176.2 / 177.8 ms for one that rescans three; Explore's psychrometric chart of PMV (ASHRAE 55), seven Edge lines
    added (`17f3380` against `c1186a9`), 21.9 / 20.4 and 25.7 / 26.2 ms for a moved Edge, which rescans nothing, 79.0 /
    79.9 and 81.7 / 83.8 ms for an edit that rescans slot 1. About 2 to 6 ms in all, no more than the passes' own
    spread (03's second one-slot pass ran 9 ms faster after). Both time the edit to the drawn
    plot, so neither compares with decision 61's 234.2 ms, which timed the scan alone on the dev server.
    **Amended 2026-10-08 (decision 69).** The kind of a Comfort zone's painted region is chosen by how many slots the
    chart draws: `contourFill` for one, `contourLine` for two or more. *Withdrawn the same day by decision 71: a Comfort
    zone's painted region is `contourFill` however many slots the chart draws.*
    **Amended 2026-10-17 (decision 77 rule 3).** "The step at 25 °C is part of the upper line": the upper line traces
    the library's acceptable set, so where the base upper limit lies below 25 °C and the shifted one above, it runs
    along 25 °C out to the shifted limit.
    **Amended 2026-10-18 (decision 78).** A Comfort zone's and a Band's fill and line are paths the app traces, not
    `contourFill` and `contourLine`, and the adapter draws no contour. The drawing order stands.
    **Amended 2026-10-19 (decision 77 rule 3 as amended that day).** The amendment of 2026-10-17 goes: the upper line
    steps at 25 °C, a vertical jump where the band's base upper limit reaches 25 °C, as the sentence it amended said.
    *Withdrawn 2026-10-21 by decision 82: the amendment of 2026-10-17 stands.*
    **Revised 2026-12-02 by decision 95.** Rule 2's `limits`, `ZoneLimits` and `ZoneRequest` go: the adaptive chart
    declares its Comfort zones as data, `comfortZones: { output, lower, upper }[]`, and `core/charts/` traces each
    into a `TracedRegion`, which the scanned charts' zone painter paints (decision 95, rule 6).
63. **The session lasts as long as its tab, a share link carries what one page is computed from, and both are one
    text.** Taken 2026-10-06 with the user in the grilling of Phase 5 item 4, ahead of the code; amends decisions 32,
    49, 50, 57 and 59 and ADR-0001 §2, §4.2, §4.5, §4.8 and §7; `CONTEXT.md` gains **Share link**, and Session a
    sentence on how long it lasts. Facts. Nothing carries a session across a document load: it is created at the
    first address (`src/App.svelte:23-29`), and a reload, a typed address and a new tab each start a new one
    (decision 57's note of 2026-10-02). Every closed set has an `id` and none has an `xxxFromId()`; the app has no
    notification component. The deployed tool (`comfort_tool` at `e809c96`) writes its state as `?<btoa(JSON)>`
    into a `window.prompt` (`static/js/ASHRAE/ashrae.js:220-229`), reads it on load with no error handling and
    leaves it in the address (`:238-243`); two buttons save and reload the inputs in `localStorage` (`:215-236`);
    its Reset writes the default inputs back in place and returns to SI, touching neither the pressure nor the chart
    nor what was saved (`static/js/global.js:876-893`). The prototype keeps a `state` parameter in the address and
    remembers the last one it applied (`../comfort-tool-old/src/state/app/createAppNavigation.ts:52, 92-104`), and
    its Standard and Explore pages have no Reset. sv-router 0.18.1's `navigate` rewrites the query string at every
    navigation, empty unless one is given (`create-router.svelte.js:286-288`). `sessionStorage` is kept per tab and
    "survives over page reloads and restores" (MDN, `Window.sessionStorage`); Chromium's back button skips an entry
    a page added "without ever getting a user activation" (`docs/history_manipulation_intervention.md`);
    `Clipboard.writeText` is in Chrome 66, Firefox 63 and Safari 13.1 (MDN browser-compat-data), inside the app's
    floor. The principle, the user's: an address reached by a document load shows what the same address reached
    inside the app shows; and a choice between designs is weighed by the rules the finished app has, not by the
    size of the change.
    Rules. (1) **One text.** `v1.<Base64URL(JSON)>`, the JSON in UTF-8, is a session written out, and one decoder
    reads it wherever it is kept. Its shape is the whole session's, here one on PMV (ASHRAE 55) that has been on
    Adaptive (ASHRAE 55), with slot 2 enabled and slot 3 never:

    ```json
    { "model": "pmv_ppd_ashrae",
      "unitSystem": "si",
      "p_atm": 101325,
      "compare": true,
      "enabled": [true, false],
      "entryModes": { "temperature": "separate", "humidity": "relative-humidity",
                      "airSpeed": "air-speed", "clothing": "clothing-insulation" },
      "slots": [
        { "values": { "tdb": 25, "tr": 25, "v": 0.1, "rh": 50, "met": 1.1, "clo": 0.5, "t_running_mean": 20 },
          "options": { "pmv_ppd_ashrae": { "airspeed_control": false } } },
        { "values": { "tdb": 28, "tr": 25, "v": 0.1, "rh": 50, "met": 1.1, "clo": 0.5, "t_running_mean": 20 },
          "options": { "pmv_ppd_ashrae": { "airspeed_control": false } } },
        null ],
      "charts": {
        "pmv_ppd_ashrae": {
          "type": "psychrometric",
          "axes": { "x": "tdb", "y": "v" },
          "bands": { "edges": [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 10],
                     "labels": ["Cold", "Cool", "Slightly Cool", "Neutral", "Slightly Warm", "Warm", "Hot"],
                     "colors": ["#0571b0", "#4c78a8", "#92c5de", "#f2f2f2", "#f4a582", "#e15759", "#cc79a7"] } },
        "adaptive_ashrae": { "type": "adaptive" } } }
    ```

    `model` is the model the session was written under, by its name (decision 30). `unitSystem` is the display's;
    every number is full-precision SI (decision 56). `p_atm` is the atmospheric pressure in Pa (decision 49).
    `enabled` is slots 2 and 3; slot 1 has no flag. `entryModes` is written once (decision 51): temperature, air
    speed and clothing always, humidity while slot 1 holds a humidity; the ids are `core/entryModes.ts`'s. `slots`
    has three places, `null` for a slot never enabled. A slot's `values` are keyed by `Quantity.key`, the humidity
    under its mode's quantity, and hold other models' quantities too; its `options` are grouped by model name,
    since two models may each declare an option under one key. `charts` has an entry for each model the session
    has been on: its chart type, `axes` for a model that declares a dynamic chart, `bands` for a model that scans
    (the Edges, the labels, and a colour or `null` per band; `right` is the classifier's and is not written).
    Never written: the page and the standard, which the path names; a result, a last valid run or anything else
    derived; a question left standing; what a component alone holds.
    (2) **The tab keeps the whole session.** The text is written to `sessionStorage` by one `$effect` at every
    change of the session: external synchronisation, assigning no state. Where the storage refuses, the app runs
    and keeps nothing.
    (3) **A document load reads one text**: the address's `share` parameter if it has one, else the text the tab
    kept, else none, and the session is the model's defaults as today. The session is built under the model the
    text names and then follows the address as at any arrival (decision 32): converted and seeded, never asked. The
    parameter is read once and removed by a replace, valid or not, so the address bar holds the path alone
    (ADR-0001 §2) and an address that has the parameter is an arrival by link. A link reaching a tab that kept a
    session asks before it replaces it (rule 8); in a tab that kept nothing its session is built with no question.
    An address that names no model opens the default model as before, and the session follows it there.
    (4) **The text names its model, the path says where.** They are two facts: the model the slots were converted
    for, which the conversion on arrival reads (`rehearseSwitch`'s `from`), and where the person is going. A path
    that names another model than the text is therefore not a broken link. The page is the path's alone.
    (5) **A share link is the session narrowed to what its page is computed from**: the model's entered quantities
    under the entry modes, its options, the compared slots, its chart type and axes, and its Band list on Explore
    alone. A slot that is not compared is `null` and not enabled, so a link copied on Explore has `compare` false;
    `charts` has the one model. The two tests are the ones the state layer already holds
    (`state/session.svelte.ts:279-284`, `state/compute.svelte.ts:118`). The link is one more input to the same
    encoder, and the decoder does not know which it reads.
    (6) **A text is taken whole or not at all.** Refused: a prefix that is not `v1.`; Base64 or JSON that does not
    parse; a shape that is not rule 1's; a model name, unit system, entry mode, chart type, quantity key or option
    key the app does not have; a chart type or an axis the model does not declare; a value that is not a finite
    number; a quantity the text's model enters under the entry modes that a slot lacks; a key no registered model
    enters under them; a Band list whose three arrays differ in length, whose Edges do not rise strictly or whose
    colour is not a hex colour; slot 1 `null`; an enabled slot `null`. An entered value outside its bound and a
    pressure out of range are not refused: they arrive and are shown as out of range (decisions 32, 33 and 49). A
    link refused shows one notice, a line at the top of the page that the person closes, its copy in
    `text/copy.ts` and its state outside the session; the session the tab kept is restored, or else the defaults.
    A kept text refused gives the defaults and no notice.
    (7) **Copy link.** A button among the session's controls, on both pages, writes the link (the origin, the path
    and the parameter) to the clipboard and says so on itself for a moment; a clipboard that refuses is reported in
    the notice line. Its look and place are Phase 5c's.
    (8) **The tab's session is replaced only on a yes, by Reset or by a link.** Both ask first, in a dialog as a
    model switch asks, and both replace it one way: the kept text is cleared and the first address's load is run
    again for the current address, given nothing for Reset and the link's text for a link. Reset is a button beside
    Copy link; its load finds no link and no kept text and builds the defaults by rule 3, so Reset has no list of
    what it resets and no definition of the defaults apart from the first load's. A link is asked about only where
    the tab kept a session, which is the "here" decision 32 found an arrival to lack: until the answer the page
    shows the kept session, which has followed the link's path as it follows a typed address, and a no drops the
    link and leaves the session there. Either yes gives a new session object and the pages built again on it, on
    the page and the model the address names. Any other way of closing either dialog is a no. Read, not run:
    re-creating sv-router's `Router` navigates to the current address again (`Router.svelte:17-23`), which calls
    the app's address handler; if that is not clean, the document is reloaded after the clear, a link's parameter
    put back in the address first, the same rule done by the browser.
    (9) **The format is frozen when the app is deployed.** Until then a text an earlier build wrote may be refused,
    and there is no `migrate()`; `v1z.` waits for Time-series.
    (10) **Seams.** `core/shareLink.ts` encodes, decodes and narrows, pure, given the registry; it is still the one
    file where the session's strings are read and written, and it reads declarations and names no model, so a new
    model is two files. An id is looked up there, privately: no `xxxFromId()` per closed set, which nothing else
    would call. A Band list's shape is checked in `core/bands.ts` (decision 59). The session is built from a
    decoded text or from a model's defaults, and reads itself out as one. The few lines that read and write
    `sessionStorage` are a module of `state/`, since core touches no browser. `routes/navigation.ts` reads and
    removes the parameter and writes a link's address; `App.svelte` joins them at the first address.
    Phase 5 item 4 builds all of it; item 5 keeps the image export.
    Left for the tickets: a document the browser restores without loading it (the back/forward cache) may hold an
    older session than the kept text, so the text is perhaps written when the page is shown again too.
    Rejected: the address bar following every edit, which ADR-0001 §2 had rejected; the parameter left in the
    address, as the deployed tool and the prototype leave it, since after an edit the bar says what the screen no
    longer shows and telling a reload from an arrival takes a remembered key; the back button reloading the link,
    which needs a pushed entry Chromium skips, traps the back button elsewhere, and discards edits that were no
    navigation; `localStorage`, one text for every tab and one that outlives every deployment; the text naming no
    model, taken first and withdrawn when the kept session needed the model its slots were converted for; the link
    carrying the whole session, which hands over other models' values nobody was shown; the kept text narrowed as
    the link is, since a reload would forget a Band list edited on another model, which a switch inside the app
    keeps; narrowing by model alone, a Band list in a Standard link and a slot Compare hides; a second format for
    the tab; restoring the kept session only when its model is the address's; tolerance field by field, since half
    a link reads as the sender's screen; a toast, a dependency for one line; Reset in place, a list of fields
    beside the first load's defaults, as the deployed tool's Reset leaves the pressure; Reset without asking, one
    click losing every model's Band list; a link replacing the kept session without asking, taken first with the
    load order and withdrawn the same day, since it loses what Reset loses; the same with a way back in the notice
    line and no question, a second kept text and a second path for what one question does.
    **Amended 2026-10-06 (`.scratch/share-link/` ticket 02, with the user).** Rule 6 is narrowed, so that a model
    changed after deployment does not void every text written before it. A value or option a slot lacks starts at
    the model's default, by the seeding a switch does (`seedDeclaredDefaults`, decision 32), an entry group
    `entryModes` lacks is in its default mode, and the text's model without a `charts` entry is on its starting
    chart settings. A key the app does not read is dropped: a value's key that no
    registered model enters under the entry modes, a quantity of another mode among them; an option's model name or
    key; a chart entry's model name; a member rule 1 does not have. Whether anything was filled or dropped is found
    by writing the session out again and comparing it with what the text wrote, and the decoder answers it beside
    the session. A link that needed either opens, and the notice line says so; a kept text that needed either opens
    with no notice, as a kept text refused gives the defaults with no notice. Still refused: a text that does not
    parse; a member rule 1 requires, missing or of another type; a model name, unit system, entry mode or chart type
    the app does not have; a chart type or an axis the model does not declare; a value that is not a finite number;
    a Band list not well formed, or with no band; a humidity mode written with a slot that holds no humidity value,
    since a default there would enter it in another mode than slot 1's (decision 51); slot 1 `null`; an enabled
    slot `null`. The Rejected list's "tolerance field by field" stands for these; a value, an option, an entry
    group or a key is filled or dropped, and the person who opened the link is told.
    **Noted 2026-10-06 (`.scratch/share-link/` ticket 07).** Built as `bdcc451` (the written session), `d68d4e8`,
    `cd3e560` and `12857d1` (the codec and the amendment), `a9daa48` (rule 2 and the load), `44e41e1` (Reset),
    `788d03c` (rules 5 to 7) and `fcb2ca8` (a link's question), tickets 01 to 06; the tests went from 781 to 852.
    Read against the code at `fcb2ca8`, these sentences say more or other than it. The facts describe the code at
    `98cdbbd`: the session is now opened by `Tab` (`state/tab.svelte.ts:101-106`), which `App.svelte` creates, and
    the notice line is `ui/outputs/NoticeLine.svelte`. Rule 1's example is what the encoder writes for that session
    but for two things: its slots' `t_running_mean` is 25, Adaptive's declared default, which the switch seeded
    (`models/adaptiveAshrae.ts:42`), not 20; and `entryModes`' humidity is written last. `bands` is written for a
    model that scans whenever the session holds a list, which is always, but is read as optional: a chart entry
    without it reads as not carried, exactly, and the session starts the list on the classifier's
    (`core/shareLink.ts:340`, `state/session.svelte.ts:168`), since rule 5 has a Standard link write none and
    filling it would raise the notice on every one. Rule 6's "a member rule 1 requires, missing", in the amendment
    too, does not cover it, while `"bands": null` is still refused (decided with the user, ticket 05's Comments: the
    text is encoded, not encrypted, and a hand-deleted `bands` gives only the default Bands). `entryModes`' member
    names are `ValueEntryModes`' field names in `core/slot.ts`, read off `defaultEntryModes`
    (`core/shareLink.ts:54`) so that a new entry group is written with no line in the codec; renaming a field
    changes the format. Rule 3's "reads one text": the load decodes both the link and the kept text (`firstLoadAt`,
    `state/firstLoad.ts:46-59`), and "a tab that kept a session", here and in rule 8, is one whose kept text
    decodes: under a kept text that is refused, a link opens with no question. "Read once": the router module reads
    the parameter at every address (`routes/navigation.ts:89`) and removes it by a replace wherever it finds it
    (`:92-94`), which after the first address is nowhere, and a link reaches the
    load only while no session is open (`Tab.arrive`, `state/tab.svelte.ts:61-67`). Rule 5's two tests moved into
    core, where the codec reads them too: `comparedPositionsOf` (`core/writtenSession.ts:66`), which the session's
    `comparedPositions` calls, and `paintsBandsOn` (`core/page.ts:24`), which `state/compute.svelte.ts:118` calls.
    The amendment's "a link that needed either opens, and the notice line says so": over a kept session the notice
    comes on the yes alone, since the yes runs the load again with nothing kept, and a no says nothing (ticket 06).
    Rule 7's "for a moment" is two seconds (`ui/inputs/CopyLinkButton.svelte:22`), and a copy that succeeds after
    one refused leaves the refusal's notice standing. Rule 8's "read, not run" was run (ticket 04): re-creating the
    router is clean, so Reset and a link's yes rebuild the pages under `{#key tab.replacements}`
    (`App.svelte:58-60`) and nothing reloads the document; `history.length` is unchanged, the page scrolls to the
    top (sv-router's default) and focus falls to `body`. The current address is the session's page and model
    (`state/tab.svelte.ts:119`), which the after-load hook keeps equal to the router's (decision 43). The link's
    question is drawn by `App.svelte` outside that key, so its own yes does not rebuild it. A reload while it stands
    drops the link unasked: the parameter has left the address and the waiting link is held in memory alone (ticket
    06's open point 2, accepted by the user the same day as a no). Rule 10: the codec's exports are `toText`, `toDecodedSession` and
    `narrowedToPage`, the written session is `core/writtenSession.ts`'s `WrittenSession`, and `App.svelte` does not
    join the load: `firstLoadAt` decides it, `Tab` runs it at the first address and in the one replacement Reset and
    a link's yes call (`state/tab.svelte.ts:115-123`), and `App.svelte` creates the `Tab`, writes the kept text in
    its effect (`:35-39`) and builds a link (`:23-29`). Two strings of the format live outside the codec: the
    parameter's name, `share` (`routes/navigation.ts:24`), and the storage entry's, `comfort-tool.session`
    (`state/keptText.ts:10`).
    Left for the tickets, and found (ticket 03, desktop Chrome, walked by the user on the dev server and the
    preview build; Safari not walked): a document left for another site and reached again by the back button is
    restored from the back/forward cache, and the page and the kept text agree, both the restored document's
    session; an edit made on a forward entry the person went back past is lost, as anything on such an entry is.
    What rewrites the kept text at the restore is not found: `src/` listens for no `pageshow`, and no `pageshow`
    write is added while the two agree. Seen on the way: a reload with a value out of range shows it marked, and the
    caption says the model has no earlier result, since no last valid run is written. The spec's link lengths were
    estimates; measured on the preview build (ticket 05), a link is 663 characters for one slot on Standard at the
    defaults, 971 for three slots on Standard and 933 for one slot with seven Bands on Explore (PMV (ASHRAE 55)), 883
    with eight edited Bands on PMV (ISO 7730), against the spec's 560, 900 and 850. Rule 1's example session, kept,
    is 1139. The amendments of 2026-10-06 under decisions 32, 49, 50 and 59 hold of the code, "a tab that kept a
    session" read as above, and decision 32's typed address converting "the session that tab holds" where the
    browser allows storage; decision 57's carries a note, which says what a refused storage does.
    **Noted 2026-10-08 (decision 67).** Rule 7's "its look and place are Phase 5c's" and rule 8's "a button beside Copy
    link": both stand among the session controls in the left column (decision 67, rule 2).
    **Revised 2026-10-12 (decision 73's revision of the same date), ahead of the code.** Rule 3's last sentence: an
    address that names no model opens the page the tab kept, else the default model, and is corrected to say so. The
    router's after-load hook hands a model-less address on as such, and the tab decides, since only the tab knows what
    it kept; before, the hook substituted the default model itself and a kept session was converted to it. The header's
    mark links to `/`, so this is what a click on it does: nothing is lost, and the address is the tool's own.
    **Withdrawn 2026-10-12, the same day, before `.scratch/shell/` ticket 13 landed.** Rule 3's last sentence stands
    as first written: an address that names no model opens the default model, and the session follows it there,
    converted and never asked. Facts found building it: the kept text holds no page (`WrittenSession` is "never the
    page, which the address names", `src/core/writtenSession.ts:30-33`), so a typed `/` could open the kept model but
    not the kept page; a mark that leaves the person where they are reads as doing nothing; and a reload of `/`
    reaches the default model's page as an in-app switch does, at the cost of the bundle and Plotly loading again and
    of the notice and a waiting link, without decision 32's question. The header's mark is instead an in-app switch to
    the default model's address (decision 73, rule 5, revised again the same day).
    **Noted 2026-10-12 (`.scratch/shell/` ticket 11).** The withdrawn revision left no code: from `d60050a` to
    `b365056` nothing under `src/state/` changed but five tests' read of an option (`e7e55cb`), and the router not at
    all. Rule 3's last sentence as first written holds of the code: walked at `1906b86`, a fresh tab at `/` opens the
    default model and its address is corrected to that model's path (`.scratch/shell/` ticket 13's Comments).
    **Noted 2026-10-27 (`.scratch/frontend-review/` ticket 03).** Rule 7's button reads "Share", at the reviewer's
    request (Linear USYD-108, O6); it still writes the link to the clipboard and says "Link copied", and rule 8's
    "a button beside Copy link" is Reset beside it. The rule's text is kept as written.
    **Noted 2026-10-27 (decision 84 rules 4 and 7).** Rule 6's entry out of range no longer arrives as written: it is
    cut to its bound and listed in the model switch's dialog. The notice line is a toast at the top right.
    *Revised 2026-10-28 by decision 84's note of that day, rule 4: an arrival cuts and raises one toast; it lists nothing
    and opens no dialog.*
    **Revised 2026-10-29 (decision 88), ahead of the code.** Rule 1's text is `v1.` and the URL-safe Base64 of the
    JSON's raw DEFLATE, the JSON unchanged, for the link and the kept text alike; rule 9's `v1z.` is withdrawn. Rule 6:
    a text is taken only where the session it reads, written out again, is the text's JSON; the amendment of
    2026-10-06 is withdrawn, so nothing a text lacks is filled, no key is dropped, and the filled notice goes. A
    scanning model's chart entry without `bands` stays optional by rule 5. A link holding a value past its bound is
    refused, not cut.
    **Revised 2026-11-27 (decision 94, rule 7).** A link's chart settings carry the output painted and every applied
    Band list of the model's outputs; a list never applied is not written.
    **Amended 2026-12-18 by decision 102 (rule 7).** The text also holds the Slot colours and each chart's Shown
    ranges, written only where set; one not well formed refuses the text.
64. **An image is a figure built for the file from the page's `ChartSpec`, in two printed sizes, and it says what
    its chart is computed from.** Taken 2026-10-07 with the user in the grilling of Phase 5 item 5, ahead of the
    code; notes ADR-0001 §4.4 and §7; `CONTEXT.md` gains **Image** and **Input summary**. Facts. `src/` has no
    export: the modebar's `toImage` button was removed because Plotly's own PNG lacks the legend below the chart
    (`src/ui/charts/PlotlyChart.svelte:9-13`). A page draws one chart, `outputs.chart`, with `ChartLegend` under it
    (`src/routes/StandardPage.svelte:141-146`, `ExplorePage.svelte:88-89`), and the adapter's conversion of a
    spec's traces is written in that component's instance script (`PlotlyChart.svelte:94-317`), where nothing
    else reaches it. plotly.js 4.0.0's `toImage` writes `png`, `jpeg`, `webp`, `svg` and `full-json` (the
    enumeration in the installed bundle), which also holds `downloadImage`, `entrywidthmode` and `yshift`. A last
    valid run keeps the slot it ran on, its model and its pressure (`src/state/compute.svelte.ts:30-34`), and the
    panel's rows are core's (`panelQuantities`, `enteredValue`, `src/ui/inputs/InputPanel.svelte:6, 31`). The
    deployed tool (`comfort_tool`) exports no image. The prototype offers PNG and SVG, each at a single and a
    double column, from a figure of its own under a publication theme, handed to `toImage` as an object and never
    the plot on screen, with no summary and no footer (`../comfort-tool-old/src/charts/plotlyExport.ts:24-45,
    117-140`). What publishers ask, read 2026-10-07. Elsevier: "EPS, PDF, TIFF or JPEG formats are used for
    electronic artwork. Microsoft Office files (Word, Excel and PowerPoint) are also accepted"; widths of 90, 140
    and 190 mm for a single, a 1.5 and a double column; lettering at "a finished, printed size of 7 pt for normal
    text"; "300 DPI for halftone images; 500 DPI for combination art; 1000 DPI for line art" (its artwork overview
    and artwork sizing pages). Taylor & Francis: "JPEG, TIFF, Microsoft Word (DOC or DOCX only)" for peer review,
    SVG among the formats of supplementary material alone, 1200 dpi for line art and 600 for a combination,
    "standard fonts such as Times, Helvetica, Arial, and Symbol" (its author services page on electronic artwork).
    Springer (EPS for vector, 84 and 174 mm, lettering of 8 to 12 pt) and Wiley (EPS or PDF for line art, PNG among
    its image formats, 600 dpi for line art) are as search summaries gave them, their pages not read. None of the
    four takes SVG as a manuscript's figure, and the browser writes no EPS, PDF or TIFF; Word, PowerPoint and Excel
    from 2019 "support inserting and editing scalable vector graphics (.SVG) files" (Microsoft support, "Edit SVG
    images in Microsoft 365"). The two column sizes are useful to the tool's users, as the user reports their
    feedback. The principle: a file stands alone, so what it shows agrees with itself, where the page has a caption
    line to say that a chart is of an earlier run.
    Rules. (1) **One figure, made for the file.** An image is a Plotly figure built from the page's `ChartSpec`
    for the file alone, never the plot on screen. Its traces go through the adapter the screen's go through, the
    hover grid left out, and Plotly's own legend, off on screen, is on and made from `ChartSpec.legend`: the
    entries, colours and order `ChartLegend` shows (ADR-0001 §4.4). PNG and SVG are two formats of one call. The
    figure draws the spec's axis ranges: a viewport the person zoomed or panned to lives in the drawn node alone,
    in neither the session nor a link, and is not exported, so one share link gives one image. **Amended by
    decision 102** (2026-12-14): a zoom writes the session's Shown range, which a link carries and the
    image draws, so one share link still gives one image.
    (2) **What it holds**, from the top: the title, the chart, the legend, the Input summary, the footer. The title
    is editable and starts as the model's name and the chart type's, as `PMV (ASHRAE 55) · Psychrometric`; emptied,
    the image has no title line. One choice takes the Input summary and the footer together, and starts on: a
    figure in a paper carries neither, its caption does, so with that choice off and the title emptied the file is
    the chart and its legend.
    (3) **The Input summary says what the chart is computed from.** The model and its standard, the atmospheric
    pressure, the entry modes and the options; then, for each slot the chart draws, the entries of that slot's
    last valid run (decision 33): the rows the panel lists for the run's slot, in display units, through the one
    formatter (decision 56), each a line of the quantity's label, its value and its unit. With a value out of
    range the panel shows the entry and the chart the earlier run, and the summary reads the run. A slot with no
    last valid run is not drawn and not listed. The slots are stacked, one under another, at both sizes. It holds
    no result. On Explore it adds one line of the Band list's Edges, which the legend's names and colours do not
    give. The not-calculated caption is not carried (decision 50's note of 2026-10-07).
    (4) **The footer** is the tool's name (`copy.appTitle`), the app's version, jsthermalcomfort's version and the
    date of the export, written `2026-10-07`. The two versions are read from the two `package.json` files when the
    app is built. The library's version does not name the commit the lock pins, which is accepted until the
    library is released. A share link, 663 to 971 characters, is not written.
    (5) **Two sizes, each the printed size.** A single column, 90 mm wide, and a double column, 190 mm: Elsevier's
    widths. The lettering is 8 pt in Arial or Helvetica at both, so a file placed at its width needs no scaling;
    what differs between the sizes is the width and nothing else. The plot area is 4 to 3, and the file's height
    follows its legend's and its summary's lines. PNG is drawn at 600 dpi, 2126 and 4488 pixels wide, which meets
    the 500 and 600 asked for a combination; whoever is asked 1000 or 1200 for line art uses the SVG. No JPEG,
    which blurs lines, and no PDF, which the browser does not write: a person submitting where EPS or PDF is asked
    converts the SVG once, v1's known friction.
    (6) **Asked for in a dialog, kept nowhere.** An **Export image** button by the chart on Standard and on
    Explore, disabled while the page has no chart, opens a dialog: the title, the size, the format, the choice of
    rule 2 and Download. It opens on the double column, PNG, with the summary. What is chosen is the dialog's own:
    it lasts while the document does and is in neither the kept text nor a link, being nothing a page is computed
    from (decision 63). The dialog's look and the button's place are Phase 5c's.
    (7) **Made at the click.** An export is an event: nothing is derived for it and nothing held. Core's pure
    functions give the image's description, which names no Plotly, and the summary's lines; `ui/charts/` turns
    the description into a figure and downloads it, importing what it imports today. The adapter's conversion
    leaves `PlotlyChart.svelte` first, for a module the screen and the file share, and `.scratch/tidy-later.md`'s
    T14 is done with that move.
    (8) **The file's name, and a failure.** The name is the title in lower case, what is not `a-z` or `0-9`
    replaced by hyphens, then the size and the format, as `pmv-ashrae-55-psychrometric-single-column.svg`; where
    that leaves nothing, `thermal-comfort-chart`. It reads no closed set's `id`, which `core/shareLink.ts` alone
    does (decision 63). An image that cannot be made is a notice on the notice line.
    (9) **The first ticket measures**, on plotly.js 4.0.0: whether a fixed width per legend entry gives a legend
    whose height the entry count decides, or the figure has to be drawn once and its legend measured; what a hover
    grid becomes in an SVG; whether the double column draws at 600 dpi. How the legend's height is had is decided
    by what it finds.
    Rejected. An outer SVG composed by the app around Plotly's plot, with a rasteriser of its own for PNG: two
    paths and a text layout to write. A screenshot of the page: no SVG, and a dependency. The screen's viewport in
    the file: a state no link carries. The panel's values in the summary: a file that contradicts its own chart.
    The title in the session or in a link: a field in a format that is frozen at deployment, to save one retyping.
    One size, as first recommended: the sizes cost a width each once the lettering is fixed, and are asked for. A
    theme per size, the prototype's: two of every font size, line width and margin. The size deciding whether the
    summary is carried: a narrow figure with its summary is wanted too. The slots side by side where they fit: a
    layout that depends on measuring text Plotly does not wrap.
    Left for the tickets: the type's and the modules' names; the numbers of the layout, which the measurement
    gives; and the summary's entry-mode lines when an entry mode was changed while a slot's gate was closed, since a
    run's slot keeps the modes it was entered in (`panelQuantities` reads the slot's own, `core/slot.ts:362-367`).
    **Revised 2026-10-07, at the spec (`.scratch/image-export/spec.md`), with the user.** Rule 3's first sentence
    read the session beside the runs. The summary reads the runs alone: above the slots it gives the model and its
    standard, and each drawn slot's part gives that run's rows, its options and the pressure it ran at. No line
    names an entry mode: each mode lists quantities of its own, and their labels say it ("Air speed" or "Relative
    air speed", `core/quantities.ts:73-74`); options are a slot's (`ui/inputs/InputPanel.svelte:63`); and a run
    keeps its own pressure (`state/compute.svelte.ts:30-34`). So an entry mode or a pressure changed while a slot's
    gate is closed cannot set the summary against its chart, which settles the third point left for the tickets.
    With three slots the pressure is written three times, accepted. Four things chosen in the spec and agreed the
    same day: rule 6's "it lasts while the document does" is narrower, the choices being the dialog's own state,
    kept while its page is shown and started again at a page change; an edited title starts again when the model
    or the chart type changes; the file's ground is white, where the chart on the page is transparent; and the
    footer's date is the person's local day.
    **Noted 2026-10-07 (`.scratch/image-export/` ticket 07).** Built as `6e4f350` (the conversion moved), `3155c02`,
    `6be8ae4` and `6204915` (T14), `879915d`, `3e1623e` (the button, the description and the figure), `e6cfb63` (the
    dialog and the title), `b2143f9` (the Input summary) and `84d3ca3` (the footer), tickets 02 to 06; ticket 01
    measured and committed nothing. The tests went from 852 to 883. Read against the code at `84d3ca3`, these
    sentences say more or other than it.
    The names left for the tickets. `core/image.ts` holds the closed sets `imageSize` (`widthMm` 90 and 190) and
    `imageFormat` (`extension` `png` and `svg`), neither with an `id`; the description, `ImageDescription` (`chart`,
    `title`, `summaryAndFooter`, `size`), built by `imageDescription`; and `imageFooter`, `defaultImageTitle` and
    `imageFileName`. `core/inputSummary.ts` holds `inputSummary`, lines in groups from `DrawnRun`s, which
    `Outputs.drawnRuns` gives (`state/compute.svelte.ts:187`). The adapter is two modules of `ui/charts/`:
    `plotlyFigure.ts`, the conversion the screen and the file share (`toPlotlyData`, `toPlotlyLayout`,
    `toPlotlyAxis`, `toPlotlyAnnotation`), and `plotlyImage.ts`, `downloadImage(image, format, fileName)`. The
    button and the dialog are `ui/inputs/ExportImageDialog.svelte`; the notice is `imageFailed`. Two rules the
    summary shares with the page became one function each: `namesSlots` (`core/slotBadge.ts`), the legend's naming
    of slots, and `standardCaptionFor` (`core/standard.ts`), the result table's caption.
    Rule 9's measurement (ticket 01, in Chrome 154 alone; Firefox and Safari were not driven). `toImage` takes a
    figure as data and layout, for PNG and SVG, and leaves no node. With a fixed width per legend entry the count
    decides the legend's height (19 px a row and 10 more at 8 pt, in 54 cases of 54), but a label wider than that
    width runs over its neighbour or off the file, and a Band label is the person's own text. So the figure is drawn
    once out of sight, the legend's drawn box (`g.legend > rect.bg`) read and the node purged, in 5 to 17 ms, and the
    rest is placed under it (`ui/charts/plotlyImage.ts:68-82`, `:211-229`). Plotly's default `maxheight` clips the legend at half the figure, so it is set. A legend
    entry is a trace of `x: [null]` that draws nothing (`:199`); an empty `x` shows no entry. A hover grid becomes a
    heatmap's embedded PNG in an SVG; without it the SVG holds no `<image>` and every label is a `<text>`. At a
    `scale` of 600 / 96 a PNG is 2125 px wide, the canvas truncating 2125.98, so the scale is rounded to a whole
    width: 2126 and 4488 px. The browser's PNG carries no resolution (no `pHYs` chunk), so a word processor places
    it by its pixels and the person sets its width. The layout's numbers (`plotlyImage.ts:18-60`): margins of 52 px on
    the left, 12 on the right, 8 on top and 40 from the plot to the legend; the plot `width − 64` wide at 3 / 4
    (276 × 207 and 654 × 491 px); a title block of 22 px; 13.87 px a line of text at 8 pt; 6 px from the legend to
    the summary, from the summary to the footer and from the last block to the edge; the axis titles held inside the
    margins and lettered at 8 pt, which Plotly would otherwise set at 1.2 times.
    Against the rules. Rule 1: the figure is handed to `toImage` and the file saved through an `<a download>` of its
    data URL (`:232-242`), not Plotly's `downloadImage`, which appends an extension of its own; the extension is core's
    (`ImageFormat.extension`), so the spec's sentence that the adapter maps a format to the extension is untrue. The
    figure takes the screen's traces, axes and annotations and builds its own layout around them: `toPlotlyLayout`
    is the screen's alone. A fill's swatch in the file is Plotly's 30 × 6 px bar, not the page's square; the
    entries, colours and order are the page's. Rules 2 and 8: the model select names the model `PMV / PPD (ASHRAE
    55)`, so the default title is `PMV / PPD (ASHRAE 55) · Psychrometric` and its file
    `pmv-ppd-ashrae-55-psychrometric-single-column.svg`; a title of spaces alone is none, as an empty one is. Rule 3
    as revised holds. A value reads `Label (unit): value`, an option `Label: Yes` or `No`, the model `PMV / PPD
    (ASHRAE 55) · ASHRAE 55:2023` and the Edges `Band edges, Predicted Mean Vote: -2.5, …`; the groups stand one
    under another, with a slot's heading where the legend names slots. The Edges' line is written where the page
    passes a Band list and the model scans (`core/inputSummary.ts:50`): Explore passes the session's, `null` for a model without a classifier,
    so Adaptive on Explore has none. Rule 4: the footer is two lines at both sizes, `CBE Thermal Comfort Tool 0.1.0`
    over `jsthermalcomfort 1.4.0 · 2026-10-07` (with the user, ticket 06), since as one line it is 332.7 px wide
    from the plot's left edge and cut off in a single column. The versions are the build constants
    `__APP_VERSION__` and `__LIBRARY_VERSION__`, defined in `vite.config.js` from the two package files, which the
    tests read through the same configuration. Rule 5: every text is 8 pt but the title, which is 10 pt, as the spec
    let the measurement set it. "Converts the SVG once" is written nowhere a person reads, since the app has no
    documentation yet; Phase 5c item 2's Documentation link is where it goes (the rewrite plan's addition there of
    2026-10-07).
    Rule 6: the button stands at the right of the chart's controls, above the chart (`routes/StandardPage.svelte:138-148`,
    `routes/ExplorePage.svelte:85-96`); the dialog's choices start
    again at a page change, a Reset and a reload; the choice of rule 2 is a tick box, "Include input summary and
    footer". Rule 7: the adapter imports `core/image.ts` beside the chart's description and the palette, and
    nothing of a model, the state or the library (ticket 02 probed the lint rule); the summary and the footer are
    built in the dialog at Download. Rule 8: the notice is raised when the adapter's download rejects; the summary
    and the footer are built before it and outside that catch (`ui/inputs/ExportImageDialog.svelte:72-80`), and
    `5655343` moved them inside it the same day, so a summary that cannot be made raises the notice too.
    Seen and left, in tickets 01 to 06's Comments: at 90 mm the relative-humidity isolines' labels at the top right
    run into each other; a long title does not wrap; a typed `<`, `&` or `<br>` in a title may be read as Plotly's
    markup, as a typed Band label already is in the legend.
    **Noted 2026-10-08 (decision 67).** Rule 5's paragraph goes into `docs/user-guide.md`, which the header's
    Documentation link opens on GitHub (decision 67, rule 7).
    *Superseded 2026-12-16 by ADR-0003: the paragraph is a table in Documentation, a screen of the app.*
    **Noted 2026-10-21 (decision 83 rule 1).** The Input summary of an Image whose chart has a slot with an empty
    Comfort zone carries the chart card's line about it, so the file says why no zone is drawn.
    *Withdrawn 2026-10-22 by decision 83's note of that day: an Image does not carry the line (`.scratch/open-points.md`
    B26).*
    **Noted 2026-10-27 (decision 84 rules 8 and 9).** No value is out of range, so the Input summary is always the
    panel's; it lists, per slot, the bounds the run broke.
    **Revised 2026-11-02 by decision 89 (rules 3 and 5).** Rule 2's order is the title, the legend, the chart, the
    Input summary, the footer: Plotly's legend stands above the plot. Rule 5's sizes differ in their plot area's
    ratio too, 4:3 in a single column and 16:9 in a double one, each a choice, not a norm's
    (`.scratch/frontend-review/research-chart-aspect-ratio.md`).
    **Amended 2026-12-18 by decision 102 (rule 8).** An image draws the Shown range a zoom wrote, so the rejected
    "screen's viewport in the file" holds no longer: a link carries that range.
65. **Appearance lives in tokens, primitives and layout components; a business component carries no `<style>`.**
    Taken 2026-10-08 with the user in the grilling of Phase 5c, ahead of the code; narrows ADR-0001 §2's UI row and
    §5's `app.css` line. Facts. Seven business components carry a `<style>` block (`routes/StandardPage`,
    `ui/charts/ChartLegend`, `ui/charts/PlotlyChart`, `ui/inputs/InputPanel`, `ui/inputs/PresetInput`,
    `ui/inputs/QuantityInput`, `ui/outputs/ResultTable`), holding four things in all: a swatch written three ways, a
    caption's size and colour written four times, the chart's height and the result table's upper-case headings.
    Every mutually exclusive choice is a row of `Button`s whose variant marks the chosen one
    (`ui/inputs/UnitSystemControls.svelte:23`, `EntryModeControls.svelte:50`, `ChartControls.svelte:36`). A dialog's
    width is the generated primitive's `sm:max-w-sm` (`ui/primitives/dialog/dialog-content.svelte:33`); a utility
    class passed from a business component is a lint error, and a primitive is never hand-edited (ADR-0001 §2).
    Tailwind 4 emits its utilities in `@layer utilities`, which an unlayered rule in `app.css` beats, and every
    generated primitive carries a `data-slot` attribute for exactly that. The principle, the rewrite plan's "why not
    earlier": visual change reaches the app through tokens, primitives and layout components alone, so the design is
    a change to those three and to markup, never to a business component's logic.
    Rules. (1) A component outside `ui/primitives/` and `ui/layout/` has no `<style>` block. Its appearance is a
    primitive's, a layout component's, or a semantic class `app.css` defines in `@layer components` (`.caption`,
    `.swatch` and its shape classes, `.table-scroll`, …); a semantic class name is not a utility, so ADR-0001 §2's
    lint rule passes it. (2) A global adjustment to a generated primitive is written in one unlayered block of
    `app.css`, selected by `data-slot`, and sets size properties alone; colour goes through the tokens, so the block
    cannot become a second theme. (3) Rule 1 is a lint rule, `no-restricted-syntax` on `SvelteStyleElement` for
    every `.svelte` file outside those two directories, landed as Phase 5c's last ticket, so the phase's first Done
    criterion is machine-checked (the code-quality checklist's rule: what can be mechanised is a lint rule). (4)
    `ui/layout/` gains `PageFrame.svelte`: the header, the three columns and the footer, with the responsive rules of
    decision 67, which both pages compose. (5) A Swatch is a set of classes in `app.css`, not a component: the legend,
    the Compliance column, the slot buttons and the not-calculated line draw one; `CONTEXT.md` gains **Swatch**. (6)
    A choice among two or three exclusive options is a `toggle-group`, generated by the CLI; the slot buttons and
    Compare stay independent toggles. The design plan — principles, the named palette, the type roles, the
    wireframes — is the Phase 5c spec's, and this ADR records the rules alone.
    Rejected: a third directory where utilities are allowed (ADR-0001 §2's rule stands); hand-editing a primitive;
    a class passed per dialog.
    **Noted 2026-10-09 (`.scratch/interface-design/` ticket 13).** Built across Phase 5c: `8711739` (the classes,
    the toggle groups, the dialog's width), `6a4fa23` (Export image's choices, ticket 14) and `a3cc0d1` (`PageFrame`);
    the seven `<style>` blocks each went in the ticket that redesigned its component, three in `b0db574`
    (`InputPanel`, `PresetInput`, `QuantityInput`), one in `bcb1733` (`ResultTable`) and three in `fe1a3f2`
    (`ChartLegend`, `PlotlyChart`, `StandardPage`); rule 3 is `b373ccc`, `styleBlockSyntax` (`eslint.config.js:152`), probed on a business
    component and on a layout one. `git grep -l "<style" -- src` finds nothing. The tests run went from 887 to 936. Read
    against the code at `b373ccc`, these sentences say more or other than it. Rule 1: a business component reaches a
    data colour through one custom property, `style:--swatch-color`, its one inline style. Rule 2: the unlayered block
    also sets `overflow-x`, `white-space`, `vertical-align`, `text-align` and `padding`, which must beat a primitive's
    utilities as a size does; it sets no colour, and its header says "sizes and layout alone" (`app.css:215`), so the
    rule reads "never a colour". Seven of its rules are scoped by a class, `.table-scroll`, `.result-table` or
    `.bands-table`, confining a primitive's adjustment to one table. One is selected by a class beside `data-slot`,
    `[data-slot="popover-content"].list-popover`, a row's Presets, since the bare selector would strip every popover's
    padding: the "class passed per dialog" the rule rejects, kept for one popover. Rule 3: a `<style>` nested in an
    element, `<svelte:head>` included, parses as a `SvelteElement` and passes; nothing writes one (ticket 12). Rule 4:
    `ui/layout/` also gains `SlotColumns.svelte`, the one column template of the slot buttons, the boxes, the options
    and the hints (`b0db574`). Rule 6: Export image's size and format are toggle groups too (ticket 14); a chosen item
    is a `radio`, checked, the arrow keys moving focus and Space or Enter choosing. The CLI also generated `toggle`
    and `dropdown-menu` (decision 72).
    **Revised 2026-10-09 by decision 73.** Rule 2 reads: the unlayered block sets sizes, layout, and which token a slot
    reads, never a literal colour; a chosen toggle's `var(--primary)` border and fill with its
    `var(--primary-foreground)` text, and a field's `var(--ground)` tint, are what it may write (the border and the text
    added 2026-10-12, `.scratch/shell/` ticket 11, as `1131827` built it). Rule 4's `PageFrame.svelte` stays the
    composition both pages use, now made of the `sidebar-16` block's header, sidebar and inset, which live in
    `ui/layout/` and may be edited (decision 73, rule 1). The design plan is `docs/design.md`, not the Phase 5c spec's.
    **Noted 2026-10-15 (decisions 75 and 76).** Two primitives generated by the CLI, unedited: `tabs` and `switch`.
    The calculators' dialog's fixed height and result dock, and the checkbox and switch edge, are rules beside the
    dialog rule in `app.css`, no primitive edited.
66. **One palette: `core/palette.ts` holds the design's named colours, and the interface and the charts both read
    it.** Taken 2026-10-08 in the same grilling; closes decision 60's rule 3 ("for now") and `.scratch/open-points.md`
    D15; amends decision 50's "placeholders for Phase 5c". Facts. Plotly and the Image need colours as strings, and
    `core/` reads no DOM, so every colour the charts draw must be a value in TypeScript; the interface already draws
    the slot hues and the band fills from those values through inline styles (`routes/StandardPage.svelte:112`,
    `ui/outputs/ResultTable.svelte:61`). The deployed tool's only colour of its own is `#2a4583`
    (`static/css/layout.css`, four uses; the rest is Bootstrap 4's defaults). ISO 7730's category A is YlOrRd-4's
    first colour, `#ffffb2`, near white on white; UTCI's "no thermal stress" is the sixth of ten bands and takes
    `#fddbc7` from the reversed RdBu-10, a pale warm, since an even count has no neutral colour; the CBE sensation
    fills' Neutral is `#f2f2f2`. Three of the seven CBE fills are RdBu's already (decision 60).
    Rules. (1) `core/palette.ts` holds the named colours as hex: `brand` `#2a4583`, `ink` `#0f172a`, `inkMuted`
    `#64748b`, `line` `#e2e8f0`, `lineStrong` `#cbd5e1`, `lineHeavy` `#94a3b8`, `paper` `#ffffff`, `alert`
    `#dc2626`, and the three slot hues `#0072b2`, `#009e73`, `#cc79a7` (Okabe–Ito's blue, bluish green and reddish
    purple: safe for colour-blind readers, and apart from RdBu's and YlOrRd's). `core/slotBadge.ts`'s hues and
    `core/bandPalette.ts`'s `chartInk` read from it; the ColorBrewer families stay in `bandPalette.ts`, since they are
    copied, not designed. (2) `SlotHue` is one hex per slot; the marker, the zone line and the zone fill are derived
    from it in `chartInk`. (3) `app.css`'s tokens are written as the same hex values, replacing shadcn-svelte's oklch
    defaults, so the interface's greys and the charts' chrome are one slate scale; a test reads `app.css` as text and
    pins `--brand` and the shared greys to `palette`'s values, so the two files cannot drift. (4) The band palette's
    reading rules: a sequential family is read at one more than the band count and its lightest colour dropped, so
    no first category is near white (ISO 7730's A, B, C are YlOrRd-5's last three, "none" unpainted; Heat Index reads
    YlOrRd-6 without its first); a diverging family is read centred on the neutral band, which the classifier's table
    entry names by position, taking the odd count that covers the longer side and dropping the shorter side's surplus
    from the neutral outward (UTCI: RdBu-11's five blues, `#f7f7f7`, four reds). A near-white neutral is right, the
    zero of a diverging scale; a near-white first category is not. (5) Thermal sensation moves from the CBE fills to
    RdBu-7, one diverging family for both diverging classifiers; `palettes.cbeSensation` goes. (6) No dark mode in v1
    (ADR-0001 §1): one `:root`, nothing reserved for a second.
    Rejected: CSS as the source with the adapter reading `getComputedStyle`, which the Image's figure and `core`'s
    tests cannot share and which a Band's own hex colour mixes with; colours picked by hand per classifier, which
    writes appearance back into the table.
    **Noted 2026-10-09 (`.scratch/interface-design/` ticket 13).** Built as `04eb13d` (rules 1 to 3) and `826c4e8`
    (rules 4 and 5). Read against the code at `b373ccc`, these sentences say more or other than it. Rule 1:
    `core/palette.ts` also exports `lettering`, the family and the caption's size the hover readout is lettered in,
    held to `--font-sans` and `--font-size-caption` by the same test (`fe1a3f2`). Rule 2: the marker and the zone line
    are the hue itself; the fill is the hue's channels at decision 71's opacity (`core/bandPalette.ts:163-178`), so
    slot 1's marker, near black before, is told from its zone by the white edge alone. Rule 3: `--secondary`,
    `--muted` and `--accent` are `line`, a shade darker than shadcn-svelte's grey; `--primary` and `--ring` are
    `var(--brand)`; the test also fails on a hex or `oklch(` in `app.css` the palette does not name. Rule 4's example
    is wrong by its own arithmetic: YlOrRd-5 without its lightest is `#fecc5c`, `#fd8d3c`, `#f03b20`, its middle
    three, not its last three, and the code reads the rule (the user, ticket 02). YlOrRd-4 and RdBu-10, which no
    classifier reads now, went. A near-white neutral shows because a fill's Swatch is bordered (`.swatch-fill`).
    `ui/charts/` still writes four palette values as literals (`plotlyFigure.ts:98, 212, 262`, `plotlyImage.ts:60`)
    and one grey that is no palette colour, the grid's `#eef1f5` (`plotlyFigure.ts:261`); the palette test reads
    `app.css` alone, so it catches none of them (`.scratch/tidy-later.md` T25).
    **Revised 2026-10-09 by decision 73.** Rule 1: `brand` is `#003262`, and the palette gains `ground` `#f8fafc`, the
    page's ground and a field's tint; `paper` is a panel's and the plot's ground. Rule 3's test pins `ground` too, and
    the eight `--sidebar-*` tokens derive from the existing ones. The Facts' "the deployed tool's only colour of its own
    is `#2a4583`" is wrong by measurement (2026-10-09, the prototype's round 10): its footer band is `#124f7f` and its
    title `#0f75bb`; the one blue is now the Clima tool's.
    **Amended 2026-10-28 by decision 85 (rule 6).** Rule 1's named colours gain `warning` `#d97706`, the result row's
    violation icon: the interface's second hue beside `alert`, which rule 3's test pins as it pins the others.
    **Revised 2026-11-23 (decision 93, rule 6).** Slot 1's hue is `foreground`, `#0f172a`, in place of `#0072b2`, which
    met RdBu's blues on Explore; slots 2 and 3 are unchanged.
    **Amended 2026-12-18 by decision 102 (rule 6).** Rule 2's one hex is the Slot colour a person chose, else the
    palette's.
67. **The page: a header of identity and exits, a left column of navigation and session controls, an input column of
    model and rows, a result column from table to chart; and no control changes the layout.** Taken 2026-10-08 in the
    same grilling, and revised the same day with the user (rule 10, and rules 3 and 8 with it); gives a place and a
    look to what decisions 49, 50, 57, 59, 63 and 64 left to Phase 5c, and closes `.scratch/open-points.md` B4 and
    B10. Facts. ADR-0001 §1 fixes the three-column information architecture (left navigation, centre inputs, right
    results and chart) and allows the rest to be redesigned. The deployed tool is two columns under a horizontal tab
    row, its buttons centred below the inputs, its readout a fixed box in the chart's corner, its footer a citation,
    a contact and two logos, its version a link to a changelog, with no date and no licence on the page. The left
    column today holds three links and nothing else (`routes/PageNavigation.svelte`); the session's controls stand at
    the top of the input column (`ui/inputs/SessionControls.svelte`); the hover readout is Plotly's label on the
    pointer, several lines (`core/charts/specParts.ts:224-226`); the switch dialog's slot column clips "Allowed range"
    at the primitive's width (B4); a standard's link carries `aria-current="page"` on any of its models (B10,
    `routes/routeModels.ts:58`). Compare widens the input column from `24rem` to `40rem` and the chart narrows and
    redraws (`routes/StandardPage.svelte:54`); the notice line is in the flow at the top of `main` and pushes the page
    down when it appears; the not-calculated line is a span of the table's caption beside the standard's. The
    usability rule behind rule 10: a person's gaze anchor must not move because of their own click (layout stability;
    the shift Google's CLS metric measures, Nielsen Norman Group's "avoid layout shifts").
    Rules. (1) The header is the title, an `h1`, and the Documentation link, with the notice line between them (rule
    10); nothing else. Focus after Reset or a link's yes (D11, Phase 6) lands on the `h1`. (2) The left column is the
    navigation — Standard's heading, one link per standard, Explore as a group of its own, and a place under Explore
    reserved for Time-series (decision 57) — and below it the **session controls**: the unit system as a
    `toggle-group`, the atmospheric pressure's input, Copy link and Reset: what applies to every slot and every page
    stands in one place; `CONTEXT.md` gains **Session controls**. `aria-current="page"` marks the one link whose
    address is the session's; a standard's link on another of its models is drawn as current and carries
    `aria-current="true"`. (3) The input column is the model select, Compare, and the quantity rows (decision 68). A
    row's Presets are a menu button at the right end of its box, inside it (the generated `input-group` primitive),
    one per slot, and Phase 5b's calculators are entries of the same menu, so a box carries one attached control
    whether the column shows one slot or three. A row's bound text stands under its box, in the caption line a
    preset row already has, one per slot, since the bounds of two slots can differ under a corrected entry mode. (4)
    The result column, from the top: the result table (decision 70); the standard's caption and the not-calculated
    line, muted, with its slot's swatch; the chart controls, the chart type as a `toggle-group`, the axis selects and
    Export image at the right (decision 64, rule 6); the chart; the legend; on Explore the Bands panel as a compact
    table, whose heading row, "Bands" with Reset bands, is where B6's dialog will be opened from. (5) The readout
    stays on the pointer: Plotly's hover label, its font, ground and border from the tokens through
    `layout.hoverlabel`; there is no readout box. (6) The footer is two lines: the tool's name and
    `__APP_VERSION__`, `jsthermalcomfort` and `__LIBRARY_VERSION__`, the licence and a Code link, through the same
    `copy` functions the Image's footer uses (decision 64, rule 4); then the citation the deployed tool asks for
    (Tartarini, Schiavon, Cheung, Hoyt, 2020, SoftwareX 12, 100563, doi 10.1016/j.softx.2020.100563). No date: the
    page is live, where the file stands alone. (7) Documentation is `docs/user-guide.md` in the repository, linked
    on GitHub; no route, so the page set of decision 57 is unchanged. Decision 64 rule 5's paragraph is written
    there. (8) Breakpoints are Tailwind's `lg` and `xl`: at 1280 px and above three columns, `13rem`, `24rem` and
    the rest, with Compare on or off; Compare's three slot columns divide the `24rem`, about `7.3rem` each, the label
    row spanning them (decision 68); from 1024 px the navigation and the session controls become one row under the
    header and the page is two columns; below it one column, navigation row, inputs, results. The three slot columns
    stay side by side at every width (decision 50: a third each, so enabling one moves no other). The chart's height
    is a token, `26rem` in three columns and a ratio of the width in one. (9) Every dialog is one width, `40rem`, set
    on `[data-slot="dialog-content"]` (decision 65, rule 2), with and without the slot column, so B4 is closed. (10)
    **Layout stability.** At one viewport no control changes the width of any region, and a control changes content
    only inside its own region and below itself; it moves nothing in another region. Three things are not this
    rule's: a change of model or page changes content; a change of viewport goes through rule 8's breakpoints; a row
    folding away below the control that folded it (Operative temperature, decision 68) is allowed. Hence Compare
    reflows inside the input column and the chart keeps its size; the notice line (decision 63, rule 6) is drawn in
    the header between the title and the Documentation link, where it pushes nothing; and the not-calculated line
    joins the standard's caption, already there for a model with a standard — the one line Heat Index gains is
    accepted.
    Rejected: the deployed tool's horizontal tabs and centred buttons; the unit switch left in the header, apart from
    the other session controls; a documentation route; a readout box, a second surface and a second style for lines
    the label already shows; arrows as the only scroll affordance; the input column widening for Compare (the first
    draft of rule 8), which resized the chart, the page's anchor; a `30rem` column, which leaves a lone slot's box too
    wide and the chart at 1280 px too narrow; hiding Presets on Compare; a bound text shown only where slots differ,
    a layout that jumps while typing.
    **Noted 2026-10-09 (`.scratch/interface-design/` ticket 13).** Built as `a3cc0d1` (rules 1, 6 and 7), `bd05cfc`
    (rule 2), `b0db574` (rule 3), `bcb1733` and `fe1a3f2` (rules 4 and 5), `ee83b47` (rule 8) and `8711739` (rule 9);
    rule 10 was measured on each. Read against the code at `b373ccc`, these sentences say more or other than it. Rule 1:
    below `xl` the header is two rows, the title alone over the notice line and Documentation, the notice's cell
    holding `min-h-8`, so a long notice wraps without growing the header (92 px at 1200 and 900, 57 px at 1440;
    ticket 11, kept); the Tab order is the visual one, the notice's Close before Documentation (WCAG technique C27,
    with the user, ticket 04). Rule 2: `ariaCurrentOf` (`routes/routeModels.ts:67`) gives `page` and `true`; the
    reserved place is an empty `aria-hidden` line of `1.5em`, which keeps a link's height but no width, so below
    `xl` a Time-series link will push the session controls along the row. Rule 3: the bound and a matching preset's
    name share the caption line, `preset · bound` (`copy.rowCaption`); on Compare every box and option is named by
    `aria-label`, the row's label with the slot's name (`copy.slotControl`), since one `<label for>` cannot name three
    boxes. Rule 4: the result column opens with a Results heading, an `h2` the table's scroll region is labelled by;
    with one slot the not-calculated line has no swatch. Rule 5: the readout is lettered in Geist at the caption's
    12 px, where Plotly's default is 13 (`chartInk.readoutFont`). Rule 6: the licence's label is "Licence" and both
    it and the Code link point at the repository's root, and the citation is the old frontend's, each a placeholder
    in `text/copy.ts` until the user decides (the rewrite plan's Phase 5c); the citation runs past the design plan's
    80 characters, kept. Rule 7: the Documentation link points at `blob/main/docs/user-guide.md`, which answers 404
    until the rewrite reaches `main` (with the user, ticket 04). Rule 8: Compare's slot columns are 106 px, about
    `6.6rem`, not `7.3rem`, the column's padding and two gaps taken from its `24rem`; from `lg` the two columns are
    `24rem` and the rest; below it the chart's height is `65cqw` of the result column, the `26rem` chart's proportion
    at 1280 px (554 px at 900), and the input column takes the whole width. Rule 9: the width is `min(40rem, 100% −
    2rem)`, and a dropdown menu is as wide as its items, at most `24rem` (decision 72). Rule 10: toggling Compare,
    choosing an entry mode, raising a notice and opening a dialog moved no region's box at 1440, 1200 and 900 px
    (tickets 08 and 11; ticket 13's walk for Compare).
    **Revised 2026-10-09 by decision 73.** Rule 1: the header is a band of the brand carrying the CBE mark, a separator,
    the `h1`, the notice centred and Documentation (73, rule 5). Rule 2: the left column is the sidebar block's menu,
    without icons, its groups Standard, Tools and Session, Session under a separator; Time-series has no placeholder
    (73, rule 6). Rule 4: the chart controls are the card's heading row and an axis row of their own, the legend stands
    beside the plot, and Bands is a dialog opened from the heading row, the compact table under the legend withdrawn
    (73, rule 8). Rule 6: the footer is a band of the brand with the two marks (73, rule 5). Rule 8: the sidebar is
    `14rem`, the chart a 4:3 plot capped at `24rem`, and the breakpoints are a container query and `md` (73, rule 10).
    Rules 3, 5, 7, 9 and 10 stand; of the Rejected list, "a second surface" no longer covers the three panels (73, rule
    4), and still covers a readout box.
    **Noted 2026-10-12 (decision 75).** Rule 3's "Phase 5b's calculators are entries of the same menu" holds as
    decision 75 rule 6: the button's word is what the menu holds, so the mean radiant temperature's row, which has no
    presets, gains a button reading "Calculators".
    **Revised 2026-10-14 by decision 75's note of that date.** Rule 3's "Phase 5b's calculators are entries of the same
    menu" is withdrawn: the calculators are one button, "Input calculators", at the right end of the Inputs card's
    heading row, and a row's menu holds presets alone; a box still carries one attached control.
    **Noted 2026-10-15 (decision 75).** Rule 9's one width holds; the calculators' dialog adds a fixed height,
    `min(46rem, 100dvh − 2rem)`, centred as every dialog is, the tab's settings its one scrolling region. The
    2026-10-14 note above is revised: the calculators' button stands at the Inputs card's foot, not in its heading
    row.
    **Noted 2026-10-27 (decision 84 rules 7 and 10).** Rule 1's notice line goes for a toast; rule 3's caption line
    is the bound with its unit, without a matching preset's name.
    **Noted 2026-10-29 (decision 86 rule 4; `04e063b`).** Rule 4's "the standard's caption" and the reasoning's "joins
    the standard's caption" no longer hold: the result table ends at its last row, and the edition is named in the
    sidebar, the address and an Image's Input summary.
    **Revised 2026-10-29 by decision 87.** Rule 10's "at one viewport no control changes a region's width" names one
    exception, the sidebar's toggle; a switch of chart type moving the plot down where Dynamic's view row wraps is
    the other named exception.
    **Revised 2026-11-02 by decision 89 (rules 1 and 2).** Rule 7's link points at `blob/rewrite/v1/docs/user-guide.md`
    until the rewrite reaches `main`, where the rewrite plan's Phase 6 merge points it back; it and every other link
    to another site open a new tab, saying so to a screen reader.

    **Superseded 2026-12-16 by ADR-0003.** Rule 7: Documentation is a screen of the app, not a file on GitHub.
68. **An entry mode is chosen on the row it changes.** Taken 2026-10-08 in the same grilling; amends decision 51's
    "what appears once is the pair of entry-mode controls, `ui/inputs/EntryModeControls.svelte`". Facts. The entry
    modes are a block of four labelled rows above the quantity rows, so the control and the rows it changes are apart,
    and the block takes four lines (`ui/inputs/EntryModeControls.svelte`). The deployed tool sets each mode beside the
    box it changes, a select for humidity and for air speed, a checkbox for operative temperature, repeated per
    column on Compare. `core/slot.ts`'s `valueEntryGroups` (`:134-155`) gives each group's modes and each mode's
    panel quantities, and a humidity mode names its quantity (`core/entryModes.ts:96`), so a row can find the group it
    belongs to and the alternatives it has.
    Rules. (1) A quantity row that belongs to an entry group has a select for its label: it shows the entered
    quantity's label with its unit, and opened lists the group's other modes by their quantities; the temperature row
    lists Operative temperature, which folds the mean radiant row away; a row of no entry group has a plain label.
    (2) The mode is still the session's, and one select converts every slot (decision 51): on Compare the label row
    spans the three columns. (3) The select's accessible name is the group's (`copy.temperatureInput` and the
    others); the number box is named by the label text. (4) `EntryModeControls.svelte` is removed; `core/slot.ts`
    gains one reader, the entry group a quantity's row belongs to with its modes; `state/` is unchanged.
    Rejected: the block above the rows, for its distance from what it changes; the deployed tool's control beside the
    box, three shapes for one kind of choice and three copies on Compare.
    **Amended 2026-10-08 (decision 72).** Rules 1, 3 and 4 are replaced, after ticket 07 landed (`edb0282`): the
    label is plain and names its box, and the group is changed by a menu button beside it, named for the group, which
    lists every mode with a description; the placement, rule 2 and the reader stand.
    **Noted 2026-10-09 (`.scratch/interface-design/` ticket 13).** Rules 1, 3 and 4 landed as `edb0282` and were
    replaced by decision 72 (`3448914`); the reader is `rowEntryGroupOf` (`core/slot.ts:386-387` its type), which
    offers a group on the first row of the current mode, and `ValueEntryGroup.field` names the slot's field. The copy
    table lost what the removed controls read and gained `entryModeChoice`.
69. **Comfort zones of several slots are drawn as outlines; one slot's are nested fills.** *Withdrawn 2026-10-08 by
    decision 71, after its ticket 05 landed (`96eb9f8`); kept as written for the record.* Taken 2026-10-08 in the
    same grilling; amends decision 50's "nested, in the slot's hue with the opacity rising inwards" and decision 62's
    choice of kind. Facts. Three slots on ISO 7730 paint nine translucent regions of three hues; where they overlap
    the colours mix into ones the legend does not name, which is why comparing several region sets with filled areas
    is avoided in the visualisation literature; outlines are the usual answer, small multiples the other. Decision 62
    already has two kinds, `contourFill` and `contourLine`, chosen per painted region.
    Rules. (1) A chart drawing one slot paints that slot's zones as today, nested fills whose opacity rises inwards.
    (2) A chart drawing two or more paints each slot's zones as `contourLine` in the slot's hue, solid, at
    `chartInk.zoneLineWidth`; a category is read by nesting, as it was by opacity; the markers stay filled; the legend
    entry's swatch is a line. (3) This is Phase 5c's one change to `core/charts`, the first ticket of its layout
    layer, named in the ticket as the exception to the phase's second Done criterion; the three-column ticket's
    screenshot of ISO 7730 with three slots judges the result.
    Rejected: small multiples, since Compare's purpose is one chart; filled zones at a lower opacity, which still mix.
    **Noted 2026-10-09 (`.scratch/interface-design/` ticket 13).** Its one commit, `96eb9f8`, stands under decision
    71's `c262c1b`, a forward commit: `zoneInkFor`, its comment fixes and its one-, two- and three-slot test blocks are
    kept, its several-slots branch gone.
70. **The result table avoids overflow first and, where it overflows, scrolls inside its region, by keyboard, with
    its first column fixed and its clipped edge faded.** Taken 2026-10-08 in the same grilling. Facts. The headings are
    `Quantity.label` in full and `white-space: nowrap` (`ui/outputs/ResultTable.svelte:105`), so "Predicted Percentage
    of Dissatisfied" alone is over 300 px and the table scrolls sideways at every width; macOS's overlay scrollbar is
    invisible until the table moves. The data-table guidance that agrees across sources (Nielsen Norman Group's,
    GOV.UK's Table component, Roselli's responsive accessible table): wrap before scrolling, right-align numbers, never
    collapse a comparison table into cards, scroll the container and not the page, make the scroll region focusable
    and named, keep the row's identity in view, show that there is more.
    Rules. (1) Headings wrap; numbers are right-aligned in tabular figures. (2) The table's wrapper is a scroll
    region, `role="region"`, `tabindex="0"`, `aria-labelledby` the Results heading. (3) The first column, the slot's
    name, is sticky. (4) The clipped edge fades, in CSS alone, and the native scrollbar is left as it is. (5) All of
    it is classes in `app.css` and three attributes on the wrapper; no logic.
    Rejected: arrow buttons, a mechanism for a fallback case; collapsing rows into cards.
    **Noted 2026-10-09 (`.scratch/interface-design/` ticket 13).** Built as `bcb1733`. Read against the code at
    `b373ccc`, these sentences say more or other than it. Rule 1: the right alignment is of every result column,
    `.result-table .value`, so ASHRAE 55's Yes or No and a dash are right-aligned too, one alignment a column; a caveat
    in the Compliance column wraps. Rule 2: the Results heading was written for the label to name, in both pages; the
    region carries `<!-- svelte-ignore a11y_no_noninteractive_tabindex -->`, since Svelte's rule makes no exception
    for a scroll region. The notes and the standard's caption stand under the region in a `div.caption`, not a
    `<caption>`, which the region would clip with the table. Rule 3: the sticky cell's hovered colour restates the row
    primitive's `hover:bg-muted/50` as an opaque `color-mix` (`app.css:210-212`); a regenerated row would drift from it.
    Rule 4: the fade is a `local` cover over a `scroll` shade, light enough to judge on a real screen.
    **Confirmed 2026-10-09 by decision 73.** The generated `ScrollArea` was tried in the prototype and rejected: its
    viewport is made focusable by an `$effect`, against rule 5, and bits-ui's default `type="hover"` hides the scrollbar
    at rest, the defect rule 4's fade answers. The region stays as the rules say, a named exception to decision 73's
    rule 1.
    **Amended 2026-10-28 (decision 85's amendment of that date).** Rule 3's sticky first column is the Input column
    whichever the Compare state.
71. **Comfort zones are nested fills however many slots a chart draws, and the outermost fill is never fainter than
    0.2.** Taken 2026-10-08 with the user, the same day as decision 69, withdrawing it after its ticket 05 landed
    (`96eb9f8`) and restoring decision 50's "nested, in the slot's hue with the opacity rising inwards" for every count
    of slots and decision 62's `contourFill` for a Comfort zone. Facts. Decision 69's rule 3 named the three-column
    ticket's screenshot as the judge, and it was judged: ISO 7730 with three slots is 18 lines in a plot about 450 px
    wide, each zone's lower and upper limit interleaved across three hues, and a zone's two lines cannot be paired by
    eye; on Adaptive (ASHRAE 55) the three slots' lower limits coincide, so only the last slot's hue shows there
    (`.scratch/interface-design/` ticket 05, open points 1 and 2). The fills of `96eb9f8^` at the same inputs read as
    three region families, their overlaps as slate and teal. The outlines are drawn under both rules, in the slot's hue
    at `chartInk.zoneLineWidth`, so every boundary on the chart belongs to a named hue whether or not the area inside it
    is a mixed colour. The deployed tool's Compare page fills its three zones over one another, one green at
    `fill-opacity` 0.75, 0.5 and 0.25 (`static/css/psychchart-compare.css:60-101`), and tells the slots apart by
    opacity. The outermost of three nested fills is at 0.4 · 1/3, about 0.13 (`core/bandPalette.ts:176`), near white on
    the paper, and its legend swatch with it, with one slot as with three.
    Rules. (1) A chart paints every slot's Comfort zones as decision 50 says, nested fills whose opacity rises inwards,
    each outlined in the slot's hue, however many slots it draws; the count of slots enters the painting nowhere, and a
    zone's legend swatch is a fill. (2) Where fills of several slots overlap, the colour is the compositing's and the
    legend does not name it; the trade-off is taken, since each boundary is named by its hue and the overlap reads as
    belonging to both. (3) The opacities of `levels` nested fills run evenly from 0.2 at the outermost to 0.4 at the
    innermost; one zone alone is 0.4. ISO 7730's three become 0.2, 0.3 and 0.4 where they were 0.13, 0.27 and 0.4;
    Adaptive's two and PMV (ASHRAE 55)'s one are unchanged. (4) `zoneInkFor` in `core/charts/specParts.ts` stays the
    one constructor the three builders call for a zone's fill, line and legend entry; its several-slots branch goes and
    `ZoneInk.fill` is no longer optional. The change is a forward commit, not a revert of `96eb9f8`, so that commit's
    comment fixes and test shape stay. (5) It is the phase's one change to `core/charts`, at decision 69's site, and
    the one exception to the second Done criterion as decision 69's was. Ticket 05's open points 3 (coinciding
    markers, decision 50's) and 5 (`namesSlots` and the painting share a comparison, not a rule) are unchanged by it.
    Rejected: a revert of `96eb9f8`; filling only the outermost zone of each of several slots, which makes the
    painting a function of the count again; a blend mode, which a Plotly trace cannot carry, so it would live in the
    adapter where the Image could not inherit it (decision 64).
    **Noted 2026-10-09 (`.scratch/interface-design/` ticket 13).** Built as `c262c1b` (rules 1, 2 and 4, ticket 15)
    and `acebe5c` (rule 3, ticket 16). Read against the code at `b373ccc`, these sentences say more or other than it.
    Rule 3's pin is in `core/slotBadge.test.ts`, beside the slot's inks, not in the band palette's tests; the middle
    of three fills prints as `0.30000000000000004`, which the browser reads as 0.3. Rule 5: `adaptiveChart.ts` changed too,
    its read of the slot's one-hex hue (`04eb13d`) and its zones through `zoneInkFor` (`96eb9f8`), and
    `psychrometricChart.ts` its comment alone; three state tests changed their read of the hue (`04eb13d`); the builders' tests and two state tests that ticket 05 changed pin fills
    again; no state source changed. Where six Adaptive fills stack under
    three slots the colour is a dark slate, which rule 2 accepts.
    **Amended 2026-10-18 (decision 78).** "Decision 62's `contourFill`" is a filled path the app traces; the nesting and
    the opacities stand.
72. **An entry group is changed by a menu button beside its row's label, named for the group.** Taken 2026-10-08
    with the user, after decision 68's ticket 07 landed (`edb0282`); amends decision 68's rules 1, 3 and 4 and keeps
    its placement, the row the mode changes, moving the control toward the prototype's row
    (`../comfort-tool-old/src/ui/components/input-panel/InputFieldRow.svelte:61-110`). Facts. Under rule 1 the
    select's trigger is the row's only visible text, the entered quantity's label, and its accessible name is the
    group's ("Humidity input"), so the name does not contain the visible text, which WCAG 2.5.3 (Label in Name) asks
    (ticket 07, open point 3); the box is then named by `aria-label` instead of a `<label>`
    (`ui/inputs/QuantityInput.svelte`, `labelControl`). The cause: the label and the value are one thing here, since
    a mode is named by the quantity it enters, so a select shows the quantity twice. The prototype's row is a plain
    label with a "More ⌄" button beside it; its menu is titled with the group's name and lists every mode, the
    current one in bold, each with a one-line description (`src/catalog/controlMenuMeta.ts`), under short names
    ("Air temperature", "Dew point") that ADR-0001 §6 excludes. Every mode has an `id` (`core/entryModes.ts:35-135`);
    the four "… input" strings have the select as their one reader; UI copy lives in `text/` (ADR-0001 §2's
    Engineering row), and `Quantity.label` is core's one exception, by the library's naming; `ui/primitives/` has no
    `dropdown-menu`.
    Rules. (1) A quantity row that belongs to an entry group has a plain label, the entered quantity's label with its
    unit, which names its box as a `<label>` does; and beside it a menu button whose visible text is the entry group's
    name, "Temperature", "Humidity", "Air speed" or "Clothing", with a chevron. The button's accessible name is its
    visible text and nothing more, so WCAG 2.5.3 holds by construction; its target is at least 24 px (WCAG 2.5.8).
    The group's name is the one copy string the control reads; `copy.temperatureInput` and the other three go. (2)
    Opened, the menu lists every mode of the group, the current one marked as a `menuitemradio` is, each named by its
    quantities' `Quantity.label` without unit, two joined as `copy.entryModeChoice` joins them, with a one-line
    description under the name; the menu has no title. (3) A description says what is held and what is derived when
    another input changes, CONTEXT.md's "the entered quantity is the truth" said for that mode, and never restates
    the name. The descriptions are a table in `text/copy.ts` keyed by the mode's `id`, typed so that a mode without
    one is a type error. (4) The control is the `dropdown-menu` primitive generated by the CLI, its radio group
    carrying the modes (decision 65); `EntryModeSelect.svelte` becomes the menu button; the box's `aria-label` goes
    as the `<label>` returns. (5) Unchanged: the mode is the session's and one button converts every slot (decision
    51); on Compare the label row, button included, spans the three columns (decision 68, rule 2); the group is
    offered on the first row of the current mode, the operative row offering the way back, and a row of no group has
    a plain label; `rowEntryGroupOf` and the session's four setters are as they are. Ticket 07's open point 3 is
    closed.
    Rejected: the select as the label (decision 68, rule 1), for the name and the doubled quantity; "More" as the
    button's text, four identical names to a screen reader and no word for what changes; a chevron alone, less
    legible than the group's name at no saving; a menu title, redundant once the button names the group; listing the
    other modes alone, since a radio menu shows its set; the prototype's short names (ADR-0001 §6); descriptions on
    the mode objects in `core/`, which has no copy but the library's names.
    **Noted 2026-10-09 (`.scratch/interface-design/` ticket 13).** Built as `3448914`, with the descriptions trimmed
    to what follows when another input changes (`b56fc24`, the user) and corrected (`704bdac`). Read against the code
    at `b373ccc`, these sentences say more or other than it. Rule 1: the button is a ghost `sm` `Button`, 28 px high.
    Rule 3: the table is `entryModeDescriptions`, `satisfies Record<EntryModeId, string>`, `EntryModeId` the union of
    the four mode tables' `id` literals (`text/copy.ts:8, 53-65`); the lookup casts, `choice.id as EntryModeId`
    (`ui/inputs/EntryGroupMenuButton.svelte:81`), since a mode's `id` is typed `string` in core; narrowing it was tried
    and reverted by the user. The table is a second reader of the ids beside `core/shareLink.ts`. Rule 4: the
    component is `EntryGroupMenuButton.svelte`; the box is named by its `<label>` with one slot, by `aria-label` on
    Compare (decision 67's note above); a dropdown menu is at most `24rem` wide (`app.css:227-230`).
    **Revised 2026-10-09 by decision 73.** The button is `outline`, not ghost, so the control reads as a button (the
    prototype's round 2).
    **Revised 2026-10-29 by decision 87 (rule 7).** Rule 1's button reads "Change" on every group, and its name is
    "Change" and the group's name, "Change air speed", no longer its visible text alone.
73. **The shell: every page part with an official counterpart is generated from it, the modules are three white panels
    on a faint ground, and the chrome is two bands of the one blue.** Taken 2026-10-09 with the user, in the grilling of
    the `prototype/shadcn-shell` verdict (`.scratch/prototype-shadcn-shell/notes.md`, rounds 1 to 29, the branch at
    `f82fdc2`, kept as a source and never merged); revises decisions 57 (the reserved place), 65 (rules 2 and 4, the
    design plan's home), 66 (rule 1, rule 3's values, its Facts), 67 (rules 1, 2, 4, 6 and 8, its Rejected list) and
    72's note, confirms 70, and leaves 71 as it stands. Facts. The user's ask, 2026-10-09: a rigorous research tool with
    an elegant sense of design that still fits a rigorous research tool, one coherent design language, and a style
    without the look of generated AI output; the Phase 5c page read to them as an unfinished shell. Six shells were
    built on the real pages with real data, A (the Phase 5c frame) to F; the user chose F in round 5 and settled every
    value over the rounds after, measured at 1440 and 1920 px. The bare feeling came from an unfinished finish, uneven
    insets, content against the column rules, headings with no territory, white on white, not from missing cards; so the
    variables are four, each with one value: radius, boundary material, spacing unit, type scale. Two rules of the
    user's, in translation: every part of the page, from the smallest control (a dropdown, an input, a text area, a
    button) to the largest component, is first taken from the official CLI or template and then changed in small ways
    (round 13); and the whole interface uses one gap, never a mix of several gaps or of several type sizes and faces,
    unless one is necessary, as the limits' text may be, and the number of different gaps, sizes and faces in use is
    reduced wherever it is not (round 20). Measured: the deployed tool's psychrometric chart is a fixed 580 × 500 px
    SVG, and the app's exported image already fixes a 4:3 plot area (`ui/charts/plotlyImage.ts:51`); at the chosen
    spacing ASHRAE PMV's input column binds the one-screen fit at 767 px of window height, so a plot taller than `24rem`
    only lengthens the page (round 26); no label row wraps at `24rem` any more than at `26rem`, and the wider column
    costs the chart 32 px (round 21). The registry: Nova's `sm` button and toggle are 12.8 px (`button.svelte:20`,
    `toggle.svelte:13`); the sidebar primitive with `collapsible="none"` never renders its mobile Sheet
    (`sidebar.svelte:25-36`); bits-ui's `ScrollArea` defaults to `type="hover"`
    (`node_modules/bits-ui/dist/bits/scroll-area/components/scroll-area.svelte:12`), and the prototype's needed an
    `$effect` to make its viewport focusable. The prototype's ground, 3 % ink, and field tint, 2.5 % ink, mix in oklab
    to `#f7f7f8` and `#f8f8f9`, one unit apart. Every standard shared one icon in the prototype's sidebar. At 1366 px of
    window, the room beside the plot is 198 px: the one-slot legend (160 px) fits and Compare's (207 px) does not, so a
    legend placed by its own width would flip under the plot on a click; the prototype's two-column threshold, `56rem`
    of main area, leaves the chart card 464 px of content at its narrowest, less than the plot. Every Layout's Sidebar
    lays out a main element and a sidebar without `@media`: the sidebar's `flex-basis` is its ideal width, the main
    element grows, and `min-inline-size` sets where the sidebar wraps under (every-layout.dev/layouts/sidebar: "This
    should be responsive, without `@media` breakpoints"); MDN's responsive-design guide puts a breakpoint "at the point
    where the content starts to look bad", in relative units. Rules. (1) **Official parts first.** A page part with a
    counterpart in shadcn-svelte's registry is generated by the CLI, a primitive or a block (`sidebar-16` for the
    frame), then changed in small ways at the use site or by `data-slot`. A primitive is never hand-edited (ADR-0001
    §2); a block's files may be, live in `ui/layout/`, and each file's head lists what was kept and what changed.
    `PageFrame.svelte` stays the composition both pages use (decision 65, rule 4), made of the block's header, sidebar
    and inset. Hand-made, having no counterpart: the footer, the legend and the Swatch, the Plotly host, Stack, Inline,
    Grid and SlotColumns, the CBE and UC Berkeley marks; and by choice the result table's scroll region (decision 70).
    `sonner` is not adopted; the notice stays in the header. (2) **The fewest values, each with one role.** Spacing:
    `0.75rem` for the page gutter, the gap between modules, a panel's padding, between rows and within a row; `0.25rem`
    within a field, between its label, box and caption; the header `3.5rem`; a generated component's insides keep its
    style's own. Type: Geist, one family; 12, 14 and 18 px for caption, body and title; weights 400, 500 and 600; plus
    the generated components' own sizes, Nova's `sm` control at 12.8 px kept, since the default size costs about 4 px a
    labelled row and the one-screen fit. Radius: one token, 6 px, Nova's derived steps kept because nesting needs them.
    An exception is named by its necessity: the range text and captions at 12 px, Plotly's lettering in px. (3)
    **Colour.** `core/palette.ts`: `brand` is `#003262`, the Clima tool's and UC Berkeley's blue, the one blue; `ground`
    `#f8fafc` is new, the page's ground and a field's tint, one value; `paper` is a panel's and the plot's ground. The
    brand is spent on the current navigation item, the primary button, the focus ring, links, the header's and footer's
    bands, and every chosen or pressed toggle, one pressed state for a toggle-group's item, Compare, the slot buttons
    and a band's No colour; `alert` also marks a kept row's note. Decision 65's rule 2 reads: the unlayered block sets
    sizes, layout, and which token a slot reads, never a literal colour; decision 66's test pins `ground` too; the
    sidebar primitive's eight tokens derive from the existing ones. (4) **Material.** Inputs, Results and Chart are the
    generated `Card`: white panels on the ground, bounded by the card's ring at 10 % ink, no shadow, no gradient, the
    one radius; a rule is drawn only inside a panel (table rows) and in the sidebar, above Session. The panels are the
    one second surface; the readout stays on the pointer. (5) **Header and footer** are bands of the brand, full width,
    neither resident. The header, in order: the white CBE mark, a link to cbe.berkeley.edu; a `Separator`; the title, an
    `h1`; the notice line, the generated `Alert` inside the status region, centred; Documentation. The footer: decision
    67 rule 6's two lines at the left; the white CBE and UC Berkeley marks at the right, links to cbe.berkeley.edu and
    berkeley.edu. (6) **Sidebar.** The block's `AppSidebar`, fixed (`collapsible="none"`), `14rem`, on the ground, its
    menu items `gap-1`, no icons. Groups: Standard, one item per standard; Tools, Explore, which Time-series joins as
    one item when it exists, no placeholder; Session, under a `SidebarSeparator`: the unit system toggle-group, the
    pressure input, Copy link and Reset. `aria-current` as decision 67 rule 2. The fills, the header's mark and the
    footer's text share one 12 px line, and the first group label's top meets the cards'. (7) **Input column** `24rem`
    at every Compare state; decision 67's rules 3 and 10 unchanged. (8) **Chart card.** The heading row: Chart, then at
    the right the chart type toggle-group (named by `aria-label`, no visible label), on Explore the Bands button, then
    Export image; the axis selects, where the chart has them, on a row of their own, left-aligned. The plot is the
    exported image's 4:3 plot area, `--chart-cap` tall, `24rem`, and four thirds of that wide, on the card's leading
    edge; the legend a column beside it, centred in a room of at most `18rem` to its right; `--chart-height` goes. Bands
    leaves the chart's flow: a `Dialog` opened from the heading row's button; decision 58 is unchanged, and the dialog's
    behaviour is B6's own grilling. (9) **A kept row** (`notCalculated`) draws its numbers in `inkMuted`; the note under
    the table is the generated `Alert`, `destructive` variant, with a triangle-alert icon. (10) **Widths.** The layout
    is intrinsic: the app writes no `@media` breakpoint of its own, and nothing reads the legend's content, so at one
    viewport no control moves anything. The chart card lays out the plot and the legend as Every Layout's Sidebar: the
    plot first, its `min-inline-size` its full width (four thirds of the cap) and `max-inline-size: 100%`, so it shrinks
    only when the window is narrower than it; the legend a column with `flex-basis: 10rem`, growing into a room of at
    most `18rem`, its entries wrapping; when the room is narrower than that basis the legend wraps under the plot. Two
    columns, the input card beside the result and chart cards, while the main area is at least `70rem` wide, a container
    query in rem derived from the content (the input column, the module gap, the chart card's padding, the plot at its
    cap, its gap to the legend, the legend's basis and the gutter), about 1356 px of window; narrower, the input card
    above the other two and the chart card takes the main area's width, the legend beside the plot down to about 932 px.
    Below `md` (768 px) the sidebar is the primitive's `Sheet`, the one device breakpoint, its trigger in the header
    before the mark, the Session group inside it. Decision 67 rule 8's `lg` and `xl` rows are void; verified by
    screenshot at 1440, 1366, 1280, 1024 and 768 px. (11) **Units** are rem, except hairlines, Nova's radius steps,
    values read off the DOM and Plotly's px API. (12) **Documents.** The design plan, the look, is `docs/design.md`,
    which these rules point to; Phase 5c's spec keeps its §Design plan as history. Decision 72's note reads `outline`.
    The relative-humidity labels crowding at the `24rem` plot is a ticket of its own; the ~740 px window is not pursued,
    767 px is the floor. Rejected: shells A to E (the Phase 5c frame, the collapsible and inset sidebars, stat tiles,
    bordered regions on white); a collapsible sidebar, which needs a trigger, a scroll script and an exception to rule
    10; a mono accent; a global `--spacing` scale, which shrinks every generated component; the deployed chart's 580 ×
    500 or its ratio at the column's width; the legend under the plot, and the plot and legend centred as a group, since
    the plot then moves with the legend's width; Session at the sidebar's middle or foot, aligned with nothing; icons in
    the navigation; a "Soon" placeholder; `ScrollArea`; `sonner`; one grey surface for header, sidebar and footer; the
    default-size control in place of Nova's `sm`; two tints one unit apart; a legend placed by its own width, which
    Compare flips at 1366 px; a two-column threshold narrower than the plot and the legend's basis beside the inputs.
    **Revised 2026-10-12 (the shell's second grilling, after tickets 01 to 10 of `.scratch/shell/`), ahead of the
    code.** Measured: at 2560 px of window the plot keeps its 512 px and the input card its 384, while the chart card
    is 1928 px wide, the result table 1904 and the legend's room 1904, so the legend sits far from its plot and the
    table's columns spread; the main area at 1440 px is 1216 px, about `76rem`. Three radii were in use: `6px` on
    inputs, selects and cards, `4px` on Nova's `sm` button (`--radius-md`, `button.svelte:20`) and `3px` on the
    input-group's `icon-xs` button; the Units toggle-group is `6px` at 28 px tall, which reads rounder than the 32 px
    box beside it. Rule 2, radius: every bordered control takes `--radius` whatever its size, the `sm` and `xs` buttons,
    the toggles and the input-group's buttons among them; Nova's smaller step stays only for the items inside a popup,
    the select's, the dropdown's and the sidebar menu's. Rule 5: the header's mark links to the default model's address,
    the Standard page of the first registered model with a standard, and a click on it is an in-app switch as a Standard
    link's is (`inAppLinkTo`, `src/routes/inAppSwitch.ts:18-26` since `1906b86`; it was
    `src/routes/PageNavigation.svelte:34-38`): the values are kept as any switch keeps them, and the switch asks where
    an entered value lies outside that model's bounds (decision 32); its address is the ISO 7730 link's today. (Revised
    again the same day; first written as a link to `/` that decision 63's revision of this date opened on the page the
    tab kept, withdrawn with that revision.) The footer's marks keep cbe.berkeley.edu and berkeley.edu.
    Rule 6: the Session controls stand on the group labels' line, 20 px, not the
    fills' 12 px, text against text; the sidebar provider's `open` is controlled and never changes, so the primitive's
    Cmd/Ctrl+B writes no `sidebar_state` cookie, which the tool never set before; an input in the sidebar is tinted
    `paper`, since the sidebar is the ground: a box takes the other colour of the surface it stands on. Rule 7: `24rem`
    at every Compare state means the two-column layout; in one column the input card takes the main area's width.
    Rule 8: the heading row is Chart, then at the right, on Explore, Bands, then Export image; a **view row** under it,
    on every chart, holds the chart type toggle-group, named "Chart type", then the axis selects where the chart has
    them, left-aligned, so the plot stands at one height on both chart types and the 44 px move accepted in
    `.scratch/shell/` ticket 09 (its call 2) is undone, while Compare's 37.5 px stands; Plotly's mode bar is kept,
    translucent, though on hover it covers the plot's top-right labels; a row's Presets is a text button, "Presets",
    not an icon, the word to be revisited when Phase 5b's calculators join its menu; under Compare it is the list icon
    with a "Presets" tooltip, its accessible name unchanged, since the person has met the word with Compare off
    (amended 2026-10-12 at `.scratch/shell/` ticket 17: three slots leave a box 112 px wide, the word's button 64,
    and Chrome keeps a number box's room for its step arrows, so beside the word `0.5` showed as `0.`). Rule 9: when
    a row becomes kept the note's arrival moves the chart card 52 px, accepted on ticket 09's principle that no
    control moves anything while content may; the applicability hints are `role="status"`, the kept row's note stays
    `role="alert"`. Rule
    10: the main area's grid has a `max-inline-size` derived as the two-column threshold is, the input column, the
    module gap, the chart card's padding, the plot at its cap, its gap to the legend and the legend's room, about
    `76rem`, the ticket to measure it, left-aligned against the sidebar; the header and footer stay full width; a
    maximum is not a breakpoint, so the layout stays intrinsic. (Revised again the same day, before its ticket
    landed: the sidebar and the main area stand as one frame, the sidebar's `14rem` and the main area's `76rem`, its
    width at 1440 px, centred in the window; the header's and footer's contents stand in the same frame, their bands'
    ground still full width, and the notice is centred in the header's row inside it; the frame holds the main area's
    maximum, so the grid has none of its own. Measured at 2560 px: the deployed tool's Bootstrap `.container`, 1140 px
    centred, its header's and footer's contents inside it and their grounds full width, and MDN's page, sidebar
    included, centred the same way; left-aligned, the frame leaves about 1100 px empty at the window's right.)
    Rejected: a literal `https://comfort.cbe.berkeley.edu/`
    on the header's mark, which points a fork or a preview at the deployed tool, and a link to the page's own path,
    which goes nowhere; the chart type beside the title on the heading row, which leaves the axis row to come and go
    under it; an `after` field for an option's place (decision 36's revision of this date); centring the capped grid,
    which parts it from the navigation; hiding the mode bar.
    **Noted 2026-10-12 (decision 74).** Rule 5's "its address is the ISO 7730 link's today" reads the ASHRAE 55
    link's once decision 74 reorders the registry: the default model is PMV (ASHRAE 55). The mark's code reads
    `defaultModel()` and does not change; the browser test's `DEFAULT_ADDRESS` and `.scratch/shell/` ticket 13's
    wording do.
    **Noted 2026-10-12 (`.scratch/shell/` ticket 11).** Built in two passes. The first, `.scratch/shell/` tickets 01 to
    10: `bac8e61` (rule 3's palette and tokens), `d8a2869` (the generated primitives), `f95df51` (rules 1, 5 and 6, the
    frame), `a324626` (rules 2, 4 and 7, the cards), `1131827` (the rows and the one pressed state), `2570c8f` (rule 9),
    `61c0060` (rule 8, the chart card), `4128fc0` (Bands as a dialog), `c7831e7` (rule 10 and
    `tests/browser/layout.behaviour.ts`) and `367277d` (rule 12's labels). The second, the revision of this date,
    tickets 12 to 18: `e7e55cb` (decision 36's panel list), `1906b86` (rule 5), `47950cd` (rule 2's radius), `371699a`
    (rule 8's view row), `ff3c06a` (rule 10's frame), `5038513` and `4e90e16` (rule 8's Presets) and `b365056` (rules 3,
    6 and 9). The tests went from 945 at `bac8e61` to 959, the browser tests from 5 to 28. Read against the code at
    `b365056`, `src/app.css` as ticket 11 leaves it, these sentences say more or other than it. Rule 1: the block's
    files are `AppSidebar.svelte`, `SiteHeader.svelte` and `NavGroup.svelte` beside `PageFrame.svelte`, and
    `ui/layout/marks.ts` gives the two marks their files and sizes. The hand-made navigation's links and their rules
    went, while `routes/PageNavigation.svelte` stays, rewritten: the layout components hold no state, so the routes side
    turns addresses into the items `NavGroup` draws. The generated parts that never render are kept, the sheet and its
    hook at a desktop width, `sidebar-input`, `sidebar-menu-skeleton`, `sidebar-menu-badge`, `sidebar-menu-action`,
    `sidebar-menu-sub*` and `sidebar-group-action`, since trimming the sidebar's `index.ts` would be a hand edit. The
    notice's Close is `xs`, the size the alert's action is placed for, a generated component's own inside. Rule 2: the
    page's values are `:root` tokens, `--space-page`, `--space-field` and `--header-height` (`src/app.css:18-20`), which
    the layout helpers' steps read, `gap="2"` and `gap="4"` both the page's (`.scratch/tidy-later.md` T31). The one
    radius is one unlayered rule on ten slots (`src/app.css:253-264`): a `Button` drawn through a bits-ui part's `child`
    snippet carries that part's slot, so the dialog's, popover's and menu's triggers are named beside `button`, and the
    `sm` select trigger joined with the view row (`371699a`). Two bordered things keep another corner, for the user to
    rule on: the dialog at 10 px (`rounded-xl`, `ui/primitives/dialog/dialog-content.svelte:31`) and the checkbox at a
    literal 4 px (`ui/primitives/checkbox/checkbox.svelte:20`). Rule 3: the pressed rule writes the border, the fill and
    the text from `--primary` and `--primary-foreground` (`src/app.css:287-292`). The colour input is not tinted, a
    thing one chooses from; the command list's search box, an input group, is. `--sidebar` is `var(--ground)`
    (`b365056`), which the sheet below `md` reads. "The header's and footer's bands" are the page's: the Image's footer
    is lettered in Plotly's default grey, `rgb(68, 68, 68)`, as decision 64 drew it. Rule 5: the notice is centred in
    the room between the title and Documentation, so it stands about 122 px right of the frame's midline, at 1440 px as
    at 2560 (ticket 16), for the user to rule on. Rule 6: the revision's "the sidebar provider's `open` is controlled
    and never changes, so the primitive's Cmd/Ctrl+B writes no `sidebar_state` cookie" does not hold: the provider
    writes the cookie in `setOpen` whatever `open` holds (`ui/primitives/sidebar/sidebar-provider.svelte:28-33`).
    `PageFrame` instead stops the key at the window in the capture phase, before the provider's listener hears it
    (`src/ui/layout/PageFrame.svelte:57-62`, `b365056`, the user's choice): no cookie is written, the key reaches the
    browser again, and below `md` it no longer toggles the sheet, which its trigger does; `open` is not passed. A box in
    the sidebar is the paper by the `sidebar-content` slot, which the column and the sheet both carry. The sheet is
    `24rem` wide, not the primitive's `18rem`, since the sheet content's own width wins; generated, kept. Rule 8: the
    legend's entries are one column centred in its room and the chart area centres the two vertically, verdict F's; a
    band label with a word longer than `10rem` moves where the legend wraps, never the plot (kept). The view row is 28
    px on both chart types, the axis selects at the trigger's `sm`; at 768 px Dynamic's row wraps to two lines, so a
    type switch there moves the plot down 40 px, not sideways, for the user to rule on. The type group is named "Chart
    type" (`copy.chartType`), the heading alone "Chart". Bands is disabled, not hidden, on a model with no Band list;
    its dialog has the generated X beside its footer's Close, and its colour and Add / Remove cells wrap at the dialog's
    `40rem`, B6's to revisit. A preset list's values end at one x once an item that ends in a value drops the generated
    check mark, which no preset uses (`src/app.css:309-311`). Rule 9: the applicability hints stand at the foot of the
    Inputs card, not under the table, a default `Alert` with `role="status"` (`src/ui/inputs/InputPanel.svelte:143`);
    under Compare they wrap in a slot's narrow column (kept). An entry out of range turns the box's number red as well
    as its border, since the field's `data-invalid` colour reaches the input (`ui/primitives/field/field.svelte:5`), the
    registry's invalid look; the bound text stays `inkMuted`. A row and each of its entries are unnamed `role="group"`s,
    the field primitive's markup (kept). Rule 10, the measured values that moved (ticket 09, `c7831e7`, and ticket 16):
    the container query reads the inset, so two columns start at a 1344 px window, the `70rem` and the `14rem` sidebar,
    not about 1356; the legend stays beside the plot down to a 944 px window, where the room beside it reaches the
    legend's `10rem` basis, not about 932; "below `md` (768 px)" is the primitive's `max-width: 767px`
    (`ui/primitives/hooks/is-mobile.svelte.ts:3-8`), so at 768 px the sidebar is fixed and the sheet starts at 767. The
    plot is sized by `inline-size` with `flex: none` (`src/app.css:169-174`), not `min-inline-size`, to the same effect.
    The frame's `76rem` (`ff3c06a`) is the main area measured at 1440 px (1440 − 224 = 1216 px), not summed from the
    content, which with the legend's full `18rem` room gives about `78rem`. "No control moves anything" holds of a
    region's start and width and of the plot's x and size; Compare moves the plot down with the Results card's new row
    (accepted in ticket 09, its call 1), as a kept row's note moves the chart card (rule 9 as revised). A phone
    overflows sideways, 141 px at 375 px of window, the phone being a later pass. The Facts' one-screen fit: with the
    view row (`371699a`), PMV (ISO 7730)'s chart card binds, its bottom at 761.4 px at 1440 × 780, so the fit needs
    about 774 px of window height, not 767; every model is still in view at 780 (measured for ticket 11). Rule 12: the
    labels' rule is the user's, every other isoline labelled with its unit, 20 to 100 % (`367277d`); its test holds the
    default pressure alone, since at some lower pressures its box model, not the ink, fails on the single-column Image
    (kept).
    **Noted 2026-10-12 (decision 75).** Rule 8's "the word to be revisited when Phase 5b's calculators join its menu"
    is revisited by decision 75 rule 6: "Presets" stays where the menu holds presets, the calculators a second group
    under their own heading, and a menu of calculators alone reads "Calculators"; the icon under Compare and its
    tooltip are unchanged.
    **Revised 2026-10-14 by decision 75's note of that date.** The Presets menu holds presets alone again; the word
    "Presets", the icon under Compare and its tooltip stand; the calculators are a button in the Inputs card's heading
    row, as this rule places Bands and Export image in the Chart card's.
    **Revised 2026-10-15 (decisions 75 and 76).** Rule 6: the sidebar's third group reads "Settings", not "Session"
    (NN/g heuristic 2: the project's word is not the user's; GLOSSARY.md's **Session controls** stands), with a
    separator between Units and the pressure and Copy link and Reset. Rule 8: the Inputs heading row holds Compare, a
    switch and its label, at its right end on Standard; every card heading row is at least 1.75rem, so a card with no
    action keeps its row's height; the Inputs card is Model, a rule, the rows with an option tucked under the row it
    qualifies, and the Input calculators button at the foot. The 2026-10-14 note's button in the heading row is
    withdrawn.
    **Revised 2026-10-21 (decision 83).** Rule 9: the kept row's note is the applicability summary's first level, in
    the Results card under its heading and above the table, the generated `Alert` in its `destructive` variant with
    the triangle-alert icon, still `role="alert"`; the applicability hints at the foot of the Inputs card go, and a
    run's violation rows are the summary's second level, a default `Alert` in ink with the same icon, still
    `role="status"`. Red marks an entry out of range and the first level, never a violation. The summary's arrival
    moves the table and the chart card, on this rule's principle as revised.
    **Noted 2026-10-27 (decision 84 rules 7, 9 and 12).** Rule 5's notice line goes; rule 7's `24rem` becomes the
    narrowest width at which three slots show "Presets", about `27rem`; rule 9's kept row goes; rule 10's sum is
    recomputed with that width, and below it the input card keeps its width.
    *Measured 2026-10-28 (decision 84's close-out): the width is `28.75rem`, and rule 10's sum `74.5rem`.*
    **Noted 2026-10-28 (decision 84's notes of that day).** Rule 8's Bands dialog, given "Reset bands and Close in its
    footer" by decision 59's note of 2026-10-12, has Reset bands at its footer's left and Apply at its right, the
    corner's X and Escape its only Close (the user's ruling, `b791664`), so the 2026-10-12 note's "the generated X
    beside its footer's Close" is history. Rule 5's bands, "full width", and rule 10's grounds run the page's width:
    the window less the scrollbar's gutter the root now reserves, a strip of the page's ground at the right where the
    browser's scrollbars take room and the page does not scroll.
    **Revised 2026-10-29 by decision 87.** The rejection of a collapsible sidebar is withdrawn: the sidebar collapses by
    a toggle first in the header at every width, the root still `collapsible="none"` (rules 5 and 6; decision 87, rule
    1). Rule 10's two-column threshold and its one-column desktop go: a desktop keeps two columns, the result and chart
    cards at least `33.5rem`, and scrolls sideways below; under 768 px the cards stand in one column (decision 87,
    rules 2 and 3). Rule 8's chart type toggle-group is a `ChoiceSelect`, still named, not labelled (rule 4). Rule 2's
    one radius is the dialog's and the toast's too, the checkbox's 4 px its named exception (rule 10).
    **Revised 2026-11-02 by decision 89 (rules 3, 4 and 6).** Rule 8 as revised 2026-10-12: the heading row is
    Chart, the chart type select, then, at the right, Explore's Bands and Export image; the view row holds the axis
    selects alone and is drawn only where the chart has them, so its rejection of the chart type beside the title is
    withdrawn. The legend is a row above the plot, no wider than it, and the plot fills the card's width at a height
    of `min(width × 3/4, 24rem)`, no longer the Image's 4:3 plot area.
    **Revised 2026-12-08 by decision 99, ahead of the code.** Rule 5: the header's link to the default model's
    address holds the white marks of The University of Sydney and UC Berkeley in place of the CBE mark, and below
    `md` holds none; the footer's marks are the IEQ+ Lab's and the CBE's, links to each laboratory's own site, and
    UC Berkeley's leaves the footer. Rule 1's hand-made "the CBE and UC Berkeley marks" reads the four marks.
    **Amended 2026-12-18 by decision 102 (rule 1).** Rule 8's heading row holds the Chart settings gear before Export
    image.
74. **Display order: the registry is the one order, a standard is a family, and the Explore select is grouped by
    standard.** Taken 2026-10-12 with the user in the display-order grilling, after `.scratch/shell/` ticket 13
    (`1906b86`) and ahead of the code; revises decision 57 rule 3, notes decisions 6 and 73, and CONTEXT.md's
    **Standard** is revised and **Edition** added. Facts. The order is in two places today: the registry
    (`src/models/index.ts:8`, `[pmvPpdIso, pmvPpdAshrae, adaptiveAshrae, heatIndexRothfusz]`), which the Explore
    select, each Standard page's select and `defaultModel()` read, and `navigationStandards`
    (`routes/routeModels.ts:34`, `[ashrae_55_2023, iso_7730_2025]`), which the sidebar reads and the 2026-10-02 note
    on decision 57 already marks as written per standard, against decision 6. The route is per family
    (`modelBySegment`, `routeModels.ts:137-149`: two editions of one standard share `iso-7730`), while the select
    (`modelsOf`, `:20`), the current link (`isCurrentLink`, `:59`) and the sidebar's table compare editions with
    `===`, so two models of one family at different editions would share a page and not a select. The library names
    six editions of four standards (`utilities.js:91-98`: ASHRAE 55:2023, ISO 7730:2005 and :2025, ISO 9920:2007,
    ISO 7933:2004 and :2023). The deployed tool (`comfort_tool` at `e809c96`) has six model pages under three
    standards: `/` ASHRAE 55 (PMV, Adaptive), `/EN` EN 16798 (PMV, Adaptive), `/phs` ISO 7933, and `/fan_heatwaves`
    with no standard; it has no ISO 7730 page. With PHS (Phase 5d), UTCI and the after-v1 models (EN 16798's two,
    local discomfort's two, humidex, wind chill, fans) the Explore list reaches about twelve models in four families
    and a group with no standard.
    Rules. (1) The registry is the one ordered list, and every display order is a view of it: the Explore select
    lists it; the Standard page's select lists it filtered to the page's standard; the sidebar's Standard group lists
    the standards in the order their first model appears; the default model is the first registered model with a
    standard. `navigationStandards` is deleted, and with it the user's choice of 2026-10-01 that the sidebar's order
    is a table of its own. The registry is reordered `[pmvPpdAshrae, adaptiveAshrae, pmvPpdIso, heatIndexRothfusz]`,
    so the default model is PMV (ASHRAE 55). The convention, ASHRAE 55, then ISO 7730, then other standards, then
    the models with no standard, is a comment on the registry; adding a model is still one declaration and one
    registry line, placed where the model is to show. (2) A **standard** is the family, `ISO 7730`: the unit of the
    sidebar's item, the Standard page, the route segment and the select. An **edition** is the versioned identifier
    the library names and a declaration writes, `Standard.iso_7730_2025`, shown in the result table's caption and
    the Input summary (`ISO 7730:2025`) and nowhere else. `modelsOf`, `isCurrentLink` and the sidebar compare
    families, by the route segment `core/standard.ts` already derives (decision 6), not editions. Two registered
    models of one family at different editions share a page and a select, each captioned with its own year; nothing
    forbids it. (3) A registry-wide test holds the convention's hard part: every model with a standard precedes
    every model without one, and the models of one family are contiguous; a unit test pins `defaultModel()` to
    PMV (ASHRAE 55). That ASHRAE 55 precedes ISO 7730 is not tested. (4) The Explore select is grouped: one
    `Select.Group` per family in registry order, its `Select.GroupHeading` the family's display name from
    `core/standard.ts`, and the models with no standard last under the copy text "Other"; a select with one group
    draws no heading, so the Standard page's select is unchanged. (5) A model that declares a standard no registered
    model has declared needs nothing beyond its declaration: the name and the segment are derived (decision 6), the
    sidebar's item from the registry. For the code: `DEFAULT_ADDRESS` in `tests/browser/layout.behaviour.ts:16` and
    the "ISO 7730 link's today" of decision 73 rule 5 and `.scratch/shell/` ticket 13 read PMV (ASHRAE 55); ticket
    13's code, which reads `defaultModel()`, is unchanged; the change lands before `.scratch/shell/` ticket 11, whose
    close-out reads rule 5. Rejected: a second file ordering the models, which a new model would be a third edit to;
    grouping "all ISO" by the standard's body, which has no observable consequence in v1 and parses one more level
    of the key; separators between the groups without headings, decoration a screen reader does not read; one
    edition per family, which the library owns, not the app; a flat Explore select, which at twelve models asks the
    eye to find the standard in each label's parentheses.
    **Noted 2026-10-12 (`.scratch/display-order/` ticket 05).** Built in four commits: `42e6d0b` (rule 2's
    comparison, `isSameStandard` in `core/standard.ts`), `10294a0` (rule 1's reorder and comment, rule 3's tests and
    `DEFAULT_ADDRESS`), `25cd739` (rule 1's sidebar and rule 5, `navigationStandards` deleted) and `1f139d1` (rule
    4). The note of this date on decision 6, the revision of decision 57 and the note on decision 73 hold as built;
    the mark's two click cases (`tests/browser/layout.behaviour.ts:414`, `:424`) start on PMV (ISO 7730), one at
    26 °C, one at 0.9 met, inside ISO 7730's lower bound on the metabolic rate, 0.8, and below ASHRAE 55's, 1. What
    the rules say more or other than the code: rule 2's `modelsOf` is deleted (`1f139d1`); the select's filter is
    `modelChoicesOn`, which takes one grouping of the registry, `modelGroupsOf` (`routes/routeModels.ts:86`), and
    keeps the open model's standard's group, and `standardLinks` reads the same grouping, so the sidebar and both
    selects are one walk. Rule 2's "the select" is the Standard page's select and each group of the Explore select;
    the Explore select itself spans the standards (rule 4), and CONTEXT.md's "a model select" under **Standard**
    reads the same way. A sidebar item and a group heading name the family through the entry of the edition the
    group's first model declares; the words are the family's whichever edition that is. Rule 3's "a registry-wide
    test" is two (`routes/routeModels.test.ts:306`), each also run on a fixture registry that breaks it, since both
    held under the old order too. Rule 3's "That ASHRAE 55 precedes ISO 7730 is not tested" no longer holds: the
    real registry's sidebar links and Explore groups are asserted in that order (`routes/routeModels.test.ts:157`,
    `:232`), as the spec's browser checks ask (`tests/browser/layout.behaviour.ts:296`, `:305`), so a reorder of the
    two standards fails four tests. Rule 4's "a select with one group draws no heading" holds on either page
    (`ui/inputs/ModelSelect.svelte:69`); `ModelGroup`, a group's type, is declared in that component's module script
    (`:15`), so ui imports nothing from routes; "Other" is `copy.otherModels` (`text/copy.ts:53`). Rule 5 is tested
    with a fixture pinned to `iso_7933_2023` (`routes/routeModels.test.ts:43`), which gets an "ISO 7933" item. "The
    change lands before `.scratch/shell/` ticket 11" did not hold: ticket 11 landed first (`013521a`), with decision
    73's note of this date already beside rule 5; the shell spec's "it is the ISO 7730 link's today" and ticket 13's
    "which is the ISO 7730 link's address today", its walk line landing on PMV (ISO 7730) and its test line naming
    the ISO path read PMV (ASHRAE 55) since this ticket, each marked. Rule 5's sentence in decision 73 is left as
    written, its note of this date standing for it.
    **Revised 2026-10-28 (decision 86).** Rule 2's family goes: a standard is one edition, and the sidebar item, the
    Standard page, the route segment and a select's group are each one edition, compared by `===`; the edition shows in
    their names and no longer in the result table's caption. Rule 3's registry-wide test reads per standard. Rule 4's
    group heading is the edition's name.
75. **Input calculators: a one-shot Apply on the row it writes, declared on that row, its inputs quantities, its bounds
    the library's.** Taken 2026-10-12 with the user in the Phase 5b grilling, opened on `.scratch/open-points.md`'s
    ★5b rows and ahead of the code; amends ADR-0001 §4.1.5, notes decisions 50, 54, 67 (rule 3) and 73 (rule 8),
    revises CONTEXT.md's **Quantity** and adds **Input calculator**. Facts. ASHRAE 55-2023 §5.2.2.2 gives the
    ensemble as "the sum of the individual values listed for each item of clothing in the ensemble in Table 5-3"
    (c), the chairs of Table 5-4 added (d), and the clothing of a day from Figure 5-1 as a function of the outdoor
    air temperature at 06:00 (f); Table 5-3 is grouped under eight headings (Underwear, Footwear, Shirts and
    Blouses, Trousers and Coveralls, Dress and Skirts, Sweaters, Suit Jackets and Vests, Sleepwear and Robes), the
    chairs in Table 5-4. Its Normative Appendix C says "The calculation requires eight input values" (Table C-2:
    short-wave absorptivity, default 0.7, 0.2 to 0.9; the sky-vault view fraction, the transmittance and the body
    fraction exposed, 0 to 1; direct-beam radiation, default 900, 200 to 1000 W/m²; solar altitude 0 to 90°; SHARP
    0 to 180°; posture seated, standing or horizontal), fixes the floor reflectance at 0.6, takes neither the air
    nor the mean radiant temperature, and has the mean radiant temperature equal the long-wave one plus the
    short-wave increase (its Step 3). pythermalcomfort 4.6.1 (`../pythermalcomfort`): `clo_individual_garments`
    (`utilities.py:209-265`) is a flat dict with no source and no groups, commented "add these values together",
    with a plain sum in its docs (`clothing.rst:175-197`); it holds three fewer garments than Table 5-3, two
    same-named vests and the sandals collapsed into other keys; `clo_intrinsic_insulation_ensemble` is ISO 9920:2009
    §4.3's `0.835 Σ + 0.161`, "only valid for clothing ensembles with rather uniform insulation values", and no
    function takes garment names. `clo_tout` (`models/clo_tout.py`) rounds to two decimals with no switch and bounds
    nothing; `solar_gain` (`models/solar_gain.py`) takes nine parameters, `floor_reflectance` among them, with
    `round_output`, sets `sol_altitude` and `sharp` to NaN outside 0 to 90 and 0 to 180 with a warning (`:198-199`),
    checks no other range in code and publishes no ranges as data; `f_svv(w, h, d)` is Equation C-7. The deployed
    tool (`comfort_tool` at `e809c96`): three buttons on the ASHRAE page (`templates/ashrae.html:229-292`), the
    ensemble alone on EN, where the 6 a.m. button was built 2013-06-07 (`8c6161c`) and removed 2013-08-02
    (`83334f2`) with no reason written, and solar gain never built; none on Compare or Ranges; all three hidden with
    `#pmv-inputs` under Adaptive. Its ensemble is a plain sum (`ASHRAE/ashrae.js:780-787`); its solar dialog asks ta
    and MRT only to write the result itself, pre-fills them with its own last values rather than the page's
    (`:320-328`), and remembers the MRT it last calculated from, so a second Adjust does not compound. The prototype
    (`../comfort-tool-old`) opened the ensemble builder from the clothing row with a slot picker in it, and the
    other three from one "Input modifiers" button, as modifiers that stay in force, which ADR-0001 §4.1.5 rejected.
    The library (`../jsthermalcomfort` at `95f0a87`): `clo_tout.js` and `solar_gain.js` are positional JavaScript
    whose generated `.d.ts` types `tout` as `any`, with JSDoc errors (a `clo` return key for `clo_tout`,
    `floor_reflectance=0.7`, the example's argument order); `clo_individual_garments` is a typed frozen table already
    (`utilities.js:837-894`); a `_INFO` can be published for a function with no standard (`standards: []`) but cannot
    express an enum input (`.scratch/v1-models/spec.md:90`, 2026-09-24). In the app, decision 67 rule 3 and decision
    73 rule 8 already place the calculators in a row's in-box Presets menu, one button per slot, and leave the word
    for 5b. The user's principle, recorded here: pythermalcomfort's code and methods are the baseline, a method of
    the JS library with no counterpart there is not preferred, an upstream method that already does a composite job
    is called rather than composed, and what belongs in the library is built in the library.
    Rules. (1) **Three calculators and no fourth**: Custom ensemble, writing `clo`; Clothing from outdoor
    temperature, `clo_tout`, writing `clo`; Solar gain on occupants, `solar_gain`, writing `tr`. An ensemble's clo
    is the sum of the library's garment values, ASHRAE 55 §5.2.2.2 (c) and (d), the chairs garments in the same
    list; `clo_intrinsic_insulation_ensemble` and `clo_correction_factor_environment` are not ported, and
    `.scratch/open-points.md` B13 closes. No window-geometry helper for `f_svv` (open-points). (2) **Declared on the
    row it writes**: `DeclaredQuantity` gains `calculators?: readonly Calculator[]`, the target being the row and
    not a field. PMV (ASHRAE 55) lists the two clothing calculators on `clo` and Solar gain on `tr`; PMV (ISO 7730)
    lists Custom ensemble; Adaptive (ASHRAE 55) and Heat Index list none. A calculator is an app-side object in
    `core/`, referred to by identity as an option is, whose formula calls the library (ADR-0001 §4.1.5). (3) **One
    conversion rule for every target**, `.scratch/open-points.md` D1's (b) generalised: Apply writes the result as
    entered under the target's entry group's first mode, and the slot's current mode converts it. Under dynamic
    clothing entry the written `clo` becomes `clo_dynamic` by `withClothingMode`; under operative entry the slot is
    expanded, `tr` raised by ΔMRT, and folded back to `t_o` by `withTemperatureMode` at the model's standard. Solar
    gain adds ΔMRT to the slot's current `tr`; a second Apply adds again, and the dialog shows the value before and
    after. (4) **A calculator's inputs are quantities**: each numeric one is a row of `core/quantities.ts`, landed
    ahead as its own commit with a pinning test (`tout` of kind temperature; `sol_altitude` and `sharp` of a new
    kind `angle`; `sol_radiation_dir` of `irradiance`; `sol_transmittance`, `f_svv`, `f_bes` and `asw` of
    `fraction`), so the dialog's boxes are the panel's, in the session's unit system; `posture` is a three-way
    choice the calculator declares, as a model declares an option. The solar dialog asks the standard's eight;
    `floor_reflectance` is not shown and not passed, the library's default being the standard's fixed value. The
    `fraction` kind's bound, 0 to 1, is definitional and goes in `kindBounds` as the percentage's does (decision 46),
    not in any `_INFO`. (5) **Bounds are the library's**: the ports publish `CLO_TOUT_INFO`, with no applicability,
    and `SOLAR_GAIN_INFO`, whose `applicability` is the solar altitude 0 to 90° and SHARP 0 to 180°, the two ranges
    upstream's code sets to NaN, and the direct-beam radiation 200 to 1000 W/m² and the short-wave absorptivity 0.2
    to 0.9, from Table C-2's "Range of Inputs, Min to Max", which upstream's code does not check. Its docstring
    states the direct-beam range ("Ranges between 200 and 1000", `solar_gain.py:101`; "should typically" only under
    Applicability, `:173`) and gives 0.57 to 0.84 as typical for the absorptivity (`:176`). These are the first
    ranges the library publishes that upstream does not check, said at the site. The port changes no returned
    value, adding `warnings` rows as the models do and keeping upstream's NaN, except that a non-finite input throws
    a `TypeError` (library ADR 0001, reason three). The range is the procedure's: Table C-2 gives them as the
    procedure's range of inputs, and the app treats applicability as a gate.
    The app reads them as it reads a model's (decision 4), a dialog input out of range is Out of range and Apply is
    disabled, with no softer third kind of bound beside the gate, and the app holds no number of its own. The result
    goes through the slot's setter and is gated by its row as a typed value is; Apply never refuses on the target's
    bound. (6) **Entry and naming**: a calculator is an entry of its
    row's in-box menu, one per slot, so the slot it writes is the one whose box opened it, named in the dialog's
    title while the slots are named (decision 50); no slot picker. The menu button's word is what it holds:
    "Presets" where it holds presets, alone or with calculators, the list then in two groups headed Presets and
    Calculators; "Calculators" where it holds calculators alone (the `tr` row); under Compare the list icon with the
    word as its tooltip (decision 73 rule 8). A dialog shows its result live and has one Apply; it keeps its own
    inputs for the page's life, never in the session or the share link (ADR-0001 §4.1.5). (7) **The ensemble
    dialog**: a searchable checklist grouped under Table 5-3's headings with the chairs last, chips of the chosen
    garments, each removable, and the running sum; the groups come from a new library export
    `CLO_INDIVIDUAL_GARMENT_GROUPS`, a frozen list of `{ group, garments }` over the keys of
    `clo_individual_garments`, every key in exactly one group, tested there, that table itself unchanged; the rows
    the dict lacks, the three garments above and two chairs, are an upstream issue (#478), not added in the JS
    library. (8) **Library first, from pythermalcomfort**:
    `clo_tout` and `solar_gain` are ported to TypeScript on pythermalcomfort 4.6.1's signatures as one params object
    each (library ADR-0002), `solar_gain` keeping `round_output`, which the app passes `false`, `clo_tout` keeping
    upstream's two decimals with no switch added, their `_INFO` beside them and the JSDoc errors fixed;
    `CLO_INDIVIDUAL_GARMENT_GROUPS` added with its reason at the site (library ADR-0001); and the pythermalcomfort
    issue filed for the groups and the missing rows, and a second proposing that `solar_gain` take `limit_inputs` and
    check Table C-2 as its models check theirs, which accepted restores the rule that every published range is one
    upstream checks, and declined leaves rule 5's stricter pair noted as deliberate. `clo_individual_garments` is not
    ported. Each lands in
    `../jsthermalcomfort/.scratch/` as its own ticket, the lock moved to it before the app ticket that calls it.
    Rejected: the ISO 9920 regression, which matches neither the standard's method, the deployed tool nor upstream's
    own use of the table; the library's nine solar inputs shown, the standard fixing the floor's reflectance; ta and
    MRT asked in the dialog, two sources for one value; a slot picker or an Apply to every slot, the box having
    chosen; a dialog remembering the MRT it last applied to, hidden state beside the slot that is the truth; the
    groups in a temporary-library table, data rather than a calculation and the labels transcribed against decision
    20; calculators derived from the target quantity, which puts ASHRAE 55's two methods under ISO 7730 and
    Adaptive; a top-level `calculators` field with a `target`, a second place to say the row; a slot not offered
    the calculator under the corrected or operative mode, or switched out of it; publishing only the ranges
    upstream's code checks, which would let the procedure run outside Table C-2's range of inputs; a soft hint
    beside the gate for the standard's ranges, a third kind of bound CONTEXT.md does not have.
    **Noted 2026-10-13** (`../jsthermalcomfort/.scratch/input-calculators/` tickets 01 to 03 resolved,
    `feat/v2-typescript-setup` at `535bf48`): rule 8's library work is done. Its upstream issues are open on
    pythermalcomfort/pythermalcomfort: #476, `limit_inputs` for `solar_gain` against Table C-2's range of inputs,
    which also names the three fractions (0 to 1) as unchecked and leaves to the maintainers which inputs to check;
    #477, the docstring citations in `solar_gain` and `clo_tout`; #478, the garment groups and five missing rows: the
    two Sweaters vests (0.13, 0.22), "Sandals/thongs" (0.02), and, from the chair table (Table 5.2.2.2C in Addendum h
    to 55-2010), "Net chair" and "Wooden side arm chair" (both 0.00). Corrected in place the same day; the decision
    is unchanged. Rule 5 called Table C-2's column "Allowable Range of Inputs", but
    [Addendum d to 55-2020](https://www.ashrae.org/file%20library/technical%20resources/standards%20and%20guidelines/standards%20addenda/55_2020_d_20211029.pdf)
    prints "Allowable Default Value" and "Range of Inputs, Min to Max", and Table C2-1 of
    [Addendum g to 55-2013](https://www.ashrae.org/file%20library/technical%20resources/standards%20and%20guidelines/standards%20addenda/55_2013_g_20160920.pdf)
    has the same ranges. Rule 5 and the Rejected list gave the range a cloudless-sky reason that no source read
    supports; 210 W/m² at 5° is in Addendum g's Table C2-3, the standard cloudless atmosphere. Rule 5 also said
    upstream's docstring gives the range only as "should typically", and omitted the non-finite exception. Rules 7
    and 8 said "lost garments" for what #478 counts as five rows.
    **Revised 2026-10-14 with the user** (`.scratch/input-calculators/` tickets 01 to 05 built, `abbca8f` to `bd16e17`;
    ticket 06 paused for this). Rule 6 is replaced, and the Rejected list's "a slot picker or an Apply to every slot, the
    box having chosen" is withdrawn with it: its premise was the box as the entry. The grounds. Three clicks from the row
    to a dialog, the box's "Presets" button, a group of its menu, then the dialog, for a feature used seldom, and the
    word "Presets" hides the clothing calculators, where the deployed tool shows three worded buttons at once; a worded
    entry cannot be per slot, since a Compare column leaves a box 112 px (decision 73 rule 8's note), so under Compare a
    worded entry has to ask for the slot. Judged goal-first across every entry, the deployed buttons and the prototype's
    "Input modifiers" included: one entry for the people who need it, a click away from its settings, and one control's
    room for the people who do not. Rule 6, revised. (a) **One entry, "Input calculators"**: a button at the right end
    of the Inputs card's heading row, as the Chart card's heading row holds Bands and Export image (decision 73 rule 8),
    card-level tools standing in the card's heading row; a row's menu holds presets alone again, its word "Presets"
    true, and a row with no presets has no button. The button stands on a model that declares a calculator on any row,
    so Adaptive (ASHRAE 55) and Heat Index show none; the panel reads the calculators from its rows' declarations in row
    order (rule 2 unchanged; the folded rows' reader, the spec's decision 5, still gives Solar gain under operative
    entry). (b) **One dialog, tabs**: the button opens one dialog titled "Input calculators", one tab per calculator the
    model declares, the tab list always drawn, a one-tab list on PMV (ISO 7730); the tabs primitive is generated
    (decision 65). The dialog opens on the tab last used while the app is loaded, kept with the dialogs' inputs (the
    spec's decision 9), the first tab after a reload. (c) **The slot is chosen in the dialog** while the slots are named
    (decision 50): a toggle-group of the enabled slots' badge names under the title, the first enabled slot chosen on
    opening and not remembered; with one slot nothing is shown, and the title carries no slot name. (d) **The dialog
    ends with the row it writes**: below a calculator's own outputs, the row the slot holds in its current entry mode,
    named by its label, before and after Apply, so under dynamic clothing entry the ensemble's 0.61 clo is followed by
    "Dynamic clothing insulation before 0.80, after 0.52", and under operative entry Solar gain's increase by the
    operative temperature before and after; in the group's first mode a replaced row's "after" repeats the result,
    accepted for one rule. Rule 3's mean radiant temperature before and after are these lines where the slot enters
    its temperatures separately. (e) Unchanged: one Apply writes the chosen slot by rule 3 and closes; the dialogs'
    inputs live for the page's life and nowhere else; the row menu keeps "Presets", and under Compare the icon with the
    word as its tooltip (decision 73 rule 8), with no calculators in it. Agreed beside this decision: PMV (ASHRAE 55)'s
    option reads "Occupants have local control of the air speed" (`models/pmvPpdAshrae.ts:32` reads "Occupants control
    the air speed"), the deployed tool's and the standard's "local control" kept in a sentence that says what is
    decided (decision 36's `label`). Rejected now: a line of the calculators' names under the caption, per slot, which
    has no room under Compare and so changes shape with it; a second button in the box beside Presets, which Compare's
    112 px cannot hold beside a value, and which keeps the menu layer; the shared menu reworded "Presets &
    calculators", which keeps the layer and the mixed list; a menu of the names on the card, which moves the layer
    rather than removing it; three worded buttons at the card's foot, the deployed tool's, two lines of long buttons
    standing for everyone; the button beside Compare, a seldom-used tool among the frequent ones; "Input modifiers" as
    the word, GLOSSARY.md's _Avoid_, since nothing stays in force; "Calculators" alone, which on a comfort calculator
    asks "of what"; a dialog kept open after Apply; a single calculator's dialog titled by its name, one word on the
    button and another on what opens. Decisions 67 (rule 3) and 73 (rule 8) carry notes; GLOSSARY.md's **Input
    calculator** loses "the slot whose row opened it", no term moving; the plan's Phase 5b carries a line. The one
    visual question, left to `prototype/calculator-entry`: whether the Inputs heading row holds the button at the
    card's 24rem without crowding its title, and whether the 40rem dialog's tab list, slot toggle-group and form stack
    without crowding. The spec's decision 7 and tickets 07 onward are the user's.

    **Revised 2026-10-15 with the user**, after the prototype on `prototype/calculator-entry` (`ff4b790` to `b8ff515`,
    33 commits; its record `.scratch/prototype-calculator-entry/notes.md`, the VERDICT at its line 596 and the amended
    VERDICT at 769, each design agreed one by one and measured there). The note of 2026-10-14 left one visual question;
    the build answered it and changed four of its sentences. Facts. The heading-row button fit (195 px free at 24rem)
    but stood 329 px from the mean radiant temperature's label and 715 px from the clothing insulation's at 1440 px,
    and one word says nothing of what is inside (NN/g heuristic 6; information scent); a tabbed dialog whose tabs differ
    in height (Solar gain 868 px, Custom ensemble 561 to 621, Clothing 354) moves its tab list from under the pointer;
    one set of settings per slot cannot apply to several slots at once; and `tests/browser/calculators.behaviour.ts` and
    `layout.behaviour.ts` spell the old entry, the old solar labels and Compare as a button. Rule 6 as it now stands.
    (a) **The entry is one button at the Inputs card's foot**, on Standard and Explore: full width, outline, two lines,
    "Input calculators" over the declared calculators' names joined by " · " in row order, a chevron at the end, no
    rule above it, its border parting it; no button where no calculator is declared. The 2026-10-14 rejection of
    "three worded buttons at the card's foot" rejected three buttons standing for everyone; one button naming them is
    the visibility the user chose over room, after B (the names as small buttons), C (a line under the title) and B′
    (a row per calculator, each its own dialog) were built and measured. Compare, freed from its line, is a switch at
    the right end of the Inputs heading row (decision 50's note). (b) **One dialog, 40rem wide, centred, one fixed
    height**, `min(46rem, 100dvh − 2rem)`: the title, with Restore defaults (Solar gain, Clothing) or Clear (Custom
    ensemble) at its right, disabled until something changed; the tab list, the generated tabs' `line` variant, one
    tab per declared calculator in row order, the last used remembered while the app is loaded; the tab's settings,
    the one scrolling region; a result dock; a footer. Nothing clickable moves between tabs or as slots are chosen;
    unscrolled with three slots on every tab from a window 768 px high. Decision 67 rule 9's one width holds; the
    fixed height is this dialog's. Settings are one set per calculator, shared by the slots. A form tab's boxes stand
    in two columns, a row's boxes level, Posture a column wide; Solar gain's labels are the deployed tool's words less
    their ranges and symbols ("Solar altitude above horizon", "Solar horizontal angle relative to front of person
    (SHARP)", "Direct beam (normal) solar radiation", "Total solar transmittance", "Sky vault view fraction", "Fraction
    of body exposed to sun", "Average shortwave absorptivity", "ERF", "Mean radiant temperature delta"), so rule 4's
    labels in `core/quantities.ts` change; each tab opens with one line naming the standard's method (§5.2.2.2(f);
    §5.2.2.2(c) and (d); Normative Appendix C), the wording the user's. (c) **The slots are chosen in the footer**:
    "Apply to", one checkbox per enabled slot with its swatch and name, any number, the first enabled one chosen on
    opening and not remembered, shown only while the slots are named (decision 50); none chosen disables Apply.
    (d) **The result dock**: a band across the dialog, tinted and ruled off from the settings, always drawn: the
    calculator's result, then one line per chosen slot, the row Apply writes in that slot's current entry mode, named
    with the slot while slots are named, "Dynamic clothing insulation, Input 1 (clo)  0.41 → 0.52", dashes until there
    is a result. An "after" outside its row's bound is drawn in the out-of-range colour with the bound after it,
    "84.93 · 10 – 40", read from the row's applicability as the panel reads it; Apply stays enabled (rule 5). Solar
    gain's second Apply adds again, as rule 3 chose, and the dock shows it. (e) **One Apply writes every chosen slot**
    by rule 3 and closes; "Applied" and a dialog kept open are rejected (Microsoft: Apply without closing is for
    property sheets; the modal hides the page it would show). Rule 7 as it now stands, **the ensemble as grouped rows
    with a search**: a search box whose results float over the rows while a query is typed, each in its group with
    its clo, chosen with one click; under it one row per group of `CLO_INDIVIDUAL_GARMENT_GROUPS` in its order (Table
    5.2.2.2B's headings, the chairs last), each a list button first ("Add"; "Change" on Chairs once one is worn), the
    `ValueList` the Presets list is, then the worn garments as removable 28 px chips; Chairs holds one, a new chair
    replacing it; the sum in the dock; Clear empties it. Under the Chairs row one line quotes the standard, "ASHRAE 55
    Table 5.2.2.2C: for ensembles of 0.5 to 1.2 clo; optional" (§5.2.2.2(d), "permitted, but not required"), a
    citation in `text/copy.ts` and no gate, the library publishing no such range; its publication as data is to be
    proposed on pythermalcomfort #478 together with the three keys that mislead a picker ("Sleeveless vest" holding
    the suit vests' values, "Long sleeve shirt" a sweater, "Sleeveless, scoop-neck shirt" a dress), from
    `../jsthermalcomfort/.scratch/input-calculators/garment-table-research.md`; the app renames nothing (decision 20).
    Controls are reused, not rebuilt: `ChoiceSelect` (out of `ModelSelect`) for Posture, `ValueList` (out of
    `RowMenuButton`) for the garment rows; switches, checkboxes and their edges are decision 76's. Rejected now: a set
    of settings per slot, which cannot apply to several slots and helps only in coming back, where Solar gain stacks;
    the dialog widened for one label (52rem); the three calculators tiled in one dialog (NN/g: tabs for content not
    seen together; Solar gain alone fills the height); the tab list as a grey track, a toggle group, a `ChoiceSelect`
    or a side list (Carbon: distinct content areas take tabs; an underline weighs less than a button); a calculator
    icon beside each row's label as a second entry; "Environment" and "Occupant" headings over the rows, since models
    differ in their inputs; "Enter as" on the entry-group button, which must name its group; "None" as a list button's
    word. GLOSSARY.md's **Input calculator** says the entry and the slots; decisions 36, 50, 65, 67 and 73 carry notes;
    `.scratch/open-points.md` B17 and `.scratch/tidy-later.md` T30 hold what the prototype found beside this. The
    spec's decisions 1, 7, 9 and 10, its stories and its browser tests are the user's to revise with /to-spec.

    **Revised 2026-10-16 with the user.** The line under the Chairs row goes; Custom ensemble's method line carries the
    chair table's condition, "The sum of the garments' insulation, plus a chair's for ensembles of 0.5 to 1.2 clo
    standing (ASHRAE 55 §5.2.2.2(c) and (d))." Facts. The caption was the one citation under a row; each tab's method
    line is where a tab cites the standard, its citation last. Its last word, "optional", read beside one row alone,
    suggested the other groups were required; §5.2.2.2(c) sums the garments worn and requires none, and (d), "permitted,
    but not required", is the chair's alone. Table 5.2.2.2C's condition is on the standing insulation, "0.5 clo < Icl <
    1.2 clo" (`../jsthermalcomfort/.scratch/input-calculators/garment-table-research.md:10`), and the dock's sum
    includes the chair, so "standing" is said. Still a citation in `text/copy.ts` and no gate. Rejected: a caption under
    every row, which repeats Table 5.2.2.2B eight times and takes the height the fixed dialog lacks; the condition at
    the top of the Chairs list, seen only by who opens it; a warning when a worn chair's ensemble falls outside the
    range, which would restate a bound the library does not publish.

    **Noted 2026-10-16 (`.scratch/input-calculators/` ticket 06).** Built in fifteen commits: `abbca8f` (rule 4's
    quantities and three kinds), `436b834` (rules 1 to 3 in `core/calculators.ts`, declared on the rows), `3f325bb`,
    `5ced383` and `bd16e17` (the first entry and dialogs, replaced since), `b454778` (`ChoiceSelect`, `ValueList`, the
    browser tests' own port), `20f310f` (the deployed labels), `26bd421` (`panelCalculators` and `shownRow`), `501bf8c`
    (rule 6 (a), (b) and (d): the entry, the tabbed dialog, the dock), `d77503d` and `70dc9e9` (the bound's words, the
    method lines, the shared CSS), `224f095` (rule 6 (c) and (e), Apply to), `6d4a692` (rule 7, the grouped rows),
    `4d6f6df` (decision 76) and `3f70329` (the revision of this date). What the rules and notes say more or other than
    the code. (1) **Defaults** are said nowhere above. They follow one order of sources, declared on the calculator as
    a model's are on its rows: the library's where it has one (absorptivity 0.7, Seated), else the standard's (Table
    C-2's "Allowable Default Value", direct beam 900 W/m², where the deployed tool has 700), else the deployed tool's
    (altitude 45°, SHARP 0°, transmittance 0.8, sky-vault view 0.2, body exposed 0.5) (`core/calculators.ts:185-203`);
    Clothing from outdoor temperature starts at 20 °C, a value no source gives, between the formula's two flat ends so
    the prediction moves with the box (`:173`). (2) Rule 4's "in the session's unit system": the three new kinds are
    the same in both systems (`core/units.ts:103-105`), so the direct beam stays in W/m² under IP, as pythermalcomfort's
    `solar_gain` takes no units and the deployed tool keeps W/m²; the app holds no factor for it. (3) Rule 4 names
    eight inputs; the table gained ten rows, the outputs `erf` (irradiance) and `delta_mrt` (temperature difference)
    beside them (`core/quantities.ts:123-132`), so a dock line is named by a quantity's label, "Ensemble insulation"
    (`copy.ensembleInsulation`) the one name in copy. The `fraction` bound is the fourth row of `kindBounds`, after
    the atmospheric pressure's (`:54`). (4) Rule 6's "for the page's life" reads: one set per calculator, whatever slot
    or model it is opened for, in module state for as long as the app is loaded (`ui/inputs/CalculatorFormTab.svelte:22`,
    `CalculatorEnsembleTab.svelte:29`), and the tab last used beside it (`InputCalculators.svelte:33`); a switch of
    model or page keeps them, a reload starts them at the defaults. (5) The 2026-10-14 note's "the folded rows'
    reader": a panel row carries the calculators of the declared rows it stands for (`PanelRow`, `core/slot.ts:350,
    363`), so under operative entry the operative row offers Solar gain and under dynamic clothing entry the dynamic
    row the two clothing calculators; the entry's list is the distinct calculators over the panel rows in row order
    (`panelCalculators`, `core/calculators.ts:251`), the same under every entry mode, and the dock's row is read from
    the same rows (`shownRow`, `:276`). (6) What the 2026-10-15 note said ahead of tickets 07 to 12. An "after" past
    its row's bound reads "44.98 (limit 10 – 40)", the user's words, not "84.93 · 10 – 40" (`d77503d`,
    `text/copy.ts:107`); the method lines put their citation last (`d77503d`); "the first enabled one chosen on
    opening" is slot 1, always enabled (`InputCalculators.svelte:78, 86`); whether the slots are named is read from
    slot 1's badge, so Explore with the session's Compare on draws no Apply to (`224f095`); a form calculator declares
    its `outputs`, so the dock draws its lines as dashes while a box is out of range (`501bf8c`); the list buttons as
    well as the chips are 28 px, the user's choice so the ensemble tab fits 46rem (`6d4a692`); Chairs holding one is
    core's (`customEnsemble.chairs` and `wearGarment`, `core/calculators.ts:126, 144`). "Unscrolled with three slots on
    every tab from a window 768 px high" has no browser test; ticket 06's walk measured it at 1440 × 768 with three
    slots checked and five garments worn, and no tab's settings scroll. The browser tests hold the tab list, the dock's
    foot and Apply at one y across tabs at 1440 × 900, with three slots too. (7) Beside the rules: every dialog's height
    is held to the window, `max-height: calc(100dvh - 2rem)` with its own scroll (`5ced383`, `app.css:362`), beside
    decision 67 rule 9's one width; `core/calculators.ts` is the one file outside `models/` and `temporary-library/`
    that imports library model functions, `clo_tout` and `solar_gain` alone (decision 12's note of this date); and
    four classes are passed to primitives beside decision 65's `.list-popover`, `.calculator-entry`,
    `.dialog-title-action`, `.garment-search` and `.garment-list-trigger`, where decision 65's note of 2026-10-15 names
    only the fixed height, the dock and the edge. Upstream #476 to #478 are open; the proposal on #478 is the user's to
    post. The spec's decisions 8 and 10 are corrected to what landed ("No garments chosen", dropped by the user
    2026-10-15, and the bound's words).
    **Noted 2026-10-27 (decision 84 rule 5).** Apply writes as a typed value commits: past the row's bound the value
    is cut, and the dock shows the cut value.
    **Revised 2026-11-05 by decision 90 (rules 9 and 10).** Rule 1's names for the two library calculators are their
    model infos' labels, "Clothing prediction" (`CLO_TOUT_INFO`) and "Solar gain on people" (`SOLAR_GAIN_INFO`), no
    longer the app's own; the postures offered are `SOLAR_GAIN_INFO.inputs.posture.allowed`, its default first.
    **Noted 2026-12-17 (jsthermalcomfort `2.0.0-next.8`).** Yehui decided. Rule 7's `CLO_INDIVIDUAL_GARMENT_GROUPS`
    is gone: pythermalcomfort 4.9.0 has its own `clo_individual_garment_groups`, an object of garment lists by heading,
    and the library takes it. `core/calculators.ts` reads it into the `{ group, garments }` list the ensemble tab draws.
    The five rows #478 counted as missing are in the library's table, and the tab shows them as the library gives them:
    "Sandals/thongs" third in Footwear, "Sweater vest (thin)" and "(thick)" first in Sweaters, "Net chair" and "Wooden
    side arm chair", both 0 clo, first and third in Chairs. Rejected: hiding the two 0 clo chairs, which are rows of the
    library's table. The app moves from `2.0.0-next.6` to `2.0.0-next.8` in one step: what this note and its three
    siblings of this date on decisions 90, 94 and 96 describe came in `2.0.0-next.7`, and `2.0.0-next.8` changes
    `ankle_draft` and `vertical_tmp_grad_ppd` alone, which the app does not call.
76. **A control is chosen by the question it answers: a switch for one setting on or off at once, a segmented group
    or a select for one of a few, checkboxes for any of a set confirmed by a button.** Taken 2026-10-15 with the user
    on the calculator-entry prototype (`.scratch/prototype-calculator-entry/notes.md`, sections 22 to 26 and the
    VERDICT's items 13 to 16); holds across the app; notes decisions 36, 50 and 73. Facts. A model's option and
    Compare were a checkbox and a button that take effect at once; "Apply to" in the calculators' dialog is a choice a
    button confirms; the generated checkbox's unchecked edge is `border-input`, `#e2e8f0`, 1.23:1 on white, where
    WCAG 2.1 SC 1.4.11 asks 3:1 for the parts that identify a control and its state (W3C's own failing example is a
    grey checkbox border at 2.7:1); under Compare an option's three checkboxes stood under one label with no words of
    their own. Sources: NN/g, a switch for a setting that takes immediate effect and checkboxes for choices a button
    confirms (toggle-switch-guidelines; checkboxes-vs-radio-buttons); Carbon Toggle, "settings or preferences that
    can be immediately applied", state text of three words or less; Apple HIG Toggles, "choose between two opposing
    values", checkboxes where several options of a set may be chosen. Rules. (1) **By the question**: one setting on
    or off, at once, a switch whose label says what is on; one of a few, at once, the toggle group while few and
    short, `ChoiceSelect` beyond; any of a set, confirmed by a button, checkboxes. In the app: Compare and a model's
    options are switches; Units and the chart type the toggle group; Model, Posture and the axes selects; Apply to
    and Export image's summary and footer checkboxes. (2) Under Compare a model's option is one switch per slot
    column with "On" or "Off" beside it, caption size, muted. (3) Every checkbox's and switch's edge is
    `--muted-foreground` (`#64748b`, 4.76:1), one rule in `app.css`, no primitive edited. (4) **Reuse, not
    look-alikes**: where a component exists it is reused, never rebuilt to look the same; `ChoiceSelect` and
    `ValueList` are the shared parts of `ModelSelect` and `RowMenuButton`, drawn out so Posture and the garment rows
    render them. (5) One named exception: the slot buttons Input 1 to 3 enable a slot and head its column with its
    swatch (decision 50); they stay pressed buttons, a switch that also names its column. Deferred: the Bands dialog's
    "no colour", a pressed Toggle for an on-or-off question, to B6's grilling; the axis selects into `ChoiceSelect`,
    tidy-later T30. Rejected: Yes / No in a toggle group for an option, rule 1's second control on its first question
    and the look Units has; a switch for each slot button, a label row that heightens the column heads.

    **Noted 2026-10-16 (`.scratch/input-calculators/` ticket 06).** Built in `b454778` (rule 4: `ChoiceSelect` and
    `ValueList` drawn out, rendered by Posture and the garment rows since `501bf8c` and `6d4a692`), `224f095` (Apply
    to's checkboxes) and `4d6f6df` (rules 1 to 3: Compare and the option as switches, the `switch` primitive generated
    by shadcn-svelte 1.6.0 and unedited, the edge rule). Rule 3's "every checkbox's and switch's edge" says more than
    the code: it sets the edge of an unchecked checkbox and an off switch, selected by bits-ui's `data-state`, and
    leaves a checked control's fill and a focused or invalid one's edge to the primitive (`app.css:352-357`). Rule 2's
    "On" or "Off" is hidden from assistive technology, the switch announcing its own state
    (`ui/inputs/InputPanel.svelte:100`). The spec's browser cases for rules 1 to 3 are in
    `tests/browser/layout.behaviour.ts:415`, not the calculators' file. Rule 5 holds: the slot buttons are pressed
    toggles (`routes/StandardPage.svelte:92`).
    **Revised 2026-10-29 by decision 87 (rule 4).** Rule 1's "Units and the chart type the toggle group" reads Units
    alone: the chart type is the `ChoiceSelect`, at the axis selects' small size.
    **Noted 2026-11-27 with the user (`.scratch/explore-outputs-follow-up/` ticket 03).** A select's content is held
    to its available height, the `--bits-select-content-available-height` bits-ui computes, and scrolls inside to its
    last option: one rule in `app.css`, no primitive edited. The generated `select-content.svelte` set no maximum
    height, where upstream shadcn-svelte's carries `max-h-(--bits-select-content-available-height)`, so a list longer
    than the window opened past it and neither it nor the page scrolled. The rule holds for every select: Model, the
    chart type, the axes, the Bands dialog's Output and the calculators' Posture. The browser case is the Model
    select at 1440 × 400 in `tests/browser/layout.behaviour.ts`.
    **Revised 2026-11-27 with the user (rule 1; `.scratch/explore-outputs-follow-up/` ticket 05).** A choice in the
    Input panel, the Sport, PHS's Posture and Humidex's Formula, is no longer a `ChoiceSelect`: it is a button in its
    Slot's column, the chosen value's label and a chevron at a number box's height, that opens the value list
    (`ValueList`) a row's Presets open. The list has a search box where it holds more than 8 values, one constant in
    `ui/inputs/ChoiceListButton.svelte`, so the Sport's 34 have one and Posture's three and Formula's two have none;
    it scrolls inside its popover, marks the chosen value by the item's check mark, and takes the arrow keys and
    Enter with or without the box. So rule 1's "Model, Posture and the axes selects" reads the calculators' Posture,
    and the selects are the ones the note above names. Rule 4 holds: the choice's button and the garment row's list
    button share `.list-trigger` in `app.css`, and the Presets, the garment rows and a choice render one `ValueList`.
    The browser cases are in the sports heat stress risk's, PHS's and Humidex's behaviour files.
    **Noted 2026-11-28 with the user (rule 1's revision; `.scratch/explore-outputs-follow-up/` ticket 05).** An open
    choice list highlights its chosen value, not its first item, so the arrow keys start from the value in effect
    (`38868989`); the Presets and the garment rows mark no value chosen and open on their first item as before. Opening
    it scrolls the list itself to the chosen value, never the page, so a value below the list's visible part, the
    Sport's last included, is in view (`da26917a`, `ui/inputs/ValueList.svelte`).

77. **A Comfort zone is what the standard accepts: a scanned chart leaves out every cell whose run breaks a bound,
    the compliance column reads "—" where the run does, and Adaptive's bands are the library's acceptable set.** Taken
    2026-10-17 with the user in the grilling of the chart audit (`.scratch/chart-verification/audit.md`, F1 to F4;
    questions 1 to 3, 10 and 19 to 21). Amends decisions 8 (its 2026-09-28 note), 61 and 62. Facts. PMV (ASHRAE 55)'s
    option `airspeed_control` reshaped no chart: the library reads it into `vr` rows of `warnings` alone, which
    `limit_inputs: false` leaves beside an unchanged `pmv` and `compliance` (`jsthermalcomfort/src/_internal/ashrae55.ts:70-90`,
    `models/pmv_ppd.ts:447-464`; pythermalcomfort `models/pmv_ppd_ashrae.py:195-221` alike), and the scan contoured
    `pmv` alone, so the zone without local control reached 2.0 m/s at 28 °C where the deployed air-speed chart and
    ASHRAE 55-2023 Figure 5-4 stop it at 0.8 (`comfort_tool` at `e809c96`: `ASHRAE/vel-top-chart.js:283-355`). The
    compliance column read Yes beside the broken row, where the deployed tool reads "Does not comply" and
    pythermalcomfort under its default `limit_inputs` returns NaN. Adaptive's bands stepped where each band's base
    line reaches 25 °C, the deployed tool's reading since `163abcd` (its PR #90), while the table's limits follow the
    library and pythermalcomfort, which shift wherever the room's operative temperature is 25 °C or more, as ASHRAE
    55-2013 §5.4.2.4 reads ("If t0 > 25°C … increase the upper acceptability temperature limits"): at a running mean
    of 11 °C, 25.5 °C and 0.6 m/s the table read 80 % Yes with the marker 0.79 °C above the drawn band. Heat Index's
    axis began at 20 °C, where the Rothfusz regression, applicable from 27 °C, gives 15.1 °C at 100 % rh. Rules. (1)
    On the Standard page a Comfort zone leaves out every cell whose run breaks a bound the library checks, an entered
    value out of range or a violation, any row of the run's `warnings`, whatever the scanned number; the cell keeps
    its number on the hover grid. The edge falls between a kept cell and a left one, at most half a cell from the
    bound (0.02 m/s and 0.3 °C on the tdb × v chart): no bound is restated in the app to draw it exactly. So the zone
    without local control is capped where the library's rule caps `vr` (0.77 m/s at 28 °C and 1.1 met, against the
    deployed tool's 0.8 on the entered `v`); PMV (ISO 7730)'s zones end at 30 °C and at 2 700 Pa of vapour pressure
    (17.0 g/kg at 101 325 Pa), ISO 7730's own bounds, which the deployed EN chart does not draw; a clo axis cuts PMV
    (ASHRAE 55)'s zone at 1.5 clo. Explore's Bands are thermal sensation, not what a standard accepts, and paint the
    whole field. (2) PMV (ASHRAE 55)'s compliance column reads "—" wherever the result shows a violation row (decision
    56's `violationRows`), as pythermalcomfort's NaN under its own gate; the row says why. So a marker is inside a
    zone where the table reads Yes, to the half cell of rule 1. (3) Adaptive's bands are the library's acceptable
    set: an upper limit shifts by the cooling effect wherever the operative temperature is 25 °C or more, so where a
    band's base upper limit lies below 25 °C and its shifted one above, the band gains the strip from 25 °C to the
    shifted limit, one simple polygon the temporary library traces; the hover reads it. (4) Heat Index's tdb axis is
    declared 27 to 50 °C, its applicability's minimum to the old top. Rejected: the zone as the scanned number alone,
    which lets the chart and the table disagree; masking the air-speed rule's rows alone, which needs the app to tell
    the library's rows apart; the deployed tool's step, which the table cannot follow without a library change
    pythermalcomfort does not have; an exact edge from bounds restated in the app; "No" in the compliance column, an
    answer the library does not give; masking Explore's Bands, which would hide what the field does around the
    standard; masking Heat Index below 27 °C instead of moving its axis, which leaves a quarter of the plot blank.
    **Amended 2026-10-18 (decision 78 rule 3).** Rule 1's "at most half a cell from the bound" is exact where the
    boundary crosses a grid line, to 1/256 cell, and straight between; rule 2's "to the half cell of rule 1" is to the
    corner cut where a limit and a bound meet inside a cell. "No bound is restated in the app" stands: the bisection
    asks the run.
    **Noted 2026-10-19 (`.scratch/chart-verification/` ticket 06).** Built in `fe1cdac` (rule 1, as a contour of an
    encoded field, traced since `8c7da08` under decision 78), `578a49d` (rule 2), `e0d427e` (rule 3) and `8baec17`
    (rule 4); of the notes of 2026-10-17, decision 5's in `5744f86` and decision 59's in `5e2906c`, the others asking
    no code. Rule 1's cap is drawn at 0.7705 m/s at 28 °C and 1.1 met, and PMV (ISO 7730)'s cut at 30.0004 °C
    (`.scratch/chart-verification/` ticket 09's Comments). Rule 2 says less than the code: every yes-or-no output of
    any model reads "—" while the result shows a violation row (`core/resultCell.ts:25-28`), Adaptive's two
    acceptabilities with it. Adaptive's library checks are range rows on `tdb`, `tr` and `v` at the bounds its model
    info declares (`_check_ashrae55_compliance`, `ADAPTIVE_ASHRAE_INFO`), which the pre-call gate already holds, so no
    entry reaches it there (inference). Rule 3's polygon says less than the code twice: where a band's shifted line is
    past 25 °C at the range's lowest running mean already, its upper limit runs along 25 °C back to that end and up it
    (`temporary-library/adaptive_ashrae_zone.ts:179-183`, `e0d427e`), and the line strokes no run along the plot's end
    (`core/charts/adaptiveChart.ts:116-129`, `64a1f8b`); and a range whose strip would stand apart from the band throws
    `RangeError` (`adaptive_ashrae_zone.ts:106, 173`), which the app's range, the running mean's applicability of 10
    to 33.5 °C in `ADAPTIVE_ASHRAE_INFO`, never reaches. Rule 4's 27 °C is read from `HEAT_INDEX_ROTHFUSZ_INFO`'s
    bound, not written (`models/heatIndexRothfusz.ts:8, 34`). The other notes of 2026-10-17, on decisions 31, 51, 57
    and 61, and the amendments on decisions 8, 61 and 62 read true against the code, decision 8's with rule 2's
    breadth; the library still gives one `PMV_CATEGORY_BINS_ISO` for both editions (`lib/esm/models/pmv_ppd.js:76`).
    **Amended 2026-10-19 (decision 79; `.scratch/chart-verification/standard-check-notes.md`, finding 1).** Rule 3:
    Adaptive's bands are the step. The library's `adaptive_ashrae` is to apply the cooling effect to a band's upper
    limit only where that band's base upper limit is 25 °C or more, keeping the gate on the room's operative
    temperature of 25 °C or more, as the deployed tool has both (`comfort-models.js:37, 54-56`); each band then jumps
    where its base line reaches 25 °C, at a running mean of 11.94 °C for 80 % and 15.16 °C for 90 %. The temporary
    library's zone function draws the step in the same change, and ticket 03's strip goes, so the bands stay the
    library's acceptable set while that set changes. The three sides differ on which temperature gates the shift: the
    library and pythermalcomfort the room's (`models/adaptive_ashrae.ts:228-230`; pythermalcomfort
    `_internal/adaptive_cooling_effect.py:33-35`), the deployed tool the band's base upper limit, and pythermalcomfort's
    own `AdaptivePlot` draws the step. ASHRAE 55-2023 §5.4.2.4 reads either way, so the chronology decides:
    pythermalcomfort's model was written against 55-2017 (2020-02-12, `dd23cd6`) and the JS port followed it (2023-09);
    in `comfort_tool` #89 Schiavon cited 55-2023 §5.4.2.4 and asked for it applied strictly (2026-04-17), and called
    the reporter's step implementation of 2026-04-20 "the right implementation" (2026-04-21), which PR #90 merged
    (2026-04-24); pythermalcomfort added `AdaptivePlot` in `d840d2b` and gated it on each band's base line in `528f319`
    the same day (2026-05-07; PR #321 merged 2026-05-14), and its model refactor of 2026-05-08 (`60b8d0d`) kept the
    room gate with no discussion. pythermalcomfort#486 says its model and its `AdaptivePlot` disagree, and
    `.scratch/chart-verification/upstream/04` is withdrawn. Rule 3's rejection of "the deployed tool's step, which the
    table cannot follow without a library change pythermalcomfort does not have" is withdrawn: the library changes
    first, as decision 79 rule 2 orders.
    *Corrected in place 2026-10-20 (`../jsthermalcomfort/.scratch/standard-check/` ticket 06; #89's comments read
    through the GitHub API): the approval was 2026-04-21, not 04-17; the step came in `528f319`, not `d840d2b`; the
    issue is #486.*
    *Withdrawn 2026-10-21 by decision 82: rule 3 and its rejection of the deployed tool's step read as taken on
    2026-10-17.*
    **Noted 2026-10-19 (decision 79 rule 3).** Three sub-rules where the library, pythermalcomfort and the deployed tool
    agree and ASHRAE 55-2023 differs, left as they are: the cooling effect's gate includes 25 °C in all three (`>=`;
    `comfort-models.js:37`) where §5.4.2.4's condition is strict; the air-speed rule's exemption covers all three
    limits of §5.3.4.2 where that clause exempts limit (c) alone; and the 0.8 m/s cap holds from about 25.3 to
    25.5 °C, where limit (b)'s curve exceeds it. Rule 1's cap without local control, drawn at 0.7705 m/s at 28 °C and
    1.1 met, moves once decision 81 lands, since the rule then checks the average air speed: to 0.8 m/s on the air
    speed axis (inference, limit (a) above 25.5 °C).
    *Its last sentence is withdrawn 2026-10-21 by decision 82: the rule keeps checking `vr`.*
    **Noted 2026-10-21 (decision 83 rule 1).** Rule 1 stands. Where a slot's Comfort zones are all empty, the chart
    card says so in one line under the plot.
    *Corrected in place 2026-10-22 (`.scratch/applicability-display/` ticket 07): it said the line says why, and that an
    Image carries it, which decision 83's notes of 2026-10-22 withdraw.*
    **Noted 2026-11-05 (decision 90 rule 13).** Rule 3 stands against pythermalcomfort 4.8.0's `AdaptivePlot`, which
    steps each upper limit where its base line reaches 25 °C and so draws outside the band points `adaptive_ashrae`
    accepts; the library ports no plot.
    **Amended 2026-12-18 (decision 61's amendment of this date; issue #57).** Rule 1's "Explore's Bands … paint the
    whole field" is the whole field less the air above saturation: on a dynamic chart a cell whose held humidity entry
    is above saturation has no number, so no Band paints it and no Comfort zone takes it in.
78. **A scan's regions are traced in core: a Comfort zone and a Band are polygons the app traces over its scan, a limit
    or an Edge interpolated and a bound bisected, and Plotly draws paths, no contour.** Taken 2026-10-18 with the user
    in the grilling of `.scratch/chart-verification/region-engine-notes.md` (questions 1 to 16), to follow the library's
    boundary exactly. Amends decisions 27, 61, 62, 71 and 77 rule 1, the Consequences' reading of ADR-0001 §4.1.4, and
    ADR-0001 §2 ("Charts", "Precision"), §3's note on root finders, §4.4's hover rules and acceptance criterion 3.
    Facts. Ticket 01 (`fe1cdac`) drew decision 77's cut as a Plotly constraint contour of |number| below the limit, a
    left cell within the limit carrying `2·limit − |number|`. That edge sits `(L − |n_kept|) / (2L − |n_left| −
    |n_kept|)` of a cell from the kept cell, halfway only where the two numbers agree, and over five charts it lay 0.24
    to 0.48 cell from the library's bound on average and 0.66 cell at worst, 0.4 °C on the temperature axis
    (`.scratch/chart-verification/evidence/scripts-01/edgeError.test.ts`), so a marker could sit inside a drawn zone
    beside a "—". A left cell drawn as no number is clipped by Plotly 0.1 cell past the kept one, 0.41 cell from the
    bound on average and 0.9 at worst for a bound anywhere in a cell (inference). pythermalcomfort 4.6.1's `plots` found
    the same: "Rasterising the whole plane and contouring it makes every edge out of grid cells"
    (`plots/matplotlib/_boundaries.py:1-11`). It bisects, row by row, where an output crosses a threshold and where it
    stops being finite, which under its default `limit_inputs` is where a run breaks a bound
    (`models/pmv_ppd_ashrae.py:195-219`); the module is private to its matplotlib plots, exact along rows alone, and
    where the rows do not cut alike, a hole or a crossing that starts halfway up, it returns `None` and the plot raises
    `ValueError` (`_boundaries.py:36-43`, `threshold.py:383-393`). The library's `brent` is not exported from its root
    (`lib/esm/models/index.js`). Bisecting every flip of `warnings` eight times, to 1/256 cell, costs 0 to 27 % of a
    scan's 2 601 runs on six charts, none with a saddle cell (`flipEdges.test.ts`). A limit's interpolated crossing
    already holds criterion 3a's bounds, 0.00002 PMV for ISO 7730 and 0.008 for ASHRAE 55, whose two-decimal
    `cooling_effect` is a staircase no root finder smooths (decision 61). A `fill: "toself"` scatter whose rings are
    separated by `null` is one SVG path under `fill-rule: nonzero`, so a ring wound opposite to its outer ring is a hole
    (`evidence/scripts-01/holes.html`, plotly.js 4.0.0). Rules. (1) The scan finds each region's membership at every
    grid point: a Comfort zone's is a finite number within its limit from a run with no `warnings` row (decision 77 rule
    1); a Band's is a finite number within its interval, at the Classifier's inclusivity. Between a member point and a
    non-member, the crossing of a limit or an Edge is interpolated linearly in the two numbers, and that of a bound, or
    of the end of a finite number, is bisected eight times on the run itself; where both end the region between the same
    two points, the crossing nearer the member is taken. A saddle cell is settled by running its centre. Every run is
    the scan's, so the tracer takes data and calls no model. Decision 61 rule 3's fallback to the cell-resolution edge
    for a model returning `NaN` goes. (2) `core/charts/regions.ts` traces the regions: marching squares over the
    membership and the crossings, returning closed rings, each hole wound opposite to its outer ring, for the fill, and
    the same boundary less its runs along the plot's frame for the line. It reads no quantity, unit, slot or model. It
    stays out of `src/temporary-library/`: its input is booleans and fractions, not SI, and like pythermalcomfort's
    `plots` it is presentation, not a calculation decision 21's test would send to the library (decision 61 rule 5). (3)
    The drawn boundary is exact where it crosses a grid line, to 1/256 cell for a bound and to the interpolation for a
    limit, and straight between grid lines. Where a limit and a bound meet inside a cell, the corner is cut by a
    straight line within that cell, the one place a marker may lie across the drawn boundary from what the table reads.
    Decision 77 rule 1's "at most half a cell" goes. (4) A Comfort zone and a Band are drawn as filled paths and lines,
    as Adaptive's are; `ContourFillTrace`, `ContourLineTrace` and the Plotly adapter's constraint contour go, with
    `ui/charts/plotlyFigure.ts`'s caveat that an upgrade must re-measure its semantics. A Band still fills up to the top
    of the painted bands contiguous above it and strokes its upper Edge; a Comfort zone strokes its limit and every
    bound that ends it. The hover grid, the cover above saturation and decision 62's drawing order stand. (5) The rule
    that the app writes no root finder outside the temporary library (Consequences) is of a root finder that returns a
    value a person reads; the scan's bisection places a drawn boundary, returns no such value, and is chart code in
    core. (6) `core/charts/specParts.ts` is split first: the scan and its bisection to `core/charts/scan.ts`, the
    painting of zones and Bands and the hover grid to `core/charts/fieldPaint.ts`, the small parts every builder shares
    left behind (`.scratch/tidy-later.md` T50). (7) Criterion 3 reads the traced vertices: 3a holds every vertex on a
    limit to its bound in PMV, 0.005 for PMV (ISO 7730) and 0.01 for PMV (ASHRAE 55); 3b compares the deployed tool's
    vertices as before; a new 3c holds every vertex on a bound to the library itself, a run one bisection step inside it
    returning no `warnings` row and one step outside returning one. (8) Decisions 28 and 29 stand: `GRID = 51`, and the
    extra runs are measured against the 300 ms line, not engineered around. The Comfort zones come first and the Bands
    follow in a ticket of their own. Rejected: porting `solve_region_bands`, exact along rows alone and failing where
    rows do not cut alike, so one model's geometry could make a chart throw; encoding the bisected crossing into each
    grid point's value for Plotly's contour, one value that cannot satisfy a cell's two sides and leaves the geometry
    untestable; d3-contour, linear interpolation alone and a new dependency; covering the cut in the ground colour,
    which Compare's per-slot cuts defeat; a library inverse per bound, which pythermalcomfort does not have and ISO
    7730's derived vapour pressure makes ungeneral; bisecting the limit too, more runs than a scan for at most 0.008
    PMV; settling a saddle by a fixed convention, a second rule beside asking the library; a generic bisection in the
    temporary library, which no upstream would take; the tracer in the temporary library; solving the corner where a
    limit meets a bound, a two-dimensional root finder for less than a cell; stroking the plot's frame, where no zone
    ends.
    **Noted 2026-10-19 (`.scratch/chart-verification/` ticket 06).** Built in `456434b` (rule 6), `64a1f8b` (rule 2's
    tracer, and a chart path of several pieces), `8c7da08` (rules 1, 3, 4 and 7 for the Comfort zones) and `f93a1c1`
    (rules 1 and 4 for the Bands, the contour gone). Rule 2's `core/charts/regions.ts` is `core/charts/regionTracer.ts`.
    Rule 1's "the scan finds each region's membership at every grid point" says other than the code: the scan holds
    each Comfort zone's grid (`core/charts/scan.ts:67, 132`) and answers a Band's when asked (`regionWithin`, `:78,
    133`), since it reads no Band list and a band edit rescans nothing (`state/compute.svelte.ts:126`); the runs it
    makes then are kept, every run still the scan's. Rule 4's "strokes its upper Edge" says less than the code: a
    Band's line is the boundary of the region in it or below, less the frame, so where a model's number stops being
    finite it strokes that end too, where the old contour line stroked no gap. No registered model gives a non-finite
    number on any of the 64 Explore charts at its defaults
    (`.scratch/chart-verification/evidence/scripts-10/nanCells.test.ts`); whether that end is stroked is open for the
    user. Rule 6's T50 is not in `.scratch/tidy-later.md`; the split it
    names is done, `specParts.ts` at 91 lines. Rule 8's measurement, three slots of PMV (ASHRAE 55), median of 7
    (`evidence/scripts-09/scanTime.test.ts`): the psychrometric chart 255.5 ms before the bisection and 255.4 ms after
    with local control off, 254.1 and 260.1 ms with it on; the air-speed chart 323.3 and 335.5 ms off, 325.1 and 334.5
    ms on, past decision 29's 300 ms line before and about 12 ms further after. The bisection asks 56 to 64 runs a slot
    there, 2.5 % of a scan, against this decision's facts, 0 to 27 % for every flip, since an edge whose applicable
    end is in no zone is never bisected; nothing was built to win the time back. The boundary error, each vertex of a traced fill on
    a bound against that bound bisected 40 times (`evidence/scripts-01/edgeError.test.ts`, re-run): 0.0012 cell mean
    and worst at PMV (ASHRAE 55)'s defaults (8 vertices), 0.0020 at 1.0 met and 0.61 clo under operative entry (5), and
    0.0006 mean and 0.0015 worst on PMV (ISO 7730)'s psychrometric chart (77), the bisection's tolerance being 1/512
    cell (0.00195), against ticket 01's 0.24 to 0.48 mean and 0.66 worst. The text written before 2026-10-18 that names
    `contourFill`, `contourLine` or lines of `specParts.ts` (under decisions 27, 50, 58, 61, 62, 67, 69 and 71, and
    ADR-0001 §4.4's markers of 2026-10-02 and 2026-10-06) describes code gone since `456434b` and `f93a1c1`; this
    decision's rules 4 and 6 are read in its place.
    The amendments of 2026-10-18, on decisions 27, 61, 62, 71 and 77 and on the Consequences' root-finder rule, and
    the markers in ADR-0001 §2, §3, §4.4 and §7, read true against the code; ADR-0001 §5 gains a note of the three
    modules.
    **Amended 2026-12-03 (decision 96).** Rule 1's four ways to place a crossing are one: a limit and an Edge are
    bisected on the run as a bound is, and "the crossing nearer the member" goes with them. Rule 3's "to the
    interpolation for a limit" is 1/256 cell, and rule 7's criterion 3 gains 3d. The Rejected list's "bisecting the
    limit too" is withdrawn.
79. **Where the library, pythermalcomfort and the deployed tool disagree, the pinned edition's text decides, then the
    chronology of the point's discussion; where all three agree against the standard, nothing is fixed for now.**
    Taken 2026-10-19 with the user in the standard check of three findings from the walk of the charts after
    `.scratch/chart-verification/` ticket 10 (`.scratch/chart-verification/standard-check-notes.md`). Amends decision 77
    rule 3; decisions 80 and 81 are its other first cases. Facts. Every region the three charts drew followed the
    library: Adaptive's by pixel samples against `adaptive_ashrae`, the air-speed chart's on a 60 000-point grid, 31
    and 32 points differing, all within half a cell of the boundary. So the question was whether the library is
    right, which no earlier decision asked: the app followed the library, the library followed pythermalcomfort, and
    a difference from the deployed tool was recorded rather than ported (the Consequences' air-speed bullet). The
    pinned editions are ISO 7730:2025 (decision 6 as amended) and ASHRAE 55-2023 (`src/models/pmvPpdAshrae.ts:17-18`).
    Rules. (1) A finding is split into sub-rules, and each is compared across jsthermalcomfort, pythermalcomfort and
    the deployed tool. (2) Where any of the three differ, the pinned edition's own text decides, and where it reads
    more than one way, the chronological order of the pull requests and discussions on the point; the wrong side is
    fixed. A library fix starts in jsthermalcomfort, with an issue to pythermalcomfort. (3) Where all three agree and
    only the standard differs, nothing is fixed for now, and the place that documents the behaviour says so. (4) A
    pinned edition's text is never inferred from an older edition's. (5) ASHRAE 55-2023 was read from a copy that is
    not licensed: a committed document cites its clauses and says what they decide, in its own words, and quotes none
    of it until the text is confirmed from a licensed copy. ISO 7730:2025 was read in iTeh Standards' rendering of EN
    ISO 7730:2025. Rejected: following the library wherever pythermalcomfort agrees with it, the practice before this
    decision, which kept library readings that both the deployed tool and the pinned edition contradict; fixing every
    sub-rule to the standard at once, which would change behaviour that three implementations share and no discussion
    has reached; reading the 2023 text through an older edition's, as decision 77's facts quoted 55-2013 for it.
    **Amended 2026-10-21 (decision 82 rule 1).** Rule 2 decides what is raised upstream, not what is fixed; the
    library and the app wait for a pythermalcomfort release. The first rejected option is withdrawn.
80. **ISO 7730's category bins are per edition, and the app's ISO declaration reads its edition's.** Taken 2026-10-19
    with the user under decision 79 (`standard-check-notes.md`, finding 2); decides decision 31's note of 2026-10-17
    and confirms chart audit F15. Facts. ISO 7730:2025 Annex A Table A.1 names four categories, I to IV, at −0,2 <
    PMV < +0,2, ±0,5, ±0,7 and ±1,0, where the 2005 edition names A to C. jsthermalcomfort has one
    `PMV_CATEGORY_BINS_ISO` for both editions, edges 0.2, 0.5, 0.7 and 10 labelled A, B, C and "none"
    (`src/models/pmv_ppd.ts:160`); pythermalcomfort has no ISO category; the deployed tool has no ISO 7730 page, and its
    EN 16798 page uses I to IV (`static/js/EN/en.js:399-405`). The applicability limits agree with 2025 Clause 4
    (`ISO_7730_LIMITS`, `src/utilities/utilities.js:145-154`), and pythermalcomfort #385 (2026-09) records that the
    editions share equations and limits, saying nothing of categories. The three sides differ, two having no
    category, so decision 79 rule 2 applies and the pinned edition decides; no issue goes to pythermalcomfort, which
    has no category to fix. Rules. (1) The library gives the bins per edition: for ISO 7730:2025, categories I, II, III
    and IV at |PMV| 0.2, 0.5, 0.7 and 1.0, strict at both ends, with "none" beyond; for 2005, A, B and C unchanged.
    `pmv_ppd_iso`'s `category` follows its `standard`. The export's name is the library spec's. (2) The app's ISO
    declaration reads the bins of `ISO_EDITION`: four nested Comfort zones through `categoryZones`, the legend
    "Category I–IV", and the table's category with them. Rejected: keeping A to C under a 2025 caption, which labels
    2025 numbers with the 2005 edition's categories; relabelling the letters in the app, a constant the app would
    restate (decision 21).
    **Noted 2026-10-21 (decision 82 rule 5).** It stands under the library's ADR 0016, bins per edition being an export
    that changes no value; decision 79 rule 2 no longer grounds it.
81. **ASHRAE 55's air-speed rule without local control checks the average air speed, at that speed's operative
    temperature, and exempts only above 0.7 clo or 1.3 met; `pmv_ppd_ashrae` takes the average air speed as `v`.**
    *Withdrawn 2026-10-21 by decision 82, before its app tickets 03 and 04 landed; kept as written for the record.*
    Taken 2026-10-19 with the user under decision 79 (`standard-check-notes.md`, finding 3). Amends the Consequences'
    air-speed bullet; decisions 4, 54 and 77 noted. Facts. Without local control three sub-rules differ between the
    libraries and the deployed tool; ASHRAE 55-2023 sides with the deployed tool on the first two, and on the third with
    neither. At exactly 0.7 clo or 1.3 met the libraries exempt (`src/_internal/ashrae55.ts:70-77`; pythermalcomfort
    `ashrae55.py:41, 56-62, 74-79`) and the deployed tool applies the limits (`global.js:765-772`), as §5.3.4.2 does,
    its exceptions lying above those values. The libraries check the relative air speed `vr`
    (`src/models/pmv_ppd.ts:400-408`; `pmv_ppd_ashrae.py:203-209`) and the deployed tool the entered air speed
    (`ashrae.js:709-724`), which is §3's Va, the average air speed around a representative occupant. The libraries
    compute the operative temperature of the 23 and 25.5 °C limits by ISO 7726 with `vr` (`ashrae55.ts:82`;
    `ashrae55.py:53`, `operative_tmp.py:13, 38-39`) and the deployed tool as `(tdb + tr) / 2` (`ashrae.js:711`), where
    Appendix A weighs the air and radiant temperatures by Va, which the deployed tool's mean equals only below 0.2 m/s,
    where A is 0.5; so all three differ there. Chronology: the deployed tool checked Va from 2015-06-23 (`d47d22e`) and
    gained the exemption 2019-07-16 (`be91523`); pythermalcomfort's rule passed `vr` from its first commit (2022-04-20,
    `d6786f3`, closing its #32), and the JS port followed it (2023-08-31); no later discussion reaches these sub-rules
    (pythermalcomfort #391 is of a missing `v`, not of which speed). The deployed toggle "Include activity-generated air
    speed" (`comfort_tool` #100, 2026-08) changes the PMV alone; its compliance still reads the entered speed. Rules.
    (1) In `_check_ashrae55_compliance`'s branch without local control (`ashrae55.ts:70-90`), and nowhere else: the
    limits apply at exactly 0.7 clo and 1.3 met, exempt only above; the speed checked is Va; the operative temperature
    is `t_o(tdb, tr, v, Standard.ashrae_55_2023)` (`src/psychrometrics/t_o.js:63-66`), its weight chosen by Va. The
    general 0–2 m/s range check keeps reading `vr`. (2) `pmv_ppd_ashrae` gains an optional `v`, the average air speed,
    required when `airspeed_control` is false. The library never derives it from `vr`, since a caller may pass a
    measured `vr`. (3) Neither changes PMV or PPD: they change `warnings` rows, and what reads them, `compliance` and
    the mask under `limit_inputs` (`pmv_ppd.ts:448, 453-456`). (4) The app's PMV (ASHRAE 55) declaration passes the
    slot's air speed as `v`: the entry under air speed entry, and under relative air speed entry
    `v_relative_inverse(vr, met)`, the number the switch back to air speed entry stores (decision 54 as revised), so
    both modes give the library one Va. A relative air speed below the activity's share inverts to a negative `v`, by at
    most 0.09 m/s at or below 1.3 met, where the rule applies (inference, from `v = vr − 0.3·(met − 1)`); how that
    reaches the library is the app ticket's. (5) pythermalcomfort#487, rewritten from
    `.scratch/chart-verification/upstream/01`, raises the three fixed sub-rules alone. (6) The two sub-rules where all
    three agree against 55-2023, the exemption's reach and the 0.8 m/s cap, are noted on decision 77 and left under
    decision 79 rule 3. Where the libraries are right and the deployed tool is not, the curve below 0.2 m/s from 23.0 to
    about 23.19 °C, which the deployed tool clamps to 0.2, nothing changes. Rejected: the library deriving `v` from
    `vr`, which a caller passing a measured `vr` would get wrong; checking `vr`, which §3's Va contradicts; the app
    passing the entered `vr` as `v` under relative air speed entry, which gives one slot two average air speeds across a
    switch of entry mode.
    *Corrected in place 2026-10-20 (`../jsthermalcomfort/.scratch/standard-check/` ticket 06): the Facts said 55-2023
    sides with the deployed tool on all three sub-rules; on the third it sides with neither. Rule 5 names #487.*
82. **The app follows the library's values until pythermalcomfort releases a change: a disagreement the standard
    check finds is raised upstream, and neither the library nor the app moves ahead of the release.** Taken 2026-10-21
    with the user after jsthermalcomfort's scope reset (`.scratch/library-scope-reset-2026-10-21.md`). Amends decision
    79 and notes decision 80; withdraws decision 81 and the amendments of 2026-10-19 on decisions 4, 54, 62 and 77 and
    on the Consequences' air-speed bullet. Facts. `feat/v2-typescript-setup` moved `59330f6..7e104f5` on 2026-10-21;
    its `src/` differs from `535bf48` only by `4aa49f6`, the ISO 7730 bins per edition (`git diff --stat 535bf48
    7e104f5 -- src`). Reverted: `74131c7`, Adaptive's step (`063e56a`); `c221eea` and `39535c7`, the no-control
    air-speed rule on a new input `v` (`813e6c8`, `c8ceaa3`); `59330f6`, the comments citing #486 and #487
    (`5c42d5f`). The library's ADR 0016 (`docs/adr/0016-upstream-first.md`, superseding its ADR 0004) reads "A model's
    returned values and inputs change here only after a pythermalcomfort release contains the change", and allows an
    export, a result field derived from upstream's values, or a switch that changes no value. At `7e104f5`
    `pmv_ppd_ashrae` takes no `v` (`src/models/pmv_ppd_ashrae.ts:63-71`), its no-control rule checks `vr` and exempts
    at exactly 0.7 clo or 1.3 met (`src/_internal/ashrae55.ts:71-76`, `src/models/pmv_ppd.ts:434-442`), and
    Adaptive's cooling effect is gated on the room's operative temperature alone
    (`src/models/adaptive_cooling_effect.ts:16`). App work built on the reverted behaviour: `3e8c103` and `7575749`
    (`.scratch/standard-check/` tickets 01 and 02), whose branches no registered model reaches at `7e104f5`, and an
    uncommitted adaptation to `59330f6`, kept on `wip/lib-59330f6-adapt-2026-10-21` (`5b37f2f`). Rules. (1) Decision
    79 rule 2 reads: where any of the three differ, the pinned edition's text, then the chronology, decides what is
    raised to pythermalcomfort as an issue, and the place that documents the behaviour says so; the library and the
    app change a value or an input only after a pythermalcomfort release contains the change. Its rejected option
    "following the library wherever pythermalcomfort agrees with it" is withdrawn. Rules 1, 3, 4 and 5 stand; under
    rule 3 no issue is raised. (2) A pythermalcomfort release that answers an issue is grilled on its own before the
    app follows it. #486 and #487 are tracked in `.scratch/open-points.md`. (3) Decision 81 is withdrawn; #487 stays
    open upstream. The Consequences' air-speed bullet reads as it did before 2026-10-19. (4) Decision 77 rule 3 reads
    as taken on 2026-10-17, its strip and its rejection of the deployed tool's step included; its amendment of
    2026-10-19 is withdrawn, and with it decision 62's of that day, so decision 62's amendment of 2026-10-17 stands.
    `e0d427e` is the built state; #486 stays open upstream. (5) Decision 80 stands, now grounded in the library's ADR
    0016, under which bins per edition are an export that changes no value. (6) `7575749` and `3e8c103` are reverted;
    the app's lock moves to `7e104f5`, and of `5b37f2f` only the adaptation to the ISO 7730:2025 bins is kept.
    Rejected: keeping decision 81 and the step as the app's own targets, which re-spells in the app what the library
    computes (decision 21 rule B); keeping `3e8c103` and `7575749` dormant for a release whose shape upstream has not
    decided; withdrawing decision 79 whole, which loses the method that writes the upstream issues.
    **Noted 2026-10-21 (close-out).** Built in `4c56a11` and `1692e71` (rule 6's reverts) and `aec2b5e` (the lock at
    `7e104f5`, and decision 80 rule 2: four nested Comfort zones, Category I to IV, and the table's category with them);
    `npm test` passes at 1128 tests and `npm run test:browser` at 71. Of `5b37f2f` the ISO adaptation was taken file by
    file, `resultCell.test.ts`'s row bounded by `v` left out. Rule 2's tracking is the rows that already held the
    findings, `.scratch/open-points.md` B20 (#486) and B21 (#487), not a new item. `.scratch/standard-check/` is closed,
    tickets 03 and 04 wontfix.
83. **Applicability is reported in one place, the Results card's applicability summary, at two levels, with a mark at
    each source; a chart whose Comfort zone is empty says why.** Taken 2026-10-21 with the user, from
    `.scratch/applicability-display/notes.md` (agreed 2026-10-20) and the research of this date
    (`.scratch/applicability-display/research-airspeed-rule.md`). Amends decisions 33, 64, 73 (rule 9 and its revision
    of 2026-10-12) and 77 rule 1; GLOSSARY.md's **Applicability**, **Out of range** and **Violation** change and
    **Applicability summary** is new. Facts. A slot's applicability stood in five places: an entry out of range turned
    its box red, its bound under the row in `inkMuted` (rule 9's note of 2026-10-12); the kept rows' note, a
    `destructive` `Alert` under the table (`src/ui/outputs/ResultTable.svelte:116-139`, `src/text/copy.ts:126-127`);
    a run's input and derived violation rows, a default `Alert` with `role="status"` at the foot of the Inputs card
    (`src/ui/inputs/InputPanel.svelte:148-162`); its output rows, a caption in the row's Compliance cell
    (`ResultTable.svelte:98-99`); and every yes-or-no cell reads "—" while a violation row stands
    (`src/core/resultCell.ts:25-28`). The user found the Inputs card's foot neither prominent nor in one place. With
    local control off and the air speed above 0.8 m/s, PMV (ASHRAE 55)'s psychrometric zone is empty under decision 77
    rule 1 (`.scratch/chart-verification/spec.md:406-407`) while its legend still lists it
    (`src/core/charts/fieldPaint.ts:96`), so the chart reads as broken. A scan cell keeps its number and whether it is
    within the bounds, not which bound it breaks (`src/core/charts/scan.ts:156-157`). Both pages draw the same `InputPanel` and `ResultTable`
    (`src/routes/StandardPage.svelte:103, 138`, `src/routes/ExplorePage.svelte:72, 96`). A violation row is one of two
    things in the pinned editions. ISO 7730:2025 Clause 4's ranges, the `pa` and `pmv` rows PMV (ISO 7730) can reach
    (`jsthermalcomfort/src/models/pmv_ppd.ts:444, 478`), are the model's applicability. ASHRAE 55-2023's method limits
    are §5.2.1.4 (above 4.0 met) and §5.2.2.3 (above 1.5 clo, impermeable clothing, sleeping), each a population the
    standard does not apply to; Addendum h to 55-2020, free from ASHRAE, removed the method-specific ranges. Its
    air-speed limits without local control, §5.3.4.2, apply "to the SET model and to Figure 5-4": Figure 5-4 draws the
    same zone up to 1.6 m/s and splits it by whether local control is required, Informative Appendices H2 and I3 give
    control and draft as their reasons, and §7.2.2.1 calls them requirements. So past them the PMV is the model's
    answer and the space is not within the satisfactory zone; §5.3.2's compliance sentence names §5.3.5 and §5.3.6, not
    §5.3.4, so "does not comply" is inference. The 55-2023 text was read in the unlicensed copy decision 79 rule 5
    names. pythermalcomfort `720ccec` at 28 °C, `vr` 0.9 m/s, 50 % rh, 1.1 met and 0.5 clo returns PMV −0.28 and
    compliance True with local control, NaN for both without it, and −0.28 and True again without it under
    `limit_inputs=False`: both libraries mask the requirement as they mask a range row (`_check_ashrae55_compliance`,
    jsthermalcomfort `src/_internal/ashrae55.ts:64-90`; pythermalcomfort `models/pmv_ppd_ashrae.py:196-221`), while
    the deployed tool computes the PMV and reads "Does not comply" (`comfort_tool` at `e809c96`:
    `static/js/ASHRAE/ashrae.js:709-728`); its entry out of range is replaced by the default behind a browser alert
    (`static/js/global.js:736-758`). GOV.UK's error summary, read from its source (`alphagov/govuk-design-system`
    `src/components/error-summary/index.md` at `5735751`): "You must link the errors in the error summary to the answer
    they relate to"; "make sure the error messages in the error summary are worded the same as those which appear next
    to the inputs with errors"; and "move keyboard focus to the error summary", for a submitted form. A warning's hue:
    Carbon's notification gives Warning "Yellow" (`carbon-website` `src/pages/components/notification/usage.mdx:170`),
    USWDS has `.usa-alert--warning`, and GOV.UK's warning text is lettered in its text colour, no hue
    (`govuk-frontend` `components/warning-text/_mixin.scss:33-36, 61`); WCAG 2.2 SC 1.4.1: "Color is not used as the
    only visual means of conveying information". `core/palette.ts` has no warning tone; `alert` is its one red. Rules.
    (1) **Table and chart agree**: decision 77 rule 1 stands. On the Standard page, where a slot's Comfort zone is
    empty, the chart card says why in one line under the plot, a line per such slot with its swatch under Compare:
    "No comfort zone: at these inputs every point is outside the limits listed in Results" where some cell is within
    the zone's limit and every such cell breaks a bound, else "No comfort zone on these axes at these inputs". Axes,
    marker and hover stay. An Image whose chart has such a slot carries the same line in its Input summary. (2) **One
    applicability summary**, in the Results card under its heading and above the table, on both pages. Two levels,
    each one `Alert` holding a line per slot, its swatch under Compare. *Not calculated*: the `destructive` variant
    with the triangle-alert icon and `role="alert"`; it names each entry out of range with its bound, then "Showing the
    last valid result." or "This model has no earlier result to show."; the note under the table goes. *Calculated,
    but outside these limits:*: the default variant, lettered in ink with the triangle-alert icon, `role="status"`;
    a line per violation row of any role, worded as `warningFor` words it today. A kept result's violation rows stand
    at the second level too, since the numbers on screen are the kept ones. No new hue: red stays the entry out of
    range's, a refused Edge's and the first level's. The summary's arrival moves the table and the chart card down,
    accepted on rule 9's principle that content may move. (3) **A mark at the source.** An entry out of range keeps
    its red box; an input row a violation is reported on (`reportedRow`, `src/core/applicability.ts:367`) carries the
    triangle-alert icon beside its bound, in that slot's entry; an output row's caveat stays in its Compliance cell; a
    "—" a violation causes carries the icon. The alert at the foot of the Inputs card goes. A violation on a quantity
    with no row on the panel, a derived row such as UTCI's `tr_minus_tdb`, stands in the summary alone. (4) **A line
    leads to its field.** A summary line that names a row on the panel focuses that slot's entry when activated, and
    says what the row's mark and bound say. The summary does not take focus when it appears: the result updates as
    the person types. (5) **Words.** The second level does not say "the model's applicability", which the air-speed
    rule contradicts. The page says "limits", the standards' own word for both kinds (§5.2.2.3's heading, §5.3.4.2's
    text); the project's term stays **Bound**, as decision 76 kept **Session controls** behind "Settings". The library
    and the "—" do not change (decision 82). That the libraries mask a requirement of the standard as they mask
    applicability, where the deployed tool reads non-compliance, is recorded in `.scratch/open-points.md` B25 and not
    raised upstream (the user, 2026-10-21). (6) **Order**: no precondition. The summary shows what `violationRows` gives at the lock of
    the day, at `7e104f5` PMV (ASHRAE 55)'s rows on `vr` reported on the entered air speed; a pythermalcomfort release
    that changes them is grilled under decision 82 rule 2, and this decision does not change with it. Rejected: holding
    the result on a violation as the gate holds it, which breaks the split between **Out of range** and **Violation**,
    needs a trial run before the gate, and meets a bound that moves with `tdb`; drawing a zone without the slot's own
    violations, a zone reading Yes beside a "—"; the hints at the Inputs card's foot; a caution hue, Carbon's and
    USWDS's, which breaks `docs/design.md` principle 1 and sits in YlOrRd's range beside Explore's Bands; red for both
    levels, the deployed tool's, which hides whether the numbers are current; "Calculated outside the model's
    applicability" as the heading; moving focus to the summary, GOV.UK's rule for a submitted form; naming the rule
    in each line, which needs the app to tell the library's rows apart (decision 77's rejection) or a field the
    library does not give.
    **Noted 2026-10-22 (with the user, after `.scratch/applicability-display/` ticket 02).** Rule 2's first level is
    headed "Not calculated, outside these limits:", the second level's form, its colon pointing at the lines under it.
    Each level's bound lines are one list in the alert's one description; ticket 02 gave each line a description of its
    own, which the alert's grid set out of line from the third on. The sentence on the result, "Showing the last valid
    result." or "This model has no earlier result to show.", stands after the list, not in it, one per slot with its
    swatch under Compare: whether a result is kept is a slot's, and a heading says only what holds for every slot it
    lists. The two levels stay two alerts, since `role="alert"` and `role="status"` are each a container's.
    **Noted 2026-10-22 (with the user, after `.scratch/applicability-display/` ticket 08).** Rule 4 is withdrawn but
    for its last sentence: the summary is two static alerts, and a line leads nowhere. WCAG 2.2 SC 3.3.1 asks that "the
    item that is in error is identified and the error is described to the user in text", which a line naming its
    quantity and bound does; GOV.UK's rule to link each error answers a submitted form whose summary takes the focus,
    and this one does not take it. Leading a line to its entry needed a reference to every entry box, kept by the page
    across the Inputs and Results cards. The summary still does not take the focus when it appears. Ticket 04 is not
    built.
    **Noted 2026-10-22 (with the user, the same day).** Rules 1 and 3 shrink to what no other part of the page says.
    Rule 1's line is one sentence whatever emptied the zone, "No comfort zone at these inputs.", so the chart builders
    read no reason from the scan and the spec's D3 premise goes unchecked; an Image does not carry the line
    (`.scratch/open-points.md` B26; ticket 06 is not built). Rule 3's icon on an input row a violation is reported on
    is withdrawn, the summary's line naming that row's quantity; the icon on a "—" a violation causes stays, since
    without it a "—" does not say whether a bound or a missing value made it. `SummaryLine.quantity`, which only
    rule 4 read, goes.
    **Noted 2026-10-22 (close-out; `.scratch/applicability-display/` ticket 07).** Built in `c170f00` (the first level,
    `src/core/applicabilitySummary.ts`), `c1f8445` (the second level, the Inputs card's hints gone), `6e7e469` (one list
    per alert, the sentence on the result after it; ticket 08), `31a5f5a` (the icon on a "—") and `4f6595f` (rule 1's
    line), with the notes above in `e0cf068`, `066bc52` and `6655ee5`; tickets 04 and 06 are not built. `npm test`
    passes at 1147 tests and `npm run test:browser` at 78; the walk is in `.scratch/applicability-display/07-walk/`.
    Read against the code at `4feebd2`, the rules as noted say less than it in five places. Under Compare every line,
    every sentence on the result and rule 1's line names its slot beside the swatch, "Input 2: Showing the last valid
    result." (`copy.slotNote`; `src/ui/outputs/ResultTable.svelte:63`, `src/core/charts/fieldPaint.ts:128-132`). The
    first level's lines stand in the panel's order, the atmospheric pressure's last ("Atmospheric pressure must be
    30000 – 110000 Pa"; `src/core/applicabilitySummary.ts:49-66`). The second level is lettered in ink by an unlayered
    rule on its `outside-limits` class, Nova muting an alert's description (`src/app.css:335`). The icon on a "—" is
    `role="img"`, named "The result is outside a limit", and in a kept row takes the row's muted ink. Rule 1's line
    stands where none of the Comfort zones a slot's scan traces has a region, so PMV (ISO 7730) with Category I empty
    and Category IV not has none; the field paint builds it for a psychrometric or dynamic chart with no Band list
    (`fieldPaint.ts:104-107`), the Adaptive chart has none (`src/core/charts/adaptiveChart.ts:100`), and only the
    Standard page draws it (`src/routes/StandardPage.svelte:165-180`; `ExplorePage.svelte` reads no `notes`), a
    caption under the plot and the legend, which at 768 px wraps under the plot. Explore paints Bands for every model
    that declares a zone today, each having a classifier, so its spec has no note either (inference). The decision's
    heading and rule 1 still say the line "says why"; since the note above it says only that there is no zone. Decision 33's note and decision 73 rule 9's revision of 2026-10-21 read
    true, as do GLOSSARY.md's four entries; decision 64's note of that date is withdrawn and decision 77's corrected in
    place. `boundSentence`'s comment cited rule 4 and no longer does (`4feebd2`).
    **Noted 2026-10-27 (decision 84 rules 8 and 9).** Rule 2's summary is withdrawn, both levels: nothing is out of
    range, and a violation is marked on its result row. Rule 1's line under the plot stands.
    **Amended 2026-10-28 by decision 85 (rule 5).** Rule 3's "an output row's caveat stays in its Compliance cell" is
    withdrawn: the Compliance column goes, and an output's broken bound is read in the row's icon alone.
84. **The input gate: a committed value is always within its bounds, a draft is not an input, and a violation is
    calculated and marked on its result row.** Taken 2026-10-27 with the user in the grilling of the input-gate
    principle (`.scratch/frontend-review/README.md`; review items I1, I3, I4, I6, I7, I8, I10, I11 and I12; I9 deferred,
    today's air-speed bound taken as given). Withdraws decision 33 and decision 83 rule 2; amends decisions 32, 52, 59,
    63 (rule 6), 64, 67 (rules 1 and 3), 73 (rules 5, 7, 9 and 10), 75 (rule 5) and 83 (rule 3); decision 56's
    precision stands. GLOSSARY.md's **Applicability**, **Out of range**, **Violation**, **Input summary**, **Share
    link** and **Band list** change, **Applicability summary** goes and **Draft** is new. Where an earlier decision
    says an entry is taken out of range, a result is kept or a slot is not calculated, this decision wins. Facts. The
    box commits on every `input` event (`src/ui/inputs/NumberInput.svelte:68`), so 19 edited to 1 is out of range for
    one keystroke (review I6). The gate keeps a slot's last valid run while an entry is out of range
    (`src/state/compute.svelte.ts:281`). Bounds that move with other entries: a humidity entry's with `tdb` and, for
    the humidity ratio, the pressure (`src/core/applicability.ts:157`); an entered air speed's with `met` (`:182`); an
    entered clothing insulation's with `met` and, under ISO 7730, the relative air speed (`src/core/slot.ts:297-309`).
    Every model is called with `limit_inputs: false` (`src/models/pmvPpdAshrae.ts`, `pmvPpdIso.ts`,
    `adaptiveAshrae.ts`), and the library masks a result only under `limit_inputs`
    (`jsthermalcomfort/src/models/pmv_ppd.ts:476-495`), so a limit on a combination comes back calculated with its
    `warnings` row. Past the gate those are PMV (ASHRAE 55)'s air-speed rule without local control and PMV (ISO
    7730)'s `pa` and `pmv` rows (`lib/esm/models/pmv_ppd_iso.js:31, 40`); Adaptive (ASHRAE 55) has none (inference
    from its info). The wet-bulb entry has no bound, and `rh_from_wet_bulb` clamps to 0 – 100
    (`src/core/entryModes.ts:125-130`), so a wet bulb above the dry bulb runs at 100 %. A `type="number"` box takes
    `e` and shows the browser's step-mismatch message on hover (review I7, I10). GOV.UK's Design System: "Do not use
    `<input type="number">` unless your user research shows that there's a need for it"; for a decimal, `type="text"`
    with `inputmode="decimal"`, and no `inputmode` where a negative must be typed
    (https://design-system.service.gov.uk/components/text-input/, fetched 2026-10-27). Measured in Chromium at
    1600 × 1000: turning Compare on keeps the input column at 384 px and adds a 15 px vertical scrollbar, which moves
    the centred frame about 7.5 px (review I1); the Presets addon is 72 px wide, the box's padding 10 and 6 px, the
    slot gap and the card's padding 12 px, so three slots that show the word "Presets" need an input card of about
    426 px (inference). shadcn-svelte's toast is Sonner, added by its CLI, `toast` imported from `svelte-sonner`,
    with a `position` prop (https://www.shadcn-svelte.com/docs/components/sonner, read through context7). Rules.
    (1) **A committed value is always within its bounds; a draft is not an input.** The text in a box is a draft until
    it is committed: 400 ms after the last keystroke, on Enter or on blur; an arrow key and a preset commit at once.
    The Inputs, the Results and the Chart agree on the committed values, and a draft moves none of them. (2) **A legal
    draft** is within its own bound and leaves every other value the slot holds within its bound, judged as
    `outOfRangeRows` judges at the candidate, at decision 56's precision. A legal draft commits on the debounce. An
    illegal draft turns its box red, leaves the line under it as it is and waits for Enter or blur; then a draft past
    its own bound is cut to the bound's end itself (decision 56), and a draft that would put another held value out of
    range is refused and the box restored. The other value is never cut. (3) **A violation is calculated.** The gate
    holds each entered quantity to its bound and nothing more; a row the library reports of a completed run is a
    **Violation**, shown with its number. No trial run decides an entry. (4) **Many values at once.** A model switch's
    dialog (decision 32) lists every slot the session holds, compared or not, and its yes cuts them all. An arrival by
    address (a share link, a typed address, back and forward, a restored tab) cuts each entry to its bound, the
    entries other bounds depend on first, and lists what it cut in the same dialog with a column for the new value and
    one button, as there is no state to stay in; over a session, a share link's list joins decision 63 rule 8's one
    question. Nothing cut, no dialog. (5) **Other writers.** An input calculator's Apply writes as a typed value
    commits, cut, its dock showing the cut value with the bound. A preset outside its bound, or one that would put
    another held value out of range, is disabled in the menu. An entry-mode switch, a unit switch and Reset write
    within bounds (inference); every writer has a test that it leaves no entry out of range. (6) **Bands are edited as
    a draft.** The Bands dialog edits a copy of the Band list: Reset resets the copy, Apply writes it and closes, Close
    and Escape discard it; the chart does not preview the copy. An Edge out of order is refused at its commit, its cell
    saying why. (7) **One notification: a toast.** shadcn-svelte's Sonner, at the top right; the header's notice line
    goes, and its four notices (`src/state/openSession.ts:11`) are toasts. A cut or a refusal raises a toast that names
    the quantity, under Compare the slot, and the new value or the reason; it does not time out, and it closes by its
    button. (8) **A violation is marked on its result row.** The Results card's applicability summary goes. A slot's
    row in the result table carries, before its swatch, a triangle-alert button whose popover lists the bounds the run
    broke in `boundSentence`'s words; the chart carries no mark; a toast is raised when a violation appears, not while
    it stands. An Image's Input summary lists, per slot, the bounds its run broke. Whether a "—" keeps its own icon
    beside the row's is the spec's. (9) **Nothing is kept.** The last valid run, `notCalculated` and the summary's
    not-calculated level go. A value a writer let through is run, and the library's rows show it as a violation. (10)
    **The box** is `type="text"`, with `inputmode="decimal"` where its bound's lower end is at least 0 and none
    otherwise; `beforeinput` admits digits, one decimal point and, where the bound allows a negative, a leading minus;
    ↑ and ↓ step by the unit's step and stop at the bound; no spinner, no tooltip. The line under the box is the bound
    with its unit (`10 – 40 °C`), without a matching preset's name, and changes neither colour nor words. (11) **The
    wet-bulb entry** takes an upper end, the wet bulb at 100 % by the mode's `fromRelativeHumidity`; its lower end stays
    open (`.scratch/open-points.md` B28). (12) **Widths.** The root reserves the scrollbar's gutter
    (`scrollbar-gutter: stable`). The input card is the narrowest at which three slots show the word "Presets", about
    `27rem`, measured in the spec, at every Compare state and every window width, and the compact Presets icon goes.
    Two columns while the main area holds the input card and the chart card at its narrowest, decision 73 rule 10's sum
    recomputed with the new width; narrower, the result and chart cards go under the input card at the main area's
    width, and the input card keeps its width at the left. A window narrower than the input card overflows sideways,
    as decision 73's phone does. Rejected: cutting a draft on the debounce while its box has focus, which rewrites the
    text under the cursor (19 → 1 → 10 → 106 → 20); refusing a draft past its own bound rather than cutting it;
    cutting the dependent value when its bound moves, which changes a box the person did not touch and does not come
    back; cutting the driving value to where the others stay legal, an inverse per pair; a trial run that refuses an
    entry whose run reports any row, or an input or derived row, which bars PMV (ISO 7730) above +2 and makes an
    option refusable; red for a violation, which reads as not accepted; an icon per result cell; a mark on the chart;
    keeping the header's notice line; a separate arrival notice; the chart previewing the Bands copy.
    **Noted 2026-10-27 (with the user, after `.scratch/input-gate/` ticket 02).** Rule 10's "no spinner" is the
    browser's: the box carries two step buttons of its own, chevron up over chevron down, inside its right end beside
    the number and before a row's Presets. Each steps as ↑ and ↓ do, by the unit's step to the bound and only the way
    it points; they are out of the tab order, keep the focus in the box, do not repeat while held and are not disabled
    at the bound, where a press changes nothing. The box stays `type="text"`: measured in Chromium on 2026-10-27, a
    `type="number"` box reports `selectionStart` as `null`, so `beforeinput` cannot read the text an edit would leave;
    reads "25e" as `""`; steps on the mouse wheel; and shows the step-mismatch message for a value off its step.
    Rejected: the browser's spinner.
    **Noted 2026-10-28 (with the user, after `.scratch/input-gate/` ticket 05, `e299915`).** Rules 1, 2, 4 and 7 are
    revised for the least code that keeps a committed value within its bounds; decision 54's converted bound on an
    entered air speed or clothing insulation is withdrawn by (2). Facts, from the library's local checkout at `04c8353`.
    A call reports the applicability rows it broke "whatever `limit_inputs` is" (`src/models/pmv_ppd_iso.ts:25`), and
    both PMV models carry rows for `vr`, `met` and `clo` (`pmv_ppd_iso.ts:69-71`, `pmv_ppd_ashrae.ts:67-69`), so a `vr`
    or a dynamic clothing insulation past its row comes back calculated with its `warnings` row. Neither model has a row
    for `rh` (`pmv_ppd_iso.ts:72`, `pmv_ppd_ashrae.ts:70`), and `rh_from_dew_point` and `rh_from_vapour_pressure`,
    through which `hr_to_rh` goes, do not clamp (`src/psychrometrics/rh_from_dew_point.ts:31`,
    `rh_from_vapour_pressure.ts:23`, `hr_to_rh.ts:24-27`): a dew point above the dry bulb runs at a relative humidity
    above 100 % and no row says so. `rh_from_wet_bulb` returns 100 there (`rh_from_wet_bulb.ts:34`). The computation is
    under a second (decision 29), and live updating suits a result that fast ("If we expect to be able to deliver the
    result less than 1 second after each filter has been selected, then we should use live filtering",
    https://designsystem.maersk.com/guidelines/search-filter-and-sort/filter-patterns/, fetched 2026-10-28); an error is
    not shown before a field is finished ("It's frustrating to see an error message before being given the opportunity
    to finish typing", https://www.nngroup.com/articles/errors-forms-design-guidelines/, fetched 2026-10-28). Rules. (1)
    **A draft is marked when the typing pauses.** A legal draft commits at the pause; an illegal one turns its box red
    at the pause, not while it is typed, and waits for Enter or blur, which cut or refuse it as rule 2 says. (2)
    **Refusal is kept for the humidity entry alone.** An entered air speed or clothing insulation is held to its kind's
    bound alone, not to the `vr` or dynamic clothing row converted into it; a run past that row is a **Violation** (rule
    8), reported on the entered row as `vr` is on `v` today. An entered `vr` or dynamic clothing insulation is held to
    its row as it is. The clothing insulation's kind gains its bound, `{ min: 0 }`, as the air speed's has
    (`src/core/quantities.ts:44-55` has none), so its box is cut at 0 and the line under it reads "≥ 0 clo". So a
    metabolic rate is never refused for the air speed or the clothing, and what is left to refuse is a draft that would
    put a humidity entry out of range: a dry-bulb temperature against a dew point, a vapour pressure or a humidity
    ratio, and a pressure against a humidity ratio, which the library would run above 100 % with no row. The inverses
    stay, read by the entry-mode switch back. (3) **A cut raises no toast**: the box shows the bound's end, and the line
    under it the bound. A refusal raises one, with its reason (rule 7). (4) **An arrival cuts without a dialog.** An
    arrival by address cuts each entry and the pressure to their bounds as rule 4 says, and raises one toast that values
    were cut; it lists nothing, and over a session the link's question is decision 63 rule 8's as it was. A model
    switch's dialog and its yes stay as rule 4 says. Rejected: committing only on Enter, blur and a step, the least
    code, as with no Calculate button the result would not move until the box is left; committing every draft at the
    pause through the cut and the refusal, which shows the draft beside the result of another value; the box judging its
    own bound, a second definition of out of range; refusing a metabolic rate for the air speed or the clothing (rule 2
    as taken); cutting the humidity entry to its moved bound; a violation of the app's own for a relative humidity above
    100 %; running a relative humidity clamped at 100 %, a value no box shows (the spec's story 30); a dialog listing an
    arrival's cuts.
    **Noted 2026-10-28 (with the user; the rulings in `.scratch/input-gate/` ticket 11's Comments).** Rule 7's toast
    stands at the window's top right at Sonner's own offset, 24 px and 16 px under 600 px, over the header; this
    supersedes ticket 01's "under the header, level with the cards" (`0f83fba`). Rule 7's "shadcn-svelte's Sonner" is
    `svelte-sonner`'s own `Toaster`, mounted from `src/ui/layout/Toaster.svelte`, not the primitive the CLI generates,
    whose theme reads `mode-watcher`, which wrote two `localStorage` entries the tool never writes (the user's choice,
    ticket 01). Toasts stack, Sonner showing three; a notice raised again replaces its own toast. Reset closes those
    standing and a link's yes closes none, as the code does (`src/App.svelte:82-86`; the user's ruling, the code being
    the reference over the Comments' "Reset or a link's yes closes none"): walked, a limit toast the kept session
    raised while the link's question waited stood after its yes, the new session breaking no limit (B30). Rule 2's
    "The other value is never cut" has one exception, the entry-mode switch: it cuts what its conversion puts past a bound, as an arrival does, so the temperature switch may
    cut a dependent humidity entry, a dew point against the new dry bulb (the user's ruling at ticket 07); rule 5's
    "an entry-mode switch … write within bounds (inference)" is withdrawn for it. Rule 2 also: a draft past its own
    bound whose end would put another entry out of range is refused, not cut (`src/core/applicability.ts:324-336`).
    Rule 8: the row's button, "Limits broken", stands before the swatch in the Input cell while the slots are named,
    else first in the Compliance cell, else in the first value cell; the toast's words are `copy.limitsBrokenNotice`,
    "Calculated, but outside a limit." and the bound sentences. The spec's four choices stand: a "—" a violation causes
    has no icon of its own, the row's button marking the run; an Edge's refusal raises no toast; an input calculator's
    Apply raises none; the switch's dialog names slots by position, Compare on or off, whenever the session holds more
    than one, so a dialog listing one slot of several still names it (`src/ui/inputs/ModelSwitchDialog.svelte:59`).
    **Noted 2026-10-28 (close-out; `.scratch/input-gate/` ticket 11).** Built in `10eb789` and `32508d5` (the toast;
    ticket 01), `173c517`, `dd83b9a`, `e2fbcf1` and `d2b795b` (the box and its step buttons; 02), `89e45a6` (the wet
    bulb's upper end; 03), `ab38a5f` and `1b8b4ca` (the input card's width; 04), `e299915` (the draft, its commit and
    the verdict; 05), `abf01b9` (marked at the pause, a cut silent; 12), `6dea251` (air speed and clothing held to their
    kinds; 13), `feee2a7` (the switch over every held slot, the arrival's cut; 06), `f351fed` (Apply, the presets and
    the entry-mode switch; 07), `4535b5d` (nothing kept, the row's button, the limit toast; 08), `5ae5254` (the Image;
    09), `94710e1`, `b791664` and `9f461e4` (the Bands draft; 10) and `0f83fba` (the toast's place), with the notes in
    `c3475fe` and `6c15d0d`. `npm test` passes at 1182 tests and `npm run test:browser` at 117; the walk, both
    pages in SI and IP, Compare off and on, by mouse and keyboard, is in `.scratch/input-gate/11-walk/`, its console
    holding Vite's own debug lines alone. Measured: the input card is `28.75rem`, the narrowest at which no
    four-character value nor Presets is cut being 458 px with Presets' `0.5rem` padding, the user's (ticket 04); the
    two-column threshold is `74.5rem` of main area, a 1431 px window in Playwright's Chromium with the 15 px gutter, so
    1366 px is now one column (with overlay scrollbars, unconfirmed). The toaster's options are `position="top-right"`,
    `duration={Number.POSITIVE_INFINITY}`, `closeButton`, `closeButtonAriaLabel` and `theme="light"`, with the popover's and the border's tokens as its
    `style`, on `svelte-sonner` 1.2.2. Read
    against the code at `c7916e4`, the rules and notes say less or more than it in these places, beyond the rulings
    above. Rule 1: the box keeps the `spinbutton` role the number input had; an IME's composition cannot be refused in
    `beforeinput`, so a composed "e" may land (unconfirmed; ticket 02). Rule 4: a link over a tab that kept a session
    moves that session to the link's address and cuts it there while the question waits, raising nothing; its "No"
    raises the cut's toast, its "Yes" the link's own notices alone (the user's ruling, ticket 06). The arrival's passes
    are the switch's settling loop (`settledOutOfRangeRows`, `src/core/modelSwitch.ts`). Rule 6: the footer holds Reset
    bands at its left and Apply at its right, the corner's X and Escape the only Close (decision 73's note of this
    date); an Edge's refusal stands in its cell as the field's error, the box unmarked since it shows the Edge as it
    was, until a new value is typed in that box, and Add, Remove and Reset drop every refusal (`9f461e4`); it names the
    Edges at full precision (decision 59's note), so in IP its two numbers can read alike. Rule 8: a slot's limit toast
    replaces its own, and is neither closed nor rewritten when its limits clear or the bound it names moves: walked, a
    toast for Input 3 stood after a switch to Adaptive (ASHRAE 55) had cleared every limit (`.scratch/open-points.md`
    B30). An Image's Input summary writes, per slot, `copy.limitsBrokenHeading` and then one line per limit, not one
    line, which ran off the single-column Image (the user's ruling, ticket 09). Rule 11: the library's `t_wb` is to
    0.1 °C, so at a 40 °C dry bulb the upper end reads 40.2 °C, above the dry bulb, where story 30 says "by the dry
    bulb". Rule 12: the header's and footer's bands stop at the gutter (decision 73's note of this date); the tooltip
    primitive's `Tooltip.Root` is no longer rendered by the app, the sidebar primitive still mounting its
    `Tooltip.Provider`. Rule 7 against story 18, "so that they never cover the inputs or the results":
    at 1440 px a toast reaches about 40 px below the 56 px header (ticket 11's Comments, from a screenshot), and
    walked with Compare on, Input 3's limit toast lay over the Results table's headings and Input 1's PMV and PPD;
    under 600 px Sonner spans the window over the Inputs card. Open for the user. Seen and left: the switch's dialog
    writes its allowed range without a unit (`src/ui/inputs/ModelSwitchDialog.svelte:54`), where rule 10 gave the line
    under the box one; at 1440 × 780 PMV (ASHRAE 55)'s input card ends at 856 px and PMV (ISO 7730)'s at 817, so
    `docs/design.md`'s one screen holds for the result and chart cards alone (not bisected). Read through rule 11:
    decision 32's amendment of 2026-09-28, decision 46's three limits and decision 53's notes of 2026-09-30 and
    2026-10-02 say a wet-bulb entry is not bounded, and `HumidityMode.bounded` is `"both" | "upper"`, not a boolean
    (`src/core/entryModes.ts:87`). Rule 4 as noted revises decision 32's and 63's notes of 2026-10-27, marked there.
    Two comments that said more than the code are corrected with this note: the switch dialog's allowed range is no
    longer "character for character" the line under the box, and an Edge's refusal stands until that Edge is typed
    in, not "next moved" (`src/text/copy.ts`).
    **Amended 2026-10-28 by decision 85 (rule 5).** Rule 8's triangle-alert button and its popover, "activated, not
    hovered", are withdrawn: the row's mark is an amber icon that is no control, its words in its `title`, standing
    first in the row's first cell. The note above's "else first in the Compliance cell" goes with that column.
    **Revised 2026-10-29 by decision 87 (rule 3).** Rule 12's input card keeps its `28.75rem`; its two-column
    threshold at `74.5rem` goes, a desktop keeping two columns and scrolling sideways below the result and chart
    cards' `33.5rem`. Rule 7's toast covers the header's Documentation and the Results card's heading row's right end
    while it stands, and the table's right side while the stack is hovered (decision 87, rule 11).
    **Revised 2026-10-29 by decision 88 (rule 5), ahead of the code.** Rule 4's arrival by address cuts as written for a
    kept text and an address typed in the tab; a share link whose session holds a value past its bound is refused as
    one that cannot be read, since no committed value is past its bound and a cut would open a value the sender never
    saw.
    **Revised 2026-11-23 (decision 93, rule 1).** The note of 2026-10-28, rule 2: an entered air speed or clothing
    insulation is held to the model's row for `vr` or `clo`, unconverted, not to its kind's bound alone, and a draft
    past it is cut. Refusal stays the humidity entry's alone.
    **Noted 2026-12-14 (the review of `74ae098` before colleagues test it, finding 6).** Federico proposed it on
    2026-12-14 and Yehui agreed on 2026-12-16; it overrides decision 84's rules 2, 4 and 5 where they speak of every
    value a slot holds. The rules judge the values the session's model reads from a slot, not every value the slot
    holds. A slot keeps what every model put there (decision 32's "superset bag"), and the gate walked all of it
    (`outOfRangeRows`, `src/core/applicability.ts`). The sports heat stress risk keeps its relative air speed in the
    slot as `vr`; PMV (ISO 7730) in air speed entry reads `v` and derives its own `vr` (`resolveQuantities`,
    `src/core/libraryInputs.ts`); and decision 93 rule 1 held the `vr` left in the slot, 2 m/s, to that model's row of
    0–1 m/s. So the switch's dialog listed a value the new page does not show, its yes cut it to 1 m/s for the model
    that does read it, and an arrival by address cut it and answered that it had. The gate now judges the values held
    under the quantities the model declares in the slot's entry modes (`declaredQuantitiesUnderEntryModes`, the walk
    decision 32's seeding and the share link's narrowing go by) and the humidity entry where the model has the
    humidity entry group. The gate and the share link narrow a slot by one function, `narrowedSlot` in `core/slot.ts`.
    A value another model left is not judged, listed or cut, and is judged when a model that reads it is switched to;
    rule 2's "every other value the slot holds", rule 4's lists and cuts and rule 5's "another held value" read so.
    Decision 93 rule 1 stands for the group's own entry, in either mode. No registered model's info bounds `rh`
    without the model taking it, so no humidity entry is judged otherwise than before. Not covered: a PMV model put
    into relative air speed entry overwrites the `vr` the sports heat stress risk left (the same review's finding 16).
    GLOSSARY.md's **Applicability** says what is judged.
    **Amended 2026-12-16 by decision 101 (rule 2).** Rule 7's toast about a slot's run, a bound broken or a run
    failed, is a warning in the warning's colours; every other toast stays as it is.
    **Amended 2026-12-17 by decision 56's note of that date.** The note of 2026-10-28 rejected running a relative
    humidity clamped at 100 %; an entry the gate reads as its bound's end now runs at that end.
    **Noted 2026-12-17 (pull request 51).** A step button or an arrow key held down repeats its step, and a long hold
    steps further at once. Federico proposed it on 2026-12-14 and Yehui agreed on 2026-12-17. It overrides, in this
    decision, the note of 2026-10-27's "do not repeat while held" and, for a hold past its first second, rule 10's "↑
    and ↓ step by the unit's step". A held button repeats after 400 ms, until it is let go, the pointer leaves it, the
    window loses the focus, or a step moves nothing, at the bound or refused (rules 2 and 6); a held arrow stops there
    too, so a refusal raises its toast once. A step recomputes every result on the main thread (decision 29), so a
    repeat at a fixed rate would queue steps that carry on after the release: after its first repeat, a button's next
    step waits until the last one is painted and 50 ms more, and an arrow's repeat that waited more than 100 ms is
    dropped. Each step of a hold is one unit step in its first second, two in the next and three from then on, as a
    hold cannot step more often. A press ends the hold before it, and no context menu opens over a step button, as it
    would take the release. Every step is a commit, so the results follow the hold. Rejected: debouncing the commits,
    which would freeze the results while held and add a second way to commit beside the typed draft; more than three
    steps at once, which makes a value hard to stop on.
    **Noted 2026-12-18 (issue 55; the review thread left open on pull request 51).** Yehui decided. A finger's press on
    a step button steps nothing and focuses nothing as it lands: it takes its one step, and focuses the box, when it is
    let go, or it is held into its first repeat after the same 400 ms and repeats from there as any hold does. The
    browser tells a scroll from a tap only after the finger has landed, by a `pointercancel`, so a scroll of the input
    panel that began on a step button took one step, recomputed every result and focused the box; the cancel now drops
    the press with nothing taken. A mouse's press, a pen's and one that names no pointer type step as they land, as
    before. This is what React Aria's `useSpinButton` does for `pointerType === "touch"`. Pinned in
    `tests/browser/numberBox.behaviour.ts` with the browser's own touches: a tap, a scroll and a hold.

85. **The result table: a classified output is a column of the model's `table` and its category a Band badge; a
    label takes the standards' abbreviation and no standard's name; a violation is an amber icon, once per row.** Taken
    2026-10-28 with the user in the grilling of the result table (`.scratch/frontend-review/README.md`; review items
    R1, R3 and R4, R2 being the screenshot that illustrates them; R5 is the edition theme's). Amends decisions 8, 66
    (rule 1), 83 (rule 3) and 84 (rule 8) and ADR-0001 §4.3; decision 70 stands. GLOSSARY.md's **Classifier** and
    **Swatch** change and **Band badge** is new; `docs/design.md`'s "Not references: … badges" gives way to rule 3.
    Facts. The Compliance column holds no compliance: it prints each classified output with its label,
    `Thermal sensation: Neutral`, `ISO 7730 category: II`, walked from the model info by `classifiedOutputs`
    (`src/core/resultCell.ts:48-69`), while PMV (ASHRAE 55)'s yes-or-no compliance is a column of its own headed
    "ASHRAE 55 compliance" (`src/core/quantities.ts:124`, `src/models/pmvPpdAshrae.ts:90`); headed "Compliance", as
    review item R4 asks, it would stand beside a second heading of that word. The installed library classifies `tsv`
    in both PMV models, `category` in PMV (ISO 7730) and `stress_category` in Heat Index
    (`node_modules/jsthermalcomfort/lib/esm/models/pmv_ppd_ashrae.js:37`, `pmv_ppd_iso.js:33-34`,
    `heat_index_rothfusz.js:98`); Heat Index's `table` is `[q.hi]` alone (`src/models/heatIndexRothfusz.ts:37`). The
    swatch of Neutral is RdBu's `#f7f7f7` (`src/core/bandPalette.ts:30`), near white on the white panel (review R1).
    Screenshotted in Chromium at 1440 × 900 on `5483eb3`: PMV (ASHRAE 55)'s headings wrap to two lines, and the
    bottom-aligned "Compliance" leaves a gap above it; Adaptive (ASHRAE 55)'s seven headings wrap to three and its
    table scrolls sideways (review R3). The app already writes "PMV" in the model names and the zone legend
    (`src/text/copy.ts:211`), and a quantity's name in the table, the chart's readout (`src/core/charts/specParts.ts:90`)
    and the warnings comes from `Quantity.label` alone (ADR-0001 §6). bits-ui 2.19.0's tooltip trigger renders a
    `<button>` (`node_modules/bits-ui/dist/bits/tooltip/components/tooltip-trigger.svelte:44`) and does not open on a
    touch (`tooltip.svelte.js:490, 518`). Contrast by WCAG 2's relative luminance (computed with `node`, 2026-10-28):
    `#d97706` 3.19:1 against `paper` and 3.04:1 against `ground`; `ink` letters every pale band colour and `#f03b20`
    better than white does (4.55:1 against 3.92:1), white `#b2182b` (6.87:1), `#2166ac` (5.90:1) and `#bd0026`
    (6.58:1). Rules. (1) **The table keeps its orientation**, one row per slot and one column per quantity (ADR-0001
    §4.3, decision 70): most sessions hold one slot (the user's reading), and one row under one line of short headings
    is the lowest card. (2) **No Compliance column.** A classified output is a column of the model's `table`, headed by
    its `Quantity.label`, its cell its category alone. The classified outputs stand first, in the model info's order:
    PMV (ASHRAE 55) `[tsv, pmv, ppd, compliance]`, PMV (ISO 7730) `[tsv, category, pmv, ppd]`, Heat Index
    `[stress_category, hi]`. A registry-wide test holds every output its model info classifies in its `table`. The
    table component has one rule, a column per entry, and its Compliance path goes. (3) **A Band badge.** A classified
    output's cell is shadcn-svelte's Badge, generated by the CLI, filled with its category's colour from the output's
    own classifier's palette (decision 60) and lettered in `ink` or white, whichever contrasts more with the fill, by a
    function in core with a test; a band without a colour, ISO 7730's "none", takes the outline variant. The category is
    written as the library writes it, not in capitals. A yes-or-no output stays Yes, No or "—" in ink, with no hue. (4)
    **Labels.** A quantity the standards name by an abbreviation is labelled by it wherever `Quantity.label` reaches:
    `pmv` "PMV", `ppd` "PPD". No label names a standard: `compliance` is "Compliance", `category` "Category"; the page
    names the standard through its model. Every other label stands. (5) **A violation is an amber icon, once per
    row.** A row whose run broke a bound carries the triangle-alert icon in `warning`, first in its first cell: before
    the slot's swatch while the slots are named, else before the first column's content, a Band badge or a number. It
    is no control: a `span` with `role="img"` whose `title` is `copy.limitsBrokenHeading` and then one bound sentence
    per line, shown on a mouse's hover and read by a screen reader as its name (Chromium's accessibility tree names
    the image by its `title`, the line breaks read as spaces; the close-out's note says what was not checked). A
    keyboard or a touch reads the words in the toast raised when the violation appears (decision 84, rule 7) and in an
    Image's Input summary, not once the toast is closed; that gap is accepted for the least code. An output's broken
    bound is no longer a caption in its cell. (6) **`warning`**, `#d97706`, joins the palette as the interface's
    second hue beside `alert`: red is an entry not accepted, amber a run calculated outside a limit. It is apart from
    the band colours by its shape, a triangle beside a pill. (7) **The Results heading row stays**: the heading at the
    left and nothing at the right, as the card has no action. The gap above the headings goes with rules 2 and 4's one
    line of headings, and the built card is screenshotted to check (review R3). All of it holds on the Explore page,
    which draws the same table.
    Rejected: transposing the table, one row per quantity, which mirrors the Inputs card and never scrolls but leaves
    one slot's two columns with the card's right side empty or a label and its value 600 px apart, and grows the card
    to seven rows for Adaptive; a tile per quantity, which is not a table (the user); an `abbreviation` field read by
    the table alone, a second name per quantity where the reviewer asks for one name throughout; a badge for a
    yes-or-no output, a hue the palette does not have; a tooltip or a popover, each a button (bits-ui's trigger
    renders one), for words the toast already gave; an icon on every value of the row, the same mark up to seven times
    for a bound on an input no column shows (decision 84 rejected it too); red for the icon, which reads as an entry
    not accepted; hiding the Results heading, which leaves one card of three untitled; the standard's caption in the
    heading row, which the edition theme (R5) may remove.
    *Corrected in place 2026-10-28 (`.scratch/result-table/` ticket 05): rule 5 said the screen reader's name was
    unconfirmed and that the spec checks it.*
    **Amended 2026-10-28, after `.scratch/result-table/` tickets 01 to 04 (the user, on the built table).** Rule 5's
    "else before the first column's content, a Band badge or a number" is withdrawn, and with it decision 50's
    2026-10-12 note's "the result table has no Input column". The table has an Input column in both Compare states:
    headed "Input" while the slots are named, else headed by the same word for a screen reader alone
    (`copy.inputColumn`), its cell holding the row's icon and nothing else, no number. The icon always stands in the
    Input cell, before the swatch where there is one; a row with no violation leaves the cell empty and the column
    stays, so the table does not shift when a violation appears or goes. Decision 70 rule 3's sticky first column is
    the Input column in both states: with Compare off a narrow window scrolls the Band badge away and keeps the icon.
    Widths: the Input column takes what its content needs and the value columns share the rest equally; a heading
    longer than its share wraps inside it (decision 70, rule 1), and only content that cannot wrap, a badge or a
    number, widens its column. Rule 7's one line of headings holds where a share fits its heading, which the close-out
    screenshots at 1440 × 900. The heading cell drops the primitive's fixed `h-10` for the body cells' vertical padding
    and stays bottom-aligned; that closes the gap rule 7 meant to close, about 20 px of a 40 px cell above a one-line
    heading (inference from `src/ui/primitives/table/table-head.svelte` and `src/app.css`'s `vertical-align: bottom`).
    Alignment stands: decision 70 rule 1's right-aligned values in tabular figures. Rejected: centred values, which
    lose the decimals' alignment across compared rows (`docs/design.md`, principle 3); an equal share for every
    column, which gives an icon alone a share of the table; narrowing the card's own gap, which the three cards share.
    **Noted 2026-10-28 (close-out; `.scratch/result-table/` ticket 05).** Built in `b9432b2` (the labels; ticket 01),
    `b4621af` (a classified output a column of `table`, the Compliance column gone; 02), `e8a6150` (the Band badge;
    03), `10bc4e1` (the amber icon; 04), `c8f75dd` (the Input column in both Compare states; 06) and `ee09684` (the
    equal shares and the heading cell's height; 07), with the amendment in `f7ec7ff`. `npm test` passes at 1184 tests
    and `npm run test:browser` at 122. Screenshotted and measured in Chromium at 1440 × 900 on `ee09684`, PMV (ASHRAE
    55) and Adaptive (ASHRAE 55), Compare off and on, and PMV (ASHRAE 55) past the air-speed limit without local
    control; the screenshots, the scripts and their output are in `.scratch/result-table/05-walk/`. Rule 5's name:
    Chromium's accessibility tree (the DevTools protocol's `Accessibility.getPartialAXTree`) gives the `span` the role
    image and the name "Calculated, but outside these limits: Relative air speed must be ≤ 0.64 m/s", its one source
    the `title`, and ignores the icon's `svg`; Playwright's `toHaveAccessibleName` agrees. No screen reader was run,
    and Firefox and WebKit, which the support floor names, were not measured (unconfirmed). Rule 7 and the
    amendment's one line: every visible heading of PMV (ASHRAE 55) and PMV (ISO 7730) stands on one line in its share,
    Compare off and on; the heading row is 36.5 px and the table starts 16.4 px under the Results heading, the
    card's gap. Adaptive (ASHRAE 55)'s seven headings still wrap to two and three lines in a 76.5 px row, and its
    table, 718 px wide with Compare off and 779 px with it on, scrolls in a 693 px region, its columns at their
    content's minimum (ticket 07's Comments). The Results heading row has nothing at its right, as rule 7 says: with
    one slot the screenshots show "Results" at the left and the rest of the row empty, the table under it now
    spanning the card. Whether that side still reads as empty is open for the user. Read against the code at `ee09684`, the rules and
    the amendment say less or other than it in these places. Rule 3: a filled badge is edged in `--border`, as a fill
    swatch is, so Neutral's `#f7f7f7`, 1.07:1 against `paper`, reads as a pill; every filled badge has the edge
    (`.result-table .band-badge`, `src/app.css:544`; ticket 03). Its white is the palette's `paper`, `#ffffff`
    (`letteringOn`, `src/core/bandPalette.ts:177`). The amendment's "so the table does not shift when a violation
    appears or goes" holds for the column, not for the value columns: the icon widens the Input column, in PMV (ASHRAE
    55) at 1440 × 900 from 16 to 30 px with Compare off and from 77.3 to 93.6 px with Compare on, so each value
    column narrows by 3.5 or 4.1 px and the first moves right by 14 or 16.3 px (measured; ticket 06's Comments asked).
    Open for the user. The equal shares agree within 0.1 px (169.3 px Compare off, 153.9 to 154.0 px on). No
    stylesheet-only rule served both two and seven value columns, so the table component writes `--value-columns`
    from `model.table.length` and the stylesheet gives the Input column `width: 0%` and a value column `calc(100% /
    (var(--value-columns) + 1))` (the user's ruling, ticket 07); a slot name wider than one share lets the shares
    drift 1 to 2 px apart. The Input heading's word is hidden by a semantic class, `.input-heading-hidden`, applying
    `sr-only` in `app.css`'s components layer, not by the utility in the component, which ADR-0001 §2 bars in
    `ui/outputs/` (the user's ruling, ticket 06). The heading cell's padding is the body cell's `p-2`, `0.5rem`. Seen
    and left: a limit's toast lies over the Results heading row's right side at 1440 px (the input gate's story 18,
    open). ADR-0001 §4.3's note of 2026-10-12 and its decision 85 marker are marked. The comment on
    `formatResultCell` that said the row's limits button explains a yes or no's dash now names the row's icon
    (`src/core/resultCell.ts:35`), and `docs/design.md`'s "in sentence case" now reads "as the library writes it",
    which is "Slightly Cool" (`node_modules/jsthermalcomfort/lib/esm/models/pmv_ppd.js:16`); rule 3 says so already.
    **Revised 2026-10-29 by decision 87 (rule 9).** The amendment's "does not shift" is made to hold for the value
    columns: the Input cell keeps the icon's room on every row, the icon hidden where the row broke no limit. The
    Results heading row's right side stays empty (decision 87, rule 11).
    **Amended 2026-12-07 (decision 98).** Rule 3's "A yes-or-no output stays Yes, No or "—" in ink, with no hue" is
    withdrawn: Yes is written in `success` and No in `destructive`, the dash in ink. Rule 6's red has a second
    reading, a No. The two adaptive tables lead with their yes-or-no outputs, and Adaptive (ASHRAE 55)'s limits drop
    "acceptability" from their labels.
    **Revised 2026-12-16 by decision 101 (rule 3).** Rule 5's `title` is replaced by a tooltip that opens with no
    delay, on a hover and on Tab, and the rejection of a tooltip is withdrawn: its trigger renders the icon's own
    `span`, not a button.
    **Revised 2026-12-18 by decision 103 (rule 5).** Rule 3's "The category is written as the library writes it" has one
    exception: ISO 7730's "none" reads "Outside IV".
86. **A standard is one edition, named with its year where the standard is named, and not under the results.** Taken
    2026-10-28 with the user in the edition grilling (frontend review O5, N5, R5; Linear USYD-113, USYD-120,
    USYD-137), ahead of the code; revises decision 74 rules 2, 3 and 4, withdraws decision 6's pin and decision 25's
    edition pick, and GLOSSARY's **Standard** is rewritten and **Edition** deleted. Facts. The library's `Standard`
    lists editions (`utilities.js:78-85`); each model info lists the editions its function accepts, the function's
    default first (decision 25), and the three registered models with a standard each declare that first entry
    (`src/models/pmvPpdAshrae.ts:38`, `adaptiveAshrae.ts:22`, `pmvPpdIso.ts:25`). The year shows only in the result
    table's caption (`ui/outputs/ResultTable.svelte:106`) and the Input summary (`core/inputSummary.ts:50`); the
    sidebar item, the route segment and the Explore select's group heading name the family (`core/standard.ts:24`).
    Rules. (1) A **standard** is one member of the library's `Standard`, `iso_7730_2025`: the unit of a sidebar item, a
    Standard page, a route segment and a model select's group. Two standards are compared by `===`; `isSameStandard`
    goes, and with it the family. (2) Its name and route segment are generated from the key by one rule, nothing
    written per standard (decision 6 stands): `ASHRAE 55:2023`, `ISO 7730:2025`, with a colon for every body;
    `ashrae-55-2023`, `iso-7730-2025`. The sidebar item, the Explore select's group heading and the Input summary read
    the same name. (3) A model's standard is `info.standards[0]`, the library's default edition; the declaration
    writes none, and `run` passes no `standard`, leaving the library's default. A model whose info lists none has no
    standard. PMV (ISO 7730)'s category bins are read from its info's `category` classifier. (4) The result table's
    caption goes; an Image's Input summary keeps `model · ASHRAE 55:2023`, since a file stands alone (decision 64).
    (5) An address naming a standard no registered model declares is an address naming no model: the default model,
    the address corrected (`routes/navigation.ts:89`). (6) Decision 74 rule 3's registry-wide test reads per standard:
    the models of one standard are contiguous. Rejected: a page per family named with its models' year, which needs a
    test forbidding two editions of one family and keeps the family code; the body's own separator
    (`ASHRAE 55-2023`), a per-body rule for a citation form no number depends on; keeping the declaration's edition
    pick, a second copy of what the info lists first; on an address naming a withdrawn edition, opening the same
    family's current one with a notice, which restores the family for a case no release has yet. Consequence: a model
    can only stand under its function's default edition; a page for another edition needs a library function whose
    default it is, or the pick restored by a new decision.
    **Noted 2026-10-29 (close-out; `.scratch/edition/` ticket 04).** Built in `04e063b` (rule 4, the caption gone;
    ticket 01), `0db1df3` (rule 3, a model's standard read from its info; 02) and `873b175` (rules 1, 2, 5 and 6, the
    name and the segment with the year; 03). `npm test` passes at 1184 tests and `npm run test:browser` at 125. Walked
    in Chromium at 1440 × 900 on `873b175`; the screenshots, the script and its output are in
    `.scratch/edition/04-walk/`. The sidebar reads "ASHRAE 55:2023" then "ISO 7730:2025"; a click on "ISO 7730:2025"
    leaves `/standard/iso-7730-2025/pmv-ppd-iso` in the address bar (a headless browser draws no address bar, so the
    address is in `walk.txt`); the Explore select's headings read "ASHRAE 55:2023", "ISO 7730:2025" and "Other";
    `/standard/ashrae-55/pmv-ppd-ashrae` lands on `/standard/ashrae-55-2023/pmv-ppd-ashrae`. PMV (ASHRAE 55)'s Results
    card names no year, nothing follows the table, and the table ends 12 px above the card's bottom, the card's own
    padding, Compare off and on. Read against the code at `873b175`, the rules and the revision notes say less or other
    than it in these places. Rule 1: the comparisons by `===` are three, `isCurrentLink`, `modelChoicesOn` and
    `modelGroupsOf` (`routes/routeModels.ts:43`, `:74`, `:91`), and the sidebar and both selects read the last's
    grouping, as decision 74's note says; "a model select's group" holds on Explore, while the Standard page's select is
    one group and draws no heading (`ui/inputs/ModelSelect.svelte:48`). Rule 2: the one rule is `parseStandardKey`
    (`core/standard.ts:18`), which reads a key as `<body>_<number>_<year>` and throws on another shape; the name's form
    is `copy.standardName` (`text/copy.ts:174`), the caption's copy renamed, and the segment joins the key's three parts
    with hyphens, which for every key the library names is the key with its underscores as hyphens. The entry is `id`,
    `name` and `routeSegment` (`core/standard.ts:9-14`), so decision 6's note of 2026-10-12, which names `year` and
    `displayName`, is marked. The name's three readers are `routes/PageNavigation.svelte:31`,
    `ui/inputs/ModelSelect.svelte:48` and `core/inputSummary.ts:51`. Rule 3: "`run` passes no `standard`" holds for both
    PMV runs, but the model's standard still reaches the library in one call, `t_o` (`core/slot.ts:243`, decision 39),
    cast to `t_o`'s narrower union, which names no ISO 7933 edition; for every registered model that is the edition
    `run` now leaves to the default (inference: both are `info.standards[0]`). Every reader goes through `standardOf`
    (`core/modelDeclaration.ts:434`): the routes, `pagesOf` (`core/page.ts:41`), the clothing correction's lookup
    (`core/modelDeclaration.ts:425`), `t_o` and the Input summary. PMV (ISO 7730)'s zones are
    `categoryZones(PMV_PPD_ISO_INFO.outputs.category.classifier)` (`models/pmvPpdIso.ts:80`); `categoryZones` takes
    `ClassifierBins | undefined` and throws on none (`core/comfortZones.ts:18`), since the library types every
    classifier as optional (`node_modules/jsthermalcomfort/lib/esm/types/models/modelDocs.d.ts:75`) and a declaration
    writes no cast. The registry-wide test that a model's standard is its info's first
    (`core/modelDeclaration.test.ts:49`) restates `standardOf`'s one line; what keeps a second copy out is the
    declaration type, which has no field to write one in (`CommonDeclaration`, `core/modelDeclaration.ts:232`). Rule 4
    is tested in the browser, Compare off and on (`tests/browser/layout.behaviour.ts:939`). Rule 5 holds at the line it
    names and is tested twice (`routes/routeModels.test.ts:113`, `tests/browser/layout.behaviour.ts:432`); an old-form
    address carrying a share text takes the same branch, the default model with the link handed on
    (`routes/navigation.ts:87-97`), untested (ticket 03's Comments). Rule 6: the two registry-order tests read per
    standard (`routes/routeModels.test.ts:322`, `:327`); the contiguity test's breaking fixture is now PMV (ASHRAE 55),
    PMV (ISO 7730), Adaptive (ASHRAE 55), since two ISO 7730 years apart are two standards and break nothing, and a
    fixture with both years side by side holds (`:330`). The revision notes of 2026-10-28 on decisions 6, 25 and 74 hold
    as built; decision 74's note of 2026-10-12, "a sidebar item and a group heading name the family through the entry of
    the edition the group's first model declares", is what rule 2 replaces. Decision 67's rule 4 named the standard's
    caption under the table and is noted. ADR-0001's sentences naming `model.standard`, the family's segments or
    `isSameStandard` are marked (§3, §4.2, §4.3, §4.4, §4.5 twice and §5). GLOSSARY.md's **Standard** holds against the
    code; its **Declaration** no longer lists a standard. `docs/design.md`'s sketch names the standards with their years
    and loses the caption's row, and the rewrite plan's Phase 3.6 item 3 is corrected.

87. **The shell after the review: the sidebar collapses by the user's hand alone, a desktop keeps two columns and
    scrolls sideways before it shrinks the plot, the chart type is a select, and the sidebar's groups are headings.**
    Taken 2026-10-29 with the user in the shell grilling (frontend review N1, N3, N4, N7 and I5; Linear USYD-116,
    USYD-118, USYD-119 and USYD-125, N7 the user's), with the layout points left open by the input gate (its spec's
    story 18, the one screen), the result table (the value columns' move, the heading row's right side) and the
    shell's second grilling (the dialog's and the checkbox's radii, the plot's drop at 768 px, the notice off the
    midline); ahead of the code. Revises decisions 49, 67 (rule 10), 72 (rule 1), 73 (rules 2, 5, 6, 8 and 10, and
    its rejection of a collapsible sidebar), 76 (rule 1), 84 (rule 12) and 85 (its amendment of 2026-10-28); GLOSSARY.md
    is unchanged, every term here being the interface's. Facts, measured in Playwright's Chromium on the dev server at
    `1de7bfc`, whose scrollbar's gutter is 15 px. The sidebar primitive's desktop `offcanvas` is a `fixed inset-y-0
    h-svh` column at the window's start (`src/ui/primitives/sidebar/sidebar.svelte`), and its provider's `setOpen`
    writes the `sidebar_state` cookie whatever `open` is (`sidebar-provider.svelte:28-33`), which `Sidebar.Trigger`
    calls and which names itself "Toggle Sidebar" (`sidebar-trigger.svelte`); each page renders its own `PageFrame`
    (`src/routes/StandardPage.svelte:57`, `src/routes/ExplorePage.svelte:42`), so a page switch mounts it again. With
    the sidebar's column hidden, the page at 1280 and 1366 px turns from one column to two and from 1596 to 946 px
    tall; at 1440 px the result and chart cards widen from 717 to 941 px; at 2560 px the main area widens from 1216 to
    1440 px in the same frame. A sidebar group's label is 12 px at weight 500 in 70 % of `sidebar-foreground`, under
    it the pressure's label 14 px at 500 in ink and Units' 14 px at 400. At 375 px of window, 360 inside the gutter,
    Documentation ends at 504 px, the footer's UC Berkeley mark at 480 and the input card at 472; the mark and the title
    alone need 406 px; the title is 225 px wide in one line, "CBE Thermal Comfort" 185, "CBE Thermal" 110 and
    "Comfort Tool" 111. At 1440 × 900 with Compare on, one toast spans y 24 to 97 px and x 1045 to 1401, over the
    header's Documentation and the right end of the Results card's heading row; three stand stacked to y 121, the
    table's head beginning at 120; hovered, the stack spans y 24 to 271, over the rows' right ends. The result table's
    Input column is 16 px without the violation icon and 30 px with it, so the four value columns move by 14, 11, 7
    and 3 px. At 1440 × 780 PMV (ASHRAE 55)'s input card ends at 856 px and PMV (ISO 7730)'s at 817; the Input
    calculators button is 74 px tall on the first, its names on two lines, and 57 px on the second. The cards,
    popovers, menus and selects are rounded at 6 px; the dialog's content at 10 px (`rounded-xl`), the checkbox at 4 px
    (`rounded-[4px]`) and Sonner's toast at 8 px. At 768 px a switch to Dynamic moves the plot down 40 px (y 1130 to
    1170), at 1024 px not; Dynamic's view row is 600 px wide on one line, the toggle group 173 px and the axis selects
    200 and 102. The header has held no notice since decision 84 rule 7 (`src/ui/layout/SiteHeader.svelte`). In kPa
    the formatter writes the default 101 325 Pa as 101.33 (decision 49); a typed value is not rounded
    (`src/ui/inputs/NumberInput.svelte:94-95`), so 101.325 typed stores 101 325 Pa and 101.33 typed back stores 101
    330. WCAG 2.2 SC 1.4.10, Reflow (https://www.w3.org/WAI/WCAG22/Understanding/reflow.html): "Content can be
    presented without loss of information or functionality, and without requiring scrolling in two dimensions for:
    Vertical scrolling content at a width equivalent to 320 CSS pixels … Except for parts of the content which require
    two-dimensional layout for usage or meaning." Rules. (1) **The sidebar collapses by the user's hand alone.** A
    toggle stands first in the header at every width: the generated `Button`, ghost at `icon-sm`, with the `PanelLeft`
    icon `Sidebar.Trigger` draws, named "Sidebar" and carrying `aria-expanded`. On a desktop it shows or removes the
    fixed column, the root still `collapsible="none"`; its state lives in `PageFrame`'s module script, so a page
    switch keeps it and a load opens the sidebar; no motion, no cookie, and Cmd/Ctrl+B stays stopped. Nothing else
    collapses it, at any desktop width. Collapsed, the main area takes the sidebar's room inside the unchanged frame.
    Below `md` the toggle opens the primitive's sheet, as the trigger does today. The toggle, not the mark, now stands
    on the 12 px line the sidebar's fills and the footer's text share (decision 73, rule 6). (2) **A phone is the
    primitive's own check**, a window under 768 px, which a desktop window that narrow, or zoomed past it, is too, so SC 1.4.10's 320
    CSS px is laid out as a phone's. There the sidebar is the sheet, the three cards stand in one column, chosen by
    `sidebar.isMobile`, Documentation is the Tools group's last item in the sheet and leaves the header, and the title
    wraps to two lines inside the 3.5rem band. The input card still overflows a phone; that is the phone pass's. (3)
    **A desktop keeps two columns.** The input card stays `28.75rem`, decision 84 rule 12's width; the result and
    chart cards are one column of one width, `minmax(33.5rem, 1fr)`, where `33.5rem` is the plot at its cap, four
    thirds of `24rem`, with the chart card's padding, so a desktop never shrinks the plot; a narrower window scrolls
    the page sideways, from about 1271 px with the sidebar and 1047 px without (computed from the widths above). The
    container query at `74.5rem` and the one-column desktop layout go. (4) **The chart type is a select**: the
    `ChoiceSelect` (decision 76, rule 4), first in the view row, at the small size the axis selects have, through a
    new `size` property, named by a label hidden but for a screen reader, "Chart type", so decision 73 rule 8's
    "named, not labelled" stands; the toggle group goes. (5) **The sidebar's group labels are headings**:
    `<Sidebar.GroupLabel><h2>`, as `<Card.Title><h2>` is, so the stylesheet's `h2` rule gives them 14 px at 600, in
    ink; Units' label takes the field label's 500. (6) **The atmospheric pressure is shown in kPa** in SI, in steps of
    0.1 kPa, its range "30 – 110 kPa", the default reading 101.33; the session and the link keep pascals, and IP
    keeps inHg. (7) **An entry group's menu button reads "Change"**, named "Change" and the group's name in lower
    case, "Change air speed", so the visible word is in the name (WCAG 2.5.3); its menu is unchanged. (8) The
    footer's row wraps, its marks under its text where the window is too narrow for both. (9) The result table's Input
    cell keeps the violation icon's room on every row, the icon hidden (`visibility: hidden`) where the row broke no
    limit, so no value column moves when one does. (10) The one radius is the dialog's and the toast's too; the
    checkbox keeps 4 px, the named exception, since a 16 px square at 6 px reads as a radio button. (11) **Accepted and
    recorded**: a toast covers the header's Documentation and the right end of the Results card's heading row while it
    stands, and the table's right side while the stack is hovered, so the input gate's story 18 reads so; the Results
    heading row's right side stays empty; the PMV pages' input cards end below 780 px, `docs/design.md`'s one screen
    holding for the result and chart cards; Dynamic's view row wraps where the column is narrower than it, about 551 px
    with the select (estimated from the widths above, the select's from the measured text and an axis select's
    trigger), windows of about 1271 to 1310 px with the sidebar, and a switch of type there moves the plot down one
    row, the named exception it was; the notice off the header's midline is gone with the notice. Decision 67 rule
    10's "at one viewport no control changes a region's width" names one exception, the sidebar's toggle. Rejected:
    the primitive's `offcanvas` and its trigger, a column pinned to the window's start, a sticky header, a cookie and
    motion; an icon rail; the collapse kept in the tab's session or a cookie; a phone told by its pointer, which lays a
    zoomed desktop out two columns wide at 320 CSS px (inference against SC 1.4.10); one column on a narrow desktop;
    a minimum of about `36rem`, which holds the view row on one line only for the axes' default labels; the chart type
    as a dropdown menu, whose trigger shows its own words, not the type chosen (inference), or in the heading row,
    which leaves Psychrometric's view row empty or moves the plot on every switch; a raw select like the axis
    selects', a look-alike (decision 76, rule 4); a visible "Chart type" label, 69 px that widen the row to about 628
    px, which then wraps at 1366 px; the title hidden on a phone, the user wanting it read; Settings in a card of its
    own in the sidebar; the Input calculators button in the Inputs heading row, withdrawn 2026-10-15 (decision 73's
    note of that date); toasts at the bottom right; decimals per unit, to show 101.325. Consequences: a desktop window
    narrower than about 1271 px with the sidebar scrolls sideways; collapsing is the way to two columns' room there;
    and the axis selects joining `ChoiceSelect`, tidy-later T30, would give the whole view row one select.
    **Noted 2026-10-29 (close-out; `.scratch/shell-review/` ticket 09).** Built in `a98a8e0` (rule 6, the pressure in
    kPa; ticket 01), `b2d1e99` (rule 7, "Change"; 02), `729ae37` (rules 5 and 10, the headings and the one radius; 03),
    `852c47d` (rule 4, the chart type select; 04), `bee6d5b` (rule 9, the Input cell's room; 05), `cb3d551` (rule 1, the
    toggle; 06), `e0b3d01` (rules 2 and 3, one column on a phone and two on a desktop; 07) and `ce0272e` (rules 2 and 8,
    the header and the footer on a phone; 08). `npm test` passes at 1184 tests and `npm run test:browser` at 149. Walked
    in Chromium on `ce0272e`, PMV (ASHRAE 55) on Standard, at 2560, 1920, 1440, 1366, 1280, 1024 and 768 px with the
    sidebar open and collapsed, at 1440 px with Compare on, and at 767 and 375 px with the sheet closed and open; the
    screenshots, the scripts and their output are in `.scratch/shell-review/09-walk/`, the console holding Vite's debug
    lines alone. The two estimates, measured. Dynamic's view row at the default axes is 524.7 px on one line (the select
    97.5, the X axis's label and select 250.8, the Y axis's 152.5, two 12 px gaps), not about 551. The page scrolls
    sideways below 1259 px of window with the sidebar (its 224 px, the input card's 460, the result and chart column's
    536, two 12 px gutters and the 15 px scrollbar gutter) and below 1047 px collapsed, not about 1271 and 1047; at 1024
    px the page, the header and the footer are 1244 px wide with the sidebar and 1032 collapsed. The chart card's
    content at the column's floor, 512 px, is narrower than that row, so rule 11's band is wider than it says: scanned
    px by px from 768 to 1600, the row wraps at every desktop window of 1271 px or narrower with the sidebar and 1059 px
    or narrower collapsed, the chart card 548 px wide at the widest of them (the row and the card's padding, 548.7, is
    the inference), and from 1272 and 1060 px it does not (`09-walk/measure.txt`); where it wraps a switch from
    Psychrometric to Dynamic moves the plot down 40 px, y 330 to 370, measured at 768 and 1024 px in either state and
    inferred between. Psychrometric's row, its select alone, never wraps. Read against the code at `ce0272e`, the rules,
    the Facts and the revision notes say less or other than it in these places. Facts: at 1440 px the result and chart
    cards widen from 717 to 929 px when the sidebar is collapsed, not 941, since the inset then takes the page gutter on
    its left. Rule 1: the toggle is `ui/layout/SiteHeader.svelte:60-69`; on a desktop it flips `sidebarOpen`, bound from
    `PageFrame`'s module script (`ui/layout/PageFrame.svelte:23-28`), and below `md` it calls the provider's
    `setOpenMobile` (`SiteHeader.svelte:49-55`), never `setOpen`, which writes the cookie. `AppSidebar` renders its root
    only while `open || sidebar.isMobile` (`ui/layout/AppSidebar.svelte:46`), so the inset is the row's first child and
    takes the gutter by `first:pl-(--space-page)` (`PageFrame.svelte:116`). The module state also outlives the rebuild
    by Reset or a link's yes, which the rule does not name; Reset stands in the sidebar, so a collapsed desktop has no
    Reset until the sidebar is reopened, and story 16 of the spec is reached only through a resize (ticket 06's
    Comments). The Cmd/Ctrl+B stop (`PageFrame.svelte:70-75`) is tested by its cookie alone
    (`tests/browser/layout.behaviour.ts:669`): the column reads the frame's state, not the provider's `open`, so an
    unstopped key would leave it standing; below `md` the stop also keeps the key from opening the sheet. The toggle
    stands on the 12 px line at 1440 px (x 12), with the sidebar's fills and the footer's text; `AppSidebar.svelte`'s
    head, which still put the mark there, is corrected. Rule 2: "chosen by `sidebar.isMobile`" holds of the sidebar, the
    header and the navigation, which read the provider's state; the frame renders the provider and builds its own
    `IsMobile` (`PageFrame.svelte:64`), a second instance of the primitive's class with the same `max-width: 767px`
    query. Where Documentation stands is decided twice by that one check (`routes/PageNavigation.svelte:39`,
    `SiteHeader.svelte:76`); the navigation's item is an `InAppItem` or a `PlainItem`
    (`ui/layout/NavGroup.svelte:24-36`). The title is two lines, 54 px, at 375 px and one at 767; at 375 px the page's
    scroll width is 472 px, the input card's. Rule 3: `33.5rem` is written nowhere: the column is
    `minmax(var(--result-column-min), 1fr)` (`PageFrame.svelte:120`), `--result-column-min` is `calc(var(--plot-width) +
    2 * var(--space-page))` (`:93`), and `--plot-width`, `calc(var(--chart-cap) * 4 / 3)`, is a new `:root` token that
    `.chart-plot` reads too (`src/app.css:29`, `:180`). The bands span the scrolled width by `min-w-min` on the
    provider, on a desktop only (`PageFrame.svelte:92`). Rule 4: the trigger is a `button` with
    `aria-haspopup="listbox"`, as the Model select's is (bits-ui 2.19.0, `select.svelte.js:771-776`; ticket 04's
    Comments), where the spec's testing decision 2 said a combobox; the label is a `Label` hidden by `.chart-type-label`
    (`app.css:173`). Rule 5: "so the stylesheet's `h2` rule gives them 14 px at 600, in ink" says more than the code:
    the rule sets the size and weight alone (`app.css:120-123`), and the ink is the use site's `text-foreground`
    (`NavGroup.svelte:53`, `AppSidebar.svelte:56`). Units' 500 is `.units-label` (`app.css:298`), since `ui/inputs/`
    carries no utility. The heading is bigger than the 12 px label it replaces, not than the 14 px items under it
    (ticket 03's Comments). Rule 6: both pressure kinds share one kPa and inHg pair (`core/units.ts:44`, `:124-125`).
    Under decision 56 the gate now judges the pressure at 0.01 kPa, 10 Pa, not 0.01 Pa, so a link carrying 29 996 or 110
    004 Pa opens in range (ticket 01's Comments), which no sentence names. Leaving the box with nothing typed commits
    its shown text (`ui/inputs/NumberInput.svelte:93`, `draftOf`), so a tab through it turns the default 101 325 Pa into
    101 330: a behaviour of every box, before this decision, that kPa brings to the default; open for the user. Rule 7
    holds: the name is the `aria-label` from `copy.entryGroupButtonName` (`text/copy.ts:66-67`,
    `ui/inputs/EntryGroupMenuButton.svelte:65`). Rule 8: the row wraps below about 507 px of window; between about 510
    and 640 px the text, which narrows first, stands beside the marks over six to eight lines, which no rule decides;
    open for the user (ticket 08's Comments). Rule 9: every row's Input cell holds the icon's room, so with Compare off
    the column is 30 px, not 16, each value column a few px narrower, and Adaptive's table, which already scrolls, wider
    by as much; with Compare on every swatch and slot name stands one icon and its gap to the right (inference from the
    code, the Compare-on width unmeasured; ticket 05's Comments). Rule 10: the dialog joins the one-radius rule by
    `[data-slot="dialog-content"]` (`app.css:335`) and the toaster sets `--border-radius` to the token
    (`ui/layout/Toaster.svelte:27`). Rule 11: at 1440 × 900 with Compare on and three slots, one toast spans y 24 to 97
    and x 1045 to 1401, three reach y 121 and the hovered stack 271, as in the Facts (`09-walk/toasts.txt`); at 1440 ×
    780 PMV (ASHRAE 55)'s input card ends at 856 px and PMV (ISO 7730)'s at 817, and the lowest chart card is
    Adaptive's, at 745 (`09-walk/one-screen.txt`). Not in the decision: at 1300 px and narrower with the sidebar and at
    1024 px collapsed (measured at 1280, 1300 and 1024), PMV's "Thermal sensation" heading wraps to two lines
    (`09-walk/1024-sidebar-open.png`) and the Results card is 20 px taller, 158 against 138 px, which moves the plot
    down by the window's width, not by a control; and below 1431 px of window with the sidebar and 1219 collapsed the
    legend stands under the plot (`09-walk/legend.txt`). Consequences: a desktop window narrower than 1259 px with the
    sidebar scrolls sideways, not about 1271. The revision notes of this date on decisions 49, 67, 72, 73, 76, 84 and 85
    hold as built, decision 67's second exception covering the band measured above; decision 76's note's "Units alone"
    is of rule 1's list, which never named the Export image dialog's toggle group
    (`ui/inputs/ExportImageDialog.svelte:129`). ADR-0001's sentences on the three columns, their breakpoints and the
    chart picker's button are noted (§1's Visuals row, §4.4's note of 2026-10-06, §5's notes of 2026-10-08, with a note
    of this date, and §7's of 2026-10-09). `docs/design.md` follows the code: the sketch's view row is Psychrometric's,
    the one screen and the narrower windows read the values above, and the page's layout is said to write no `@media` of
    its own, the dialog footer's being the stylesheet's one.

    **Revised 2026-11-02 by decision 89 (rule 6).** Rule 4's chart type select stands in the heading row, after
    Chart, and the view row holds the axis selects alone, drawn only where the chart has them; the rejection of the
    heading row is withdrawn, and a switch between a chart with axes and one without moves the plot by that row.
    **Amended 2026-12-08 by decision 99 (rule 2), ahead of the code.** Rule 2's header below `md` holds the
    sidebar's toggle and the title alone, no mark.
88. **The text is deflated, and a text is taken only where it reads back as written.** Taken 2026-10-29 with the
    user in the link grilling (frontend review O7, Linear USYD-108; open-points B1 and B19, tidy-later T1, T4 and
    T16), ahead of the code; revises decision 63 rules 1, 6 and 9, withdraws its amendment of 2026-10-06, revises
    decision 84 rule 4 for a link, and withdraws ADR-0001 §4.8's `v1z.`. Facts. A share link is the origin, the path
    and `?share=` (79 characters on `comfort-tool-demo.web.app`'s PMV (ASHRAE 55) page) followed by the text, which is
    `v1.` and the URL-safe Base64 of the JSON (`core/shareLink.ts:57-58`, `:181-184`). Measured on `5ce3c99` with the
    texts `narrowedToPage` and `toText` write, deflated by `node:zlib` at level 9 (fflate 0.8.3 at its default gives
    355 against 353 for the first): one slot at the defaults on Standard, 601 characters, 353 deflated; three slots
    holding values entered in IP units, 1101 and 387; seven Bands on Explore, 882 and 513. On top of deflate, short
    member names and ids gave 195, 226 and 341; values rounded to six significant digits, 377 to 382 against 381 to
    387; members equal to the starting session's left out, 86, 183 and 66; a shape that holds one page alone (no
    `enabled`, `options` and `charts` not grouped by model), 310, 351 and 467. `fflate`'s `deflateSync` writes raw
    DEFLATE (RFC 1951): its output inflates by Node's `inflateRawSync` and by `DecompressionStream("deflate-raw")`, and
    Node's `deflateRawSync` by fflate's `inflateSync` (run in Node 24.21.0). Bundled alone, the two functions are 8.5
    kB minified, 4.3 kB gzipped (esbuild). `CompressionStream` and `DecompressionStream` with `deflate-raw` are in
    Chrome 103, Firefox 113 and Safari 16.4 (MDN browser-compat-data), inside the app's floor (`vite.config.js:31`),
    and are asynchronous only; WebKit rejects `writeText` "outside the scope of a user gesture"
    (webkit.org/blog/10855), and `ClipboardItem`, which takes a promise, is in Firefox 127, past the floor's 115 (MDN
    browser-compat-data). lz-string 1.5.0 is installed only under `@testing-library/dom` and `runed` (`npm ls`),
    deflates the three texts above to 429, 559 and 633, and writes `+` (`keyStrUriSafe`), which `URLSearchParams`
    reads as a space (`routes/navigation.ts:90`). The decoder answers whether writing the session out again gives the
    text's JSON (`core/shareLink.ts:123`), and a link for which it does not opens with the `linkFilled` notice
    (`state/firstLoad.ts:68`, `text/copy.ts:158`); every round trip the codec's tests make answers yes, for every
    registered model's starting session and for edited ones (`core/shareLink.test.ts:101`, `:108`, `:123`, `:135`).
    What it fills is not always what the sender saw: a slot in the relative air speed's or the dynamic clothing's mode
    that lacks it is seeded with the declared default of the air speed or the clothing insulation as written,
    unconverted (`core/slot.ts:681-686`), so a text at met 2 without `vr` or `clo_dynamic` opens with `vr` 0.1 and
    `clo_dynamic` 0.5, where the conversion gives 0.4 and 0.4 (B1, run); a missing humidity value in its mode is
    refused (`core/shareLink.ts:306-308`). A chart entry without `axes`, for a model that declares a dynamic chart, is
    refused (`:329`), while a session without its model's chart entry starts on `startingChartSettings` (`:239-240`)
    (B19). The Band list's default is written twice, in `startingChartSettings` (`core/writtenSession.ts:77`) and in
    `ChartState`'s constructor (`state/session.svelte.ts:178`), since a chart entry without `bands` reads as `null`
    (T1). An arrival by link cuts a value past its bound and raises one toast (decision 84 rule 4,
    `state/firstLoad.ts:49`). The kept text is the whole session (`App.svelte:40-44`), so a reload restores what the
    tab held on every model, and only Reset or a link's yes replaces it (decision 63 rule 8). The principles, the
    user's: the URL as short as it can be, and of the finished solutions the least complex, judged by what the app
    holds once built, not by the size of the change; a text is encoded, people do not edit it, so a text that does not
    read as written is a paste gone wrong, and saying so is better than opening values the sender never saw; a change
    of a declared default after deployment must not change what an earlier link opens.
    Rules. (1) **The text is `v1.` followed by the URL-safe Base64, unpadded, of the raw DEFLATE of the JSON in
    UTF-8**, written by `fflate`'s `deflateSync` and read by its `inflateSync`, both synchronous, so the codec's
    signatures and every caller stay as they are. Decision 63 rule 1's JSON is unchanged, every member written: a
    share link is the session narrowed to its page (rule 5) in the session's shape, and no member is shortened or
    left out for length. (2) **The kept text is the same text**, the whole session, in `sessionStorage` as before: a
    reload changes nothing, and only Reset or a link's yes replaces the session. (3) **One prefix.** `v1.` stays;
    `v1z.` is withdrawn, and a Time-series text is deflated as every text is. A text an earlier build wrote fails to
    inflate and is refused: a link shows the refusal's notice, a kept text gives the defaults with none. Rule 9 stands:
    the format is frozen when the app is deployed; a later change of a model's inputs is a new prefix and a
    `migrate()`, not a decoder that fills. (4) **A text is taken only where it reads back as written.** The decoder
    reads the text strictly, and the text is taken only where the session it reads, written out again, is the text's
    JSON; anything else refuses it whole, as rule 6 refuses a text that does not parse. So a member, value, option,
    entry group or chart entry the text lacks refuses it, and so does a key the app does not read: nothing is filled
    and nothing dropped. Decision 63's amendment of 2026-10-06 is withdrawn: the decoder may complete the session as a
    switch seeds it, but a text that needed completing is refused, so nothing filled is opened; the completion is what
    makes a lacking text read back otherwise. Its answer's `exact`, the `linkFilled` notice and its copy go. B1 and B19
    are refusals. One member is optional by
    rule 5, not filled: a scanning model's chart entry without `bands`, which a Standard link writes none of; it is
    compared as written, and then the session starts the Band list on the classifier's, so that `ChartSettings.bands`
    is `null` for a model that scans nothing alone and the Band list's default is written in `startingChartSettings`
    alone (T1). (5) **A link holding a value its model does not accept is refused.** A link whose session holds an
    entry or a pressure past its bound, which no committed value is (decision 84), was written before a bound changed;
    it is refused as one that cannot be read, not cut. A kept text and an address typed in the tab still arrive and
    cut, as decision 84 rule 4 says. (6) **The walk is one.** The quantities a slot holds a model's inputs under, for
    given entry modes, are read by one function in `core/slot.ts`, which the codec's narrowing and decoding and
    `seedDeclaredDefaults` call (T4); the seeding stays the model switch's and the starting slot's. (7) **T16 is not
    done.** The codec's two casts (`core/shareLink.ts:54`, `:387`) narrow a type the checks above them have settled,
    and removing them takes a typed field list or a type guard, more code than they are; the registry passed through
    it is decision 63 rule 10's. Rejected: deflate by `CompressionStream`, no dependency but an asynchronous codec,
    which leaves the first load a phase with a text and no session, a Share click that cannot deflate inside its
    gesture and so a link deflated ahead at every change, and kept-text writes whose order has to be kept; lz-string,
    a poorer ratio and an alphabet the query string misreads; short member names and ids (about 160 characters fewer at
    three slots), a second spelling of every member and id kept beside the first for as long as texts are read; values
    rounded, against decision 56's full-precision state, for 1 to 2 % after deflate; members at their defaults left
    out (two to eight times shorter), which makes a link open what the deployment's defaults are, a model's declared
    values, chart order and axes, the pressure and the library's classifiers among them, so that a changed default
    changes every earlier link without a word; filling what a text lacks, decision 63's amendment, since a filled
    value may differ from what the sender saw (B1), and a link that needs it is a paste gone wrong; dropping what the
    app does not read, for the same reason; a shape that holds one page alone (about 40 characters fewer), which needs
    either a second format for the kept text, decision 63's rejected one, or a kept text narrowed as the link is, so
    that a reload forgets the Band list of the same model's Explore page once the Standard page is open, the slots
    Compare hides, the chart settings and Band lists of the other models and the values only another model takes;
    `localStorage`, decision 63's reason; positional or binary packing, which ties a text to the order of a
    declaration's inputs and reads a reordered one as other values without a refusal; a stored short link, which
    needs a server the app does not have; the text in the fragment, six characters; only the link deflated, a second
    format for the tab; `v2.`, which says an earlier format reached someone; cutting a link's value to a changed
    bound, which opens a value the sender never saw.
    **Noted 2026-10-29 (close-out; `.scratch/link/` ticket 05).** Built in `08b6a93` (rule 6, the one walk; ticket 01),
    `fd078ae` (rules 1 to 3, the text deflated; 02), `e3c3585` (rule 4, a text taken only where it reads back as
    written, with T1 and the filled notice gone; 03) and `7ce0186` (rule 5, a link past a bound refused; 04). `npx
    vitest run src tests` passes at 1174 (the full `npm test` also runs two untracked scripts under
    `.scratch/chart-verification/`, which fail on a missing file) and `npm run test:browser` at 148. Walked in Chromium
    on the preview build of `7ce0186` at 1440 × 900 (`.scratch/link/05-walk/`, the script, its output and the
    screenshots): on PMV (ASHRAE 55)'s Standard page with Compare on and three slots at dry-bulb 24.5, 26.3 and 22.1 °C,
    the text Share wrote is 378 characters, 457 with the deployed origin, the path and `?share=`; on Explore with band
    4's upper Edge moved from 0.5 to 0.7, 521 and 584. Each opened in a new tab with no dialog and no toast, the
    Standard one with every box as the sender's and the Explore one with band 4's Edge at 0.7, and Share there wrote the
    same link again. The Standard link cut short by 12 characters opened the page at its defaults, Compare off, with one
    toast, "The shared link could not be read, so nothing was opened from it.", and no dialog. Ticket 02 measured on the
    preview build of `fd078ae`: one slot at the defaults, 355 and 434 (the Facts' fflate figure, 355); three slots
    entered in IP, 403 and 482, against the Facts' 387 on values the Facts do not name; Explore at its seven Bands, 510
    and 573. Read against the code at `7ce0186` (the lines cited are this note's commit's, the codec's head two lines
    longer), the rules and the revision notes say less or other than it in these places. Rule 1: `fflate` is pinned
    exactly at 0.8.3 (`package.json:52`) and imported in the codec alone (`core/shareLink.ts:32`). Rule 3: an earlier
    build's text does fail to inflate: fflate's `inflateSync` throws "invalid distance" on the Base64 of a JSON (run),
    which the codec refuses (`core/shareLink.ts:224-231`). Rule 4: "the decoder reads the text strictly" holds of the
    members rule 1 requires and their types; it drops a key the app does not read, starts an entry group the text lacks
    on its default mode and seeds what a slot lacks (`entryModesFrom`, `core/shareLink.ts:269`; `slotFrom`, `:292`), and
    the comparison alone refuses (`:128-130`), as the rule's next sentences have it. The decoder keeps its name,
    `toDecodedSession`, and answers `WrittenSession | undefined` (`:123`). "The Band list's default is written in
    `startingChartSettings` alone" holds of a session's start (`core/writtenSession.ts:76`), but Reset bands builds the
    classifier's list again (`state/bandListDraft.svelte.ts:109`); left as it is (ticket 03's Comments).
    "`ChartSettings.bands` is `null` for a model that scans nothing alone" holds of a session, not of what
    `narrowedToPage` writes on the Standard page, which is `null` for a scanning model and is only written out
    (`core/shareLink.ts:94`, `core/writtenSession.ts:21-23`). Rule 5: the judgement is the arrival's own cut, the link's
    session opened at the address and refused where `setAddress` cuts (`state/firstLoad.ts:65`, `:81-84`), before the
    tab's question, so a refused link never asks. That reaches past "a value its model does not accept": a link whose
    path was changed to another model opens converted where the switch cuts nothing and is refused where it would cut
    (ticket 04's Comments), so decision 63 rule 4's "a path that names another model than the text is therefore not a
    broken link" holds only where that switch cuts nothing. A refused link over a kept session the address cuts raises
    `linkRefused` and then `valuesCut` (`firstLoad.ts:67`, `:94`), which no test asserts. Rule 6: the walk is
    `inputsUnderEntryModes` (`core/slot.ts:668`), each declared input with the quantity it is held under, read by
    `seedDeclaredDefaults` (`:693`) and the codec's `heldQuantities` (`core/shareLink.ts:331-333`), which leaves
    humidity out. Rule 7: the two casts it names now stand at `core/shareLink.ts:62` and `:402`; a third, `recordOf`'s
    (`:406`), stood at `:391` when the rule was written and is not named. The revision notes of this date on decisions
    63 and 84 hold as built, decision 84's "a share link whose session holds a value past its bound" with rule 5's reach
    above. Not in the decision: a yes to a waiting link reruns the load at the session's address of the moment
    (`state/tab.svelte.ts:119-127`), so a back or forward while the question stands could refuse a link after the yes
    (inference, untested, older than this decision). The codec's head, which still said the gate marks a value past its
    bound, is corrected. ADR-0001's Links row and its decision-84 note are noted, and §4.8 gains a note; GLOSSARY.md's
    **Share link** holds as built, and **Applicability** names the refused link; `docs/design.md`'s notices and the
    README's link format follow the code.
    **Noted 2026-10-29 (code review).** Rule 4's "reads back as written" is judged on the session the text reads, not
    on its bytes: `inflateSync` stops at the stream's final block, so bytes after it, a second stream after the first,
    the unused low bits of the last Base64 character, whitespace in the JSON, a number written `101325.0` and a key
    written twice (`JSON.parse` keeps the last) open, each as exactly the session the sender wrote (probe run on
    `4e23650`); a cut-off text and another wrapping of the stream are refused. A check on the bytes would tie the format
    to `fflate`'s output and is not made. The close-out's "Reset bands builds the classifier's list again; left as it
    is" is fixed in `a0f7cd1`: Reset returns to the list `startingChartSettings` builds, which `ChartState` keeps.
    **Amended 2026-12-18 by decision 102 (rule 7).** Two more members are optional, `slotColors` and a chart entry's
    `shownRanges`, written only where set.

89. **Round 2 of the frontend review: links leave in a new tab, the legend stands above a plot that fills the
    card, the chart type joins the heading row, and compared slots start apart.** Taken 2026-11-02 with the user in
    the grilling of round 2's items that wait on nothing (Linear USYD-140, 143, 144, 146, 147 and 150, sub-issues of
    USYD-108), ahead of the code; revises decision 5's note of 2026-10-22 for PMV (ISO 7730), decision 50's first
    enabling, decision 64 rules 2 and 5, decision 67 rule 7 and its note, decision 73 rule 8 and its revision of
    2026-10-12, and decision 87 rule 4. Facts. The Documentation link is `${REPOSITORY}/blob/main/docs/user-guide.md`
    (`text/copy.ts:32`), rendered in the header (`ui/layout/SiteHeader.svelte:77`) and, on a phone, in the sheet's
    Tools group (`routes/PageNavigation.svelte:39`); `main` has no `docs/user-guide.md`, which is on `rewrite/v1`
    alone, so the link answers 404, as decision 67's note says. No link of the app opens a new tab (no
    `target="_blank"` under `src/`); the footer's Licence, Code, citation and two marks leave the app
    (`ui/layout/PageFrame.svelte:181-194`). `docs/user-guide.md` is ten lines, Export image alone. The legend on the
    page is the app's own list beside the plot (`ui/charts/ChartLegend.svelte:14-22`, `app.css:163-197`; Plotly's
    is off, `ui/charts/plotlyFigure.ts:181-182`), and the Image's is Plotly's, under the plot
    (`ui/charts/plotlyImage.ts:116-126`). Measured at 1440 × 900 on PMV (ASHRAE 55)'s page: the chart area is 693 px
    wide with the sidebar open and 905 px with it collapsed, the plot 512 × 384, the legend 169 px in the room to its
    right; the page is 946 px tall. The plot's 4:3 (`--plot-width`, `app.css:29`) is the Image's plot area
    (`PLOT_ASPECT`, `plotlyImage.ts:51`, `3e1623e`), and no decision, spec or ticket gives that ratio a source. No
    publisher's artwork guide read and no standard sets a figure's aspect ratio: Elsevier sets widths of 90, 140 and
    190 mm, Springer widths and a maximum height of 234 mm, MDPI only that "the aspect ratio should be locked"; ISO
    80000-1 and ISO 128-1 do not cover data graphs (`.scratch/frontend-review/research-chart-aspect-ratio.md`). No
    tool read draws a 4:3 plot area: the deployed tool's psychrometric plot is 480 × 380 inside a 580 × 500 SVG
    (`psychchart.js:6-13`), the Clima tool and the old prototype fill the width at a fixed height, pythermalcomfort
    4.8.0's plots are 7 × 4 in and psychrochart 0.11.1's 16 × 9 in; the old prototype's double-column export is 4:3
    as a whole figure (`../comfort-tool-old/src/charts/chartTheme.ts:39-50`). The Image's margins take 16.9 mm of its
    width (`MARGIN`, `plotlyImage.ts`), so its plot is 73.1 mm wide in a single column and 173.1 mm in a double one.
    The chart type is a `ChoiceSelect` first in the view row, the axis selects after it (`ui/inputs/ChartControls.svelte:39-54`);
    the heading row holds Chart and, at the right, Explore's Bands and Export image (`ui/layout/PageFrame.svelte:145-156`).
    The humidity ratio is drawn on Plotly's default left side, `AxisSpec` naming no side (`core/charts/chartSpec.ts:34-38`);
    the deployed tool draws it with `orient("right")` (`psychchart.js:61`). A slot first enabled takes a copy of slot
    1 (`state/session.svelte.ts:376-383`), so the compared comfort zones start on top of each other; the deployed
    tool's Compare starts its three inputs from the defaults with slot 2 at met + 0.1 and slot 3 at `ta` and `tr` −
    2, met + 0.2 and clo + 0.1 (`../comfort_tool/static/js/compare/compare.js:691-750`). PMV (ISO 7730) draws `tdb`
    and `operative_tmp` 10–35 °C (`models/pmvPpdIso.ts:54`, `:56`), where its entry bound is 10–30
    (`../jsthermalcomfort/src/models/pmv_ppd_iso.ts:39-43`). The principles, the user's: no white space left beside
    the plot; a figure's ratio follows no norm, so it is chosen for what it holds; the page shows what the person
    works on and the file what a journal prints, each on its own terms.
    Rules. (1) **Documentation points at `blob/rewrite/v1/docs/user-guide.md`** until the rewrite reaches `main`; the
    rewrite plan's Phase 6 merge points it back at `main`. Filling the guide is its own item, not this decision's.
    (2) **Every link to another site opens a new tab** (`target="_blank"`): Documentation in the header and in the
    sheet, Licence, Code, the citation and the two marks; a link inside the app is unchanged. Each carries the text
    "(opens in a new tab)", hidden but for a screen reader, written once in `text/copy.ts` (WCAG technique G201); no
    icon. (3) **The legend stands above the plot** on the page and in the Image: from the top, the title, the
    legend, the chart, then the Image's Input summary and footer. On the page it is a row that wraps, on the plot's
    leading edge and no wider than the plot. (4) **The plot fills the chart card's width**, its height
    `min(width × 3/4, 24rem)`: at no fixed ratio on a desktop, where the plot is wider than 4:3, and at 4:3 where
    the column is narrower than `--plot-width`. (5) **The Image's plot area has a ratio per size**: 4:3 in a single
    column, 54.8 mm tall, and 16:9 in a double column, 97.4 mm tall; the size carries its ratio beside its width,
    and `PLOT_ASPECT` goes. The ratios are choices, not a norm's. (6) **The chart type is in the heading row**: Chart,
    then the chart type select, then, at the right, Explore's Bands and Export image. The view row holds the axis
    selects and is drawn only where the chart has them; a switch between a chart with axes and one without moves the
    plot by that row. Where the heading row does not fit it wraps; the phone layout waits for its own pass (decision
    87 rule 8). (7) **The psychrometric chart draws the humidity ratio on the right**, on the page and in the Image,
    through a side on the axis's spec, the plot's margins following; the other charts keep their y axis on the left.
    (8) **A model file may declare Slot offsets**, per slot and per quantity: when slot 2 or 3 is first enabled it
    takes slot 1's values with its offsets added to the quantities the slot holds in its entry modes, a quantity it
    does not hold skipped, and a value past its bound cut to it with no toast (decision 84 rule 2). Only the first
    enabling applies them, again after Reset; a link and a model switch carry each slot's own values and apply none.
    A model that declares none copies slot 1. PMV (ASHRAE 55) and PMV (ISO 7730) declare the deployed tool's: slot 2
    `met` + 0.1; slot 3 `tdb`, `tr` and `operative_tmp` − 2 °C, `met` + 0.2, `clo` and `clo_dynamic` + 0.1.
    (9) **PMV (ISO 7730) draws `tdb` and `operative_tmp` 10–30 °C**, its entry bound, declared as plain numbers as
    before; `tr` stays 10–40. Rejected: Documentation on `main` with its 404 until the merge, and a documentation
    route (decision 67 rule 7 stands); a new tab for Documentation alone; a visible external-link icon; the plot at
    512 × 384 with the room beside it empty; the plot growing at 4:3 with the card, 679 px tall with the sidebar
    collapsed; the Image at the page's ratio, which makes a file depend on the screen it was exported from; one
    ratio for both sizes, 4:3 leaving a double column 130 mm tall and 16:9 a single column 41 mm; a view row kept
    empty on a chart without axes; fixed starting values per slot, unrelated to what slot 1 holds; ISO 7730's
    temperatures kept at 35 °C.
    **Noted 2026-11-02 (close-out; `.scratch/frontend-review-round-2/` ticket 08).** Built in `911a4dc` (rules 1 and 2;
    ticket 01), `5700fcf` (rule 9; ticket 02), `3d1d0dd` (rule 8; ticket 03), `09f314f` and `db548ce` (rule 6, the
    heading row's gap the page's 12 px; ticket 04), `2fbab59` (rules 3 and 4 on the page; ticket 05), `b60e0a4` (rule 7;
    ticket 06) and `c6000c1` (rules 3 and 5 in the Image; ticket 07). Walked on `db548ce` at 1440 × 900 and 375 px, on
    Standard and Explore, the Images downloaded through the dialog (`08-walk/walk.txt`). Rule 1 holds:
    `copy.documentationAddress` (`text/copy.ts:34`), and the plan's Phase 6 item 6 points it back. Rule 2 holds: a click
    on Documentation and on Licence opens a new tab at its address, the tool's tab staying where it was
    (`08-walk/walk.txt`, the outside addresses stubbed); the seven links are one component,
    `ui/layout/ExternalLink.svelte`, whose words are `copy.opensInNewTab` (`text/copy.ts:36`), hidden by
    `.opens-in-new-tab` (`app.css:251`), 1 × 1 px; a mark's name is its image's text alternative then the words; the
    sheet's item says it leaves the app by `PlainItem.leavesApp` (`ui/layout/NavGroup.svelte:35`). No `rel` is written:
    MDN's browser-compat-data, `html/elements/a.json`'s `implicit_noopener` ("`target="_blank"` implies `rel="noopener"`
    behavior", raw from `raw.githubusercontent.com/mdn/browser-compat-data/main`), gives Chrome 88, Firefox 79 and
    Safari 12.1, below the floor. The sheet's menu button truncates its last child span
    (`ui/primitives/sidebar/sidebar-menu-button.svelte:5`), which in Documentation's item is now the hidden words, so
    its visible label no longer truncates; "Documentation" fits, so nothing shows. Rule 3 holds: the legend is the first
    of `.chart-area`'s two children (`routes/StandardPage.svelte:163-165`, `routes/ExplorePage.svelte:122-124`), a
    wrapping row (`app.css:187`), as wide as the plot, 693 px with the sidebar open and 905 collapsed; in the Image,
    Plotly's legend box is transparent (`ui/charts/plotlyImage.ts:140`), which the rule does not say, since Plotly's
    paper fill hid the plot's top edge (ticket 07's Comments). Rule 4: `.chart-plot` writes no `min()`, but
    `aspect-ratio: 4 / 3` under `max-block-size: var(--chart-cap)` (`app.css:178`), which draws the same: 693 × 384 and
    905 × 384 at 1440 px, their plot areas 613 and 825 px wide, 312 × 234 at 375. `--plot-width` is no longer read by
    `.chart-plot`, only by `--result-column-min` (`ui/layout/PageFrame.svelte:97`). Rule 5 holds:
    `ImageSize.plotAspectRatio` (`core/image.ts:19`, `:23-24`); `PLOT_ASPECT` is gone (`git grep PLOT_ASPECT -- src`
    finds nothing, and at `bd54d38` finds `ui/charts/plotlyImage.ts:51`); the plot areas are 276 × 207 px, 54.8 mm, and
    654 × 368 px, 97.4 mm. Rule 6 holds on both pages; the select's trigger is a `button` with
    `aria-haspopup="listbox"`, as decision 87's close-out recorded, not a combobox. Dynamic's view row, without the
    chart type, is 411.3 px, one line at every desktop width from 768 to 1440 px, sidebar open or collapsed, so a switch
    between Psychrometric and Dynamic moves the plot 40 px at every width, the row's 28 and the page's 12
    (`08-walk/view-row.txt`); decision 87's close-out note's 524.7 px row, wrapping up to 1271 px, is history. At 375 px
    Explore's heading row wraps Bands and Export image onto a second line and Standard's fits one. Rule 7 holds
    (`core/charts/psychrometricChart.ts:182`, `ui/charts/plotlyFigure.ts:192`): the page's margins are 16 and 64 and the
    Image's 12 and 52, the humidity-ratio ticks right of the plot area on both pages and in both Images. The dry-bulb
    axis's ticks and title move 48 px left on the page with the plot area, as "the left keeps half of the first x tick"
    requires; spec story 37's "where they are" may mean no move, open for the user (ticket 06's Comments). Rule 8 holds
    as walked: on both PMV models Input 2 is at 1.2 met and Input 3 at 23 °C, 23 °C, 1.3 met and 0.6 clo from the
    defaults. It says other than the code in two places. "Cut to it with no toast (decision 84 rule 2)": the session
    lands the slot by the arrival's cut (`#replaceCut`, `state/session.svelte.ts:383`, decision 84 rules 4 and 5),
    which, unlike rule 2's, also cuts a value the offset did not touch: in a humidity entry mode other than relative
    humidity, `tdb` − 2 °C narrows the humidity's converted bound, and the spec review's probe on PMV (ASHRAE 55)
    at 25 °C saw slot 3's dew point cut from 25 to 22.9 °C (ticket 03's Comments); open for the user, as the spec's
    story 47 says the humidity starts as Input 1's. And "the quantities the slot holds in its entry modes" is read off
    the slot's values (`withSlotOffsets`, `core/slot.ts:526`), where the humidity is not held, so no offset can name it.
    A first enabling is a slot that has never held values, so a link carrying two slots leaves slot 3's offsets to its
    first enabling (inference from `:380-383`). Not in the rule: Input 1's and Input 2's markers stand on one point of
    the psychrometric chart, as `met` is on neither axis, Input 2's drawn over Input 1's
    (`08-walk/1440-standard-compare-three-slots.png`); the zones stand apart. Rule 9 holds (`models/pmvPpdIso.ts:53`,
    `:55`): the psychrometric and Dynamic x axes end at 30. The 30 °C cut is now the plot's edge, so decision 5's
    "Decision 77 rule 1's cuts stay inside the plot: PMV (ISO 7730)'s at 30 °C and 2 700 Pa" holds of 2 700 Pa alone,
    and `zoneBounds.test.ts` checks the 30 °C cut on a fixture drawn to 35 °C (ticket 02's Comments). The revision notes
    of this date on decisions 5, 50, 64, 67, 73 and 87 hold as built, decision 50's "cut to it" as rule 8 above.
    At 1440 × 780 every Standard page's result and chart cards are in view, the lowest Adaptive's chart card at 734 px
    (`08-walk/one-screen.txt`). The legend no longer stands under the plot at any width, so decision 87's close-out
    note's "below 1431 px of window with the sidebar and 1219 collapsed the legend stands under the plot" and decision
    83's note's "which at 768 px wraps under the plot" are history. `PageFrame.svelte`'s `chart` prop comment, which put
    the plot before the legend, is corrected in this close-out. GLOSSARY.md's **Slot offset**, **Image** and **Axis
    range** hold. ADR-0001 §4.4's legend rules and acceptance criterion 7, and §5's note of 2026-10-29 on
    `--plot-width`, are noted; `docs/design.md` follows the code.
    **Revised 2026-11-03 (rule 8; the grilling of the close-out's open points).** Rule 8 is replaced: a Slot offset is
    the app's one rule, not a model's declaration. When slot 2 or 3 is first enabled it takes slot 1's values with
    every value it holds moved up by a share of its quantity's axis range (`axisRangeFor`): one twentieth for slot 2,
    two for slot 3. A value whose quantity has no axis range is not moved, nor is the humidity, which the slot holds
    apart and whose humidity-ratio axis follows the pressure (decision 49), nor any option. No quantity is named: a
    model added later is covered without declaring anything, so `slotOffsets` and the two PMV declarations go, and the
    deployed tool's steps with them. A value past its bound is landed by the arrival's cut (decision 84 rules 4 and 5)
    with no toast; near saturation that cut can move a humidity entered as dew point, wet bulb or humidity ratio, which
    this rule accepts. *Withdrawn 2026-11-03 at the close-out (the user's ruling, `.scratch/slot-offsets/` ticket 01):
    of what a humidity entry's bound reads, the move raises only the dry bulb, and a higher dry bulb only widens that
    bound, so no humidity is cut.* Only the first enabling applies it, again after Reset; a link and a model switch
    apply none. A registry-wide test checks, at each model's defaults and in each entry mode of each group in turn, that
    slot 2's and slot 3's markers stand at least 2 % of an axis range from slot 1's and from each other on every chart
    the model declares, at its declared axes. Comfort zones are not checked: Adaptive's depend on the air speed alone,
    and only from 0.6 m/s (`temporary-library/adaptive_ashrae_zone.ts:85`), so its slots' bands lie on one another at
    the defaults, as the standard gives them. The close-out's three open points: the humidity cut stays (spec story 47
    reworded; *withdrawn with the cut above*), the dry-bulb axis moving with the plot area stays (story 37 reworded),
    and Input 2's marker no longer stands on Input 1's. Rejected: offsets every model must declare, checked on markers
    and zones; offsets declared only by models with a Standard page; random offsets, which neither a test nor Reset
    could reproduce; slot 2 below slot 1 and slot 3 above, which cuts the default 1.1 met to its bound of 1.
    **Noted 2026-11-03 (close-out of the revision of rule 8; `.scratch/slot-offsets/` ticket 03).** Built in `6a60d03`
    (the rule; ticket 01) and `128fcc5` (the registry-wide test; ticket 02). Walked on `128fcc5` at 1440 × 900 on
    Standard (`03-walk/walk.txt`): with Compare on and Input 3 enabled, PMV (ASHRAE 55) reads 25, 26.5 and 28 °C for the
    dry bulb and the mean radiant, 0.1, 0.2 and 0.3 m/s, 1.1, 1.25 and 1.4 met, 0.5, 0.61 and 0.72 clo, 50 % in all
    three; PMV (ISO 7730) moves its dry bulb by 1 °C a share and its mean radiant by 1.5 (25, 26, 27 and 25, 26.5, 28);
    Adaptive (ASHRAE 55) moves its prevailing mean outdoor temperature too (25, 26.18, 27.35). Each page draws three
    markers at three points, PMV (ASHRAE 55) three distinct Comfort zones and PMV (ISO 7730) twelve, four categories a
    slot; no toast and no console error. The rule holds as written: the share is `SLOT_OFFSET_SHARE`, 1/20
    (`core/slot.ts:524`); `withSlotOffset` moves each value the slot holds by its shares of `axisRangeFor`'s range
    (`core/modelDeclaration.ts:349`), leaving a value with none, and reaches neither the humidity, the options nor the
    entry modes (`:536-545`); the session calls it with the slot's position, 1 for slot 2 and 2 for slot 3, and lands it
    by `#replaceCut` with no notice (`state/session.svelte.ts:380-386`, `:683-687`). No `slotOffsets` and no
    `SlotOffset` remain in `src`: `git grep -i slotoffsets -- src` and `git grep -w SlotOffset -- src` find nothing, and
    at `d9c23eb` find nine files, the two PMV model files, `core/modelDeclaration.ts` and `core/slot.ts` among them, and
    two (`core/modelDeclaration.ts`, `core/slot.ts`). It says other than the code in four places. The humidity cut near
    saturation cannot happen and is withdrawn above: a humidity entry's bound is relative humidity's 0–100 % converted
    at the slot's dry bulb (`humidityEntryBoundFor`, `core/applicability.ts:165-176`), whose 100 % end rises with the
    dry bulb in every mode; probed on both PMV models in the three modes, in separate and operative entry, at the
    default and the top-of-bound dry bulb, 24 cases, none cut (ticket 01's Comments). So "the humidity cut stays (spec
    story 47 reworded)" answers a cut the old −2 °C offsets made and this rule does not; round 2's story 47 is marked,
    and the session test pins the dew point kept (`state/sessionCompare.svelte.test.ts:244`). The registry-wide test
    measures "2 % of an axis range" as the Euclidean distance of the two axes' offsets, each divided by its drawn range
    (`state/sessionCompareMarkers.svelte.test.ts:27`, `:64-67`); a per-axis maximum would be stricter, and every case
    passes either way, the least of the 39 (model, mode, chart) cases 0.050, one share (ticket 02's Comments; the norm
    open for the user). And the test is a session test, not one of the compared-slots builder tests the spec named: its
    slots come from the session's first enabling and `core/` imports no `state/`, so it draws each chart through
    `Outputs.chart` (`:70-80`). Two sentences hold at the defaults but not at every slot 1: "Input 2's marker no longer
    stands on Input 1's" and decision 50's note's "none copies slot 1". Where slot 1's charted values stand at their
    upper bounds the cut takes the move back, and the new slot's marker stands on slot 1's, as the registry test's
    fixture shows (`state/sessionCompareMarkers.svelte.test.ts:121-140`, 0.0000 apart); where every value stands there,
    the new slot holds what slot 1 holds. "Only the first enabling applies it" holds: `withSlotOffset`'s one caller is
    the first enabling of a slot that holds nothing (`state/session.svelte.ts:381-383`). The Adaptive citation,
    `temporary-library/adaptive_ashrae_zone.ts:85`, is the zone's doc comment; the code draws the base line where the
    library adds no cooling effect (`:166`), which begins at 0.6 m/s (`adaptive_cooling_effect.js:22` in the lock's
    `lib/esm/models/`). "The dry-bulb axis moving with the plot area stays" is no code of this theme's: 01 and 02 touch
    no chart layout. Not in the rule: the cut's silence is read in the browser
    (`tests/browser/layout.behaviour.ts:1686-1698`), as the session raises no notice to read. Decision 50's note of this
    date holds at the defaults, as above; through it, decision 50's "one first enabled as a copy of slot 1" and decision
    51's note's "when it copies slot 1" read: the slot takes slot 1's entry modes and options as they are and its values
    moved by its Slot offset. GLOSSARY.md's **Slot offset** and **Slot** hold; the first leaves to this rule the value
    with no axis range and the cut.
    **Noted 2026-11-12 (the branch rename).** `rewrite/v1` was renamed `dev` on GitHub, so rule 1's link is
    `blob/dev/docs/user-guide.md` (`text/copy.ts`); GitHub redirects the old `blob/rewrite/v1/` address.

    **Superseded 2026-12-16 by ADR-0003.** Rule 1: Documentation is a screen of the app, so its link no longer
    leaves the app and rule 2 no longer covers it.
    **Revised 2026-11-23 (decision 93, rule 7).** Rule 3's legend separates its groups by a thin rule, on the page and
    in the Image.
    **Amended 2026-12-18 by decision 102 (rule 1).** Rule 6's heading row holds the Chart settings gear before Export
    image.

90. **The app moves onto jsthermalcomfort's `v2-typescript` branch and reads from the library what the library now
    defines: the classifiers, the compliance interval, the standards, the postures and the calculators' names.** Taken
    2026-11-05 with the user in the grilling of the move (`.scratch/library-v2-typescript-2026-11-04.md`), ahead of the
    code; revises decisions 24 and 75 and notes decision 77. Naming across the app was opened in the same session and moved to its own
    grilling (`.scratch/naming/notes.md`); nothing here renames an app concept. Facts, measured on a copy of the app
    with the library at `88015e5`. `npm run check` reports 68 errors in 29 files, and `vite.config.js:16` stops the
    test run at load, since the package's new `exports` map does not export `./package.json`. `core/standard.ts:21`
    (reached from `:29`) throws at load on `en_16798_1_2019`, a key its `<body>_<number>_<year>` pattern does not read.
    Seven runtime names the app imports are gone, `t_o`, five bin constants and the compliance interval, and four
    types, `ApplicabilityWarning`, `VariableInfo`, `SolarGainParams` and `AdaptiveAshraeResult`; `psy_ta_rh` returns
    `dew_point_tmp` and `wet_bulb_tmp` in place of `t_dp` and `t_wb`
    (`../jsthermalcomfort/src/psychrometrics/psy_ta_rh.ts:7-14`), the app's own quantity keys, no longer rounded to
    0.1 as the old ones were (13.85 °C, not 13.8 °C, at 25 °C and 50 %); `pmv_ppd_ashrae` throws a `TypeError` on
    `suppress_warnings`, a key it no longer takes, since the library prints nothing and returns the cooling effect's
    failure as a `notice` row (`src/models/cooling_effect.ts:231-238`), which none of 2816 grid points raised. npm
    12.2.1 under the repository's `allow-git=root` refuses the lock move with `EALLOWGIT` and takes it with
    `--allow-git=all`, after which `npm ci` passes under `root`; with `allowScripts` keyed to the commit, to the name
    alone, or absent, `lib/esm/` builds the same (empty npm cache each time), the name-only key not matching the git
    dependency. The old library already threw on a non-finite input to a model (`TypeError`,
    `lib/esm/utilities/utilities.js:929` at `7e104f5`); the new one throws `RangeError`. Instrumented over the unit and
    browser suites, the app hands the library a non-finite number on one path in use, `classifyFromBins` of a masked
    scan cell, which returns NaN in both versions, and on two paths that already crash (open points).
    Rules. (1) `package.json` names `github:FedericoTartarini/jsthermalcomfort#v2-typescript`; the lock is moved, now and
    to follow the branch later, by `npm update jsthermalcomfort --allow-git=all`; `.npmrc` keeps `allow-git=root`;
    `allowScripts` goes. (2) The library's version is read by its file path in `vite.config.js`, whatever the package
    exports. (3) Every member of the library's `Standard` has an entry: the key is read as
    `<body>_<number>[_<part>]_<year>`, `en_16798_1_2019` giving `EN 16798-1:2019` and `en-16798-1-2019`; decision 86
    rule 2 stands with that pattern. (4) `operative_tmp` is called with `"ashrae"` for a model of an ASHRAE standard and
    with `"ISO"`, the library's default, for any other or none; for the registered models the value is the one `t_o` gave
    (decision 39). (5) A classifier and an interval are read off the model info, never a separate export: a scan names
    the output that classifies its number (`bands: q.tsv`), the app reads `info.outputs[key].classifier` and throws for
    none; the band palette's table is keyed by those objects; PMV (ASHRAE 55)'s zone is
    `info.outputs.compliance.interval`, an `Interval`, open at both ends. (6) Of the `warnings` rows the app reads the
    `range` rows; a `notice` row is not shown (open point). (7) The app hands the library no non-finite number and
    catches none of its throws: a throw is a bug at its source. (8) A declaration's `run` returns the library's
    `ModelOutputs`, so `warnings` is typed and the app's cast and its "returned no applicability rows" throw go.
    (9) Solar gain's postures are `SOLAR_GAIN_INFO.inputs.posture.allowed`, its default first; the app writes only
    their words. (10) An input calculator is named by its model info's `label`, as a model is (decision 30).
    (11) The quantity named by UTCI's derived check is keyed `"tr - tdb"`, the library's key; a quantity the library
    checks under two keys and units (`pa`, `"pa (kPa)"`) is left to UTCI's own grilling. (12) The temporary library
    follows the library's conventions for a helper (`../jsthermalcomfort/docs/adr/0022-input-rules.md`): positional
    scalar arguments, a `TypeError` on a wrong type, NaN passed through by a member that calls no model (the zone,
    which calls `adaptive_ashrae`, lets it throw), a returned object frozen, TSDoc with no type annotations, no
    reference to the app; `clo_dynamic_inverse` becomes `clo_dynamic_ashrae_inverse` and `clo_dynamic_iso_vr_inverse`,
    each taking its forward function's quantity arguments after the first; the
    80-column format, the case of a function name, a register row, the tests' location and the two constants the
    library holds unexported wait for the move. `chart-online.json` moves beside its one reader in `core/charts/`.
    (13) Adaptive's bands stay the set `adaptive_ashrae` accepts (decision 77 rule 3), though pythermalcomfort 4.8.0's
    `AdaptivePlot` steps its upper limit where the base line reaches 25 °C
    (`pythermalcomfort/plots/matplotlib/adaptive.py:559-583`) and so leaves out points its own model accepts. Where an
    earlier decision names a library name this move removes, read: `t_o` as `operative_tmp`; `ApplicabilityWarning` as
    `ModelWarning`; `VariableInfo` as `NumericField` and `OutputField`; `PMV_THERMAL_SENSATION_VOTE_BINS_ISO` and
    `_ASHRAE`, `HEAT_INDEX_STRESS_CATEGORY_BINS`, `UTCI_STRESS_CATEGORY_BINS` and `PMV_CATEGORY_BINS_ISO_7730_2025` as
    the `classifier` of their model info's output; `PMV_COMPLIANCE_INTERVAL_ASHRAE` as
    `PMV_PPD_ASHRAE_INFO.outputs.compliance.interval`; a `Standard` type as `StandardId`. Rejected: a catch around
    every library call, which would show the two crashing paths as uncalculated; the commit written in `package.json`,
    which tracks the branch by hand; `.npmrc`'s `allow-git=all`, which lets any dependency fetch from git; the
    temporary library's params object, which the library keeps for models; one `clo_dynamic_inverse` taking a
    correction function, a parameter no exported helper of the library takes; `AdaptivePlot`'s geometry, which would
    draw a marker the table answers Yes for outside its band.
    **Noted 2026-11-05 (close-out; `.scratch/library-v2-typescript/` ticket 06).** Built in `36f56d6` (rules 2 and 3;
    ticket 01), `38c6206` (rule 5's classifiers; ticket 02), `ceab2c4` (rule 12 and `chart-online.json`; ticket 03),
    `8a10cac` (rules 1, 4, 5's interval, 6, 7, 8 and 11, rule 12's `AdaptiveASHRAE`, and the reading of removed names;
    ticket 04) and `867ff33` (rules 9 and 10; ticket 05). `npm test` passes at 1280 tests and `npm run test:browser` at
    176. Walked on `867ff33`'s preview build at 1440 × 900 (`06-walk/walk.txt`): the sidebar lists ASHRAE 55:2023 and
    ISO 7730:2025 and no other standard; PMV (ASHRAE 55)'s zone legend reads |PMV| < 0.5 and PMV (ISO 7730)'s its four
    Categories; Adaptive at a running mean of 10.32 °C and 0.6 m/s answers 80 % Yes at 25.3 °C and No at 24.8 °C, the
    marker inside the strip above 25 °C; Heat Index's five Bands on Explore; a dew point after a switch from 50 % at 25
    °C reads 13.85 °C, and 13.8 °C typed reads back as 49.83 %; the calculators' tabs read "Solar gain on people",
    "Custom ensemble" and "Clothing prediction", the postures Seated, Standing and Supine; the footer names
    jsthermalcomfort 1.4.0 (open point D20); nothing is written to the console. Rules 1 to 6, 9 to 11 and 13, and rule
    7's second clause, hold as built: `package.json:53` and the lock at `88015e5`, `.npmrc` unchanged, no
    `allowScripts`; `vite.config.js:9`, `:17`; `core/standard.ts:17`, `:24-32`; `core/slot.ts:245-248` through
    `isAshraeStandard` (`core/standard.ts:41`); `classifierOf` (`core/modelDeclaration.ts:375-381`) and the palette's
    five entries (`core/bandPalette.ts:82-89`); `models/pmvPpdAshrae.ts:90`; `resultWarnings`
    (`core/modelRun.ts:37-38`); `core/calculators.ts:61-72`, `:186`, `:209`; `core/quantities.ts:115`. What the rules
    say more or other than the code. (1) Rule 8's "the app's cast … go": the cast on `warnings` and its throw go, but
    `resultValue` keeps one cast, now `as unknown as` (`core/modelRun.ts:23`), since `ModelOutputs` types `warnings`
    alone and TypeScript refuses a single cast to a record of scalars (ticket 04's Comments); open for the user. (2)
    Rule 1 leaves the lint rule as it was, and v2's `exports` map adds the subpaths `./models`, `./environment`,
    `./psychrometrics` and `./utilities`: the rule bars a model function imported from `"jsthermalcomfort"`
    (`eslint.config.js:19-21`, `:31-35`) but not from `"jsthermalcomfort/models"`, which ticket 04's probe in `core/`
    passed. So the Context's "Root-only imports; there is no `exports` map", decision 12's "Root-only imports make the
    subpath rule meaningless", the code-quality checklist's `libraryModelImports` row (noted there) and
    `.claude/rules/architecture.md`'s "The package has no subpaths" (corrected there) no longer hold; the user decided
    on 2026-11-05 to close the gap in the Vite+ migration's lint config, not now (open point D22). (3) Rule 7's first
    clause, "The app hands the library no non-finite number", says more than the code: the facts above name the masked
    scan cell and two crashing paths, open points B32 (a 0 % relative humidity switched to dew-point entry stores NaN)
    and B33 (PMV (ISO 7730) passes `pmv_ppd_iso` a NaN `clo_dynamic` above about 105 m/s), which the spec leaves open;
    the second clause holds, no `catch` in `src/` standing around a library call (`git grep catch -- src` outside the
    tests finds `core/shareLink.ts:132`, `:228`, `state/keptText.ts:16`, `:25`, `:34`,
    `ui/inputs/CopyLinkButton.svelte:32` and `ui/inputs/ExportImageDialog.svelte:80`, each around a browser or decoding
    call). (4) The facts' "five bin constants" are gone, but v2 still exports ISO 7730's category bins per edition as
    `PMV_CATEGORY_BINS_ISO_7730`, whose `"7730-2025"` entry is `PMV_PPD_ISO_INFO.outputs.category.classifier` by
    identity; the app imports neither. (5) The spec's applicability reading names the zone member among the readers that
    test `kind: "numeric"`; it reads `ADAPTIVE_ASHRAE_INFO.inputs.t_running_mean.applicability` with no test
    (`temporary-library/adaptive_ashrae_zone.ts:139`), v2's literal-typed info typing that input numeric. (6) Rule 12's
    "no reference to the app" holds of the three members; the zone's test still names the deployed tool as its oracle
    (`temporary-library/adaptive_ashrae_zone.test.ts:10`, `:18`), which waits for the move with the spec's other
    deferred items. `v_relative_inverse` has no NaN check of its own, NaN passing through its arithmetic
    (`temporary-library/v_relative_inverse.ts:27`); the clothing inverses check before the bisection
    (`temporary-library/clo_dynamic_inverse.ts:48`, `:87`). (7) The facts name only the dew point and wet bulb as values
    the move changes; the tests found what follows from them (ticket 04's Comments): a 25 °C dew point at a 25 °C dry
    bulb reads exactly 100 % and is accepted, where the old library read 100.95 % and refused it, and the wet-bulb box's
    upper end at 25 °C reads 25.05 °C, above the dry bulb, the library's value. No other assertion failed on a value.
    (8) Not in the rules: `PET_STEADY_INFO` names `p_atm` in hPa, the other five infos in Pa; no registered model reads
    it (open point B38). The shorter calculator names put the entry on one line, so `layout.behaviour.ts`'s input card
    width test moved to 1600 × 960 to keep its scroll premise (ticket 05's Comments). Decision 24's revision of this
    date holds: the library runs vitest at `88015e5` (its `package.json:36`, `:77`), and `_adaptive_ashrae_zone`
    (`temporary-library/adaptive_ashrae_zone.ts:130`) is the 2026-09-28 amendment's internal taking the model. Decision
    75's revision holds, its rule 1 (above) and its close-out note of 2026-10-16 keeping the old names as history; the
    identifiers `clothingFromOutdoorTemperature` and `solarGainOnOccupants` (`core/calculators.ts:185`, `:208`) keep
    theirs for the naming grilling. Decision 77's note holds as walked. GLOSSARY.md's **Temporary library** and **Band**
    hold. ADR-0001's two notes naming `t_o` (§4.4's decision-37 note and §4.5's decision-39 note) are noted.
    **Amended 2026-11-05 (the user, on the close-out's two open points).** Rule 8's "the app's cast … go" is narrowed to
    the `warnings` read: reading an output by a quantity's key keeps one cast, in `resultValue` (`core/modelRun.ts:23`),
    the one place a result is read by key, since `ModelOutputs` declares `warnings` alone and no index signature, so a
    single assertion to a record is refused (TS2352), and the key is a runtime string no per-model type could check;
    `Reflect.get` and `Object.entries` compile without a cast but return `any`, which hides the read. Rejected: model
    outputs typed per model, which moves the cast without removing it. Rule 7 stands as written: its first clause is the
    app's invariant, B32 and B33 are bugs against it, and each is fixed at its source (the gate storing a NaN, `v`
    without an upper bound), never by a catch.
    **Revised 2026-11-10 (decision 92).** Rule 1 is replaced: `package.json` names the published version
    `2.0.0-next.1`, `.npmrc` holds no `allow-git`, and no command takes `--allow-git=all`.
    **Revised 2026-11-23 (`6bc236a`).** Note 6's "`v_relative_inverse` has no NaN check of its own" no longer holds:
    it returns NaN for a NaN in either argument before its arithmetic (`temporary-library/v_relative_inverse.ts:44`).
    **Noted 2026-12-14 (findings 1 and 4 of the review of `74ae098`, `.scratch/review-2026-12-14/report.md`), ahead of
    the code.** Federico proposed it on 2026-12-14 and Yehui agreed on 2026-12-16. It overrides decision 84 rule 9,
    under which no result is shown as not calculated, and decision 85 rules 5 and 6, under which the icon means a
    broken limit alone. Rule 7's second clause, "catches none of its throws", is revised: the app catches a throw of
    the library's in one place, around a model's run, and shows that run as failed. Its first clause stands, and so
    does "a throw is a bug at its source": the catch fixes no source, and B32 and B33 are still fixed at theirs, as
    the amendment of 2026-11-05 says. The Rejected "a catch around every library call" stays rejected for the
    conversions and the input calculators and is taken up for the model's run, where showing a crashing path as
    uncalculated is now what is wanted. Facts. A `$derived` that throws keeps its readers on its last value, so the
    Result table and the chart showed the last good run's numbers while the inputs moved on, and nothing told the
    person (finding 1). The library throws at inputs the page takes: `humidex`, `heat_index_schoen` and
    `sports_heat_stress_risk` a `RangeError` for a relative humidity a hair past 100 % (finding 3), in a scan's cell
    too, where the slot's own run completes and the chart alone went stale (finding 4); and `sports_heat_stress_risk`
    "Max iterations exceeded", a plain `Error`, at a relative air speed of 1000 m/s, where 1887 of the 2601 cells of
    its chart throw as well (measured at the model's defaults on jsthermalcomfort `2.0.0-next.6`; open points D35,
    D26). Rules. (a) The one catch is `tryRunOn` (`core/modelRun.ts`), around the declaration's `run` alone: it gives
    `null` for a failed run. The slot is resolved before the `try`, so a throw of the app's own conversions is not
    caught. Inside `run` the declaration reads its inputs and options before it calls the library, and a read of a
    value the slot does not hold throws a `MissingValueError` (`core/slot.ts`), which is thrown on. Any other throw
    inside `run` is taken as the library's, whose errors have no class of their own to tell them by. `runOn` lets
    every throw through, for the tests of a model's own numbers. (b) A slot whose run failed has no outputs and no
    violations: every column of its result row reads "—", the row carries the bounds icon named "The model could not
    calculate a result from these inputs." (`copy.runFailed`), and its slot's toast says the same when the failure
    appears, not while it stands, as decision 84 rule 8's does. A slot has one toast about its run, so the later of
    the two replaces the other. The library's own message is not shown on the page; a slot's own failed run writes
    what the library threw to the console as a warning, so a tester can quote it, and a scan's failed cells write
    nothing. (c) In a scan a failed run, at a cell, at a bisected point or at a saddle cell's centre, is a point with
    no number: `NaN`, not within bounds and with no violation, so it is painted nowhere, its readout shows "—", and
    every other point is drawn. (d) The adaptive chart draws none of a slot's Comfort zones where one of its four runs
    fails, and keeps the slot's marker. (e) An Image's Input summary says nothing of a failed run. GLOSSARY.md's
    **Result table** marks the row of a failed run too, and **Violation** stays a bound a completed run broke.
    **Noted 2026-12-17 (jsthermalcomfort `2.0.0-next.8`).** Yehui decided. The library's `phs` throws a `RangeError`
    for a metabolic rate of 0 or below, which it calculated before, so PHS shows that run as failed. The app sets no
    lower limit: a bound includes its end, so one above 0 would be a number of the app's own (the ruling on D26 and
    D35). The note of 2026-12-14's example is past: `sports_heat_stress_risk` no longer throws at 1000 m/s, so
    `tests/browser/failedRun.behaviour.ts` drives PHS's metabolic rate instead. Known and left, two cases at inputs far
    outside any real one. At 1000 m/s the sports heat stress risk's `t_medium` and `t_extreme` are the maximum the
    library falls back on where its solver finds none, as they already were at 200 m/s; the library says so in `notice`
    rows, which the page does not show. And where PHS's iteration does not converge the library returns `null` for every
    output instead of throwing: the row reads "—" in every column while its icon and toast still say "Calculated, but
    outside" a limit, seen at a mean radiant temperature of −1e8 °C.

91. **The GLOSSARY binds the app's own names, and a name is chosen by one precedence: a name another package or standard
    defines, then the library's word, then the plainest conventional word.** Taken 2026-11-06 to 2026-11-09 with the
    user in the naming grilling (`.scratch/naming/notes.md`, principles P1–P8 and its rounds), ahead of the code;
    revises GLOSSARY.md's line 7, which bound prose and copy alone. The app and the library are two bounded contexts;
    the boundary is `src/models/*.ts`, `core/libraryInputs.ts`, `core/modelRun.ts` and `core/applicability.ts`'s
    reading of `warnings`. (1) A library concept the app uses as it is takes the library's word, in types and names
    (`ModelOutputs`, inputs, `Bound`, range row, the output kinds `flag` and `label`). (2) An app concept that wraps or
    presents a library concept takes the app's own word, and its GLOSSARY entry names the library's (Option and Switch,
    Band and bin, Result table and outputs, Violation and range row). (3) One concept, one word; one word, one concept:
    an app concept borrows no library word that means something else there, and no library concept gets a second app
    word. (4) The temporary library is library-side code and follows the library's conventions, not the GLOSSARY.
    (5) Screen text takes the users' and the standards' words and may differ from the code where the GLOSSARY says so
    ("limits" on screen, bound in code). (6) Before the official release, a string written into a share link,
    `sessionStorage`, a route or an id is a name like any other and changes in the same change as the code name it
    stands for; what holds after the release is decided at the release. (7) The GLOSSARY's _Avoid_ lists bind the
    app's own names: types, functions, variables, files and folders, CSS classes, copy keys, test titles, comments and
    persisted strings. An avoided word marked "(in prose)" binds comments, test titles and prose alone; a name another
    package owns, used as it is, is that package's. (8) Precedence: a name another package or standard defines
    (WAI-ARIA, HTML, Bits UI and shadcn, Plotly, Sonner), or a convention it sets (`--warning`), is never changed; then
    jsthermalcomfort's word; then a plain word, the industry's before one the app coins. Rules 1–7 are applied with that
    judgement, not mechanically: a rename that swaps a plain, conventional word for a coined one to satisfy a rule is
    wrong. (9) A name that is a quantity itself is the library's key as it is (`q.tdb`, a local `rh`); a compound name
    spells the quantity as its label does (`relativeHumidityOf`, `atmosphericPressure`, `humidityRatioUnit`), the
    acronym where the label is one (`pmvAt`), never the key (`pAtm`, `resolvedTdb`, `hrUnit`). Existing names that break these rules are renamed at once, by the tickets the grilling yields, not as
    their files are touched; after that, new names follow. The list of renames is the notes', not this decision's.
    Rejected: identifiers left free of the GLOSSARY, which leaves rules 1 and 3 unenforced; renaming as files are
    touched, which keeps two words for one concept past the release and cannot keep a persisted string with its code
    name; compound names on the key (`pAtm`), which neither greps as the key nor reads as words and gives a GLOSSARY
    term a second spelling; a strict reading of rule 3 that renamed "model switch", the design's `palette`, `invalid`
    and the app's defaults, withdrawn under rule 8. Upstream itself names compounds both ways (`clo_dynamic_ashrae`,
    `v_relative` beside `dew_point_tmp`, `running_mean_outdoor_temperature`, pythermalcomfort 4.8.0), so rule 9 is the
    app's, not the library's.
    **Amended 2026-11-09 (the naming grilling's rounds 8 and 9; `.scratch/naming/notes.md` Q79–Q88).** Rule 8's third
    tier is the GLOSSARY's term for an app concept: the GLOSSARY, not the screen, is the source of words, and the screen
    shows the term or a word the term's entry records for it ("On screen: limits", "On screen: Settings"), such words kept
    rare; changing a word on screen is a GLOSSARY decision, which screen and code then follow. Rule 5 is read so. Copy
    keys, components, CSS classes and DOM ids name an element's role in GLOSSARY words, never its current text, so a
    rewording changes copy values only (i18next's best practices, "name keys semantically"; its FAQ: with the text as the
    key, "changing the source wording changes the key"). The first draft of this amendment, that the screen's own words
    rank as a tier, was withdrawn before any code followed it, since a screen word may itself change. Ruled on the screen
    words the GLOSSARY did not record: the Session controls read "Settings" and the unit system "Units" on screen, and
    the Input panel "Inputs" (a new GLOSSARY entry); the model-switch dialog says limits and cut on screen, its title
    "Values outside the new model's limits", its question "Cut these values to their limits and switch?", its yes
    "Yes, cut and switch" and its column "Limits" (open points D23 and D24 closed); its "Input" column, which lists
    quantities, stays. An input calculator's constant is its library function's name in camelCase, as a declaration's
    is (`solarGain`, `cloTout`).
    **Noted 2026-11-10 (close-out; `.scratch/naming/` ticket 16).** Built in `2a6ec12` (the share link's golden text,
    written by the code before any rename; ticket 01), `6d9c09e` (outputs; 02), `c74bed8` (inputs, and the kinds `flag`
    and `label`; 03), `9f1405e` (`ModelDeclaration`; 04), `57cd535` (toasts and the unsupported-browser message; 05),
    `a1c5ac6` (`Computation`, `ComparedSlot`, `SlotAppearance`; 06), `22d2a40` (bounds, violation sentences, cuts and
    the gate's `"written"`; 07), `d36b502` (labels; 08), `72c413d` (entry modes; 09), `7752dad` (defaults; 10),
    `b5d4936` (quantity names and the atmospheric pressure, Q18's three sentences among them; 11), `a24b6be` (boxes,
    items and the Bands table; 12), `c55cc5f` (colours; 13), `49ac5b9` (in-app navigation, the Slot offset per position
    and the smaller names; 14), `f43634e` (the amendment's screen text) and `fea9431` (its names for the elements'
    roles; 17), and `d9d85cd` (`lastBandUncoloured` and `edgeLinesOf`, which ticket 15 carried until the comment pass
    replaced it, Q76). `npm test` passes at 1282 tests, as before the rename, and `npm run test:browser` at 177. Held as
    built: the golden text decodes to the session it was written from and is written back byte for byte, its literal
    unchanged since `2a6ec12`, so no persisted string moved; of the 194 old names the notes decide, a grep of `src/`,
    `tests/`, `index.html` and `vite.config.js` finds none but words in another sense (`Values` and `Outputs` as
    English, `boxOf` for a box that is no bounding box, `sessionWrittenOutOfRange`, which Q60 keeps), and every name the
    notes and the tickets' rulings keep is there (ticket 16's Comments list both). `CODING_STANDARDS.md`, which took
    `.claude/rules/architecture.md` and `.claude/rules/svelte-conventions.md` in `46d0d84`, `docs/design.md` and the
    code-quality checklist cite the new names; ADR-0001's and this ADR's decision texts, `docs/rewrite-plan.md`'s done
    phases and `docs/specs/` keep the old ones as history, read through the notes' list. Left to the user, as the
    tickets' Comments raised them. (1) Names no decision covers: the input panel's `copy.inputs`, the pages'
    `inputsActions` and the layout test's `Boxes.inputs` and `isResultBesideInputs`, where GLOSSARY.md's **Input panel**
    avoids "inputs"; the unit system's `copy.units`, `{id}-units` and `.units-label`, named for its screen word as
    `settings` was before Q82; and the layout test's title "the result card" over a measure of the results column. Names
    a decision chose or kept that its tickets' reviews still question: `defaultInputs` (Q46), "inputs" being what a
    model takes; "navigation" in three senses in `routes/` (Q39's `inAppNavigation`); "the activity's part" for an added
    amount, and "one part of its axis range" for the GLOSSARY's twentieth (Q47); `Toast` (R4), which holds a toast's id;
    `ATMOSPHERIC_PRESSURE_ABOVE_RANGE` and `_BELOW_RANGE` (Q18, Q60), "range" for a bound; `switchCutAllowedColumn`
    (N8), whose text is "Limits"; the toast `copyRefused` (Q84), raised by `onsharerefused`; core's `addGarment` (Q88),
    which only returns a list where decision 41 asks a noun phrase (*ruled 2026-11-10, ticket 17: core's is
    `withGarment` and the ensemble tab's `addGarment` puts a garment on, `2bca9ac`*); `chartColors` (Q66), which holds
    line widths and a font as well; `palette.background` (Q66), the white surface, where shadcn's `--background` is
    usually the page's.
    (2) Text outside the rename: `docs/rewrite-plan.md:1872-1873`, "Until then no expected text is written as a
    literal", which ticket 01's literal contradicts; GLOSSARY.md's **Violation**, "ASHRAE 55's air-speed limit", and
    **Slot**, "has no name", where the code says bound and label. (3) `ui/inputs/QuantityInput.svelte:85` keys its
    `{#each}` by index, which the checklist's Svelte row forbids. Structural finds went to `.scratch/tidy-later.md`
    (T68, T69, T70 and T10's additions); T9 and T50, whose names this rename covered, are gone from it.

92. **The app depends on a published jsthermalcomfort version, written exactly: `2.0.0-next.1` now, a later
    `2.0.0-next.N` moved by hand, and `^2.0.0` once the library's `2.0.0` is npm's `latest`.** Taken 2026-11-10 with the
    user in the grilling of the library session's handoff (`.scratch/library-2.0.0-next.1-2026-11-10.md`); revises
    decision 90 rule 1. Facts, checked that day. `jsthermalcomfort@2.0.0-next.1` is on npm under the dist-tag `next`,
    `latest` still `1.4.0` (`https://registry.npmjs.org/jsthermalcomfort`, `dist-tags`); the library's tag
    `v2.0.0-next.1` is `ca0efc9` on its `development`, and `88015e5`, the commit the lock held, is its ancestor. The
    tarball's `lib/` and the `lib/` built from `88015e5` hold 333 files each and `diff -rq` reports no difference, so
    the move changes no value, only the version the footers show, `1.4.0` to `2.0.0-next.1` (open point D20, closed).
    `semver.satisfies("2.0.0", "^2.0.0-next.1")` is `true`, so a caret on a prerelease takes the final release. The
    lock held one git dependency, this one, and npm 12.2.1's `allow-git` defaults to `none` (its `config.md`: "As of
    npm 12 the default is `none`"). An Image's second footer line, `jsthermalcomfort 2.0.0-next.1 · 2026-11-10`,
    measures 201 px in Chromium at 8 pt Arial and starts at the plot's left edge, at most 52 px into a single column's
    340 px (`ui/charts/plotlyImage.ts:39`, `:105`, `:188`).
    Rules. (1) `package.json` names the exact version; a move to a later prerelease is
    `npm install jsthermalcomfort@<version> --save-exact`. (2) `.npmrc` holds no `allow-git`, and no command takes
    `--allow-git=all`. (3) A commit on `rewrite/v1` names a published version. A library change the app needs goes to
    the jsthermalcomfort session as a handoff file, is merged into the library's `development` by pull request and
    published as the next `2.0.0-next.N`; before that it is tried in the app through a local link that is not
    committed. (4) The footers show the installed package's version as it is, the prerelease suffix included (decision
    64 rule 4; decision 90 rule 2). (5) Once the library's `2.0.0` is tagged on its `main` and is `latest`, the
    dependency becomes `^2.0.0`; the app is `1.0.0` at the formal release. (6) No test names the version: the two that
    read it, `tests/browser/footer.behaviour.ts` and `src/core/image.test.ts`, read the installed package's file.
    (7) The library deletes its `v2-typescript` branch after the app's 0.5.0 deploy, when no deployed ref names it.
    Rejected: a caret or the dist-tag `next`, neither of which names one build in `package.json`; `allow-git=none`
    written out, which is npm 12's default; a committed `file:` link, which resolves only beside a checkout of the
    library.
    Built in `c427ec5`: `npm ci` into an empty `node_modules` passes with no `allow-git`, the lock holds no `git+`
    line, `npm test` passes at 1282 tests and `npm run test:browser` at 178.
    **Noted 2026-11-12 (the branch rename).** Rule 3's `rewrite/v1` is `dev`, its name since 2026-11-12.

93. **Round 2's remaining items: an entered air speed or clothing insulation is held to the model's own row, a cell a
    Comfort zone leaves out says why on hover, slot 1 is drawn in ink, the legend's groups are separated, a model the
    library does not classify scans with an empty Band list, and five models join.** Taken 2026-11-23 with the user in
    the grilling of the frontend review's round 2 remaining items (USYD-129, 141, 142, 148, 149, 151, 152, 153 and
    four requests with no issue: the wind speed edge cases, the kink in Input 2's Comfort zone, the slot colours, a
    legend separator), ahead of the code; revises decision 84's note of 2026-10-28 (rule 2), decision 5's note of
    2026-10-22 (the clothing axes), decision 34 (`wme`), decision 57 (rule 6), decisions 27 and 61 (a scan's `bands`),
    decision 66 (rule 1, slot 1's hue) and decision 89 (rule 3, the legend). Research, each claim with its source:
    `.scratch/frontend-review/research-input-dependencies.md`, `research-input-2-comfort-zone-kink.md`,
    `research-more-models.md`, `research-model-info-reuse.md` and `research-unclassified-output-chart.md`.
    Facts. The line under an entry and the bound a commit enforces are one value for every input of every registered
    model (`enteredBound`, `core/applicability.ts:240-259`); every mismatch found is between that line and where a
    Violation starts. The relative air speed is never below the air speed (`v + 0.3(met − 1)` above 1 met), and
    ASHRAE 55's dynamic clothing insulation is below the entered one above 1.2 met. The model info bounds `vr` 0–2 m/s
    and `clo` 0–1.5 for PMV (ASHRAE 55), `vr` 0–1 m/s and `clo` 0–2 for PMV (ISO 7730); the deployed tool checks 1.5
    clo on the entered clothing (`comfort_tool` `ashrae.js:681`). An entered air speed with no upper bound gives PMV
    (ISO 7730) a NaN from 76 m/s and a throw from 105.5 m/s (open point B33). The kink in Input 2's Comfort zone is
    where the PMV −0.5 edge meets the edge of ASHRAE 55's air-speed rule without local control, at 22.15 °C;
    pythermalcomfort 4.8.1 returns NaN on the cells the app leaves out, and the PMV is smooth through it. PMV (ASHRAE
    55) jumps at a relative air speed of 0.137 m/s, where the cooling effect first exceeds 0, in the library,
    pythermalcomfort 4.8.1 and the deployed tool alike. Six of the library's 39 model infos classify an output, the
    six whose function in pythermalcomfort 4.8.1 maps an output through a categories table (`grep "\.map("` over its
    `models/`); `pmv_ppd_iso`'s `category` is the library's addition; `humidex` returns a label its function
    builds without a table (`humidex.py:91-96`), and `heat_index_lu`'s `stress_category` is always null. pythermalcomfort's
    `ThresholdPlot.set_regions` takes its thresholds from the caller for any output
    (`plots/matplotlib/threshold.py:115-136`), and its plotting module draws no continuous field. A Band may have no
    colour and is then filled nowhere, and `core/bands.ts` adds and removes Edges. Explore draws slot 1 alone, so slot
    1's blue marker on RdBu's blue bands is the one chart where a slot hue meets a Band colour; of Okabe–Ito's eight
    colours, black, bluish green and reddish purple are the three in neither RdBu nor YlOrRd. `ADAPTIVE_EN_INFO`
    names EN 16798-1:2019; no model of the library or of pythermalcomfort is an adaptive model under ISO 7730.
    `phs` returns eleven numbers at the end of the exposure, no series and no classified output; its `posture` is a
    choice with no default.
    Rules. (1) **An entered air speed or clothing insulation is held to the model's row for the quantity the model
    takes, unconverted, in both entry modes**: 0–2 m/s and 0–1.5 clo under PMV (ASHRAE 55), 0–1 m/s and 0–2 clo under
    PMV (ISO 7730). The line under the entry reads it and a draft past it is cut. A run whose relative air speed or
    dynamic clothing insulation still breaks the row stays a Violation, as does a limit on a combination (decision 84
    rule 3). The clothing insulation's kind loses its bound; the air speed's keeps `{ min: 0 }`, the only bound
    `adaptive_en`'s `v` would have. B33 closes at its source; B32, a relative humidity of 0 % with no dew point, is
    another mechanism and stays open. (2) **Axis ranges and the result table's columns stay declared in the model
    file** (decisions 5 and 85; the user: both are the app's, not read off the library). The clothing axes become
    0–1.5 (ASHRAE 55) and 0–2 (ISO 7730), what may be entered, so a Slot offset in clothing is 0.075 and 0.1 clo per
    position. (3) **`wme` is not passed**: the library's default, 0, is the one source. `limit_inputs: false` and
    `round_output: false` stay, since they differ from the library's defaults. (4) **A grid cell a Comfort zone leaves
    out for a broken bound says so on hover**: the readout gains the Violation's sentence, the toast's. The Image is
    unchanged. (5) No app change for the kink, the jump at 0.137 m/s or ASHRAE 55's clothing step at 1.2 met: each is
    the model's, and the replies on USYD-148 and USYD-149 give the mechanism. (6) **Slot 1's hue is the palette's
    `foreground`, `#0f172a`**; slots 2 and 3 keep `#009e73` and `#cc79a7`. Fills follow by decision 71 and the Image
    by decision 64. A slot button's swatch gains a white edge, as the chart's marker has: ink on the brand blue is
    1.39:1. (7) **The legend separates its groups**: a thin rule between every two adjacent groups, the chart's own
    lines with the Band list, then each slot, whether Compare is on or off. The separator is in the chart description,
    so the page and the Image draw it. (8) **A scan need not name a classified output.** A model whose scanned output
    the library does not classify starts with a Band list of one uncoloured band: nothing is painted, and on Explore
    the person may add Edges of their own. The app generates no Edge. A model whose categories pythermalcomfort writes
    inside its function is registered only once the library publishes a Classifier for it. (9) **A Standard page of a
    model with no Comfort zone has no Chart card**: the Input panel and the result table, Compare as elsewhere.
    (10) **An Option may be a choice**, its values read off the model info and its default declared. (11) A
    Violation's sentence reads its unit off the library's row. (12) **Five models join, in this order**:
    `heat_index_schoen`, `utci`, `discomfort_index`, `adaptive_en` and `phs`, each a declaration and a registry line
    after the quantities, the palette row and the Temporary library's function it needs. `adaptive_en` stands under
    EN 16798-1:2019 and draws the adaptive chart. `phs` stands under ISO 7933:2023: six entries (`tdb`, `tr`, `v`,
    `rh`, `met`, `clo`), `posture` a choice starting at standing, its other inputs the library's defaults; its table
    is `d_lim_t_re`, `d_lim_loss_50`, `d_lim_loss_95`, `t_re` and `sweat_loss_g`; its scan is `t_re`. Wind chill
    waits for a ruling on an input the library takes in another unit, and the other models without a classified
    output for the next round. (13) **Phase 5d keeps the Time-series page and PHS's chart over time**; the PHS
    declaration and the library's port leave it. Where the page stands in the sidebar, under Explore by the user's
    preference, is that phase's grilling. (14) Rules 8, 9 and 12, the reading of USYD-151 and what waits on upstream
    are put to the project lead on Linear; nothing waits for the answer, and a rule he answers otherwise is revised.
    Rejected: the deployed tool's 0–4 m/s and 0–4 clo, numbers the library does not hold; the bound converted by the
    metabolic rate, withdrawn on 2026-10-28 and USYD-129's complaint; reading axis ranges and table columns off the
    model info; a legend label or a dashed outline for a zone's edge that is a bound; sampling the air-speed axis in
    0.1 m/s steps, which hides the jump as the deployed chart does; three neutral slots told apart by marker shape; a
    separator between slots only; Band Edges generated from the scanned range, which the model does not have; a
    continuous colour field with a colour bar, labelled isolines, or both, each a second way of painting a scan (the
    isolines can be added later without changing rule 8); a declaration with no chart, which branches wherever a chart
    is read; `adaptive_en` under ISO 7730, a grouping the model info does not give; two specs, one waiting on the
    project lead.
    **Noted 2026-11-24 (close-out; `.scratch/frontend-review-round-2-remaining/` ticket 12).** Built on the
    integration branch `round-2-remaining` from `561f8b7`: `5bc98f8` (rule 1; ticket 01), `31949dd` (rule 2),
    `a727a36` (rule 3), `a496332` (rule 4; ticket 02), `421b1de` and `cadbd62` (rule 6; ticket 03), `2aa2eda` (rule 7;
    ticket 04), `e210659` and `3c67f4c` (rule 8; ticket 09), `8f2c0c8` (rule 9; ticket 10), `a749273` (rule 10; ticket
    11), `21b5d5a` (rule 11; ticket 06), and for rule 12 `933987b` (Heat Index (Schoen); ticket 05), `d6120d9` and
    `3858914` (UTCI), `974cb51`, `4a009b4` and `aec92e1` (the Discomfort Index; ticket 07), `2fb344d`, `e3b9d6f` and
    `27ad6bf` (Adaptive (EN 16798-1); ticket 08), `b412243`, `6e1607e` and `0dc423e` (PHS); the code review's fixes
    `b5ab8e9` to `6525fdf`. Walked on `6525fdf` at 1440 × 900 (`12-walk/walk.txt`). Rules 1, 2, 3, 6, 9 and 11 hold as
    written: `correctedEntryBoundFor` returns the row for `takenByModel` in either mode (`core/applicability.ts:200`),
    `kindBounds` keeps `airSpeed: { min: 0 }` alone of the two (`core/quantities.ts:59`), and the walk reads "≥ 0 m/s"
    under Adaptive (EN 16798-1)'s air speed; slot 1 is `FOREGROUND` (`core/palette.ts:12`), its marker drawn
    `rgb(15, 23, 42)`; `hasChartCardOn` (`core/page.ts:36`) leaves PHS's Standard page without a Chart card; a row in
    another unit keeps it (`unconvertedUnitFor`, `core/units.ts:155`). Rule 5 needs no code, and rule 13 is Phase 5d's.
    It says more or other than the code in six places. Rule 4's "a grid cell a Comfort zone leaves out for a broken
    bound says so": a zone leaves out a cell for any range row (`core/charts/scan.ts:137`), while the readout's lines
    drop a warning only a hair past its bound (decision 56), so 2 cells of PMV (ASHRAE 55)'s tr × v chart and 6 of its
    v × met chart at the default slot are left out with no line; the user accepted it (ticket 02's Ruling). Under
    Compare each line is labelled by its slot ("Input 2 · Relative air speed must be ≤ 0.26 m/s" at 22 °C and
    14.4 g/kg, walked). Rule 7's "the Image draws it": the separator is a legend entry with no text and Plotly's
    `line-ns` marker (`ui/charts/plotlyImage.ts:243`), three in a three-slot Image; once Plotly's legend wraps, each
    takes a cell as wide as the widest entry, at Single column a row of its own, about 57 px of legend more (ticket 04's
    Comments; open for the user, open-points D31). Rule 8's "the app generates no Edge": the first Edge the person adds
    starts at slot 1's current value of the scanned output, 37.5 °C on PHS's defaults (walked), and at 0 where the slot
    has no number; the one band's upper end is `Infinity` (`core/bands.ts:41`), written `null` in a link and the kept
    text (`chartJson`, `core/shareLink.ts:196`), and a value on an Edge belongs to the band above. Rule 10 builds the
    choice, but a text that lacks it is refused by decision 88 rule 4 (`core/shareLink.test.ts`, "refuses a slot that
    lacks it"), where the spec's story 70 said it opens at the default (open-points D29). Rule 12's "each a declaration
    and a registry line after the quantities, the palette row and the Temporary library's function it needs" says less
    than the diff: each model's commit also adds it to the test tables that list the registry by hand
    (`core/modelDeclaration.test.ts`'s calculators, `routes/routeModels.test.ts`, `tests/browser/layout.behaviour.ts`,
    and for Adaptive (EN 16798-1) and PHS `state/sessionTestReaders.ts` and session tests), and the prerequisites
    include two display kinds in `core/units.ts` (minutes, grams) and the cooling effect's onset exported from
    `temporary-library/adaptive_ashrae_zone.ts` (open-points D28). And the Discomfort Index's function rounds `di` with
    no switch, so that model is exempt from decision 38's unrounded test and Explore scans the rounded index (ticket
    07's Ruling). Rule 1's "B33 closes at its source" holds for PMV (ISO 7730), but PHS, whose `tr` and `met` have no
    row and so no bound, reaches the same kind of throw: `met` −500 and `tr` 1e15 throw in the app ("Max iterations
    exceeded", "division by zero"), the result row then stays at the last result and later commits recompute nothing
    (walked, step 6; open-points B41, D26). No rule is left unbuilt. Not in the rules: PHS's Explore scan takes 295 to
    304 ms per commit (ticket 10), decision 29's question; UTCI and PHS read some axis ends off `tdb`'s row, where
    decision 5's revision of this date says axis ranges stay plain numbers. Decision 5's, 27's, 34's, 54's, 57's, 61's,
    66's, 84's and 89's revision notes of 2026-11-23 hold as built. GLOSSARY.md's **Band** and **Band list** are
    corrected for the one band open above, its unnamed readout and its inclusivity; **Applicability**, **Out of
    range**, **Page** and **Option** hold.
    **Amended 2026-12-18 by decision 102 (rule 6).** Rule 6's hue is the one slot 1 starts on, and the one Explore
    draws.
94. **Explore paints one of the outputs a model declares, an output without a Classifier starts on one declared band,
    and two models join.** Taken 2026-11-27 with the user in a grilling after the library moved to `2.0.0-next.4`,
    ahead of the code; revises decision 93 (rule 8), decisions 27 and 61 (a scan's one output), decision 59 (one Band
    list per model) and decision 63 (what a link carries of the chart settings), and extends decision 73 (rule 8) and
    decision 84 (rule 6).
    Facts. In `2.0.0-next.4` eight model infos classify an output: the six registered, and `humidex` (`discomfort`
    cuts `humidex`) and `sports_heat_stress_risk` (`recommendation` cuts `risk_level_interpolated`)
    (`.scratch/library-classifiers-2026-11-27.md`). A Classifier holds `edges`, `labels` and `right`, and does not
    name the output it cuts. `sports_heat_stress_risk`'s `sport` input is of kind `instance` with no `allowed` list;
    the library exports the 34 sports as `Sports`. `phs` is the one registered model that scans an output without a
    Classifier (`models/phs.ts`). `removeEdge` returns the list unchanged for its only band (`core/bands.ts`).
    pythermalcomfort's `ThresholdPlot.set_regions` takes its thresholds from the caller (decision 93's facts), so a
    default Edge has no upstream source.
    Rules. (1) **A scan declares the outputs Explore may paint**, in the model file, each with the classified output
    whose Classifier cuts it or, without a Classifier, a default Edge. The first is the output a model starts on and
    the one Standard scans for its Comfort zones. PMV (ASHRAE 55) and PMV (ISO 7730) declare `pmv` and `ppd`; `phs`
    declares `t_re`, `t_cr` and `t_sk`; every other scanning model declares one output. (2) **An output without a
    Classifier starts on one band**: no label, a colour of the sequential family, up to its declared Edge, with
    nothing painted above it. The Edges first declared are placeholders the user may change: `ppd` 10 %, `t_re` 38 °C,
    `t_cr` 38 °C, `t_sk` 36 °C. The band open above, and the first Edge at slot 1's value, go. (3) **A Band list never
    holds fewer than one band**; the last band may have no colour. (4) **One Band list per declared output**, kept in
    the session's chart settings per model. (5) **The Bands dialog chooses the output**, by a select shown when the
    model declares more than one; the choice is part of the Draft, and Apply writes it with the list. (6) **The Band
    list of an output without a Classifier is unset until one is applied.** Whenever Explore shows such an output
    unset, however it was reached, the chart paints the default band and the Bands dialog opens, with a line saying
    the output has no bands of its own. Apply sets the list, changed or not; Close leaves it unset. The dialog opens
    after a switch's question is answered yes, never over it. (7) **A share link carries the model's chart settings as
    the session holds them**: the chart, its axes, the output painted and every applied Band list. A list never
    applied is not written. (8) **`humidex` and `sports_heat_stress_risk` join.** `sport` is a choice whose values
    are the keys of the library's `Sports`, each shown by a label derived from its key; a choice that reads a library
    object other than the model info lands ahead as its own commit. `humidex`'s `model` is a choice starting at the
    info's default, `rana`. (9) The Bands table's row buttons stand clear of the row's top edge, in the shared
    `.bands-table` rules.
    Rejected: two bands split at the model's output for its declared default inputs, and a first Edge at slot 1's
    current value, neither a number the model file shows; every numeric output of the model info, 18 for
    `two_nodes_gagge`; the numeric columns of `table`, which ties what a chart paints to what the result table shows;
    a warning dialog of its own ahead of the Bands dialog, a third modal after a switch's question (modal dialogs
    "interrupt the user's workflow", https://www.nngroup.com/articles/modal-nonmodal-dialog/); the dialog opening on
    an in-app action alone, which leaves an unset output reached by a reload silent; a link carrying the painted
    output's Band list alone.
    **Noted 2026-11-27 (close-out; `.scratch/explore-outputs-and-default-band/` ticket 08).** Built on the integration
    branch `explore-outputs-and-default-band` from `64c931a4`: `9fd930bd` (rule 1's list, every reader on its first
    entry; ticket 01), `3d178808` and `fe12b3f1` (rule 9; ticket 02), `381157b3` and `8ec1e8b8` (rules 2 and 3;
    ticket 03), `0d860f98` and `175faf82` (rule 1's entries for the PMV models and PHS), `81fa1733` (rules 4, 5 and 7;
    ticket 06), `117e913f` and `1cf1b25d` (rule 6; ticket 07), and for rule 8 `ea393dd5`, `5d70567f`, `483f03e7`,
    `8434f30c`, `205e3e41`, `0a179049` and `86a73588` (Humidex; ticket 04), and `ecaf0522`, `35810d12`, `69fb0310`,
    `beac4772`, `cf1448cf`, `19fbb213`, `404a8c68`, `9ea94e6e`, `0cb82d64` and `ce6d7de7` (Sports heat stress risk;
    ticket 05). Walked on `1cf1b25d` at 1440 × 900 (`08-walk/walk.txt`). Rules 1 to 5 and 7 hold as written: an
    output is found among the declared ones by `scanOutputOf` (`core/modelDeclaration.ts:453`); an output without a
    Classifier starts on `bandListUpTo` (`core/bands.ts:41`), coloured `#fecc5c` (`bandColorWithoutClassifier`,
    `core/bandPalette.ts:91`; *superseded 2026-11-27 by rule 2's revision of that date: `#e2e8f0`*), and no `Infinity` is left in `core/bands.ts` or `core/shareLink.ts`; Standard cuts its
    Comfort zones from the first output alone (`core/charts/scan.ts:162`), and the walk's Standard page of PMV / PPD
    (ASHRAE 55) draws the same 51 paths after Explore painted PPD as in a fresh tab. It says more or other than the
    code in six places. Rule 6's "never over it" holds for the switch's question and the link's
    (`TabControls.linkWaiting`, `state/openSession.ts:40`), but a back or forward that lands an unset output while the
    Image dialog is open opens the Bands dialog over it (ticket 07's Comments): that part of the rule is unbuilt, left
    to the code review's fixes. Rule 6's "however it was reached" is two hooks (`routes/ExplorePage.svelte:56-78`): the
    page's first showing, which a reload, coming from Standard, the Session's Reset and a link's yes each reach by
    building the page again, and each later Explore address that lands another model's chart; picking an unset output
    in the Output select shows its line in the open dialog. Walked: Apply, then a reload, opens nothing; Close, then an
    input, opens nothing; Close, then a reload, and the Session's Reset after an Apply, each open it. Rule 7 with
    decision 88 rule 4: a Standard-page link written before this change is still taken, its text being the new
    Standard shape byte for byte, while every earlier Explore link and kept Session is refused (ticket 06). Rule 8's
    labels from a key give "Mtb" for `MTB` and "Oztag" for `OZTAG`, while a choice read off the info's `allowed` list
    shows its values as spelled, Humidex's "rana" and "masterson" (`choiceLabelOf`, `core/modelDeclaration.ts:508`),
    under the label "Formula" (`copy.formula`), which no rule names. Rule 8 needed three things it does not name: the
    sports model takes `vr` and no `met`, so `hasAirSpeedGroup` (`core/modelDeclaration.ts:539`) now needs both, and
    `underEntryModes` (`core/slot.ts:183`) takes the model so that a declared `vr` is held as entered (`9ea94e6e`), a
    reading of decision 48's rejected option the user has not confirmed (open-points D37); a `riskLevel` kind
    (`35810d12`); and a longer timeout for two registry-wide tests (`0cb82d64`). The sports model's own commit
    `ce6d7de7` also edits `routes/routeModels.test.ts` and `tests/browser/layout.behaviour.ts`, which list ISO
    7933:2023's models by hand (open-points D36). Rule 9's cause was the controls' wrapping, not the cell's padding:
    each pair stays on one line and a cell's block padding is 0.25rem (`app.css:603-608`); every control of a refused
    row stands 36.5 px from both of its edges (walked). At a 390 px window the table scrolls sideways further than
    before, 474 px of table in 311 px against 364 px (ticket 02's Comments; open-points D40). And the Facts' "`phs` is
    the one registered model that scans an output without a Classifier" no longer holds, rule 1 giving `ppd` a
    default Edge on both PMV models. Rule 2's Edges stand in the model files as "given by no standard", but `phs` ends
    `d_lim_t_re` where `t_re` reaches 38 °C (`jsthermalcomfort` `lib/esm/models/phs.js:722`), so the rectal Edge is
    the library's own limit (open-points D39). Not in the rules: Humidex under `masterson` at 25 °C and 0 % shows the
    badge "Heat stroke probable" and "—" for a `null` humidex, its marker on the "Little or no discomfort" fill
    (walked; D34); `sports_heat_stress_risk` throws "Max iterations exceeded" at inputs the page takes (`tr` −100 °C
    with `vr` 1000 m/s), an uncaught page error, as PHS does (D35, D26); its Explore scan takes 576 to 603 ms in
    Chromium (ticket 05), about twice PHS's (D33). Decisions 27's, 59's, 61's and 63's revision notes of this date hold
    as built. GLOSSARY.md's **Option** is corrected for a choice read off a library object; **Band**, **Band list**,
    **Classifier**, **Session** and **Draft** hold.
    **Noted 2026-11-27 (the code review's fixes, after ticket 08).** `52262a05` builds rule 6's "never over it" for
    the Image dialog: a showing while it is open is dropped, and the next showing opens the Bands dialog.
    `TabControls.linkWaiting` is now `isLinkQuestionOpen` (`412a9887`), `scannedOutputOf` is `requireScannedOutput`
    (`eefb0d59`), and `bandColorWithoutClassifier` calls the sequential rule (`3e997d11`). *Superseded 2026-11-27 by
    rule 2's revision of that date: `bandColorWithoutClassifier` is the palette's `border` and calls no rule.* A
    choice's values come from the info's `allowed` list first (`7b431e6b`). ISO 7933:2023's group checks read the
    registry (`5cd54c56`), so D36 is settled.
    **Revised 2026-11-27 with the user (rule 2; `.scratch/explore-outputs-follow-up/` ticket 01).** Rule 2's "a colour
    of the sequential family" is replaced: an output without a Classifier starts on one band of the interface's
    slate-200, `#e2e8f0`, filled opaquely. The band palette names it `bandColorWithoutClassifier` and points it at the
    palette's `border` (`core/bandPalette.ts:91`), so the app holds that hex once, and its test holds it apart from
    every colour of RdBu and YlOrRd. The sequential colour was `#fecc5c`, Sports heat stress risk's first band, so a
    band no Classifier named looked like one a Classifier did. The legend item, the hover readout, the Edge line and
    the Bands dialog are unchanged and show the grey. An applied Band list keeps the colours it holds: no kept
    Session or link is rewritten, and a text written before keeps `#fecc5c`. GLOSSARY.md's **Band** and **Band
    list** hold: the grey band has a colour, so it is coloured, not uncoloured.
    **Noted 2026-11-27 with the user (`.scratch/explore-outputs-follow-up/` ticket 06).** The close-out's open questions
    are answered. The choice labels stand as built: "Mtb", "Oztag", an `allowed` list's values as spelled ("rana",
    "masterson", "standing"), and the label "Formula" (D41). The new quantities' labels stand in the quantity table,
    `core/quantities.ts`, where every quantity label is (`:133-134`, `:145-146`, `:157-161`); the "Copy" line of
    `.scratch/explore-outputs-and-default-band/spec.md`, which put them in the copy module, was wrong. After "no" to a
    share link's question no Bands dialog opens, even where the kept Session's painted output is unset, since a no is
    not a showing (`routes/ExplorePage.svelte:50-62`). A refused row's controls stay centred, the same gap above and
    below (that spec's story 53; `tests/browser/bands.behaviour.ts:69`). The sports scan's 576 to 603 ms stands under
    the ruling of 2026-09-29, with no Worker, row-sliced scan or cache (D33). At a 390 px window the Bands table scrolls
    further sideways, 474 px of table in 311 px, accepted (D40). Humidex under `masterson` at 25 °C and 0 % is kept:
    pythermalcomfort 4.8.1 returns `humidex` NaN and "Heat stroke probable", and the library's `2.0.0-next.4` `null` and
    the same label (D34). `sports_heat_stress_risk` and `phs` throwing at inputs the page takes, an uncaught page error,
    is known behaviour, and the app writes no input ranges of its own (D35, D26); an issue text asking pythermalcomfort
    to publish ranges for the two is drafted for the user and posted nowhere (ticket 07). Decision 48's note of this
    date settles D37. Rule 2's Edges are reworded in the model files (D39): the rectal temperature's 38 °C is the value
    at which the library's `phs` ends `d_lim_t_re` (`lib/esm/models/phs.js:722` in `2.0.0-next.4`), and the core
    temperature's 38 °C, the skin temperature's 36 °C and PPD's 10 % are chosen in the file. The page names no standard
    for any default Edge: the default band has no label (`core/bands.ts:41-43`), and the dialog's line for an unset
    output names none (`text/copy.ts:241`).
    **Noted 2026-11-28 with the user (`.scratch/explore-outputs-follow-up/` ticket 02).** UTCI's quantity label is
    "UTCI", as PMV's and PPD's are, where it was "Universal Thermal Climate Index" (`core/quantities.ts:119`), so the
    Bands table's Edge heading reads "Upper edge, UTCI (°C)" on one line.
    **Noted 2026-11-28 (close-out; `.scratch/explore-outputs-follow-up/` ticket 08).** Built on the integration
    branch `explore-outputs-and-default-band` from `7c997b47`: `f94217a3` (rule 2's grey; ticket 01); `32ba4124` (the
    Bands table's Label column takes the rest, the Edge box `6.5rem`; ticket 02), and `8337dc19` (an Edge heading
    wrapping past `15rem`, removed in `2348d980`); `998d3eb5` and `ca1e6060` (decision 76's select height; ticket 03);
    `9e71117c` (a value list without a search box takes the arrow keys and Enter; ticket 04); `e8a67ad9`, `0f0b5bca`
    and `66b0c20c` (decision 76 rule 1's revision; ticket 05), then `38868989` and `db442c56` (the opening
    highlight); `f83de41b` and `b8ae9fe5` (the rulings of 2026-11-27; ticket 06). Ticket 07 changed no tracked file.
    The code review's three fix passes are `da26917a`, `dd2f91b4`, `41275b60`, `9866bb27`, `69805391` and
    `2348d980`; `d94b5e5d`, `ce4990b9`, `55f634fe`, `62c0309e` and `2d8bda1c`; and `97dd8793` and `02511b8e`. The
    close-out's comment fixes are `96b6c39d` and `1b041373`. Walked on `1b041373` at 1440 × 900, the Model select at
    1440 × 400 (`08-walk/walk.txt`). The notes of tickets 01, 03, 05 and 06, and decision 94's note of 2026-11-28
    on UTCI's label (`core/quantities.ts:119`), hold as built; they say other than the code, or less than the rulings,
    in three places. Decision 48's note cites the registry-wide test at
    `core/modelDeclaration.test.ts:266-270`: its reader is `:267-271`, called at `:401`. Decision 94's note of
    2026-11-27 from ticket 06 gives the Bands table at 390 px as 474 px of table in 311 px: that is PMV (ASHRAE 55)'s,
    while UTCI's is 501.3 px since its label became "UTCI" (ticket 02's Comments). Decision 76's notes leave
    out two of the rulings of 2026-11-28 on ticket 05: a choice's button fills its Slot's column, where the select's
    trigger was as wide as its text (`.choice-list-trigger`, `app.css`), and the chosen value's check mark is visual
    alone, the item's `aria-selected` being bits-ui's highlight, so a screen reader hears the value from the button's
    text. Decision 76's note from ticket 03, that the rule holds for every select, holds because each select it names
    (the Model select, the chart-type select, the x- and y-axis selects, the Bands dialog's Output select and the
    calculators' Posture select) draws the generated `select-content.svelte`, whose content is
    `data-slot="select-content"` (`:28`); the browser checks the Model select alone. GLOSSARY.md's **Band**,
    **Option** and **Preset** hold: the grey band is coloured, a
    choice's values are still the allowed values or the exported object's keys, which the entry names and the new
    button does not change, and choosing a Preset still enters its number, its list marking none chosen.
    **Noted 2026-11-30 with the user (the review before the merge into `dev`).** UTCI's quantity label heads UTCI's
    Result table column too (`ui/results/ResultTable.svelte:75`), so the column reads "UTCI", where
    `.scratch/explore-outputs-and-default-band/spec.md`'s Out of Scope kept the Result tables of the existing models
    unchanged; the user accepts it.
    **Amended 2026-12-07 (decision 98, rule 5).** Rule 6's "a line saying the output has no bands of its own" is
    replaced: the line is the dialog's description, under the title, and reads "This model has no default bands for
    <output>. Select an output and define your own."
    **Noted 2026-12-07 (jsthermalcomfort `2.0.0-next.6`; the project lead's review, USYD-160).** From `2.0.0-next.6`
    on `SPORTS_HEAT_STRESS_RISK_INFO.standards` is `[]` (`.scratch/library-sports-standard-reply-2026-12-07.md`), so
    rule 8's sports heat stress risk has no Standard page and is reached through Explore alone, under Other in the
    model select; ISO 7933:2023's page holds PHS alone. The address its Standard page had,
    `/standard/iso-7933-2023/sports-heat-stress-risk`, names no model and opens the default model. The app's code
    did not change for it: the model file's comment and the model's tests did.
    **Noted 2026-12-14 (the review of 2026-12-14, finding 8; `.scratch/review-2026-12-14/report.md`).** Rule 6 and
    decision 84 (rule 6) do not say what becomes of a Bands dialog left open while back or forward lands another
    model on Explore. Until this note it stayed open on the Draft of the model that was left: its Apply wrote that
    model's chart settings, and its Output select, offering the outputs of the model now shown, stood blank. Now
    each later showing of another model's chart first closes an open Bands dialog and drops its Draft, as Close
    drops one, so an output that was unset stays unset; rule 6 then judges the model shown, and the dialog opens
    only where that model's painted output is unset. The page's address follower does it
    (`routes/ExplorePage.svelte`), by the dialog's `close` ahead of the opening by itself. The Draft is not
    derived from the chart given to the dialog, compared by identity: the Session keeps one `ChartState` per model,
    so a return to the model that was left would bring back the Draft dropped. GLOSSARY.md's **Draft** and **Band
    list** hold.
    **Noted 2026-12-17 (jsthermalcomfort `2.0.0-next.8`).** Yehui decided. Overrides the note of 2026-11-27 that keeps
    Humidex under `masterson` at 25 °C and 0 % (D34): pythermalcomfort 4.9.0 gives no discomfort where `humidex` is NaN,
    and the library `null` for both, so both cells read "—". The run completes, so its row has no icon and no toast.
    **Amended 2026-12-18 by decision 102 (rule 7).** Rule 7's link carries the chart's Shown ranges too.
95. **The temporary library is retired: its inverse functions move into jsthermalcomfort, its zone functions into the
    app.** Taken 2026-12-02 with the user in a grilling, ahead of the code, and revised in place the same day after
    the library session's reply and `2.0.0-next.5`, before any ticket; revises decision 24 (a member may stay for
    good), decision 21 (rule C) and decision 62 (rule 2). The lead agreed on 2026-12-02, as the user reports it, to
    the three inverse functions moving into jsthermalcomfort. The two zone functions staying in the app was decided
    with the user in the library session's grilling.
    Facts. At `2c9a5df1`, `src/temporary-library/` holds four files, each with its test file:
    `v_relative_inverse.ts`, `clo_dynamic_inverse.ts` (`clo_dynamic_ashrae_inverse` and `clo_dynamic_iso_vr_inverse`),
    `adaptive_ashrae_zone.ts` and `adaptive_en_zone.ts`. pythermalcomfort `v4.8.1` (`a0e7ae2`) has no function for any
    of them, searched for `inverse`, `zone` and `polygon`: it computes Adaptive's bands inside `AdaptivePlot.plot`
    (`plots/matplotlib/adaptive.py:555-587`), and jsthermalcomfort does not port `plots`
    (`../jsthermalcomfort/docs/deviations/README.md:211`). jsthermalcomfort `2.0.0-next.4` already exports four
    helpers pythermalcomfort has no function for: `rh_from_dew_point`, `rh_from_vapour_pressure`, `rh_from_wet_bulb`
    and `clo_dynamic_iso_vr` (`../jsthermalcomfort/docs/migration-v2.md:348-349`). Up to `2.0.0-next.4` two files
    restated a number the library held unexported: `v_relative_inverse.ts:9` the 0.3 m/s per met, and
    `adaptive_ashrae_zone.ts:53` the 25 °C at which the cooling effect starts. The library session's reply
    (`.scratch/library-temporary-library-reply-2026-12-02.md`) takes the three inverse functions and declines the two
    zone functions: the library gives a model's limits as data and never as geometry, a classifier on a labelled
    output and `interval` on `pmv_ppd_ashrae`'s `compliance`, and `adaptive_ashrae` and `adaptive_en` already return
    the limits at one running mean. `2.0.0-next.5` (`.scratch/library-2.0.0-next.5-2026-12-02.md`) exports from the
    package root `v_relative_inverse`, `clo_dynamic_ashrae_inverse` and `clo_dynamic_iso_vr_inverse`, with the app's
    names and signatures, and `ADAPTIVE_COOLING_EFFECT_ONSET`, `{ to: { unit: "°C", applicability: { min: 25 } } }`,
    which `adaptive_ashrae` and `adaptive_en` read (`../jsthermalcomfort/src/_internal/adaptive_cooling_effect.ts:11`,
    `:30`). It exports neither the 0.3, `ACTIVITY_AIR_SPEED_PER_MET`
    (`../jsthermalcomfort/src/environment/v_relative.ts:5`), nor any zone function or zone type. The app is on
    `2.0.0-next.5` since `2c9a5df1`.
    Rules. (1) **The three inverse functions move into jsthermalcomfort, in `2.0.0-next.5`.** The two zone functions
    stay in the app, replaced by one tracer in `core/charts/`: the library gives a model's limits as data and never as
    geometry (the library session's reply, 2026-12-02). (2) **The move is a file cut**, asked for in one handoff
    (`../jsthermalcomfort/.scratch/comfort-tool-temporary-library-2026-12-02.md`): the three inverse functions' names,
    signatures, types and behaviour and their two test files as they are, each name the app imports reachable from the
    package root. Where the files go in the library and their deviation register rows are the library session's. (3)
    **The 0.3 is defined once in the library and no entry point exports it. The 25 is the library's export
    `ADAPTIVE_COOLING_EFFECT_ONSET`**, which `adaptive_ashrae`, `adaptive_en` and the app's adaptive chart read. (4)
    **The temporary library is retired once the app is on `2.0.0-next.5`**: the app imports the three inverse
    functions and the onset from `jsthermalcomfort`, and `src/temporary-library/`, its lint boundary
    (`eslint.config.js:49`, `:355`), GLOSSARY.md's **Temporary library** and AGENTS.md's "a Temporary-library
    function" go once the directory is empty, not before. (5) **Rule C of decision 21 reads**: a standalone
    calculation neither library has that returns SI numbers is built in jsthermalcomfort through a handoff, and the
    app uses it from a prerelease. One that returns chart geometry is app code, reading every number off the library;
    a number the library holds unexported is asked for as data through a handoff. Where the library session declines a
    number function, its reply is recorded on the decision and the function is app code. (6) **The adaptive chart
    declares its Comfort zones as data**, `comfortZones: { output, lower, upper }[]`, three quantities each.
    `core/charts/` traces each zone from the declaration's `run` at the two ends of the x range, below the cooling
    effect's onset and at it, and returns a `TracedRegion`, which the scanned charts' zone painter paints. `limits`,
    `ZoneLimits` and `ZoneRequest` go.
    Rejected: keeping the two inverse files in the app, since the four helpers above already break decision 24's
    condition, a library kept at pythermalcomfort parity; exporting the 0.3 from the library ahead of the move, a
    public constant for an interim alone; moving later, which keeps both restated numbers until then; keeping the
    empty directory and its lint boundary, no calculation waiting for it; an issue on pythermalcomfort, there being
    no value on which the libraries disagree; scanning the adaptive chart, since a region tracer over a grid cannot
    hold the part of a zone narrower than a cell, and a scanned zone leaves out every cell whose run breaks a bound;
    moving the two zone files into core as they are, which keeps two near copies and the Declarations' adapters.
    **Noted 2026-12-02 (close-out; `.scratch/temporary-library-retirement/` ticket 05).** Built on the integration
    branch `temporary-library-retirement` from `2c9a5df1`: `0740a503` (this decision's revision and the notes on
    decisions 21, 24 and 62; ticket 01), `2561c9ef` (rule 4's three inverse functions imported from
    `jsthermalcomfort`; ticket 02), `b8c2494f` (the adaptive chart paints its Comfort zones with the scanned charts'
    `zonePathsFor`; ticket 03), `dbf0b1e0` (rules 3 and 6: `comfortZones`, the tracer `adaptiveZonesOf` in
    `core/charts/adaptiveZones.ts`, the onset read off `ADAPTIVE_COOLING_EFFECT_ONSET`, the two zone files deleted;
    ticket 04), and ticket 05's commit, which removes the directory's lint boundary, GLOSSARY.md's **Temporary
    library** and AGENTS.md's "a Temporary-library function", and brings CODING_STANDARDS.md's rule 3 in line with
    rule 5. The decision says more or other than the code in
    three places. Rule 4 cites the lint boundary at `eslint.config.js:49` and `:355`, which ticket 05 removes. Rule
    6 runs the model "below the cooling effect's onset" for the base limits: the tracer runs it at the lowest y of
    the chart's Axis range (`core/charts/adaptiveZones.ts:73`), 10 °C on both registered charts, below the onset;
    on a chart whose y range starts at or above the onset both pairs of runs give the shifted limits, and each upper
    limit is the shifted line end to end. The Rejected list named "merging `AdaptiveAshraeBand` and
    `AdaptiveEnCategory` during the move", a move of the zone files into the library; the zone files were deleted
    instead, with both types, so the clause is removed. Outside the decision, the Consequences bullet that calls
    `src/temporary-library/` "a third lint boundary beside `core/` and `ui/charts/`" names the same removed boundary,
    and the one that sanctions `adaptive_ashrae_zone`'s read of the running-mean bound names a deleted file.
96. **Every region's boundary is where membership flips, bisected on the run: a limit and an Edge are no longer
    interpolated.** Taken 2026-12-03 with the user in a grilling, ahead of the code. Amends decision 78 rules 1, 3 and 7
    and withdraws its rejection of "bisecting the limit too"; amends decision 27's reasons and ADR-0001's acceptance
    criterion 3. Decisions 28 and 29 stand. The measurements are in `.scratch/region-bisection/evidence/`.
    Facts. Decision 27 reasoned from "the unrounded SI value". Two registered models' functions round their number
    themselves and take no `round_output`: `sports_heat_stress_risk` floors `risk_level_interpolated` to one decimal and
    `discomfort_index` rounds `di` to one (jsthermalcomfort `2.0.0-next.5`,
    `lib/esm/models/sports_heat_stress_risk.js:437` and `discomfort_index.js:88`; pythermalcomfort `master` at
    2026-12-03, `sports_heat_stress_risk.py:167-173, 425` and `discomfort_index.py:24-27, 83`). On Sports heat stress
    risk's dynamic chart of `tdb` against `rh` (Running, `tr` 25 °C, `vr` 2 m/s), 145 of the 197 Edge crossings that
    decision 78's interpolation places fall exactly on a grid point, and the three drawn Edges lie up to 0.30, 0.16 and
    0.50 °C from the model's own thresholds, 0.15, 0.03 and 0.23 °C above them on average, so a band is painted past the
    temperature where the model leaves it. With the floor removed from a copy of the function the Edges still lie up to
    0.27, 0.10 and 0.20 °C away: the level is piecewise linear in `tdb` and its slope changes at each threshold
    (`sports_heat_stress_risk.js:416-431`). Bisecting the same crossings eight times on the run places every one within
    0.001 °C (`sports-edge-error-shipped-unfloored-bisected.txt`). 122 of the Discomfort Index's 349 crossings fall on a
    grid point; none of PMV (ASHRAE 55)'s 315 does (`band-crossings-per-model.txt`). pythermalcomfort's `plots` bisects
    one boolean predicate for both of its kinds of boundary, `output >= threshold` and `isfinite(output)`
    (`plots/matplotlib/_boundaries.py:13-21`). A prototype of rule 1 (`scan.one-rule.prototype.ts`) takes
    `core/charts/scan.ts` from 350 lines to 281. Against it `npm run check`, `npm run lint` and `npm run build` pass,
    the 220 browser tests pass, and 32 of the 1 535 unit tests fail, in seven files, each on an assertion that the
    number interpolated at a Band line's vertex equals the Edge; the tests of criteria 3a, 3b and 3c pass unchanged.
    Bisecting a Comfort zone's limit moves it by at most 0.04 px on PMV (ISO 7730)'s psychrometric chart and by 0.19 px
    or less on average on the other three zone charts, on a plot of 1 100 by 650 px; the two largest moves, 6.5 px and
    2.2 px, are in cells where PMV (ASHRAE 55)'s number jumps, from 0.502 to 0.600 above saturation and from −0.588 to
    −0.446 near 0.1 m/s (`zone-limit-shift-px.txt`, `zone-limit-shift-outliers.txt`). One slot's chart, built in node,
    the least of three: PMV (ASHRAE 55)'s Standard psychrometric chart 69 ms before and 95 ms on the prototype, its
    Standard dynamic chart 107 and 127 ms, PMV (ISO 7730)'s 45 and 68 ms and 40 and 78 ms; on Explore, PMV (ASHRAE 55)'s
    dynamic chart 117 and 224 ms, UTCI's 48 and 105 ms, the Discomfort Index's 37 and 74 ms, Sports heat stress risk's
    604 and 1 114 ms (`build-time-shipped.txt`, `build-time-one-rule.txt`). At `GRID = 51`, eight, six, five and four
    halvings build Sports heat stress risk's chart in 1 030, 929, 879 and 857 ms and leave a vertex at most 0.06, 0.10,
    0.22 and 0.41 px from the flip on average over three charts (`grid-51-by-bisections.txt`). At six halvings, grids of
    26, 31, 41, 51 and 76 points build it in 343, 423, 678, 929 and 1 858 ms and leave the boundary between two vertices
    up to 0.49, 0.29, 0.28, 0.20 and 0.20 px off on average; the worst single point is 1.6 to 6.0 px at every grid
    (`six-bisections-by-grid.txt`). At 26 and 31 points a band of Sports heat stress risk holds no grid point in some
    rows, 4 of 26 and 2 of 31 for Walking at `tr` 25 °C, and in none at 41 or 51 over three sports and three `tr`
    (`narrow-bands-by-grid.txt`). A temperature is entered in steps of 0.1 °C, a percentage in 1 %, an air speed in 0.05
    m/s (`core/units.ts:63, 83, 91`).
    Rules. (1) A region is a membership test on a run, as decision 78 rule 1 has it: a Comfort zone's is a finite number
    within its limit from a run with no `warnings` row, a Band's a finite number in its interval at the Classifier's
    inclusivity. Between a member grid point and a neighbour that is not, the boundary is where the runs between the two
    stop being members, bisected `BISECTIONS` times on the run itself. This one rule replaces decision 78 rule 1's four:
    the interpolated limit or Edge, the bisected bound, the bisected end of a finite number, and "the crossing nearer
    the member". A saddle cell is still settled by running its centre, every run is still the scan's, and the tracer
    still takes data and calls no model. (2) The rule holds for every registered model and for both scanned charts. No
    declaration says whether a model's number is rounded. The adaptive chart is not a scan and is unchanged. (3) A run
    beyond the grid's is kept by its point for as long as the slot's scan is kept, so regions that share a boundary run
    each point once. Applying an edited Band list runs the model at the crossings of its Edges; the grid is not scanned
    again, and the hover readout still classifies the stored numbers. (4) `GRID = 51` and `BISECTIONS = 8` stand, with
    no Worker and no cache across scans (decision 29, decision 78 rule 8). (5) The precision accepted is measured in
    entry steps of the axis quantity. On a grid line a vertex is a flip of membership, to 1/256 cell. Between grid lines
    the boundary is straight, and lies within half an entry step of the true one: 0.05 °C, 0.5 % relative humidity,
    0.025 m/s. In a cell where the boundary turns or the model's number jumps it lies within one entry step. Decision 78
    rule 3's "to the interpolation for a limit" goes. (6) Criterion 3 gains 3d, which 3c already is for a bound: for
    every registered model's scanned charts, every vertex of a traced Comfort zone or Band that lies on a grid line has
    a run one bisection step to one side that is a member and a run one step to the other side that is not. A test that
    reads the registry holds it. Sports heat stress risk's own test file holds its three Edges, on every grid row, to
    the `t_medium`, `t_high` and `t_extreme` the same run returns, within the 0.05 °C those outputs' rounding leaves.
    The tests that hold a Band line to the number interpolated at its vertices are rewritten to 3d. 3a and 3b stand. (7)
    Nothing is asked of pythermalcomfort or jsthermalcomfort, and the result table shows the library's rounded number as
    before.
    Rejected: a finer grid, 2.6 s of runs at 101 points and 10.4 s at 201 with the interpolated Edges still up to 0.20
    and 0.15 °C off (`grid-51-101-201-replica.mjs`), and 76 points with bisection, twice the time with the average error
    between vertices still up to 0.20 px; a coarser grid, which breaks a narrow band at 26 and 31 points and at 41 moves
    decision 28's steps to 0.75 °C and 2.5 % to save 27 % of the slowest chart; four halvings, which save 17 % of it; a
    `round_output` argument asked of pythermalcomfort for the two functions, which needs pythermalcomfort and then
    jsthermalcomfort to change first and leaves Sports heat stress risk's Edges up to 0.27 °C off; drawing Sports heat
    stress risk's Edges from its threshold outputs, right only while x is `tdb`, and a path one model owns; a
    declaration field naming a model whose number is rounded, a field and a term to keep and for the next model to
    remember; bisecting an Edge and leaving a limit interpolated, two rules, the second resting on the zone models'
    numbers happening to be unrounded.
    **Noted 2026-12-03 (`.scratch/region-bisection/` ticket 02).** Built in `1d329c49` (rules 1, 2, 3 and 6) and
    `3b9a568c` (the criterion 3d test helpers named for what they return, and the bisection step shared);
    `core/charts/scan.ts` is 266 lines. Rule 5's "between grid lines the boundary is straight, and lies within half an
    entry step of the true one" rests on the measurements in `.scratch/region-bisection/evidence/`
    (`six-bisections-by-grid.txt`) and on no test; rule 6's tests hold the precision. Rule 3's "regions that share a
    boundary run each point once" is a map of runs by point kept with the slot's scan (`keptRuns`,
    `core/charts/scan.ts:184`), so a point any two regions ask for is run once. The Comfort zones of the scan's first
    output are built, and their crossings bisected, whether or not a chart draws them, on Explore too, as
    `scan.one-rule.prototype.ts` builds them, so the facts' timings include them. Rule 4's measurement, on decision 78's note of
    2026-10-19's slots and settings, median of 7, in two rounds, but of the whole chart spec built with no kept scans
    where that note timed the scan alone
    (`evidence/buildTime.test.ts`, `build-time-ticket-02.txt`): three slots of PMV (ASHRAE 55), the psychrometric chart
    249 and 252 ms before and 297 and 298 ms after with local control off, 236 and 238 ms before and 333 and 328 ms
    after with it on; the air-speed chart 322 and 320 ms before and 368 and 375 ms after off, 308 and 306 ms before and
    414 and 418 ms after on; Sports heat stress risk's Explore dynamic chart of `tdb` against `rh`, one slot, Running,
    `tr` 25 °C, `vr` 2 m/s, 653 and 658 ms before and 1 167 and 1 191 ms after. The runs per chart go from 7 803 to
    9 819 and 10 827 on the psychrometric chart, from 7 995 and 7 971 to 9 315 and 10 803 on the air-speed chart, and
    from 2 601 to 4 177 on Sports heat stress risk's. Before, decision 29's 300 ms line was crossed by the air-speed
    chart and by Sports heat stress risk's; after, by every one of these charts but the psychrometric chart with local
    control off, 2 to 3 ms under it, and Sports heat stress risk's is about four times the line. Nothing was built to win the time back. In a browser
    (`evidence/screenshots/after-*.png`, beside the ones taken before), Sports heat stress risk's three Edges run
    without the staircases, and PMV (ASHRAE 55)'s two Standard charts look as they did. GLOSSARY.md's **Scan**,
    **Band**, **Edge** and **Comfort zone** read true against the code. Outside `docs/adr/`, a search for `interpolat`
    over AGENTS.md, GLOSSARY.md, CODING_STANDARDS.md and `docs/` finds one hit, `docs/rewrite-plan.md`'s dated
    position note of 2026-10-18, a record of that day left as written.
    **Noted 2026-12-17 (jsthermalcomfort `2.0.0-next.8`).** Yehui decided. `sports_heat_stress_risk` takes
    `round_output`, as pythermalcomfort 4.9.0 does, and the model file passes `false` (decisions 18 and 35). Of the
    Facts' two functions that round their number themselves, only `discomfort_index` is left, and rule 7's "the result
    table shows the library's rounded number as before" no longer holds for Sports heat stress risk: its example call
    reads 2.11 and 41.57 °C where it read 2.1 and 41.6 °C. Its three Edges are held to `t_medium`, `t_high` and
    `t_extreme` within one bisection step, where rule 6 allowed 0.05 °C. A level within 0.005 below a whole number
    reads as that number beside the lower band's badge, as any rounded number can.
    **Amended 2026-12-17 by decision 100.** The example call reads 2.1 and 41.6 °C, and a level is shown rounded down to
    one decimal, so a level below a whole number no longer reads as it.

97. **A beta notice stands above the header and holds the link to the feedback survey; nothing closes it.** Taken
    2026-12-07 with the user, on the project lead's request of 2026-12-03: a banner at the top saying that this is a
    beta version and that not all results may be accurate, and a prominent Send feedback link to his survey, ahead of
    his email to the first testers.
    1. `PageFrame` draws the notice as the page's first band, above the header, on the Standard and the Explore page
       at every width: an `aside` in `--warning-tint`, `#fef3c7`, with the text's ink and its link in the brand's
       blue, underlined; hand-made, as the `Alert` primitive is a bordered card with `role="alert"`, not a band. The
       tint is a palette colour of its own (the user, 2026-12-07, after a review by two other models): text reads on
       it at 16.03:1 and the link at 11.55:1, where on `--warning` itself text read at 5.60:1 and a link in the
       brand's blue at 4.04:1, and `--warning` at 15 % and at 25 % over the page rendered `#f3e6d7` and `#f0d9bf`,
       beige and sand. Its line is centred in the window (the user, 2026-12-09; until
       then it started where the header's row does, in the page's frame): the line is no wider than the window and sticks
       to the window's left edge, as centred in the band the link stood outside a 768 px window, whose page is
       1 244 px wide and scrolls sideways. The window's width counts the root's scrollbar gutter (decision 84,
       rule 12), 15 px in Playwright's Chromium: there, at 768 px, the line is 768 px wide over the 753 px that show
       of the page, so its centre stands 7.5 px right of theirs, and with the page scrolled to its end the line
       moves 15 px left, to the band's end. Its words and the survey's address are in `text/copy.ts`. The words are the project lead's, and
       "results" in them stays (the user, 2026-12-07): an exception to GLOSSARY.md's _Avoid_ of "results" for the
       outputs, for this one sentence.
    2. It is called the beta notice. `banner` is the header's WAI-ARIA role, by which the browser tests find the
       header; `notice` alone stays the library's kind of warning (`core/modelRun.ts`).
    3. The Send feedback link stands in the notice, not in the header. The header's Documentation link leaves for
       the sidebar's sheet below `md` (decision 87, rule 2), so a link in the header would be written a second time
       there; the notice shows at every width.
    4. The notice cannot be closed, so the app keeps nothing for it.
    5. The notice's link is the page's first stop by keyboard, and the sidebar's toggle, the header's first control
       (decision 87, rule 1), the second: the Tab order stays the visual one.
    6. The toaster is not moved (decision 84, rule 7). Measured with one toast open: at 1 440 and 768 px the
       toast's top stands at 24 px, in the notice's 29 px, and the toast still lies over the header's right end. At
       1 440 px it is to the right of the notice's words; at 768 px it starts under the line, whose link's box ends
       at 23 px, and its Close button, which stands out past the toast's corner, lies on the notice's words, 120 px
       before the link (measured again 2026-12-09 with the line centred; until then it lay on the link's first
       letters). At
       390 px the notice is two lines, 50 px, and the toast, from 16 to 89 px down and 343 px wide, covers the link.
       Closing the toast uncovers the link.
    7. `tests/browser/betaNotice.behaviour.ts` checks, on both pages at 1 920, 768 and 390 px, the notice's words,
       that it starts at the window's top and ends at or above the header, that it holds no button, its colour and
       its link's, that the link is whole in the window, goes to the survey's address and opens a new tab, that
       the link's row has as much room before it in the window as after it, and, on the Standard page at 768 px, that
       the link stands where it did in the window with the page scrolled 200 px sideways. `layout.behaviour.ts` checks
       rule 5 at 1 440, 767 and 375 px, and `toasts.behaviour.ts` that a toast's top is above the header's and its
       bottom below it.

98. **A yes-or-no output is written in green or red, the adaptive tables lead with theirs under shorter headings, and
    the Bands dialog's notice names the model under the dialog's title.** Taken 2026-12-07 with the user in a
    grilling, ahead of the code, on the project lead's review of 2026-12-03 (`.scratch/frontend-review/README.md`,
    "Round 3 items": USYD-161, USYD-162 and the notice, asked for in that day's meeting). Amends decisions 85 (rules
    3 and 6) and 94 (rule 6); decision 85's rule 1 stands.
    Facts. Measured in Chromium at 1440 × 900 and 1920 × 900 on `f8e961ec`: the result table's region is 693 and
    708 px wide. Adaptive (ASHRAE 55)'s table is 733 px wide with Compare off and 799 px with it on, Adaptive (EN
    16798-1)'s 892 and 952 px, so each scrolls, and its yes-or-no columns, the last, start out of view. A column
    headed with "acceptability" is 101 px wide, the word's width; a limit's column in Adaptive (EN 16798-1)'s table
    is 76 or 77 px. With the columns moved and the headings rewritten in the page as rules 3 and 4 say, Adaptive
    (ASHRAE 55)'s table with Compare on is 693 px wide at 1440 and 708 px at 1920, as wide as its region. Contrast by
    WCAG 2's relative luminance (computed with `node`): `#15803d` 5.02:1 on the background and 4.79:1 on the page's
    background, `#dc2626` 4.83:1 and 4.62:1, `#16a34a` 3.30:1 on the background. The deployed tool writes its
    compliance in green or red (`../comfort_tool/static/js/compare/compare.js:681-686`).
    1. **A yes-or-no output's Yes is written in `success` and its No in `destructive`**, every yes-or-no output
       alike; the dash stays in ink. The word stays, so the colour is never the only sign. This replaces decision 85
       rule 3's "A yes-or-no output stays Yes, No or "—" in ink, with no hue".
    2. **`success`, `#15803d`, joins the palette**, landing ahead as its own commit with the palette's test.
       `destructive` gains a second reading beside decision 85 rule 6's "an entry not accepted": a No.
    3. **The two adaptive tables lead with their yes-or-no outputs**, then the comfort temperature, then the limits:
       Adaptive (ASHRAE 55) `[acceptability_80, acceptability_90, tmp_cmf, tmp_cmf_80_low, tmp_cmf_80_up,
       tmp_cmf_90_low, tmp_cmf_90_up]`, Adaptive (EN 16798-1) `[acceptability_cat_i, acceptability_cat_ii,
       acceptability_cat_iii, tmp_cmf, tmp_cmf_cat_i_low, tmp_cmf_cat_i_up, tmp_cmf_cat_ii_low, tmp_cmf_cat_ii_up,
       tmp_cmf_cat_iii_low, tmp_cmf_cat_iii_up]`. They stand beside the Input column, which stays in view while the
       table scrolls (decision 70, rule 3). No rule orders every model's table: PMV (ASHRAE 55)'s `compliance` stays
       last.
    4. **Adaptive (ASHRAE 55)'s limits drop "acceptability" from their labels**: "80% lower limit", "80% upper
       limit", "90% lower limit", "90% upper limit". Its two yes-or-no outputs keep "80% acceptability" and "90%
       acceptability", and Adaptive (EN 16798-1)'s labels stand. The table keeps one row of headings.
    5. **The Bands dialog's notice is the dialog's description**, `Dialog.Description` under the title and above the
       Output select, shown as before while the draft's output is unset. It reads "This model has no default bands
       for <output>. Select an output and define your own." The model is its subject because the dialog opens by
       itself at a model whose painted output is unset (decision 94, rule 6); the output is named because the same
       line shows where PPD is chosen in a PMV model's dialog. This replaces decision 94 rule 6's "a line saying the
       output has no bands of its own".
    Rejected: transposing the table, a row per output and a column per slot, which never scrolls sideways and is not
    what the review asked for (the user; decision 85, rule 1); two rows of headings, a group per acceptability level,
    the review's wording, which needs a second name per quantity, as decision 85 rejected, and whose group heading
    leaves the view where Adaptive (EN 16798-1)'s table scrolls; one cell per level holding both limits, as the
    deployed tool writes them (`../comfort_tool/templates/ashrae.html:563-576`), two outputs in one column; a badge
    for Yes and No; a notice about the model alone, false where a PMV model's PPD is chosen; "categories" in the
    notice, which GLOSSARY.md's **Band** avoids; the `Alert` primitive for the notice.
    **Noted 2026-12-07 (close-out; `.scratch/frontend-review-round-3/` ticket 04).** Built on the integration branch
    `round-3` from `5a1778a7`: `eb70a9e4` (rule 2's `success`, ahead of its use) and `c540a4a5` (rule 1; ticket 01);
    `531043e2` (Adaptive (ASHRAE 55)'s order and its four labels), `94a39395` (Adaptive (EN 16798-1)'s order) and
    `8d6fadd0` (the browser tests of rules 3 and 4; ticket 02); `6774d7e7` (rule 5; ticket 03). The code review's fix
    is `3d3f5dd0`. `npm test` passes at 1554 tests in 69 files and `npm run test:browser` at 255. Walked on
    `3d3f5dd0` in Chromium at 1440 × 900; the screenshots, the script and its output are in
    `.scratch/frontend-review-round-3/04-walk/`. Rule 1 as computed: PMV (ASHRAE 55)'s Compliance reads "Yes" in
    `rgb(21, 128, 61)` at the defaults, on Standard and on Explore, "No" in `rgb(220, 38, 38)` at 35 °C, and the dash
    in the text's `rgb(15, 23, 42)` at 0.9 m/s without local control. Rule 4's fit: Adaptive (ASHRAE 55)'s table with
    Compare on is 693 px wide in a 693 px region in SI and, which the spec did not measure, in IP, and 708 px in
    708 px at 1920 × 900 in SI and in IP; with Compare off it is 693 px in 693 px in SI. It fits with no pixel to
    spare, and its headings still wrap: the heading row is 56.5 px with Compare off and 76.5 px with it on, the
    limits' headings on three lines. Adaptive (EN 16798-1)'s table with Compare on is 952.3 px wide in the 693 px
    region, as before the change, and scrolls; unscrolled, the Input column, the three acceptabilities, the comfort
    temperature and Category I's two limits are wholly in view. Read against the code at `3d3f5dd0`, the rules say
    more or other than it in these places. Rule 1's "every yes-or-no output alike": a cell is told a Yes or a No by
    its value being a boolean (`src/core/resultCell.ts:59-63`), not by its quantity's kind `flag`, and the two
    colours are the result table's alone (`.result-table [data-answer]`, `src/app.css:595-600`); a switch's Yes or
    No in an Image's Input summary stays in ink (`src/core/inputSummary.ts:68`), as the spec's Out of Scope has it.
    Rule 2: `--success` is declared beside `--warning` (`src/app.css:48`) and, as `--warning`, has no
    `--color-success` in `@theme inline` (`src/app.css:65`), so no utility class names it; its one reader is the
    result table's rule. Rule 3's "They stand beside the Input column, which stays in view while the table scrolls"
    holds unscrolled: the Input column alone is sticky, so with Adaptive (EN 16798-1)'s table scrolled to its end,
    259 px, Category I's and II's acceptabilities are out of view and Category III's heading is cut by the Input
    column (`04-walk/06-adaptive-en-compare-scrolled-results.png`). Rule 5 gives the notice no colour: it is the generated `Dialog.Description`, in the
    muted foreground at 14 px (`src/ui/primitives/dialog/dialog-description.svelte:15`), 4.76:1 against
    the dialog's `#ffffff` (computed with `node`). bits-ui 2.19.0 sets the dialog's `aria-describedby` when the description
    mounts and does not clear it when the description goes
    (`node_modules/bits-ui/dist/bits/dialog/dialog.svelte.js:232-238, 267`): once a notice has shown, the dialog
    keeps the attribute, naming an id no element has, where PMV is chosen again after PPD and where the dialog is
    opened again after Apply. Chromium's accessibility tree (the DevTools protocol's
    `Accessibility.getFullAXTree`) gives the dialog an empty description there, and the notice's text while it
    shows; left as it is. No screen reader was run, and Firefox and WebKit were not measured (unconfirmed). Rule
    5's "Select an output" holds for every registered model: each output declared with a default Edge is one of
    two or three its model scans (`src/models/pmvPpdAshrae.ts:91`, `src/models/pmvPpdIso.ts:79`,
    `src/models/phs.ts:84-86`), and the Output select shows from two (`src/ui/inputs/BandsDialog.svelte:83`).
    GLOSSARY.md's **Result table**, **Band badge** and **Band list** hold: none names a colour for a yes or no, an
    order of columns or the notice. `docs/design.md`'s principle 1, its palette table, its Results paragraph and
    its self-check now name the green and the red's second reading, and ADR-0001 §4.3's marker of 2026-09-28,
    "reading Yes or No, uncoloured", is marked.
    **Noted 2026-12-18 (decision 104, rule 8).** Yehui decided. A yes-or-no quantity may say that yes is the
    unfavourable answer, and is then red for yes: `use_fans_heatwaves`'s `heat_strain`.
99. **The header carries the two universities' marks and the footer the two laboratories', each drawn from its
    owner's own file.** Taken 2026-12-08 with the user in a grilling, ahead of the code, on the project lead's
    request of 2026-12-03 (`.scratch/frontend-review/README.md`, "Round 3 items": the header's marks and the IEQ Lab
    in the footer, asked for in that day's meeting and recorded there alone: keep the heading, show the CBE and the
    University of Sydney logo, consider the IEQ Lab at the bottom of the page, raise a pull request). Amends
    decisions 73 (rules 1 and 5) and 87 (rule 2); decision 87's rule 8, the footer's wrap, stands.
    Facts. Read and measured 2026-12-08, `dev` at `11ec0e77`. The files:
    `https://www.sydney.edu.au/content/dam/icons/logos/logo-usyd-white.svg` is an SVG of 11 751 bytes, `viewBox="0 0
    168 64"`, one path in `#fff`, no background, the shield and the word mark; sydney.edu.au's own header draws its
    dark sibling at 117 × 40 px in a 375 px window and 151 × 52 px at 1440 px.
    `https://brand.berkeley.edu/wp-content/themes/gallantry/dist/imgs/logo-uc-berkeley.svg` is an SVG of 6 565 bytes,
    225 × 42, one path in `#ffffff`, no background, reading "UC Berkeley"; `logo-berkeley-white.svg` in
    www.berkeley.edu's theme is the same bytes. The app's `ucb-logo-2024-white.png` reads "Berkeley" alone, and
    Berkeley's brand site shows "UC Berkeley" as the primary logo ("The UC Berkeley logo is our main identifying
    element", `brand.berkeley.edu/visual-identity/signature-system/`). The IEQ Lab names itself "IEQ+ Lab" on its
    LinkedIn page (`linkedin.com/company/ieq-lab-university-of-sydney`) and its GitHub organisation
    (`github.com/IEQLab`); its mark is published there as JPEG alone, the icon 460 × 460 as the organisation's
    avatar and the icon with "IEQ+ Indoor Environmental Quality Lab" inside the LinkedIn cover, 1920 × 325, both on
    a purple ground; the lab's page on sydney.edu.au shows no mark of the lab's. cbe.berkeley.edu's header draws
    `CBE-UCB-logo-2026.png`, the CBE mark beside "University of California Berkeley", in colour for a white ground.
    The owners' rules: the University of Sydney's Brand Policy 2015, clause 7(2), "all uses of the University's name
    or logo must be approved by the relevant staff member in Marketing and Communications before printing
    publication or distribution commences"; its logo-requests page, "all requests to use the University logo with
    another logo must be reviewed and approved by the Brand team before use"; its clause 6, "logo means the
    University of Sydney logo, which incorporates two elements – the shield and "The University of Sydney" word
    mark"; its clause 12(2) keeps "USYD" out of official communications; its brand standards, which hold the clear
    space and the minimum size, are on the staff intranet behind a login and were not read. UC Berkeley's brand
    site: "Use of the primary university logo and university seal is only granted in limited instances, with
    permission from Brand Protection"; "for the primary logo, never reproduce the logo at widths smaller than 1.75
    inches (for print) or 200 pixels (for digital)"; clear space measured by the letter "e", in a figure; "Don't
    alter the placement or scale of the elements". Measured in Chromium: at 375 px the header's title has 178.7 px
    beside the CBE mark and stands on two lines; beside a 84 px and a 117 px mark it has 71 px and stands on four,
    108 px in the 56 px band. At 768 and 1440 px the two marks at 105 × 40 and 200 × 37 px, the title and
    Documentation stand in one row. The deployed tool's header logo is a link to `/`, and its footer's CBE logo a
    link to cbe.berkeley.edu (`comfort.cbe.berkeley.edu`'s page, read 2026-12-08).
    1. **The header carries the two universities' marks**, The University of Sydney's then UC Berkeley's, both
       inside the one link to the default model's address that the CBE mark was, then the separator and the title.
       The University of Sydney's is 44 px high and UC Berkeley's 160 px wide, 20 px apart, each centred in the
       band; the header keeps its height. Their names on the page are "The University of Sydney" and "University of
       California, Berkeley".
    2. **Below `md` the header shows neither mark**: the sidebar's toggle and the title, the tool's name before its
       makers'.
    3. **The footer carries the two laboratories' marks**, the IEQ+ Lab's then the CBE's, both 44 px high, each a
       link to its laboratory's own site in a new tab (decision 89, rule 2): the lab's page on sydney.edu.au and
       cbe.berkeley.edu. The CBE's is `CBE-logo-2019-white.png`, as before. UC Berkeley's mark leaves the footer.
    4. **The IEQ+ Lab's mark is a stand-in**: its lockup cut whole from the lab's LinkedIn cover with the purple
       ground it stands on, nothing redrawn, recoloured or cut away from the mark itself. The lab's own file for a
       dark ground replaces it. It lands as its own commit, which the pull request may drop; without it the footer
       carries the CBE mark alone.
    5. **A mark is its owner's file under its owner's name, scaled and nothing else**:
       `public/brand-media/logo-usyd-white.svg` and `logo-uc-berkeley.svg`. `ucb-logo-2024-white.png` goes.
    6. **One pull request into `dev`, which the project lead reviews before it merges**, from a branch of its own
       that holds code, the files and tests: no version bump, the new browser tests in a file of their own, and
       `dev` merged into it once, before it merges or when a conflict is reported. `docs/design.md` follows the
       merge. The pull request's body shows the page before and after, names each file's source, and lists what
       is the project lead's to settle: the University of Sydney's approval and its unread standards; UC Berkeley's
       permission, its mark drawn under the 200 px minimum, and its clear space, not measured against the
       figure; the CBE mark out of the header, where his request had it; the IEQ+ Lab's file and the name the
       page gives the lab.
    Rejected: the CBE mark kept in the header beside The University of Sydney's, as the request reads, for a
    footer of three marks or a footer without UC Berkeley, since marks side by side are peers, university with
    university and laboratory with laboratory (the user); the laboratories in the header and the universities in the
    footer, where UC Berkeley's mark has room at 200 px, since the request is for the university in the header
    (the user); The University of Sydney's mark as a link to sydney.edu.au beside a mark
    that leads home, the first mark of a header leading off the site; the shield alone on a phone, which clause 6
    does not call the logo and no file of the owner's gives; a taller header, against the one-screen fit decision
    73 measured; UC Berkeley's mark at 200 px beside The University of Sydney's at 40 or 44 px, the wider mark the
    heavier of the two in the drawings the user chose from; an all-white IEQ+ mark drawn here, or its purple ground
    cut away; the lab's avatar alone, a mark without its name; `CBE-UCB-logo-2026.png`, which repeats the
    university's name under the header and of which no white file was found on cbe.berkeley.edu.
100. **A result shows the decimals the library rounds it to: one for a temperature, a percentage, a duration and a
    mass, one rounded down for a risk level, two for PMV.** Federico proposed it on 2026-12-14: PPD read with two
    decimals in the PMV (ASHRAE 55) table, and the adaptive tables' temperatures should read with one. Yehui agreed on
    2026-12-17, with the risk level rounded down and no decimals of a quantity's own. Amends ADR-0001 §4.6's last bullet
    and decision 18's "PPD shows two decimals". Overrides, for a result alone, decision 56's "Two decimals are the app's
    one precision: for what a row shows", and in decision 96's note of 2026-12-17 that the sports heat stress risk's
    example call reads 2.11 and 41.57 °C, and that "a level within 0.005 below a whole number reads as that number
    beside the lower band's badge".
    Facts. Read 2026-12-17, `dev` at `27ade1a2`, jsthermalcomfort `2.0.0-next.8`. Every registered model whose
    function takes `round_output` calls it `false`, and the display rounded every number to two decimals. With the
    switch on, the library rounds PMV to two decimals and PPD, every temperature, PHS's exposure limits and sweat loss
    to one. The sports heat stress risk has taken the switch since `2.0.0-next.7`: with it on, its level is rounded down
    to one decimal and its advice read from that level. At 34 °C and the model's other defaults the unrounded
    level is 1.957, which rounded to the nearest would read 2 beside the advice for the level below. The discomfort
    index takes no switch.
    1. **The decimals live in the app, not in the library's output.** The models keep calling with
       `round_output: false`, because the gate, the charts and the run's answers need the unrounded numbers, and
       only the text a person reads is rounded.
    2. **They are set per kind, in one table, and nowhere else.** `resultRoundingOf` in `core/units.ts` reads the
       kind's entry, then the formatter's two decimals. An entry is a count of decimals, and `down` where the library
       rounds down, as a risk level's is. Neither a quantity nor a model file sets its own, so PPD's percentage and
       every temperature of every model read alike.
    3. **Only a result reads them**: a cell of the results table and a line of a chart's hover readout, the axis
       values among them. An entered value, a bound's text, the gate and the Band edges keep two decimals (decision
       56).
    4. **A registry test keeps the app's decimals and the library's in step.** For every registered model with the
       switch, it runs the library with `round_output: true` beside the app's unrounded run, at the defaults moved
       off exact ties, and fails on any number of the table or scan the two show differently. That the risk level is
       rounded down shows at a level near a whole number only, so the sports heat stress risk's own test holds it.
    Accepted: the library, with the switch on, also rounds `t_extreme` before it places the level against it, so a high
    or extreme level can read a tenth from the app's, as 53 of 6,780 inputs tried on 2026-12-17 did. The app's level,
    advice and thresholds are one unrounded run's.
    Rejected: the library exposing each output's decimals in its model info, which the app would read with no list
    of its own, since it changes the library's public shape and pythermalcomfort's, for a list of five kinds the
    test already holds in step; calling the library with `round_output: true` for the table, which would round
    before the run's answers and the chart's regions are read; per-quantity decimals, which would leave the next
    model's temperatures at two decimals until someone noticed.
    **Noted 2026-12-18 (decision 104, rule 9).** Yehui decided. The library rounds one quantity to different
    decimals in different models, so rule 2's test compares at the coarser of the app's and the library's precision.
101. **A broken limit reads "between", its toast is a warning in the warning's colours, and the row's icon is larger
    and shows its words the moment it is hovered.** Federico proposed it on 2026-12-14, after walking PMV /
    PPD (ISO 7730) with the mean radiant and the dry-bulb temperatures at 20 °C, and Yehui agreed on 2026-12-16.
    Numbered 101 because decision 100 waits in its own pull request. Overrides decision 85 rule 5, where the icon's
    words are its `title`, and that decision's rejection of a tooltip, which took bits-ui's trigger to be a button;
    amends decision 84 (rule 7). Decision 84's rule 8, a toast only when a run breaks a bound it did not break before,
    stands.
    Facts. The toast read "PMV must be -2 – 2", which Federico read as "minus 2 minus 2". It stood in the popover's
    white, which is easily missed beside the beta notice's tint. Once closed it did not come back while the same
    bound stayed broken, so the row's icon was the only mark left, and its `title` showed its words only after a
    hover of about a second, which nobody waits for without knowing.
    1. **A bound sentence writes a bound with both ends as "between -2 and 2"** (`copy.boundBetween`). A bound
       standing alone, a box's line, the switch dialog's Limits and an input calculator's "limit", keeps "-2 – 2"
       (`copy.boundRange`). A one-sided bound keeps "≤" and "≥".
    2. **The toast about a slot's run is Sonner's warning**, whether the run broke a bound or failed (decision 90,
       rule 7, as noted 2026-12-14), raised with `toast.warning` and its own `richColors`: the beta notice's
       `warning-tint` as its ground, `warning` as its edge, the text's ink, and the row's triangle-alert icon in
       `warning`. The other toasts keep the popover's white.
    3. **The row's icon is a quarter larger than the text and opens a tooltip with no delay**, the bits-ui tooltip of
       the primitives, its trigger the icon's own `span` with `role="img"`, so no button joins the row. The tooltip
       holds the heading and one bound sentence a line, as the `title` did, or a failed run's one sentence, and a
       screen reader names the image by the same words on one line. Tab reaches it, which closes decision 85's gap for
       a keyboard; a touch still reads the words in the toast and the Image's Input summary.
    Rejected: the icon in red, which decision 85 (rule 6) keeps for an entry not accepted, where a run outside a
    limit is calculated; the toast raised again on every run that keeps a bound broken, which Federico found
    tiring and the larger icon now covers; a CSS tooltip, which the table's scroll region would clip.

102. **A Chart settings dialog sets the range each axis shows and, on the Standard page, each slot's colour; a zoom
    writes the same range; the session, a share link and an image all carry both.** Federico proposed it on
    2026-12-14, ahead of the code, and Yehui agreed on 2026-12-18. Overrides or amends:
    - decision 50, "its name and its hue follow its position", decision 66 rule 2 and decision 93 rule 6: a position's
      hue, slot 1's `foreground` among them, is the one it starts on;
    - decision 61 rule 2: a frame's two quantities are swept over the Shown range, not always the whole range drawn;
    - decision 63 rule 1 (what the text holds) and rule 6 (what refuses it: also a Slot colour that is not `#rrggbb`, and
      a Shown range whose two ends do not rise), and decision 94 rule 7 (a link carries the Shown ranges too);
    - decision 64 rule 1, "a viewport the person zoomed or panned to lives in the drawn node alone", and its rejected
      "the screen's viewport in the file: a state no link carries": a link now carries it;
    - decision 73 rule 8 and decision 89 rule 6: the gear joins the chart card's heading row;
    - decision 88 rule 1, "every member written", and rule 4, "one member is optional": two more are written only where
      set.
    `GLOSSARY.md` gains **Shown range** and **Slot colour**.
    Facts. A zoom or a pan on a chart lives in the drawn Plotly node alone, so a reload, a share link and an
    exported image all show the declared axis ranges (decision 64 rule 1). A scanned chart samples a 51 × 51 grid
    across its axis ranges (`GRID`, `src/core/charts/scan.ts:22, 142`), so a zoom enlarges that grid and a Comfort
    zone's edge grows coarser the further one zooms in. An axis range is the model's declared one, else the
    applicability bound (decision 5, `axisRangeFor` in `src/core/modelDeclaration.ts`). On Explore the Bands dialog
    already lets a person pick any colour for a band, with a colour input (`src/ui/inputs/BandsTable.svelte:76`),
    and the Band list it applies is in the session and the link (decision 94 rule 7). A slot's colour is
    `palette.slots[position]` (`src/core/slotAppearance.ts:32`): the ink `#0f172a` for slot 1, Okabe–Ito's
    `#009e73` and `#cc79a7` for slots 2 and 3. The same colour draws the slot's swatch in the result table
    (`src/ui/results/ResultTable.svelte:33`) and the input calculators (`src/ui/inputs/InputCalculators.svelte:204`),
    its Comfort zones and marker (`src/core/charts/specParts.ts`) and its "no Comfort zone" note
    (`src/core/charts/fieldPaint.ts:141`). The Standard page paints no Bands (decision 58), so a slot's colour there
    meets only the other slots' colours. Federico's reasons: a mouse zoom is finicky, so typing 15 to 35 should be
    possible; a person who changes a chart's look expects a reload and a share link to keep it; and the Bands
    dialog is the model to follow, because it makes changing a colour easy.
    Rules. (1) **One dialog, beside Export image.** A gear button named **Chart settings**, the icon alone to keep the
    heading row short, stands before Export image on the Standard and the Explore page, disabled while the page has no
    chart; the Tab order follows the row. Its dialog edits a draft, as the Bands dialog does: Apply writes it to the
    session, its Close or Escape drops it, and so does back or forward landing another model (as decision 94's note of
    2026-12-14 has it for Bands). On Standard it has two sections, Axes and Colours; on Explore it has Axes alone,
    because there the Bands dialog gives the chart its colours (rule 6). A **Reset to defaults** button clears every
    section of the draft. The Bands dialog stays as it is.
    (2) **Axes: a From and a To per axis, typed in display units.** Each row is labelled with the axis title, as
    `Dry-bulb air temperature (°C)`, and each box is the app's one number box (`NumberInput`). The boxes start on
    the range drawn, the Shown range or the whole axis range, so an axis left as it opened sets nothing. An end
    typed past the axis range is cut to the axis range's end when it commits, as an entry is cut to its bound
    (decision 84), so nobody can widen a chart past the model's applicability. An axis whose From is not below its
    To is marked, says "From must be below To." and holds Apply back. The session holds the values in SI, as every
    number (decision 56), and an axis whose range is its whole axis range holds none.
    (3) **A zoom writes the same range.** When a box zoom, a zoom button or a pan ends, the chart writes the window it
    shows to the session as the Shown range. Each end is rounded outward to the display unit's input step, 0.1 °C or 1
    g/kg, so the dialog then reads `15.2` and not `15.2371`; a window already whole steps wide, as a pan leaves it, goes
    to the nearest step instead, so a pan keeps its width. A window that runs past an end of the axis range, as a pan
    from the whole chart does, moves back inside with its width kept, and one wider than the axis range, as a zoom out
    leaves, sets none; the plot then goes back to the ranges the spec draws. A double click and the modebar's Reset axes
    clear the Shown range. Reset axes is Plotly's Autoscale button under that name, given through its `locales`: both
    autoscale, which the chart reads as the reset. Plotly's own Reset axes is removed, because it returns to the range
    the plot was first drawn on. The layout has no `uirevision`, so the plot always shows the spec's ranges, and is
    drawn again after every zoom; the modebar has one, so the drag mode the person chose, Zoom or Pan, is kept. So the
    mouse is for a rough window and the dialog for exact numbers, and both write one state.
    (4) **The Shown range is the model's chart setting.** `ChartSettings` gains
    `shownRanges: { readonly x?: Range; readonly y?: Range }`, empty by default. A change of chart type clears it,
    and a new pick on the dynamic chart's axis select clears that axis's range, because a range of one quantity
    means nothing on another.
    (5) **A scanned chart scans the Shown range.** The `GRID × GRID` scan covers the Shown range, so a Comfort zone
    or a Band's Edge drawn in a narrow window is as sharp as the full chart. The adaptive chart, drawn from
    polygons with no scan, narrows its axes only.
    (6) **Colours: the Standard page's, one per slot the chart draws, and the slot's everywhere on that page.** The
    session gains `slotColors`, one entry per position, `null` for the palette's colour. On the Standard page
    `slotAppearance` reads it, so the marker, the Comfort zones, the legend, the result table's swatch, the
    calculators' swatch and the slot's note all change together and never disagree about which slot is which.
    The colour belongs to the position, as the label does, and not to the model, so a model switch keeps it. The
    dialog lists slot 1, and slots 2 and 3 while they are compared, each with a colour input, as a band has, and
    a reset to the palette's colour. The choice is free: the app does not hold a chosen colour apart from the
    other slots', as it does not hold a chosen band colour apart from anything. The palette's test still holds
    the default colours apart. The Explore page reads none of it and draws slot 1 in the palette's colour, because
    there a person colours the chart through its Bands (Federico, 2026-12-14). So the slot colours and the Band
    colours are set independently, each on its own page, and a colour chosen on one page never changes the other.
    (7) **Kept and shared.** The kept text and a share link carry both, each written only where it is set, so a
    text written before this decision reads back as written and is still taken (decision 88 rule 4). Here slot 1
    is blue and the psychrometric chart shows 15 to 35 °C and a humidity ratio of 0 to 0.015 kg/kg:

    ```json
    { "model": "pmv_ppd_ashrae",
      "slotColors": ["#0072b2", null, null],
      "charts": {
        "pmv_ppd_ashrae": {
          "type": "psychrometric",
          "shownRanges": { "x": [15, 35], "y": [0, 0.015] } } } }
    ```

    The other members are decision 63 rule 1's and are left out here. `shownRanges` is keyed by the chart's axis,
    `x` or `y`, each a `[min, max]` pair in SI. A share link from Explore carries no `slotColors`, since that page
    draws none (decision 63 rule 5: a link carries what its page is computed from).
    (8) **An image draws what the page shows.** The exported figure draws the Shown range and, on Standard, the
    slots' colours, so one share link still gives one image (decision 64 rule 1, as amended here). A zoom is now part of
    the session, so the exported file matches the screen after a zoom.
    (9) **Tests.** `core/charts/shownRanges.test.ts` pins the cut, the rounding, a pan's kept width and the move inside
    of rule 3, and, reading the registry, that every registered chart draws and samples a Shown range of half of each
    axis. `core/shareLink.test.ts` pins rule 7's round trip, the members written only where set, the refusals, the
    narrowing on each page, and that the golden text written before this decision still reads.
    `state/sessionChartSettings.svelte.test.ts` holds the draft's cut and its held-back Apply, the zoom, the clearing of
    rule 4, that a colour set for slot 2 reaches its result row's appearance, its zones and its marker on Standard, and
    that Explore draws slot 1 in the palette's colour. `tests/browser/chartSettings.behaviour.ts` types 15 and 25 into
    the dialog, applies, and reads the plot's x axis before and after a reload; types 50 °C on a 10 to 40 °C axis and
    reads 40; holds Apply back on a From above its To; box-zooms and reads the rounded window in the dialog;
    double-clicks back to the whole axis; sets slot 1's colour and reads its swatch in the table and on its button; and
    goes back to another model with the dialog open. `tests/browser/zoom.behaviour.ts` zooms in before it pans, since a
    pan from the whole chart now stays put, and reads that pans keep the width and the drag mode.
    Rejected: the zoom alone with no dialog, which Federico found too finicky for exact limits; a range wider than the
    axis range, which would draw past the model's applicability (Federico); a colour per model in `ChartSettings`, which
    would recolour a slot at every model switch; a colour on the chart alone, which would make the result table's swatch
    disagree with the zone it names; a short list of preset colours, which Federico did not ask for and which the Bands
    dialog does not impose; folding the Bands dialog into Chart settings, since the Bands dialog also picks the output
    Explore paints and Federico likes it as it is; slot colours on Explore, where the Bands already colour the chart
    (Federico, 2026-12-14); Plotly's `minallowed` and `maxallowed` for the axis range's ends, which narrow the window
    when a pan meets one: on plotly.js 4.0.0 a pan of 10 to 40 left 10 to 34.9.

103. **The outputs a page shows are checked in a browser against the installed library's, and ISO 7730's category past
    IV reads "Outside IV".** Federico proposed both on 2026-12-14, with pythermalcomfort's outputs as the expected
    values, ahead of sending the app to colleagues for testing. Yehui agreed on 2026-12-18, with the installed
    jsthermalcomfort's outputs in their place. Overrides decision 85 rule 3, "The category is written as the library
    writes it", for that one category; and, for this test alone, ADR-0001 §4.6's "the library's `units_converter` is not
    used".
    Facts. Until then the browser tests read a number on screen for a few models, at their defaults alone, and PMV /
    PPD's not at all. The library's own tests stop at the library's call, so they cannot catch a mistake between what
    a person types and what the page shows; that mistake is what this test is for. Whether the library calculates
    correctly is its own tests' job: at `v2.0.0-next.8` they compare each of the eleven registered models with
    pythermalcomfort 4.9.1 at 1000 cases (`tests/parity/data/`), so the app stays held to pythermalcomfort through the
    library.
    1. **`tests/browser/outputs.behaviour.ts` reads the registry and calls the library itself**, each model's function
       by its `info.name` and not through the declaration's `run`, so a mistake in `run` shows. No expected value is
       stored.
    2. **Every model is checked at its defaults**, in SI, in IP and back in SI, with no file to add, so AGENTS.md's
       one rule stands. The library inputs are the app's own for those defaults (`resolveQuantities`). So a mistake in
       correcting an air speed or a clothing insulation is on both sides there, and rule 3's cases find it, the
       correction being the code every model shares.
    3. **A model may have typed cases, in `tests/browser/reference/<info.name>.json`**; the eleven have 75. `inputs`
       is what is typed, in the case's units and keyed by quantity in the order typed, an entry mode chosen by the
       quantity it enters (`operative_tmp`, `dew_point_tmp`, `hr` in g/kg); `typed` a value past a box's range, whose
       `inputs` entry is what the box then holds; `options` every option the model declares, by key. `library_inputs`
       is what the library is to be given for them, in SI, worked out once with pythermalcomfort's own functions and
       kept, so that the app's conversions are checked against numbers the app did not make. `shown` names a cell the
       page writes otherwise than the library's output, with the reason under `why`. Each case is typed into a fresh
       page; those typed in SI into the boxes the page opens with also follow one another on one page, and on a
       Standard page fill two slots under Compare.
    4. **The comparison is at the precision shown** (decision 100): within half a step of the library's number, or, for
       a risk level, which is rounded down, less than a step below it. The decimals are the quantity's, not the
       text's, since the page strips trailing zeros. The test converts nothing itself: a temperature in IP goes
       through the library's `units_converter`, so a wrong formula in `core/units.ts` is not repeated.
    5. **The badge of a classifier's last category, where the library names it "none", reads "Outside" and the
       category before it** (`bandLabelOf` in `core/resultCell.ts`), still outlined: PMV (ISO 7730) at |PMV| of 1 or
       more reads "Outside IV". The Documentation's model reference lists the bands by the same function. A "none"
       anywhere else is written as it is.
    6. **`PLAYWRIGHT_PORT` moves the browser tests' port** from its default, 5191, so a second checkout can use another.
    Read on 2026-12-14, the cases typed into the deployed CBE tool: its EN page passes the clothing insulation as
    entered where the app corrects it by ISO 7730's rule (decision 54), so its PMV differed by up to 0.38; its PHS page
    runs ISO 7933:2004 where the app runs the 2023 edition, so its water-loss limits differ. The record is in commit
    05087e5f.
    Rejected: pythermalcomfort's outputs stored in the files and filled by a script, a second comparison with
    pythermalcomfort beside the library's, with a version of its own to move (it was pinned to 4.8.1 when the
    library's was 4.9.1) and a failure that does not say whether the app or the library is wrong; a file required of
    every model, a fourth file for the one rule; the deployed tool as the reference, since the app follows the library.
104. **The library's remaining models are registered: twenty now, and eight when what each waits for exists.** Yehui
    decided on 2026-12-18 in a grilling, ahead of the code, on Federico's task "Add missing thermal comfort models to
    Comfort Tool"; Gemini checked the decisions against the code that day. Amends decision 98 (the colour of a yes)
    and decision 100 (rule 2's test); decision 49's sentence on `p_atm` now applies. The library is not changed for it.
    Facts, each run against jsthermalcomfort `2.0.0-next.8` on that day. The package exports 39 model infos, 11 of
    them registered. The other 28 are pythermalcomfort 4.9.1's `models.__all__` less the 11, `JOS3` and the `Sports`
    class, and each has its own entry in pythermalcomfort's `docs/documentation/models.rst`; `clo_tout`,
    `cooling_effect` and `solar_gain` are on that page and not on the clothing page. `JOS3` is a class with no model
    info. `wind_chill_temperature` takes `v` in km/h and `pet_steady` takes `p_atm` in hPa. `two_nodes_gagge` rounds
    `set` to two decimals and `set_tmp` to one; `clo_tout` rounds a clothing insulation to two and `ireq` to one.
    `two_nodes_gagge` with `calculate_ce: true` returns `set` alone. `ireq` returns `dle_min` as the text "more than
    8" where the clothing is enough. `heat_index_lu` returned no `stress_category` at either input tried. On
    `use_fans_heatwaves`, `heat_strain: true` is the unfavourable answer. Adaptive (ASHRAE 55)'s table has seven
    columns and Adaptive (EN 16798)'s ten.
    1. **A model is a function of the library's models module that has a model info** (GLOSSARY.md's **Model**). One
       an Input calculator uses is registered as well, and the calculator stays: `solar_gain` now, `clo_tout` once
       rule 10 lets it.
    2. **A model's pages are read as they are now**: a Standard page under the first standard its info lists, Explore
       alone for a model whose info lists none. ISO 7243:2017 and ISO 11079:2007 come from the library's `Standard`.
    3. **Twenty are registered now**: `ankle_draft`, `at`, `cooling_effect`, `esi`, `heat_index_lu`, `ireq`, `net`,
       `pet_steady`, `pmv_a`, `pmv_athb`, `pmv_e`, `set_tmp`, `solar_gain`, `thi`, `two_nodes_gagge`,
       `use_fans_heatwaves`, `vertical_tmp_grad_ppd`, `wbgt`, `wci`, `wind_chill_temperature`.
    4. **Which inputs a model's panel lists is read off its info.** `units`, `limit_inputs`, `round_output` and
       `calculate_ce` are never listed. An input the info gives no default is entered. A choice or a yes-or-no input
       is an Option. A numeric input with a default is left to the library. `p_atm` is the session's (decision 49).
       Two exceptions: `wbgt` lists `tdb`, which its solar-load option needs, and passes it always; `solar_gain`
       lists `asw`, as its Input calculator does.
    5. **The Result table lists every output of a model, in its info's order, and the scan is its first numeric
       output.** Three models are named instead. `heat_index_lu`: `hi` alone. `two_nodes_gagge`, of eighteen outputs:
       `set`, `et`, `t_core`, `t_skin`, `disc`, scanning `set`. `use_fans_heatwaves`, of sixteen: `heat_strain`,
       `heat_strain_blood_flow`, `heat_strain_w`, `heat_strain_sweating`, `t_core`, scanning `t_core`.
    6. **A quantity is held once, in SI, and converted once where the library's inputs are built**, by the unit the
       model's info gives the key. A declaration writes no conversion, and the test that pairs each key with its
       quantity compares through the same conversion. A unit `core/units.ts` does not know fails a registry test.
    7. **An output the library returns as text is shown as that text.**
    8. **A yes-or-no quantity may say that yes is the unfavourable answer**, and is then red for yes and green for no.
    9. **A result's decimals stay one table by kind, and the registry test compares at the coarser of the app's and
       the library's precision.** No table by kind can equal both `two_nodes_gagge`'s `set` and `set_tmp`'s. Six
       registered models round with no switch and are registered as they are: `ankle_draft`, `cooling_effect`,
       `pet_steady`, `pmv_a`, `pmv_athb`, `pmv_e`. `clo_tout` rounds with no switch too and waits (rule 10).
    10. **Eight wait.** `work_capacity_iso` and `work_capacity_niosh` take `met` in W, a second meaning for one key,
        and wait for the library to name that input apart: Federico's to answer (GitHub issue #60). `clo_tout`,
        `work_capacity_dunne` and `work_capacity_hothaps` have one numeric input, so no dynamic chart, and wait for a
        chart of one input: Federico's to answer (GitHub issue #61). `two_nodes_gagge_ji`, `ridge_regression_predict_t_re_t_sk` and
        `two_nodes_gagge_sleep` return or need a time course and wait for the Time-series page. `JOS3` is outside
        this work.
    11. **A test that lists a standard's models by hand reads the registry before the first model lands**
        (`src/routes/routeModels.test.ts`), so AGENTS.md's one rule stands.
    Rejected: a declaration field saying which quantity a library key means in one model, which ends decision 2's
    one key for one quantity for the sake of two models; the last value of an array output with a whole-number
    rounding of `ridge_regression_predict_t_re_t_sk`'s `duration`, a stand-in for the Time-series page, where PHS's
    single values are the library's own; a night of constant conditions made by the app for
    `two_nodes_gagge_sleep`, whose one-value call is the first minute (a skin temperature of 33.67 °C, against
    31.06 °C at the 480th); a model with no chart, since the session's chart settings and the Explore page take
    `model.charts[0]` as given; a conversion written in each `run`, which the pairing test would have to be told
    of; decimals by model and output, the library's numbers copied into the app.

## Consequences

- ADR-0001 §4.1.2's "the app never evaluates a row" holds again: a run's broken rows are the result's `warnings`
  (decision 23), which `core/applicability.ts` maps to quantities without checking a bound. What the app still checks is
  the entered value before the call, the pre-call gate decision 4 keeps.
  **Amended 2026-10-01 (decision 56; `.scratch/one-precision/` ticket 06).** "Without checking a bound" no longer
  holds: `violationRows` asks each warning's value of the gate's comparison against the warning's own bound and
  drops one that no row shows outside it (`36573db`). The app still finds no row of its own, since what it reports
  is a subset of the library's `warnings`, so §4.1.2's sentence stands.
- `src/temporary-library/` is a third lint boundary beside `core/` and `ui/charts/` (decision 24, ticket 07);
  `.claude/rules/architecture.md` is rewritten to the four rules. ADR-0001 §4.1.4's "never writes its own root finder"
  now reads: never outside the temporary library.
  **Amended 2026-10-18 (decision 78 rule 5).** The rule is of a root finder that returns a value a person reads; the
  scan's bisection, which places a drawn boundary, is chart code in core.
- The ASHRAE cross-field air-speed rule arrives as `warnings` rows (decision 23): on `vr`, `max` only, the
  operative-temperature bound built per call. It differs from the deployed CBE, which tests the entered `v` against one
  limit clamped to 0.2–0.8 m/s at `(tdb + tr) / 2`; the app follows the library, pythermalcomfort's rule, and the
  difference is recorded rather than ported. Phase 4b decides only the display: rows sharing a quantity read as one
  sentence over their intersected bound.
  **Amended 2026-10-19 (decisions 79 and 81).** The difference is no longer only recorded: on two of its sub-rules
  ASHRAE 55-2023 sides with the deployed tool and on a third with neither, and the library is to check the average air
  speed `v`, at that speed's operative temperature, at exactly 0.7 clo and 1.3 met too (decision 81). Its rows are then
  on `v`. The deployed tool's clamp of the curve to 0.2 m/s is still not ported, the libraries being right there; the
  0.8 m/s cap and the exemption's reach stay as all three have them (decision 77's note of that day).
  *Corrected in place 2026-10-20 (`../jsthermalcomfort/.scratch/standard-check/` ticket 06): it said 55-2023 sides with
  the deployed tool on all three sub-rules.*
  *Withdrawn 2026-10-21 by decision 82: the bullet reads as before it.*
- The experimental shape can move. Every read of `_INFO` goes through `core/quantities.ts`,
  `core/applicability.ts` and the declaration files, so a shape change is confined to those.
  **Amended 2026-09-28 (review after Phase 4b, Proposal 15; `S097`, `P024`).** The sentence above is narrowed to reads
  of `_INFO`'s shape: its `inputs` and `outputs` rows, their applicability bounds and their classifiers. A model info's
  `label` and `name` are read anywhere, since decision 30 as revised has every reader take `model.info.name`. Two
  shape reads outside the three are sanctioned: `axisRangeFor`'s fallback to an input's applicability bound in
  `core/modelDeclaration.ts` (decision 5), and `adaptive_ashrae_zone`'s read of the running-mean bound in
  `src/temporary-library/`, which is library code (decision 24). A third is sanctioned in core: `classifiedOutputs` in
  `core/resultCell.ts` walks `info.outputs` for the classified outputs, a walk that was `ResultTable.svelte`'s until
  `284a30e` moved it into core. The psychrometric chart's check that the result carries `pmv` was a fourth read
  outside the three, and became a registry-wide test in `core/modelDeclaration.test.ts` with `cdff7ca`.
  **Amended 2026-10-02 (decision 61; `.scratch/explore/` ticket 09).** That test is gone with the zone solver that
  needed `pmv` (`3e397c8`), so the fourth read is gone too. Its successor holds that a model declaring a psychrometric
  chart has Comfort zones in its scan (`core/modelDeclaration.test.ts:86`), which reads the declaration, not `_INFO`.
  **Amended 2026-10-28 (decision 85 rule 2).** The third read changes its walk, not its place: the classified outputs
  are columns of `table`, so core reads a column's classifier from `info.outputs` to colour its Band badge, and a
  registry-wide test walks `info.outputs` to hold every classified output in `table`.
- Phases 1 and 2b of the rewrite plan were done in the fork and are superseded; Phase 3.7 is blocked
  on an upstream `PMV_PPD_ASHRAE_INFO`; Phase 4's model changes (decision 13).
- The `ClassifierBins.right: boolean` shape contradicts #186's own "`closed: left | right`, never
  `right: boolean`"; the app consumes what ships and does not raise it (lead's call, 2026-09-13).
- The fork's "writes nothing to the console" test was dropped with the migration: the main repository's
  `cooling_effect` still logs, and v1 calls no ASHRAE model. `suppressWarnings` is raised in the main
  repository, not the fork, before the Phase 4b grid scan (rewrite plan, Phase 4b).
  **Noted 2026-09-28 (review after Phase 4b, Proposal 13; `S101`).** Decision 38 brought the test back:
  `core/charts/consoleSilence.test.ts` draws every registered model's charts with `console.warn`, `console.log` and
  `console.error` spied, and fails on any write to them. The v1 registry now holds two ASHRAE models, PMV (ASHRAE 55) and Adaptive (ASHRAE 55).
