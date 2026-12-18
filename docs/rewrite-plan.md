# CBE Thermal Comfort Tool — v1 rewrite plan

## Context

The current repository `main repo/comfort-tool` is a Svelte 5 app, 301 files / 49k lines, with too many layers to remain maintainable
(`declarations/` + `catalog/` + `state/modelRegistry/` + `engines/` — four layers referencing each other,
and `state/modelRegistry/builder.ts` alone is 1274 lines). ADR-0001 reached consensus: **reuse no code,
borrow only verified behaviour**, rewrite against the new architecture, targeting delivery of v1 on 2026-10-01.

Calculation logic moves out into the forked `jsthermalcomfort` (`typescript` branch); the app is left with only "declare models + render",
> **2026-09-13**: the fork is abandoned. The library is the main repository's `ModelInfo` interface, per [ADR-0002](adr/0002-library-interface-model-info.md); everything below that names `io` / `reference` / `charts` or the fork is pre-meeting history.

> **2026-09-15 — position**: the ADR-0002 migration has landed on `rewrite/v1-main-repo` as five commits (`bf95aac` C1 quantities, `221889f` C2 zone geometry, `175f330` C3 applicability, `5373f92` C4 declaration / standards / results, `9c6df55` C5 cutover and lint); the four scripts are green. Acceptance (ticket 06 in `.scratch/adr-0002-migration/issues/`): no subpath import remains; the Phase 3.5 result-table parity re-run against the deployed tool's `comf.pmvEN` is bit-identical at the kernel; the 42 zone vertices match. The Heat Index two-file dry run passed every layer below the type boundary and failed `check` at it — that gap is now a Phase 4 prerequisite. Phase 3.6 items 3, 5 and 6 are still open; ADR-0002 carries amendments 15–19 from the migration spec. The `ModelResult` / registry-type gap closed 2026-09-15 as `c5f8ba6`. Phase 3.6 items 3, 5 and 6 were decided the same day: item 3 moves to Phase 4b with its first consumer; items 5 and 6 are specified in `.scratch/presets-and-model-select/` and are Phase 4's last prerequisite.

> **2026-09-17 — position**: Phase 3.6 items 5 and 6 have landed (`1f0fa93` core presets, `984b30b` preset input, `77dbc07` model select). The Heat Index two-file dry run was re-run against the result: `test`, `check`, `lint` and `build` all green, `git diff --stat` at exactly `src/models/heatIndex.ts` and `src/models/index.ts`. Phase 4 prerequisite 3 is done; Phase 4 waits on nothing.

> **2026-09-17 — library boundary audit** (ADR-0002 decisions 21–26; spec and tickets in `.scratch/library-boundary/`): every export of `src/core` and `src/models` was sorted under the four rules (pythermalcomfort has it → jsthermalcomfort must, port first, never copy; jsthermalcomfort has it → import; a standalone SI-in SI-out calculation neither has → the **temporary library** `src/temporary-library/`, written to the library's conventions and lint-restricted to importing `jsthermalcomfort` alone; presentation → app). Result: app code except (1) five library changes that live unmerged on `local/comfort-tool-integration` (the branch the app actually links, correcting d.14): the humidity inverses `dcca8b9`, the `pmv_ppd_iso` JSDoc fix `ea4a6f5`, the preset tables `1daa7d9` (renamed to pythermalcomfort's three names, d.26, and merged as PR #210 on 2026-09-18), a new `warnings` field on `pmv_ppd`'s result (#199 option (a), d.23), and `standards: Standard[]` on `_INFO` (d.25, merged as PR #211 on 2026-09-19); and (2) the temporary library's first members: the zone solver, the CBE root finders and the `chart-online.json` oracle (d.24, ticket 07). Tickets 01–04 and 06 are the upstream PRs, opened by hand; ticket 05 deletes the app's applicability evaluation once 04 is on the branch; ticket 07 is the move. Unit conversion stays app: all state is SI, only the UI converts. Phase 4 is not blocked by any of this.

> **2026-09-18 — position**: ticket 07 has landed (`127bf16`): the zone solver, the CBE root finders and `chart-online.json` live in `src/temporary-library/`, fenced by lint, and `core/compute/` is gone. Two follow-ups the same day: `e628ef1` names what is PMV-only after PMV (`pmv_psychrometric_zone`, `PmvFunction`, `PmvPsychrometricZone`; "model" stays reserved for registered models and library model functions), and `d2c09e6` solves the zone on the model's own `run` (ADR-0002 d.18 revised): `run` returns unrounded output, the psychrometric chart builds the zone's PMV function from it, and a declaration no longer writes a second kernel call, so PPD now shows two decimals and the app's `pmv` applicability row tests the same unrounded value the kernel does. The four scripts are green and the Heat Index two-file dry run is still two files. Tickets 01–06 are unchanged; Phase 4 still waits on nothing.

> **2026-09-19 — position**: ticket 04 has landed: the `warnings` field is `e31a562` on `feat/v2-typescript-setup` (#199 option (a); checks and bounds match pythermalcomfort 4.6.0, including ASHRAE 55's airspeed rules without airspeed control; filled whatever `limit_inputs` is, which the app needs since it always passes `false`). `local/comfort-tool-integration` is retired (ADR-0002 d.22 revised): from now on every library change the app needs is committed directly to `feat/v2-typescript-setup`, which `../jsthermalcomfort` has checked out, and no PR is opened for it. The 2026-09-17 entry's "upstream PRs, opened by hand" no longer applies. Ticket 05 has landed (`faac928`, docs `01eb8d3`): `core/applicability.ts` maps the result's `warnings` and evaluates no row itself; the pre-call gate is unchanged. The library-boundary tickets are all closed, and Phase 4 still waits on nothing.

> **2026-09-21 — position**: a grilling session on the Worker boundary and on what the threshold editor bins ended somewhere else (ADR-0002 decisions 27–31; spec and tickets in `.scratch/numeric-scan-and-model-name/`). The dynamic chart scans the **number** (`output: q.pmv`) and the declaration pairs it with its classifier by dot access (`bands: PMV_PPD_ISO_INFO.outputs.tsv.classifier`); `GRID` drops from 100 to **51**, measured: a grid of band indices puts every boundary half a cell off, a grid of numbers puts it within a pixel at a quarter of the calls. At 51×51 the ASHRAE scan is 88 ms, so **v1 has no Worker**: Comlink, the stamp and the "computing" indicator go, and `compute.svelte.ts` is redesigned as synchronous derivation. A model is named by the library's function name (`name: "pmv_ppd_iso"` replaces `pathSegment`; route segment `pmv-ppd-iso`, file `pmvPpdIso.ts`). Standard will draw the comfort zone only and Explore the editable bands, a Band list being the library's `ClassifierBins` plus colours; that split lands with Explore in Phase 5. **Phase 4 now has a fourth prerequisite**, because the numeric scan and the model name change the declaration's shape.

> **2026-09-22 — position**: **Phase 4 prerequisite 4 is done.** Seven tickets landed on `rewrite/v1`: 01 `f74ce9a` (the route lookup out of the router module), 03 `e137a65` + `1cd48bc` (the numeric scan), 04 `319c1af` (`GRID = 51`), 07 `042c0f7` (one constraint contour per Band, written after the other six and replacing 03's interim remap — ADR-0002 decision 27 as revised 2026-09-22), 02 `b76bdba` (the model name), 05 `19590ca` + `7651f06` (synchronous compute, and the Worker removed). The Heat Index two-file dry run was re-run on the new declaration shape (`name: "heat_index_rothfusz"`, `output: q.hi`, `bands: HEAT_INDEX_STRESS_CATEGORY_BINS`): all four scripts green, `git diff --stat` at exactly `src/models/heatIndexRothfusz.ts` and one line of `src/models/index.ts`, then discarded. **No test file was touched, and the test count did not move** (126 either way): the registry-wide checks loop over `registeredModels` inside a single `it()` each, so the second model arrived as extra assertions rather than extra cases — its name proved against the package, its uniqueness, and its binning against the kernel at nine probes straddling the four Edges its `tdb` axis reaches. Its Edges come through unevenly spaced and untouched (intervals 5, 9, 13, 946), which is ticket 07's real-model check. Two things the dry run surfaced and did not fix, both now tickets. One: `core/libraryInputs.ts`'s `enteredQuantities` expands a `tdb` input into the whole temperature-mode panel, so a model taking `tdb` without `tr` gets a phantom mean-radiant-temperature row in the input panel. Nothing in Phase 4 can see it — Heat Index has no page until Explore — and it is a Phase 5 prerequisite, not a third file here. Two: the registry drift test does **not** catch a kernel that rounds its output, although its own comment says it does — re-registering Heat Index with the library's default rounding leaves the suite green, because the bisection that brackets each Edge follows the rounded output and lands on the rounding step, where the app and the kernel still agree. Decision 27 retired decision 17's rounding rule on the strength of that test, so the probe placement is worth correcting. **Phase 4 waits on nothing.**

> **2026-09-22 — position, later the same day**: a grilling session on the four tickets the close-out left behind (08–11) widened to switching models and to the shape of `run` (ADR-0002 decisions 32–35; CONTEXT.md's **Applicability** revised). **Phase 4 waits on one thing again**: `run` changes shape, which is cheapest while there is one model file. It stays a function and reads its values by `Quantity`, `(values) => pmv_ppd_iso(...values(q.tdb, q.tr, …), 0, ISO_EDITION, { … })`; the keyed `Record<string, number>` and `keyedInputs` go, and a registry-wide test proves the positions against the library function's own parameter names (ticket 12, Phase 4 prerequisite 5). The call written as data was considered at length and rejected: only a direct call lets a differently shaped model change no other file, lets the compiler see the library's signature, and gets better for free when the library becomes TypeScript. **The model-switch dialog moves from Phase 5 item 2 to a Phase 4b prerequisite**, because Phase 4b is where two models first share the Standard page: the switch is rehearsed on a copy of the slot (convert entry mode, seed missing quantities from the new model's defaults, ask the gate), lists exactly what the pre-call gate would flag, and "No, stay here" leaves the slot untouched; it has its own feature folder, `.scratch/model-switch/`, still to be specified. **The gate freezes the result, not the screen** (tickets 08 and 09, merged): it keeps the last valid inputs of the current model and derives the rest, so unit system, chart type and axes still take effect while an entry is out of range, and a model change drops what was kept. That is a Phase 4b prerequisite too — ticket 08 said Phase 4, but Heat Index has no standard and so no route. Ticket 11 is rewritten: rather than moving the drift probes, a registry-wide test asserts directly that `run` is unrounded, and the drift test's comment stops claiming it. It is not a prerequisite, but landing it before Phase 4 means the second model, which rounds by default, is checked on arrival. Ticket 10 stands as written. Three upstream gaps are recorded in `.scratch/library-boundary/spec.md`: `ModelInfo` carrying its own name; `utci` rounding to one decimal with no switch, to close before Phase 6; and an object parameter for the model functions, for the TypeScript port.

> **2026-09-22 — position, close of day**: **Phase 4 prerequisite 5 is done** (`1dfc37f`), so Phase 4 waits on nothing. `run` is `(values) => result`: `values(...quantities)` answers one number per `Quantity` as a tuple of the same length, spread at the head of the library's positional call, and the keyed `Record<string, number>` and `keyedInputs` are gone. The tuple is what makes the compiler count the arguments and spell a kwarg — two `@ts-expect-error` fixtures fail as `TS2578` the day it stops doing so. What it cannot see, `tdb` and `tr` being numbers alike, a registry-wide test does: the keys of the quantities `run` asked for against the leading parameter names of the library function, read off the unminified `lib/esm`. Proven red by swapping the two, where `npm run check` reports **0 errors**. `toLibraryInputs` keeps its name and returns the reader, so `state/compute.svelte.ts`, the dynamic chart and two test files needed no edit (ADR-0002 decision 11: deleting it would scatter the resolve-then-wrap composition across three sites). The Heat Index dry run was repeated on the new shape and stayed at the declaration file and the registry line. Two corrections found on the way: the ticket's premise about `.claude/rules/architecture.md` was wrong — its "No duplicated definitions" paragraph never named `keyedInputs`, so nothing needed correcting there — and the `toLibraryInputs` tests covered two of the five humidity representations ADR §7.10 item 9 asks for, closed as `43b6682`. That last one turned up an upstream gap, now the third "Model-function gaps" row in `.scratch/library-boundary/spec.md`: `t_dp` hard-codes `round(…, 1)` and `t_wb` a bare `Math.round`, with no switch, so `psy_ta_rh` reports both quantised to 0.1 °C — 0.055 %rh of round-trip error at 25 °C. Whether pythermalcomfort rounds them too is unchecked, so whether it is a rule A parity gap is open. **Next: ticket 11, then Phase 4.**

> **2026-09-22 — position, Phase 4 passed**: **the architecture acceptance is through.** Ticket 11 landed first (`95bfbcf`): the registry-wide "the run's numbers come back unrounded" test, proven red against a fixture whose `run` rounds (ADR-0002 decision 35). Heat Index (Rothfusz) is then registered as **`e53a07a`**, and the acceptance passed on its own terms — **two files** (`git diff --stat` at exactly `src/models/heatIndexRothfusz.ts` and one line of `src/models/index.ts`) and **the test count unchanged**, 136 before and after, because every registry-wide check loops inside a single `it()`, so a second model arrives as extra assertions and no test file is touched. The four scripts are green. Both new probes were shown to reach the model: registering it rounded fails the unrounded-run test, and swapping `tdb` and `rh` fails the position test while `npm run check` reports 0 errors. **Phase 4 is closed; Phase 4b still waits on `PMV_PPD_ASHRAE_INFO` and `ADAPTIVE_ASHRAE_INFO` upstream.**

> **2026-09-22 — position, close of day: Phase 4b's two app-side prerequisites are done.** The model-switch feature landed on `rewrite/v1` as four commits (`.scratch/model-switch/`: 01 `9c67d63` a model set by address gets a slot it can run on, 02 `0a35e39` the select requests a model rather than navigating to it, 03 `6e6c36d` a switch that breaks Applicability asks first, 04 `2ffddfe` the navigation links ask too), and the gate's side as `6ad4caa` (decision 33; ticket 08 in `.scratch/numeric-scan-and-model-name/`). The four scripts are green, 167 tests. **ADR-0002 decision 32 is revised** with what the feature found (ticket 05): the decision's "the check runs in the model select's handler" was written before the navigation links had a handler, and the rule is really "every in-app switch asks, every address arrival does not" — a link the browser opens elsewhere, by a modifier click, the middle button or the context menu, is an address arrival. Following from that, `navigateTo` now pushes and a new `redirectTo` replaces, used only by the unknown-address fallback, so back returns to the previous model however the person switched. The rehearsal is `core/modelSwitch.ts`, a `core/` file ADR-0001 §5's tree does not list, recorded in the revision as decision 6 recorded `core/applicability.ts`; the dialog is at `ui/inputs/` rather than the reserved `ui/dialogs/`, decided with the project lead rather than resolved by moving the file. The whole exchange was walked in the running app against a temporary second registered model, since reverted — both ways of switching, yes and no, Escape and the close button, SI and IP, mouse and keyboard, a link in a new tab, a typed address, and the back button into a model an entered value breaks, which is the path that needed decision 33: it shows an **empty result**, not the previous model's numbers under the new model's name. Console clean throughout. Reported and not fixed: `src/state/session.svelte.test.ts` is 411 lines, past ADR §6's 100–400 band, and the out-of-range caption still says "Showing the last valid result" on a model that has none. **Phase 4b now waits only on `PMV_PPD_ASHRAE_INFO` and `ADAPTIVE_ASHRAE_INFO` upstream.**

> **2026-09-26 — position: the app is on the library's v2 shape.** The library v2 migration pass landed on `rewrite/v1` as five commits (`.scratch/library-v2-migration/`): 01 `e47b86c` `run` calls every model with one params object, 02 `578cd54` a model's name is read from its model info, 03 `4812b99` and its follow-up `b64c21b` the zone solver takes one params object with `pmv_limit` required and the reproduced-defect switch deleted, 04 `b37eb5f` the PMV (ISO 7730) page draws categories A, B and C and prints the room's category. It consumes `jsthermalcomfort` on `feat/v2-typescript-setup` through `cee6893`, the library's v1-models parity tickets 01–12: one params object on every v1 model, `ModelInfo.name`, `warnings` rows on all five models, `PMV_COMPLIANCE_INTERVAL_ASHRAE`, `utci`'s `round_output`, and `pmv_ppd_iso`'s `category` with `PMV_CATEGORY_BINS_ISO`. Against the rebuilt package before the pass, `npm run check` reported 11 errors and 62 tests failed; after it the four scripts are green, and the test count went 179 → 176 → 174 → 172 → 180 across the four tickets, down by exactly the deleted tests and up by ticket 04's eight. ADR-0002 decisions 8, 24, 30, 31, 34, 35 and 36 carry dated revision notes; the library-boundary spec's `ModelInfo` and model-function gap tables are marked row by row, every row closed with its library commit but two: the classifier pairing stays in the app, and the psychrometric inverses still round; one library request, that `ClassifierBins` document its final edge as a sentinel, is recorded in the library's queue. **Phase 4b resumes at its ticket 03.**

> **2026-09-27 — position, Phase 4b passed**: PMV (ASHRAE 55) and Adaptive (ASHRAE 55) share the Standard page with PMV (ISO 7730) (`.scratch/phase-4b/`). Upstream first, `suppress_warnings` as `76abdab` on `feat/v2-typescript-setup` (ticket 01). Then the app's prerequisites, each its own commit: the option contract `fcd4050`, with `751c6d9`, `ec62fd6` and `5444d7b` (ADR-0002 decision 36); the polygons chart on locked axes with the operative mean `b31e195` (decision 37); the registry-wide checks restated for it and the silence test `acc6946` (decision 38); rows on one input merged `2ee5278`; the quantity rows and the `yesNo` kind `00ea246`; Adaptive's band geometry in the temporary library `b97194e`. **The acceptance passed on its own terms for both models**: PMV (ASHRAE 55) `58ba1bb` and Adaptive (ASHRAE 55) `c1ef5e1` are each **two files** (`git diff --stat` at the declaration file and `src/models/index.ts`'s import and array entry, as Heat Index's was), and **the test count did not move**, 205 → 205 and 211 → 211, the six between being the geometry's own tests; the four scripts are green. `0f8032c` then dropped Adaptive's two axis ranges nothing reads, one file. **The timing**: PMV (ASHRAE 55)'s 51×51 dynamic chart, `dynamicSpec` on its declared `tdb × v` axes at its defaults, timed in the browser (Chrome 154, Vite dev server, no throttling) three times, 111, 90.3 and 90.5 ms, **median 90.5 ms**, against 11–13 ms for ISO's on the same page; decision 29 stands. The three models were walked end to end in the running app, both ways by link and, within ASHRAE 55, by the select (which lists the current standard's models only), with a switch that breaks Applicability asked and declined, a new tab, typed addresses, the back button into each model, SI and IP, mouse and keyboard, and the console clean throughout (ticket 10's comments). The Phase 4b prerequisite's wording is corrected to what shipped: neither Model info carries a compliance interval or `offsets`, and the app needs neither. ADR-0002 decision 38 gains a note that its "both models registered today" no longer describes the registry. Ticket 11, the switch into operative entry weighs by ISO on every page, is open and needs triage. **Phase 4b is closed; next is the whole-codebase review between Phase 4b and Phase 5**, whose input is ticket 10's structure findings.

> **2026-09-28 — position, the review's code session is closed**: item 1 of the review between Phase 4b and Phase 5 is done on `review/after-4b` (`.scratch/review-after-4b/`). The whole-codebase review read `git diff main...HEAD` and gave 156 findings, decided in 14 rounds with Proposals 1 to 35. Tickets 01 to 53 landed them, one commit each (`f7e3d86` to `da548c9`), and wrote ADR-0002 decisions 40 to 46; atmospheric pressure stays in v1 as Phase 4c. A second review then read the run's own diff against `rewrite/v1` and gave 25 findings (`branch-review.md`). Round 15 and Proposals 36 to 38 decided them, and tickets 55 to 59 landed (`876d62d` to `d493dd7`): decision 41 is widened to the names the code has, and nine sentences written ahead of their code say what landed. The four scripts are green at 302 tests. The three models were walked in the running app in SI and IP, by link, by the back and forward buttons and by typed address, with the console clean. What was left on purpose is in `deferred.md`, by destination. **Next: review item 2, the architecture session, which takes `deferred.md` as its input.**

> **2026-09-29 — position, Phase 4c done**: items 2 and 3 of the review between Phase 4b and Phase 5 are done (see that section), and Phase 4c landed on `rewrite/v1` (`.scratch/atmospheric-pressure/`). The decisions came first, as `c2bc39c` (ADR-0002 decision 49, decision 45 amended). Four tickets followed, one commit each: 01 `f34f05f` `p_atm` is a quantity with its own kind, 02 `7239c30` the session holds the pressure and a humidity ratio follows it, 03 `00a81b8` the psychrometric chart is drawn at it, 04 `39a748a` a pressure out of range stops the calculation. Ticket 05 read the documents against the code: decision 49 and ADR-0001's §4.5 marker carry dated notes for the sentences that said more than the code. The four scripts are green at 357 tests. The input was walked in the running app in SI and IP at tickets 02 and 03, with the console clean. Two things were seen and left: the gate converts a humidity-ratio bound at the session's pressure even while that pressure is out of range (ticket 04), and a pressure entered in inHg reads back in Pa at full precision after a unit switch, 109989.91 for 32.48 inHg (ticket 03). **Next: review item 4, Compare's `/grill-with-docs`.**

> **2026-09-29 — position, Compare grilled**: item 4 of the review between Phase 4b and Phase 5 is done, ahead of the code (ADR-0002 decisions 50 to 53; `CONTEXT.md` gains **Compare**, and Slot, Entry mode and Session are revised). The deployed tool's Compare page was read at `e809c96` and its chart is what is ported: every compared slot draws its own comfort zones and its own marker, so **Compare has no baseline, no active slot and no difference highlighting**. Compare is a switch on the Standard page with a button per slot, three input columns of a third each, and Explore keeps drawing the bands of slot 1. An entry mode is the session's and converts every slot, which is what lets three columns share a row and leaves no slot to decide the chart's axes. Each slot has its own gate and its own last valid run; a model switch asks once, for the compared slots. The three rows `deferred.md` kept for this session are answered (`S055`, `S074`, `S036`), and so is the question Phase 4c's ticket 04 left: a bound that depends on the pressure is not taken while the pressure is out of range (decision 53). One thing is not known: three compared slots are three scans of the dynamic chart, about 270 ms for PMV (ASHRAE 55) if its measured 90.5 ms holds per slot, against decision 29's 300 ms line, so Compare's first ticket measures it. **Next: Compare's spec and tickets in `.scratch/compare/`, then Phase 5.**

> **2026-09-30 — position, three slots' scans measured**: Compare's ticket 01 timed PMV (ASHRAE 55)'s dynamic chart for three compared slots in the browser (Chrome 154, Vite dev server, no throttling): **median 328.3 ms**, one slot 98.0 ms against Phase 4b's 90.5, PMV (ISO 7730)'s three 42.4 ms. The slots with a higher `met` and `clo` scanned slower, so the 270 ms estimate did not hold. Decision 29's 300 ms line is one scan, so it stands; decision 29 is amended to keep v1 synchronous whatever three slots cost, with no Worker, row-sliced scan or cache, since v1 puts a simpler app ahead of a faster one, and decision 50 is noted. **Next: Compare's tickets 02, 03 and 08.**

> **2026-09-30 — position, Compare done**: Phase 5 items 1 and 2 landed on `rewrite/v1` (`.scratch/compare/`), a commit per ticket, two for 01 and 04: 01 `9936a0c` three slots' scans are measured (with `251da23`), 02 `bf85aec` the outputs are derived per slot, 03 `ab47b68` the chart's request lists its slots, 04 `f6b1e08` the Compare switch, the three columns and a row per compared slot (with `b33a8b2`, slot 1's button), 05 `c5578d2` both charts draw every compared slot's comfort zones and marker, 06 `4d98cc0` an entry mode converts every slot, 07 `76c92f8` a model switch asks once for every compared slot, 08 `43b9261` a humidity-ratio entry has no bound while the pressure is out of range. Ticket 09 read the documents against the code: decisions 50 to 53 and ADR-0001's §4.3, §4.4 and §4.5 markers carry dated notes. The four scripts are green at 438 tests. **Measured** (Chrome 154, Vite dev server): three slots' scans of PMV (ASHRAE 55)'s dynamic chart, median 328.3 ms, one 98.0 ms (ticket 01, no throttling); in the running app, an edit the three slots share redraws that chart in a median of 332.8 ms, an edit to one slot's clothing in 149.0 ms, and PMV (ISO 7730)'s three slots in 57.7 ms (ticket 05). The three models were walked end to end in the running app with Compare on (Chromium via Playwright, 1600×1000, Vite dev server), in SI and in IP, by mouse and by keyboard, reached by link, by the select, by typed address and by the back and forward buttons, with the console clean. Seen and left, with where each goes: the switch dialog's default width clips "Allowed range" once it has the slot column, the not-calculated note is a caption line and not text in its row, the swatch rule is written in two components' styles, slots 2 and 3's hues are placeholders, and how nine zones read on one chart is not judged (all Phase 5c); a scanned dynamic chart draws bands for one slot and comfort zones for two or more until the Standard / Explore split (Phase 5 item 3); whether a humidity entry mode says itself which bound it has (`BS04`, `.scratch/review-after-4b/deferred.md`, "Unscheduled"); what the checklist's human half found in the diff and where `CONTEXT.md` and the code's names differ (ticket 09's Comments, neither changed). **Next: the grilling of `.scratch/activity-adjusted-inputs/` 01 and 02, then Phase 5 item 3.**

> **2026-09-30 — position, activity-adjusted inputs grilled**: `.scratch/activity-adjusted-inputs/` 01 and 02 are placed, ahead of the code (ADR-0002 decision 54; decision 48 revised, decision 51 amended; `CONTEXT.md`'s Slot, Session, Entry group and Entry mode revised and **Activity-adjusted input** added). The principle first: a slot holds what describes one air and one occupant, the session what makes three slots one table, and the test is whether two slots could differ on a thing with the page still one row, one chart and one table. Checked against every piece of state the code holds, only the entry modes disagreed three ways (decision 51's text, the code, ADR-0001 §4.8's example), settled as the slot keeping its entries with the session their only writer and the link writing them once. Both tickets are one concept: an input the library takes corrected for activity is an entry group with two entry modes, enter the uncorrected value or the corrected one. The deployed tool's "Include activity-generated air speed" is that second mode under the first's label (`e809c96`); its clothing correction is applied above 1.2 met where the app passes `clo` through, which pythermalcomfort's docstrings call for correcting first, and the clothing rule is the standard's, in a core table keyed by standard. The main repository lacks `clo_dynamic_ashrae` / `clo_dynamic_iso` (`cee6893`), so the library ticket comes first. Phase 5b item 2 was two formulas under one name: the deployed "Dynamic predictive clothing" button is `clo_tout`, and the item now says so. **Next: the spec and tickets in `.scratch/activity-adjusted-inputs/`, built as Phase 5 item 9 before items 3 and 4.**

> **2026-10-01 — position, two decimals are the app's one precision**: `.scratch/activity-adjusted-inputs/` ticket 09 met one fact three times, the gate comparing exactly what a row shows at two decimals. ADR-0002 decision 55 (a slot holds the number its row shows) was taken for it and withdrawn the same day by decision 56, before its code landed (`.scratch/shown-precision/`, `wontfix`), because rounding at every write needed the display unit and the bound at each one. Decision 56 restores ADR-0001 §4.6: state is full-precision SI, and the one comparison, `isShownBeyond` beside the formatter, judges at two decimals in the quantity's SI display unit. It landed on `rewrite/v1` as `.scratch/one-precision/`, a commit per ticket: 01 `c59b51b` reverts the unit system `2e45c2b` put on every writer, 02 `36573db` the gate, the pressure's check and the violation rows judge at the shown precision and the range reads nearest, 03 `56bfbe2` a "Yes" lands on the bound's end itself, 04 `33c17d9` seven tests of a bound's end or a restoration assert at two decimals, 05 `2e78fa0` a range end steps one shown digit inward where typing it back would be stopped (`≤ 0.79` inHg for 2700 Pa), then `e45c686` and `fda8a9f`. Ticket 06 read the documents against the code: decision 56 carries a dated note, decision 55's five withdrawn notes name their commits, and the first Consequences bullet is amended. The four scripts are green at 644 tests. The page was walked in SI and IP with Compare off and on (a value at each range end, each entry-mode switch at the end, a "Yes" on ISO 7730's converted clothing end, a unit switch there and back), with the console clean. **Next: `.scratch/activity-adjusted-inputs/` ticket 05, that folder's close-out.**

> **2026-10-01 — position, activity-adjusted inputs done**: Phase 5 item 9 landed on `rewrite/v1` (`.scratch/activity-adjusted-inputs/`), a commit per ticket, two for 04: 01 the library's `76a570d` (`clo_dynamic_ashrae`, `clo_dynamic_iso` and the added `clo_dynamic_iso_vr`), 02 `150fae9` the entry-group rules over one table, 03 `4610891` the air-speed group, 06 `6ea791b` the relative air speed's axis range, 07 `6267385` the air-speed switch back inverts, 04 `a0c7e16` + `edcf6f2` the clothing group, 08 `dcc2909` both inverses in `src/temporary-library/` and the clothing switch back inverts, 09 `60f088f` the converted bound; decisions 55 and 56 came out of 09 (the position above). Ticket 05 read the documents against the code: decisions 32, 48, 51 and 54 and ADR-0001's §4.1.5, §4.5 and §4.8 markers carry dated notes, and Phase 5b item 2 is noted for what a calculator writes under dynamic clothing entry. The four scripts are green at 644 tests. The four entry-mode controls were walked in the running app (Chromium 154 via Playwright, Vite dev server) in SI and IP, by mouse and keyboard, Compare off and on, reaching models by link, select, typed address and the back button, with the console clean. Seen and left: through Adaptive (ASHRAE 55), a dynamic clothing insulation that PMV (ISO 7730)'s rule gave comes back on PMV (ASHRAE 55) up to 0.001 clo higher (decision 54's note); what the checklist's human half and `CONTEXT.md` found is in ticket 05's Comments, none changed. **Next: Phase 5 item 3, the Explore threshold editor and the Standard / Explore split.**

> **2026-10-01 — position, Phase 5 item 3 grilled**: the Explore page, the Bands panel and the Standard / Explore split
> are placed, ahead of the code (ADR-0002 decisions 57 to 60; `CONTEXT.md` gains **Page**, **Band list**,
> **Classifier**, **Palette** and **Scan**, and Session, Standard and Band are revised). A fact first: the deployed tool
> has no Explore and no threshold editor, so the only reference is the `refactor-draft` prototype, and nothing in the
> item is owed to parity. Explore is a page with its own address and the Session is created once for every page, so
> Compare survives the way there and back; the page decides what every chart paints, and on Explore the psychrometric
> chart becomes a scan; a Band list is one per model, the library's classifier plus colours, edited inline in a panel
> named Bands; a classifier's palette is one colour family from a table keyed by the classifier object, ColorBrewer's
> arrays copied in. The two "Unscheduled" rows of `.scratch/review-after-4b/deferred.md` are decided: `BS04` is done
> as a ticket of its own first, the humidity axis stays `rh`. Time-series is in v1 with PHS and gets a phase later;
> `core/page.ts` names it now. **Next: the spec and tickets in `.scratch/explore/`, then Phase 5 item 4.**

> **2026-10-02 — position, Explore done and every scanned chart one scan**: Phase 5 items 3 and 8 landed on
> `rewrite/v1`, as `.scratch/explore/` tickets 01 to 08 and `.scratch/one-scan/` tickets 01 to 04 (the commits are
> under the two items). Explore is a page at `/explore/:model`, one session serves both pages, the navigation offers
> the standards and Explore, Standard paints Comfort zones and Explore the model's Band list, edited in the Bands
> panel, and a classifier's colours come from its own palette. Ticket 08's open point 1 became ADR-0002 decision 61:
> every chart not declared polygons is one scan, contoured, the region above the saturation line covered, the scanned
> output declared once on the model; the zone solver and the root finders are deleted, and acceptance criterion 3 is
> two tests, 3a against the library and 3b against the deployed tool, whose bounds and measurements are in ADR-0001
> §7's note. The full psychrometric scan of PMV (ASHRAE 55) is 50.5 ms for one slot and 234.2 ms for three
> (Chromium 154), under decision 29's line. `.scratch/explore/` ticket 09 read the documents against the code:
> decisions 7, 31, 53 and 57 to 61 carry notes of 2026-10-02, one Consequences bullet is amended, and ADR-0001's
> §3, §4.0, §4.2, §4.3, §4.4, §4.5, §4.7, §5, §6 and §7 carry markers. The four scripts are green at 736 tests. What the
> checklist's human half and `CONTEXT.md` found is in ticket 09's Comments, none changed but `CONTEXT.md`'s
> Temporary library. **Next: a grilling of three chart changes.**

> **2026-10-06 — position, three chart types**: the three chart changes the user brought on 2026-10-02 landed on
> `rewrite/v1` as `.scratch/three-chart-types/` tickets 01 to 05 (ADR-0002 decision 62): 01 `fd36196` the adaptive
> chart is its own chart type with its own builder, and a model without a dynamic chart holds no axes; 02 `ede7891`
> Adaptive's declaration hands over each Comfort zone's two limit lines, both stroked and the closing sides not, and
> `04d48f6` its readout names a zone on its outline; 03 `6f61623` a Comfort zone and a Band are a fill and a line,
> made by one constructor; 04 `4f97433` the chart draws the spec's traces in their order across Plotly's trace types,
> and `c1186a9` every chart is drawn in one order, the isolines cut only by an outline; 05 `17f3380` a Band is
> outlined at its Edge, painted or not. A zone drawn as two contours costs about 2 to 3 ms of redraw, and Explore's
> seven Edge lines about 3 to 6 ms (Chrome 154).
> Ticket 06 read the documents against the code: decisions 27, 37, 38, 58, 61 and 62 carry notes of 2026-10-06,
> ADR-0001 §4.4 and §5 carry markers, and the checklist's sanctioned exception names `limits`. The four scripts are green at
> 781 tests. What the checklist's human half and `CONTEXT.md` found is in ticket 06's Comments, none changed but `CONTEXT.md`'s Band.
> **Next: Phase 5 item 4, the share link.**

> **2026-10-06 — position, Phase 5 item 4 grilled**: the share link, ahead of the code (ADR-0002 decision 63;
> decisions 32, 49, 50, 57 and 59 amended; `CONTEXT.md` gains **Share link**, and Session says how long it lasts).
> The item grew from one file to three things on one format. **The tab keeps its session**, in `sessionStorage`, so
> a reload and an address typed into the tab keep everything, by the principle that an address reached by a document
> load shows what the same address reached inside the app shows. **A share link carries what one page is computed
> from**, not the session: the model, the compared slots, the chart type and axes, and the Band list on Explore
> alone; its parameter is removed once read, and it replaces a session the tab already holds only on a yes. Both
> are one text,
> `v1.<Base64URL(JSON)>`, read by one decoder that refuses what it cannot read and starts what a text lacks at its
> default, saying so (rule 6 as amended the same day). **Reset** is in the item: it asks,
> clears the kept text and runs the first load again, so it has no list of its own. The format is frozen when the
> app is deployed. Withdrawn on the way: the link naming no model, the parameter left in the address, the back
> button reloading the link, a link replacing the tab's session unasked. **Next: the spec and tickets in `.scratch/share-link/`, then Phase 5 item 5.**

> **2026-10-06 — position, the share link done**: Phase 5 item 4 landed on `rewrite/v1` as `.scratch/share-link/`
> tickets 01 to 06: 01 `bdcc451` a session is built from a written session and reads itself out as one; 02 `d68d4e8`
> the codec, then `cd3e560` and `12857d1` rule 6 as amended, a text filling what it lacks and saying so; 03 `a9daa48`
> the tab keeps its session and a reload restores it; 04 `44e41e1` Reset asks, then runs the first load again;
> 05 `788d03c` Copy link writes the page's narrowed session and a link opens it, with the notice line; 06 `fcb2ca8` a
> link reaching a tab that holds a session asks first. Ticket 07 read the documents against the code: decisions 57
> and 63 carry notes of 2026-10-06, ADR-0001 §4.8 and §5 carry markers, and Phase 6's `Save` / `Reload` sentence a
> note. The four scripts are green at 852 tests. Tickets 03 to 06 were walked in Chrome: 03 on the dev server (a
> reload, a typed address, a second tab, storage refused by a simulated getter, the back/forward cache), 04 to 06 on
> the preview build (the address bar, the clipboard, Reset and a link's question both ways, a damaged link), with
> the console clean; a link measured 663 to 971 characters.
> What is open for the user, and what the checklist's human half and `CONTEXT.md` found, is in ticket 07's
> Comments, none changed. **Next: Phase 5 item 5, the image export.**

> **2026-10-07 — position, the image export done**: Phase 5 item 5 landed on `rewrite/v1` as `.scratch/image-export/`
> tickets 01 to 06: 01 measured on plotly.js 4.0.0 and committed nothing; 02 `6e4f350` moved the conversion into
> `ui/charts/plotlyFigure.ts`, with T14 as `3155c02`, `6be8ae4` and `6204915`; 03 `3e1623e` Export image downloads
> the chart and its legend; 04 `e6cfb63` the dialog, the title, the two sizes and the two formats; 05 `b2143f9` the
> Input summary; 06 `84d3ca3` the footer. Ticket 07 read the documents against the code: decision 64 carries a note
> of 2026-10-07, ADR-0001 §2.1, §4.4, §5 and §7 carry notes, and Phase 5c item 2 a sentence on EPS and PDF. The four
> scripts are green at 883 tests. Tickets 01 to 06 were walked in Chrome alone, with the console clean. What
> is open for the user, and what the checklist's human half found, is in ticket 07's Comments, none changed.
> **Next: Phase 5 item 7, the static notice for a browser without `Proxy`, the last of Phase 5's items.**

> **2026-10-07 — position, the roadmap revised**: with Phase 5 at its last item, the order of what remains was read
> against the documents and the code and changed in four places, each written where it belongs below. Phase 5c, the
> interface designed, moves ahead of Phase 5b: its reason for waiting (Compare, Explore and the Bands panel change the
> layout) is spent, and a feature built after the design system lands on tokens and primitives, where one built before
> it is converted later. The UTCI acceptance runs twice, the first time when Phase 5 closes: the main repository already
> ships UTCI in TypeScript with `UTCI_INFO` (`../jsthermalcomfort/src/models/utci.ts:106`, `standards: []`), so by
> decision 13 UTCI is a v1 model today and the probe costs nothing. Time-series with PHS, in v1 by decision 57 and in no
> phase, is Phase 5d, after 5b and before Phase 6, with its library port (the user, 2026-10-07: the calculators first,
> Time-series is not urgent). And every step names its process: a grilling only where a decision is missing, a spec
> only where tickets share a shape, a ticket always. **Next: Phase 5 item 7, then the first UTCI acceptance.**
>
> | # | Step | Process | After |
> |---|---|---|---|
> | 1 | Phase 5 item 7, the `Proxy`-less notice; Phase 5 closes | one ticket; decided 2026-09-04 | — |
> | 2 | UTCI acceptance, first run (Phase 6 item 2) | one ticket holding the `git diff --stat`; no planning, as Phase 4's | 1 |
> | 3 | Phase 5c, the interface designed | grilling (opening with the open points marked ★5c), spec, tickets; the system layer before the layout layer | 2 |
> | 4 | Phase 5b, the input calculators | a short grilling (★5b), spec, tickets | 3 |
> | 5 | The Time-series grilling (decision 57 rule 6) | the grilling itself | 4 |
> | 6 | Library: PHS in TypeScript with `PHS_INFO`; `B12`, `D17`, `T22` | tickets in Phase 5d's folder | 5 |
> | 7 | Phase 5d, Time-series with PHS | spec, tickets | 5, 6 |
> | 8 | Phase 6: the UTCI acceptance's final run, gtag, the freeze test, the visual close-out, the merge | tickets as a checklist | 7 |

> **2026-10-07 — position, Phase 5 closed**: item 7 landed on `rewrite/v1` as `.scratch/proxy-notice/` ticket 01
> (`224ba0b`): a browser without `Proxy` sees a static notice in `index.html` naming Chrome 87, Firefox 83 and Safari 14,
> and nothing in `src/` changed. Its verification is the repository's first Playwright test, three cases in Chromium.
> The four scripts are green at 883 tests. Every item of Phase 5 is done, item 6 as far as decision 57 lands it (its
> rest is Phase 5d), so **Phase 5 is closed. Next: step 2 of the
> table above, the first run of the UTCI acceptance (Phase 6 item 2).**

> **2026-10-07 — position, the first UTCI run done**: `.scratch/utci-acceptance/` ticket 01. Three preconditions
> landed ahead, each its own commit with a pinning test: `7b7c55e` the `utci` quantity; `63a3b7b` `tr_minus_tdb`,
> `UTCI_INFO`'s `derived` key, of a new kind `temperatureDifference` (°F without the 32 °F offset), which the ticket
> had not foreseen; `5b2f152` UTCI's stress categories in the band palette, RdBu's ten, by decision 60 rule 4, which
> the ticket had not foreseen either. Then `src/models/utci.ts` and one registry line, 2 files changed, 40 insertions,
> 1 deletion, at 887 tests as at HEAD, and reverted. One `axisRanges` row restates a bound, so the run passes on its
> two files but not on "no number of its own"; the details are under Phase 5's paragraph below. **Next: step 3 of
> the table above, Phase 5c's grilling.**

> **2026-10-08 — position, Phase 5c grilled**: ADR-0002 decisions 65 to 70 and their notes under decisions 49, 50, 51,
> 59, 60, 62, 63 and 64; `CONTEXT.md` gains **Swatch** and **Session controls** and amends Entry mode and Palette; the
> ★5c rows of `.scratch/open-points.md` are placed; the process is under Phase 5c below. Three things wait on the user
> before the footer's ticket: the repository has no `LICENSE` file for the footer's MIT link; the Code link's target
> (`package.json` has no `repository` field); the citation's text. **Next: the user's `/to-spec` and `/to-tickets` for
> Phase 5c, the design plan in the spec.**
>
> **2026-10-09 — position, Phase 5c done**: the interface landed on `rewrite/v1` as `.scratch/interface-design/`, a
> commit per ticket: 01 `04eb13d` the palette module and the tokens, 02 `826c4e8` the band families' reading rules, 03
> `8711739` the semantic classes, the toggle groups and one dialog width, 14 `6a4fa23` Export image's toggle groups, 04
> `a3cc0d1` the page frame, header and footer, 05 `96eb9f8` several slots' zones as outlines (decision 69, withdrawn
> by 71), 15 `c262c1b` every slot's zones as nested fills, 16 `acebe5c` the outermost fill at 0.2, 06 `bd05cfc` the
> left column, 07 `edb0282` the entry mode on its row, 17 `3448914` (with `b56fc24` and `704bdac`) the entry group's
> menu button, 08 `b0db574` presets in the box and a constant input column, 09 `bcb1733` the result table, 10
> `fe1a3f2` the chart area, 11 `ee83b47` the breakpoints, 12 `b373ccc` the lint rule. Ticket 13 read the documents
> against the code: decisions 65 to 72 carry notes of 2026-10-09, ADR-0001 §5 and §7 carry notes, and the Done
> criteria below are marked. The four scripts are green at 936 tests, and `npm run test:browser` at its five. Both
> pages were walked at 1440, 1200 and 900 px, Standard with Compare off and on, with the console clean and no region
> moved by Compare (ticket 13's Comments, screenshots `13-*.png`). Three things still wait on the user, the footer's
> placeholders in `text/copy.ts`: a `LICENSE` file for the licence link, which points at the repository's root; the
> Code link's target; the citation's text, the old frontend's. What the checklist's human half found, and what was
> seen and left, is in ticket 13's Comments. **Next: step 4 of the table above, Phase 5b's short grilling (★5b).**
>
> **2026-10-09 — position, the shell grilled**: the Phase 5c page, judged by the user against shadcn-svelte's dashboard
> and sidebar on the real pages, was reworked as a throwaway prototype on `prototype/shadcn-shell` (29 rounds, verdict
> shell F, `.scratch/prototype-shadcn-shell/notes.md`; the branch is kept as a source, never merged), and the verdict
> grilled into ADR-0002 decision 73 with notes under decisions 57, 65, 66, 67, 70 and 72, an ADR-0001 §2 note, and
> `docs/design.md`, which now holds the look in the Phase 5c spec's place. The process is under Phase 5c below. **Next:
> the user's `/to-spec` and `/to-tickets` for the shell, in a folder of its own, ahead of Phase 5b's grilling (step 4 of
> the table above).**

> **2026-10-12 — position, the shell's second grilling**: `.scratch/shell/` tickets 01 to 10 have landed (01 `bac8e61`
> to 10 `367277d`); before its docs close-out, ticket 11, the user's adjustments to the built page and the tickets'
> open points were grilled into revisions of ADR-0002 decisions 36 (an option stands where its declaration lists it
> among the inputs, one ordered list), 63 (a model-less address opens the page the tab kept; withdrawn the same day
> before ticket 13 landed) and 73 (one radius on every control, the header's mark an in-app switch to the default
> model's address, a view row under the chart card's heading row, a maximum width on the main area, and the open
> points settled), and `docs/design.md`. **Next: the user's `/to-spec` revises the shell's spec in
> place and `/to-tickets` adds the tickets, 11 blocked by them and last; then Phase 5b's grilling.**

> **2026-10-12 — position, the display order grilled**: after `.scratch/shell/` ticket 13 (`1906b86`), the order the
> sidebar, the two model selects and the default model show was grilled into ADR-0002 decision 74, ahead of the code:
> the registry is the one order, reordered so ASHRAE 55 leads and the default model is PMV (ASHRAE 55); the sidebar's
> table goes; a standard is a family and an edition is the model's; the Explore select is grouped by standard.
> CONTEXT.md's **Standard** is revised and **Edition** added. It lands before shell ticket 11, whose close-out reads
> decision 73 rule 5. **Next: the user's `/to-spec` and `/to-tickets` in a folder of its own; then shell tickets 14
> to 18 and 11; then Phase 5b's grilling.**

> **2026-10-12 — position, the shell done**: `.scratch/shell/` landed on `rewrite/v1`, its commits listed under Phase
> 5c's shell paragraph below. Ticket 11 read the documents against the code at `b365056`: decision 73 carries a note
> of this date, rule by rule, naming the values that moved (the two columns from a 1344 px window, the legend beside
> the plot down to 944 px, the sheet from 767 px, the one-screen fit at about 774 px of window height, the frame's
> `76rem` measured at 1440 px), and decisions 36, 59, 63 and 65, ADR-0001's §4.3 and §5, and `docs/design.md` carry
> what the folder changed. The four scripts pass at 959 tests and `npm run test:browser` at 28. Five points wait on
> the user, each in decision 73's or decision 36's note: the dialog's 10 px and the checkbox's 4 px corners, the
> plot's 40 px drop on a type switch at 768 px, the notice off the frame's midline, and `inputsOf`'s name. **Next:
> `.scratch/display-order/` tickets 01 to 05 (decision 74); then Phase 5b's grilling.**

> **2026-10-12 — position, the display order done**: `.scratch/display-order/` landed on `rewrite/v1` and the folder
> is closed: 01 `42e6d0b` one standard across its editions, 02 `10294a0` the tool opens on PMV (ASHRAE 55), 03
> `25cd739` the sidebar from the registry, 04 `1f139d1` the Explore select grouped by standard, 05 the documents.
> Decision 74 carries a note of this date naming the commits and the sentences that said more or other than the code
> (`modelsOf` deleted into one grouping the sidebar and both selects read, two registry-wide tests, the order of
> ASHRAE 55 before ISO 7730 tested after all, shell ticket 11 landed first), ADR-0001 §5 a note of the modules, and
> the shell spec and its ticket 13 name PMV (ASHRAE 55)'s address as the default. `npm test` passes at 967 tests;
> `npm run test:browser` passed at 31 at ticket 04, and no code changed since. Slot naming, decision
> 50's note of this date (`24ecc5d`), waits for its spec. **Next: the user's `/to-spec` and `/to-tickets` for slot
> naming in `.scratch/slot-naming/`; then Phase 5b's grilling.**

> **2026-10-12 — position, slot naming done**: `.scratch/slot-naming/` landed on `rewrite/v1` and the folder is
> closed: 01 `d307194` the session names its slots once, where each badge is given, 02 `31a112a` the Input summary
> follows the badge and the drawn-count rule goes, 03 `f77916d` the model-switch dialog and the input panel read the
> badge, 04 `5f6ad43` the documents. A slot is named "Input 1" to "Input 3" on the Standard page while Compare is on,
> and has no name otherwise. Decision 50 carries a note of this date naming the commits and the sentences that said
> other than the code: the naming is answered by `Session.slotsNamed` and the badge derived from it, two places, not
> one; ADR-0001's result-table note and decision 52's note read "on the Standard page while Compare is on", since
> Explore keeps Compare and names nothing; `slotBadges` became `slotBadge(position, named)`. `.scratch/open-points.md`
> B15 is done and D4 closed. `npm test` passes at 988 tests; `npm run test:browser` passed at 34 at ticket 03, and no
> code changed since. **Next: Phase 5b's grilling.**

> **2026-10-12 — position, Phase 5b grilled**: ADR-0002 decision 75, ahead of the code: three input calculators and no
> fourth, each a one-shot Apply on the row whose box opened it, declared on that row (`calculators` on the declared
> quantity), its own inputs quantities in `core/quantities.ts`, its bounds the library's `_INFO`, one conversion rule
> for every target (`D1` generalised: written under the group's first mode, converted by the slot's), the ensemble a
> sum grouped by ASHRAE 55 Table 5-3, the solar dialog the standard's eight inputs with the mean radiant temperature
> shown before and after; the library first, `clo_tout` and `solar_gain` ported from pythermalcomfort 4.6.1 as params
> objects with their `_INFO`, `CLO_INDIVIDUAL_GARMENT_GROUPS` added, and an upstream issue for the groups and the rows
> the garment table lacks. ADR-0001 §4.1.5 carries the marker; decisions 50, 54, 67 and 73 are noted; `CONTEXT.md`'s **Quantity**
> widens to a calculator's and **Input calculator** is added; `.scratch/open-points.md`'s `D1`, `B13` and `D6` are
> updated and the `f_svv` window helper deferred as `B16`. The user's principle is recorded in the decision:
> pythermalcomfort's code and methods are the baseline, a JS-only method is not preferred, and what belongs in the
> library is built there. **Next: the user's `/to-tickets` in `../jsthermalcomfort/.scratch/` for the library's three
> tickets, then `/to-spec` and `/to-tickets` in `.scratch/input-calculators/`.**

> **2026-10-13 — position, the library work done**: `../jsthermalcomfort/.scratch/input-calculators/` 01 to 03 are
> resolved on `feat/v2-typescript-setup` (`535bf48`): `clo_tout` and `solar_gain` as params objects with
> `CLO_TOUT_INFO` and `SOLAR_GAIN_INFO`, and `CLO_INDIVIDUAL_GARMENT_GROUPS`. Upstream issues pythermalcomfort#476,
> #477 and #478 are filed and open. Decision 75 is noted the same day, and rule 5's Table C-2 wording and reason are
> corrected in place. **Next: the user's `/to-spec` and `/to-tickets` in `.scratch/input-calculators/`.**

> **2026-10-16 — position, Phase 5b done**: `.scratch/input-calculators/` landed on `rewrite/v1` and the folder is
> closed: 01 `abbca8f` the ten quantities and three kinds, 02 `436b834` the calculators in core and the write rule,
> 03 to 05 `3f325bb`, `5ced383`, `bd16e17` the first entry and dialogs, then, after the prototype on
> `prototype/calculator-entry` and decision 75's revision of 2026-10-15, 07 `b454778` the browser tests' own port
> and `ChoiceSelect` and `ValueList`, 08 `20f310f` and `26bd421` the deployed labels and the core readers, 09
> `501bf8c` (with `d77503d` and `70dc9e9`) one button at the Inputs card's foot opening one tabbed dialog with a result
> dock, 10 `224f095` Apply to, 11 `6d4a692` the ensemble's grouped rows, 12 `4d6f6df` decision 76's switches and
> edges, `3f70329` the chair table's condition moved into the method line (decision 75's revision of 2026-10-16), and
> 06 the documents. Decisions 75 and 76 carry notes of this date naming the commits and the sentences that said more
> or other than the code (the defaults' order of sources, the direct beam in W/m² under IP, `erf` and `delta_mrt` as
> quantities, one set of settings per calculator for the loaded app's life, the panel row standing for its declared
> quantities, the bound's words "(limit 10 – 40)", the 768 px window measured by the walk rather than a test),
> decision 12 a note of the lint exception, ADR-0001 §4.1.5 and §5 notes of what landed. `.scratch/open-points.md`
> marks B13 and D1 held and built, B17 done, and B16 the one point of the phase left, still deferred. `npm test`
> passes at 1045 tests and `npm run test:browser` at 70. **Next: step 5 of the table above, the Time-series
> grilling (decision 57 rule 6).**

> **2026-10-17 — position, the charts audited and the order revised**: ahead of the Time-series grilling, the charts
> of the four registered models were audited against the library, pythermalcomfort and the deployed tool, by reading
> both codes and by driving both tools in a browser (`.scratch/chart-verification/audit.md`, F1 to F16, evidence in
> `evidence/`). The lead finding was the user's own: PMV (ASHRAE 55)'s "no local control" caps the deployed air-speed
> chart's zone and left the app's unchanged, because the library reads the option into `warnings` rows alone. The
> grilling gave ADR-0002 decision 77 (a Comfort zone is what the standard accepts: a scanned chart leaves out every
> cell whose run breaks a bound, the compliance column reads "—" under a violation, Adaptive's bands are the
> library's acceptable set, Heat Index's axis starts at 27 °C), amendments to decisions 8, 61 and 62, notes under
> decisions 5, 31, 51, 57, 59 and 61, a corrected sentence in ADR-0001 §4.4, GLOSSARY.md's Comfort zone, the
> Verification section's tolerances read from decision 61, and three corrected code comments (`5744f86`). Four
> upstream issues are drafted in `.scratch/chart-verification/upstream/` for the user to file. The order of what
> remains changes: the chart fixes come first, since they reshape what the shared builders draw before more models
> land on them; the deployed `/ranges` page, in no phase, is scheduled after the remaining models (decision 57's
> note). Whether the remaining models are v1 stays open. **Next: the user's `/to-spec` and `/to-tickets` for
> decision 77 in `.scratch/chart-verification/`, and the library's ISO 7730 bins per edition (decision 31's note).**
>
> | # | Step | Process | After |
> |---|---|---|---|
> | 1 | Library: ISO 7730 category bins per edition (decision 31's note of 2026-10-17) | a library ticket | — |
> | 2 | The chart fixes: decision 77 and the notes of 2026-10-17 | spec, tickets | — |
> | 3 | The Time-series grilling (decision 57 rule 6) | the grilling itself | 2 |
> | 4 | Library: PHS in TypeScript with `PHS_INFO`; `B12`, `D17`, `T22` | tickets in Phase 5d's folder | 3 |
> | 5 | Phase 5d, Time-series with PHS | spec, tickets | 3, 4 |
> | 6 | The remaining models, the most differently shaped first | one ticket each | 5 |
> | 7 | The Ranges page | grilling, spec, tickets | 6 |
> | 8 | Phase 6: the UTCI acceptance's final run, gtag, the freeze test, the visual close-out, the merge | tickets as a checklist | 1, 7 |

> **2026-10-18 — position, the region engine grilled**: ticket 01 (`fe1cdac`) drew decision 77's cut as a contour of
> an encoded field, on average a quarter to a half of a cell from the library's bound and two thirds at worst. The
> grilling of `.scratch/chart-verification/region-engine-notes.md` gave ADR-0002 decision 78: a scan's Comfort zones
> and Bands are traced in `core/charts/` by marching squares, a limit or an Edge interpolated and a bound bisected on
> the run, and Plotly draws paths, no contour; with amendments to decisions 27, 61, 62, 71 and 77 and to the
> Consequences' root-finder rule, markers in ADR-0001 §2, §3, §4.4 and §7 (criterion 3 gains 3c), and GLOSSARY.md's
> Comfort zone (its boundary) and Scan. The work stays in step 2 of the order above. **Next: the user's `/to-spec`
> and `/to-tickets` for decision 78 in `.scratch/chart-verification/`; tickets 02 to 05 first, then the zones, the
> Bands, and 06.**

> **2026-10-19 — position, the chart fixes done**: `.scratch/chart-verification/` landed on `rewrite/v1` and the
> folder is closed: 01 `fe1cdac` a Comfort zone leaves out the cells whose run breaks a bound, 02 `578a49d` a yes-or-no
> output reads "—" under a violation row, 03 `e0d427e` Adaptive's bands the library's acceptable set, 04 `8baec17`
> Heat Index's axis from 27 °C, 05 `5e2906c` "Unlabelled band", then, under decision 78, 07 `456434b` the scan and the
> field paint in modules of their own, 08 `64a1f8b` the region tracer and paths of several pieces, 09 `8c7da08` the
> Comfort zones traced and a bound bisected, 10 `f93a1c1` the Bands traced and the contour gone, and 06 the documents.
> Decisions 77 and 78 carry notes of this date naming the commits and the sentences that said more or other than the
> code (every yes-or-no output dashed, not compliance alone; Adaptive's run up the range's end, unstroked; the tracer
> in `regionTracer.ts`; a Band's region answered when asked; a Band's line stroking where its number ends, open for
> the user; the scan time, the air-speed chart about 12 ms further past the 300 ms line; the boundary 0.0006 to 0.0020
> cell from the bound), and ADR-0001 §5 a note of the three modules. Step 2 of the order of 2026-10-17 is done. Walking
> the charts after ticket 10, the user checked three findings against ASHRAE 55-2023 and ISO 7730:2025 and agreed
> decisions on 2026-10-19 that are not yet in the ADR (`.scratch/chart-verification/standard-check-notes.md`;
> `.scratch/open-points.md` B20 to B22): Adaptive's bands to the deployed step, ISO 7730's four categories, the
> air-speed rule's checks in the library. Step 1 of the order of 2026-10-17, the library's ISO bins, is now step 3 of
> `standard-check-notes.md`'s order. `npm test` passes at 1128 tests and `npm run test:browser` at 71. **Next: the
> order in `standard-check-notes.md` (the ADR edits, the library's spec and tickets, the upstream issues, the app),
> then the Time-series grilling (decision 57 rule 6).**

> **2026-10-19 — position, the standard check in the ADR**: the decisions agreed on 2026-10-19 are ADR-0002
> decisions 79 to 81: where the library, pythermalcomfort and the deployed tool disagree, the pinned edition's text
> decides, then the chronology, and where all three agree against it nothing is fixed for now (79); ISO 7730's
> category bins per edition, four zones I to IV for 2025 (80); ASHRAE 55's air-speed rule without local control
> checks the average air speed, at exactly 0.7 clo and 1.3 met too, and `pmv_ppd_ashrae` takes it as `v` (81).
> Decision 77 rule 3 is amended to Adaptive's step and decision 62's amendment of 2026-10-17 goes; decision 77 notes
> the three sub-rules left under decision 79; the Consequences' air-speed bullet is amended; decisions 4, 31 and 54
> and ADR-0001 §4.4's marker of decision 31 are noted. GLOSSARY.md is unchanged. The order of 2026-10-17 resumes at
> its step 4 after steps 1 to 5 below, as row 6 says. **Next: the user's `/to-spec` and `/to-tickets` for the library in
> `../jsthermalcomfort/.scratch/standard-check/`.**
>
> | # | Step | Process | After |
> |---|---|---|---|
> | 1 | Library: ISO 7730 bins per edition (decision 80), Adaptive's step (decision 77 rule 3 as amended), the air-speed check with `v` (decision 81) | spec, tickets in `../jsthermalcomfort/.scratch/standard-check/`, in that order | — |
> | 2 | Upstream issues to pythermalcomfort (decisions 77 and 81) | filed by the user, blocking nothing | 1 |
> | 3 | App: the lock moved once; the ISO declaration per edition; Adaptive's zone function to the step; `v` passed; the tests that pin the old numbers | spec, tickets in `.scratch/standard-check/` | 1 |
> | 4 | The four scripts, `npm run test:browser`, a browser walk of the three charts, the docs' close-out | the last ticket of step 3 | 3 |
> | 5 | The Time-series grilling (decision 57 rule 6) | the grilling itself | 4 |
> | 6 | Steps 4 to 8 of the order of 2026-10-17 | as written there | 5 |

> **2026-10-21 — position, the library's scope reset**: jsthermalcomfort reset its scope on 2026-10-21 (its ADR 0016,
> upstream first): `feat/v2-typescript-setup` is at `7e104f5`, which keeps `4aa49f6` (ISO 7730 bins per edition) and
> reverts Adaptive's step and the air-speed rule on `v` (`.scratch/library-scope-reset-2026-10-21.md`). ADR-0002
> decision 82 (`33de430`) has the app follow the library's values until pythermalcomfort releases a change: decision
> 79 rule 2 now decides what is raised upstream, decision 81 and the step of 2026-10-19 are withdrawn, decision 77
> rule 3 reads as taken on 2026-10-17, and decision 80 stands. Built: `4c56a11` and `1692e71` revert
> `.scratch/standard-check/` tickets 02 and 01, and `aec2b5e` moves the lock to `7e104f5` with ISO 7730:2025's
> categories I to IV; the uncommitted adaptation to `59330f6` is kept on `wip/lib-59330f6-adapt-2026-10-21`
> (`5b37f2f`). `.scratch/standard-check/` is closed. Of the order of 2026-10-19, rows 1 and 3 are done as far as the
> reset leaves them; row 2's issues, #486 and #487, stay open upstream, tracked in `.scratch/open-points.md` B20 and
> B21; row 4's browser walk of the three charts was not made, the reset changing no chart but PMV (ISO 7730)'s zones.
> `npm test` passes at 1128 tests and `npm run test:browser` at 71. **Next: a numbered proposal for ADR-0002 decision
> 83 from `.scratch/applicability-display/notes.md`, read first for sentences that rest on decision 81, then the
> Time-series grilling (decision 57 rule 6).**

> **2026-10-21 — position, decision 83 in the ADR**: ADR-0002 decision 83 reports applicability in one place, the
> Results card's applicability summary under its heading: "Not calculated" in the `destructive` variant, then
> "Calculated, but outside these limits:" in ink with the triangle-alert icon, no new hue; a mark at each source, the
> Inputs card's hints gone; a summary line focuses its entry; a Standard chart whose Comfort zone is empty says why in
> a line under the plot and in an Image's Input summary. Its research
> (`.scratch/applicability-display/research-airspeed-rule.md`) found ASHRAE 55-2023's air-speed limits without local
> control to be a requirement on the conditions, not the model's applicability, which both libraries mask alike; the
> library and the "—" stay (decision 82), and it is recorded in `.scratch/open-points.md` B25, not raised upstream.
> Decisions 33, 64 and 77 are
> noted, decision 73 rule 9 revised; GLOSSARY.md changes **Applicability**, **Out of range** and **Violation** and
> gains **Applicability summary**; `docs/design.md` follows. **Next: the user's `/to-spec` and `/to-tickets` in
> `.scratch/applicability-display/`, then the Time-series grilling (decision 57 rule 6).**

> **2026-10-22 — position, the applicability display done**: `.scratch/applicability-display/` landed on `rewrite/v1`
> and the folder is closed: 01 `c170f00` the summary's "Not calculated" level, 02 `c1f8445` its "Calculated, but
> outside these limits:" level and the Inputs card's hints gone, 08 `6e7e469` one list per alert, 03 `31a5f5a` the icon
> on a "—" a violation causes, 05 `4f6595f` "No comfort zone at these inputs." under a Standard chart's plot; 04 (a
> line leads to its entry) and 06 (the Image carries the line) are wontfix, by decision 83's notes of 2026-10-22, and 06
> is `.scratch/open-points.md` B26. Decision 83 carries a close-out note naming the commits and five places where the
> code says more than the rules; decision 64's note of 2026-10-21 is withdrawn and decision 77's corrected in place;
> ADR-0001 §5 notes `core/applicabilitySummary.ts`. Beside it, decision 5's note (`8660334`) and the axis ranges it
> describes (`a907f79`) landed. `npm test` passes at 1147 tests and `npm run test:browser` at 78. **Next: the
> Time-series grilling (decision 57 rule 6).**

> **2026-10-27 — position, the input gate decided**: the frontend review (Linear USYD-108) is triaged in
> `.scratch/frontend-review/README.md`, tickets 01–03 done (`f95f402`, `ab61485`, `c3a4ed4`). Its input-gate principle
> was grilled with items I1, I3, I4, I6, I7, I8, I10, I11 and I12 and settled on paper as ADR-0002 decision 84: a
> committed value is always within its bounds and a draft is not an input; an illegal draft waits for Enter or blur,
> then is cut to its own bound or, where it would break another held value's bound, refused; a limit on a combination
> stays a violation, calculated and marked on its result row; a model switch and an arrival by address cut and list in
> the switch's dialog; one notification, a Sonner toast; Bands are edited as a draft; the input card is fixed at the
> width three slots need to show "Presets". Decision 33 and decision 83 rule 2 are withdrawn, ten decisions noted;
> GLOSSARY.md follows and gains **Draft**. Ticket 05 (N6) and open-points B28 are new. **Next: the user's `/to-spec`
> and `/to-tickets` for decision 84, then the README's workflow.**
>
> **2026-10-28 — position, the input gate done**: `.scratch/input-gate/` landed on `rewrite/v1`, tickets 01 to 13:
> every notice a toast at the window's top right (`10eb789`, `32508d5`, `0f83fba`); the box takes only a number and
> carries its own step buttons, the line under it the bound with its unit (`173c517`, `dd83b9a`, `e2fbcf1`, `d2b795b`);
> the wet bulb's upper end (`89e45a6`); the input card at `28.75rem` and two columns from a `74.5rem` main area
> (`ab38a5f`); a draft committed at the pause, cut or refused (`e299915`, `abf01b9`); air speed and clothing held to
> their kinds, a run past the model's row a violation (`6dea251`); the switch over every held slot and the arrival's
> cut with one toast (`feee2a7`); Apply, presets and the entry-mode switch kept within bounds (`f351fed`); nothing kept,
> a violation's button on its result row and a toast when a limit is first broken (`4535b5d`); the Image's broken
> limits (`5ae5254`); the Bands dialog's draft (`94710e1`, `b791664`, `9f461e4`). Decision 84 carries the user's
> rulings of 2026-10-28 and a close-out note naming the commits and where the code says more or less than the rules;
> decision 73 has a note, decisions 32's and 63's notes of 2026-10-27 are marked; ADR-0001 §4.5 and §5 are noted;
> `docs/design.md` and GLOSSARY.md follow the code. Open for the user: a toast still covers part of the Results card at
> 1440 px (story 18), and the PMV pages' input cards end below 780 px. **Next: the frontend review's ticket 05 (N6),
> then its themes (result table, edition, shell, link) and I9.**
>
> **2026-10-28 — position, the result table decided**: ticket 05 (N6) landed as `5483eb3`. The result-table theme
> (review items R1 to R4) is grilled into ADR-0002 decision 85: the Compliance column goes and each classified output
> is a column of the model's `table`, first, its category a Band badge; `pmv` and `ppd` are labelled "PMV" and "PPD",
> `compliance` "Compliance" and `category` "Category"; a violation is an amber icon, `warning` `#d97706`, once per row
> and no control, its words in its `title`; the table keeps one row per slot. Decisions 8, 66, 83 and 84 and ADR-0001
> §4.3 are amended; GLOSSARY.md gains **Band badge**; `docs/design.md` follows. **Next: the user's `/to-spec` in
> `.scratch/result-table/`, then the edition, shell and link themes and I9.**
>
> **2026-10-28 — position, the result table done**: `.scratch/result-table/` landed on `rewrite/v1`, tickets 01 to 07:
> the labels "PMV", "PPD", "Compliance" and "Category" (`b9432b2`); each classified output a column of `table`, first,
> and the Compliance column gone (`b4621af`); its category a Band badge (`e8a6150`); a violation an amber icon once per
> row, no control, its words in its `title` (`10bc4e1`); then, after decision 85's amendment of that day (`f7ec7ff`),
> the Input column in both Compare states with the icon always in it (`c8f75dd`) and the value columns in equal shares
> under a heading row as tall as its line (`ee09684`). Decision 85 carries a close-out note: Chromium names the icon by
> its `title`; at 1440 × 900 every PMV heading fits one line, Adaptive's still wrap and its table scrolls; ADR-0001
> §4.3's notes are marked; `docs/design.md` follows the code. Review items R1, R3 and R4 are done, for the Linear reply. `npm test`
> passes at 1184 tests and `npm run test:browser` at 122. Open for the user: the icon widens the Input column, so the
> value columns move by 14 to 16 px when a violation appears, where the amendment says the table does not shift; and
> whether the Results heading row's right side still reads as empty. **Next: the edition, shell and link themes and
> I9.**
>
> **2026-10-29 — position, the edition done**: `.scratch/edition/` landed on `rewrite/v1`, tickets 01 to 04: the result
> table's standard caption gone, an Image's Input summary keeping the edition (`04e063b`); a model's standard read from
> its info's first, no declaration writing one and the PMV runs passing none (`0db1df3`); a standard one edition, named
> and routed with its year, "ASHRAE 55:2023" and `/standard/ashrae-55-2023/…`, an old-form address opening the default
> model (`873b175`). Decision 86 carries a close-out note; ADR-0001's `model.standard` sentences are marked; GLOSSARY.md
> and `docs/design.md` follow the code. Review items O5, N5 and R5 are done, for the Linear reply. `npm test` passes at
> 1184 tests and `npm run test:browser` at 125. **Next: the shell and link themes and I9.**
>
> **2026-10-29 — position, the shell decided**: the shell theme (review items N1, N3, N4, N7 and I5), with the layout
> points the input gate, the result table and the shell's second grilling left open, is grilled into ADR-0002 decision
> 87: the sidebar collapses by a toggle first in the header, by the user's hand alone, never by a desktop's width; a
> phone is a window under 768 px, where the sidebar is the sheet, the cards one column, Documentation in the sheet and
> the title on two lines; a desktop keeps two columns, the result and chart cards at least `33.5rem`, and scrolls
> sideways below, the `74.5rem` container query gone; the chart type is a `ChoiceSelect`; the sidebar's group labels
> are `h2` headings; the pressure is shown in kPa; the entry-mode button reads "Change"; the footer wraps; the Input
> cell keeps the violation icon's room; the dialog and the toast take the one radius. Decisions 49, 67, 72, 73, 76, 84
> and 85 are revised; `docs/design.md` follows; GLOSSARY.md is unchanged. **Next: the user's `/to-spec` for the shell,
> then the link theme and I9.**
>
> **2026-10-29 — position, the shell done**: `.scratch/shell-review/` landed on `rewrite/v1`, tickets 01 to 08: the
> pressure in kPa (`a98a8e0`); the entry group's button "Change", named "Change air speed" (`b2d1e99`); the value
> columns held still by the Input cell's room (`bee6d5b`); the chart type a `ChoiceSelect` (`852c47d`); the sidebar's
> groups `h2` headings and the dialog and toast at the one radius (`729ae37`); the toggle first in the header
> (`cb3d551`); two columns on every desktop, scrolling sideways below 1259 px with the sidebar and 1047 collapsed, one
> column under 768 px (`e0b3d01`); the header and footer on a phone (`ce0272e`). Decision 87 carries a close-out note:
> Dynamic's view row is 524.7 px, wider than the chart card's 512 px of content at its floor, so it wraps, and a chart
> type switch moves the plot, at every desktop window of 1271 px or narrower with the sidebar, not only in 1271 to
> 1310 px; ADR-0001's three-column sentences are noted;
> `docs/design.md` follows the code. Review items N1, N3, N4, N7 and I5 are done, for the Linear reply. `npm test`
> passes at 1184 tests and `npm run test:browser` at 149. Open for the user: a tab through a number box
> commits its shown text (101 325 Pa becomes 101 330); the footer's text beside the marks at 510 to 640 px. **Next:
> the link theme and I9.**
>
> **2026-10-29 — position, the link decided**: the link theme (review item O7, with open-points B1 and B19 and
> tidy-later T1, T4 and T16) is grilled into ADR-0002 decision 88: the text, the link's and the kept one alike, is
> `v1.` and the URL-safe Base64 of the JSON's raw DEFLATE, by `fflate`'s synchronous `deflateSync` and `inflateSync`,
> the JSON unchanged and every member written (a three-slot link from 1180 characters to about 466, measured); `v1z.`
> is withdrawn; a text is taken only where the session it reads, written out again, is the text's JSON, so nothing is
> filled or dropped and the filled notice goes (decision 63's amendment of 2026-10-06 withdrawn; B1 and B19 become
> refusals); a link holding a value past its bound is refused, not cut; the kept text stays the whole session in
> `sessionStorage`; the Band list's default is written once (T1); one function holds the walk the codec and the
> seeding share (T4); T16 is not done. Decision 63 rules 1, 6 and 9 and decision 84 rule 4 are revised; ADR-0001
> §4.8's `v1z.` is withdrawn; GLOSSARY.md's **Share link** follows rule 5. **Next: the user's `/to-spec` for the link,
> then I9.**
>
> **2026-10-29 — position, the link done**: `.scratch/link/` landed on `rewrite/v1`, tickets 01 to 04: one walk from a
> model's inputs to the quantities a slot holds them under, read by the codec and the seeding (`08b6a93`, T4); the text
> deflated, the kept text with it (`fd078ae`); a text taken only where it reads back as written, a session's Band list
> started in `startingChartSettings`, the filled notice gone (`e3c3585`, T1, B1, B19); a link past a bound refused, not
> cut (`7ce0186`). Walked on the preview build at 1440 × 900: a three-slot Standard link is 457 characters with the
> deployed origin and an Explore link with an edited Band list 584, each opening in a new tab as written, and the
> Standard link cut by 12 characters refused with its one toast. Decision 88 carries a close-out note naming the commits
> and where the code says more or other than the rules; ADR-0001's Links row, its decision-84 note and §4.8 are noted;
> GLOSSARY.md's **Applicability** names the refused link. Review item O7 is done, for the Linear reply. `npx vitest run
> src tests` passes at 1174 and `npm run test:browser` at 148. **Next: I9.**
>
> **2026-11-02 — position, round 2's first items done**: `.scratch/frontend-review-round-2/` landed on `rewrite/v1`,
> tickets 01 to 07, ADR-0002 decision 89: links to other sites open a new tab and say so, Documentation on
> `rewrite/v1`'s guide until the merge (`911a4dc`); PMV (ISO 7730)'s temperatures drawn to 30 °C (`5700fcf`); compared
> slots start apart by their model's Slot offsets (`3d1d0dd`); the chart type in the chart card's heading row
> (`09f314f`, `db548ce`); the legend above a plot that fills the card (`2fbab59`); the humidity ratio on the right
> (`b60e0a4`); the Image's legend above a plot area of 4:3 in a single column and 16:9 in a double one (`c6000c1`).
> Decision 89 carries a close-out note; ADR-0001's legend rules, acceptance criterion 7 and `--plot-width` are noted;
> `docs/design.md` follows the code. Review items USYD-140, 143, 144, 146, 147 and 150 are done, for the Linear reply.
> `npm test` passes at 1217 tests and `npm run test:browser` at 168. Open for the user: a Slot offset on the temperature
> cuts a humidity entered as dew point, wet bulb or humidity ratio (story 47); the dry-bulb axis moving 48 px left on
> the page (story 37); Input 1's and Input 2's markers on one point. **Next: USYD-145 by `/diagnosing-bugs`; the rest of
> round 2 waits on the library's `feat/v2-all-models`.**
>
> **2026-11-03 — position, the Slot-offsets theme grilled**: decision 89 rule 8 revised (a Slot offset the app's one
> rule; no model declares any), GLOSSARY's **Slot offset** and **Slot** with it; round 2's three open points answered.
> **Next: the user's `/to-spec` and `/to-tickets` for it, then code review and the 0.4.0 deploy.**
>
> **2026-11-03 — position, the Slot-offsets theme done**: `.scratch/slot-offsets/` landed on `rewrite/v1`: a slot first
> enabled takes slot 1's values each moved up by a twentieth of its axis range, two for slot 3, on every model, and no
> model declares offsets (`6a60d03`); a registry-wide test keeps the three markers apart on every chart, in each entry
> mode of each group in turn (`128fcc5`). Decision 89's revision of rule 8 carries a close-out note naming the commits;
> its humidity cut near saturation is withdrawn, since the move only widens a humidity entry's bound. GLOSSARY.md's
> **Slot offset** and **Slot** hold. `npm test` passes at 1249 tests and `npm run test:browser` at 174. Open for the
> user: the registry test's distance norm (Euclidean, not per-axis). **Next: `/code-review` since `562d63e`, then the
> 0.4.0 deploy.**
>
> **2026-11-05 — position, the move onto jsthermalcomfort `v2-typescript` grilled**: ADR-0002 decision 90 (the lock on
> `#v2-typescript` at `88015e5`, moved by `npm update jsthermalcomfort --allow-git=all`; the classifiers, the compliance
> interval, the standards, the postures and the calculators' names read off the library; `operative_tmp` for `t_o`; the
> temporary library written as the library's helpers; Adaptive's bands kept on the model against upstream's
> `AdaptivePlot`), with decisions 24 and 75 revised and 77 noted; GLOSSARY's **Temporary library** and **Band**
> corrected; `AGENTS.md` names the lock command. Open points B32–B37 (crashes that predate the move) and D19–D21. Naming
> across the app was opened in the same session and moved to its own grilling (`.scratch/naming/notes.md`). New models
> are not in this step. **Next: the user's `/to-spec` and `/to-tickets` for decision 90, then the naming grilling.**
>
> **2026-11-05 — position, the move onto jsthermalcomfort `v2-typescript` done**: `.scratch/library-v2-typescript/`
> landed on `rewrite/v1`, tickets 01 to 05, ADR-0002 decision 90: a standard key's part and the library's version read
> by file path (`36f56d6`); a scan names its classified output, whose classifier is read off the model info
> (`38c6206`); the temporary library written as the library's helpers (`ceab2c4`); the lock on `#v2-typescript` at
> `88015e5`, with every site the move breaks (`8a10cac`); the calculators named, and Solar gain's postures listed, by
> the library (`867ff33`). For the person, the calculator tabs read "Clothing prediction" and "Solar gain on people",
> and a dew point or wet bulb is the library's unrounded value. Decision 90 carries a close-out note; ADR-0001's two
> notes naming `t_o` are noted; GLOSSARY's **Temporary library** and **Band** hold. `npm test` passes at 1280 tests and
> `npm run test:browser` at 176. `resultValue`'s one cast is kept and rule 7 stands, B32 and B33 bugs against it (decision 90's amendment of 2026-11-05). Open points B32–B38 and D19–D22
> stand, D22 (the lint rule's gap on the package's subpaths) left for the Vite+ migration. **Next: the
> naming grilling (`.scratch/naming/notes.md`).**
>
> **2026-11-10 — position, the app on the published jsthermalcomfort `2.0.0-next.1`**: ADR-0002 decision 92, grilled
> from the library session's handoff (`.scratch/library-2.0.0-next.1-2026-11-10.md`) and built the same day
> (`c427ec5`): `package.json` names the exact version in place of `#v2-typescript`, `.npmrc` holds no `allow-git`, and
> the published `lib/` is the build of `88015e5`, so no value changes and the footers read
> `jsthermalcomfort 2.0.0-next.1` (open point D20 closed). `AGENTS.md` names the new move command. `npm test` passes at
> 1282 tests and `npm run test:browser` at 178. **Next: the 0.5.0 deploy, after which the library deletes
> `v2-typescript`.**
>
> **2026-11-16 — position, 0.5.0 deployed and round 2 unblocked**: the fork's `main` is `f9e5f65` at version 0.5.0,
> deployed by fork run 42746177974, and USYD-108 carries the comment "CBE Thermal Comfort Tool 0.5.0 is deployed."
> (2026-11-10). The library's `v2-typescript` branch is deleted (`git ls-remote --heads origin` in
> `../jsthermalcomfort`). On 2026-11-12 `rewrite/v1` became `dev` (`8846643`), a rename commit the fork's `main` does
> not hold; besides docs it moves the Documentation link and its browser test to `blob/dev/`, and the deployed 0.5.0's
> link to `blob/rewrite/v1/` still resolves, GitHub redirecting it to `dev`, so no deploy is owed for it. Round 2's
> blocked items wait on nothing: the installed `jsthermalcomfort 2.0.0-next.1` holds the library's all-models work
> (`feat/v2-all-models` fast-forwarded into `v2-typescript` at `f94a32f`, an ancestor of `88015e5`), with 39 `_INFO`
> exports, `PHS_INFO`, `ADAPTIVE_EN_INFO` and `UTCI_INFO` among them. **Next: the grilling of round 2's remaining
> items, USYD-141, 142, 148, 149, 151 to 153 and USYD-129 (`.scratch/frontend-review/README.md`, record 15).**
>
> **2026-11-23 — position, the app on the published jsthermalcomfort `2.0.0-next.2`**: built from the library
> session's handoff (`.scratch/library-2.0.0-next.2-2026-11-22.md`) through `.scratch/library-2.0.0-next.2/`, tickets
> 01 to 03: `package.json` names the exact version (`be09fdd`), whose lock adds 142 entries, 133 of them `@stdlib`;
> `v_relative_inverse` returns NaN for a NaN in either argument by its own check, as the two clothing inverses do,
> since the library's `v_relative` now returns the air speed for a NaN metabolic rate (`6bc236a`); the Temporary
> library's two citations of library source name `a201151`, the commit of `v2.0.0-next.2` (`38c425c`). Nothing on
> screen changes but the footers, which read `jsthermalcomfort 2.0.0-next.2`; no Slot holds a NaN. No deploy follows
> and the version stays 0.5.0. `npm test` passes at 1282 tests and `npm run test:browser` at 178. The reply,
> `../jsthermalcomfort/.scratch/comfort-tool-on-2.0.0-next.2-2026-11-23.md`, asks the library for a `sideEffects`
> field, a ticket for the two-node loop cap and an order-sensitive comparison. **Next: the grilling of round 2's
> remaining items, USYD-141, 142, 148, 149, 151 to 153 and USYD-129 (`.scratch/frontend-review/README.md`, record
> 15).**
>
> **2026-11-23 — position, the app on the published jsthermalcomfort `2.0.0-next.3`**: built from the library
> session's handoff (`.scratch/library-2.0.0-next.3-2026-11-23.md`): `package.json` names the exact version
> (`a21579c`), and the lock changes the library's entry alone, 459 entries before and after. Between the two versions
> the library's source differs in `package.json` (`"sideEffects": false`) and in `two_nodes_gagge.ts` (a cap of 1000
> iterations on its SET and ET loops). Nothing on screen changes but the footers, which read
> `jsthermalcomfort 2.0.0-next.3`; `dist/` is 20 files and 2,547,508 bytes where it was 21 and 2,577,278. Of 80,000
> sampled calls of `pmv_ppd_ashrae` over the app's entry ranges, none reaches the cap. No deploy follows and the
> version stays 0.5.0. On the move's tree `npm test` passes at 1282 tests and `npm run test:browser` at 178, and the
> production build loads in a browser. Evidence: `.scratch/library-2.0.0-next.3/evidence/README.md`. The reply is
> `../jsthermalcomfort/.scratch/comfort-tool-on-2.0.0-next.3-2026-11-23.md`.
>
> **2026-11-23 — position, round 2's remaining items grilled**: ADR-0002 decision 93, with decisions 5, 27, 34, 54,
> 57, 61, 66, 84 and 89 revised and GLOSSARY's **Applicability**, **Out of range**, **Band**, **Band list** and
> **Page**. An entered air speed or clothing insulation is held to the model's row unconverted (USYD-129, 141, 142;
> open point B33 decided); a cell a Comfort zone leaves out says why on hover; the kink in Input 2's Comfort zone and
> the two Dynamic charts of USYD-148 and 149 are the model's and change nothing in the app; slot 1 is drawn in ink and
> the legend separates its groups; a model the library does not classify scans with an empty Band list, and its
> Standard page has no chart where it has no Comfort zone; five models join, `heat_index_schoen`, `utci`,
> `discomfort_index`, `adaptive_en` (USYD-151, under EN 16798-1:2019) and `phs` (USYD-152, under ISO 7933:2023),
> which revises Phase 5d and the "After v1" line below. Five research notes are in `.scratch/frontend-review/`. One
> spec, built without waiting; the decisions that touch upstream are put to the project lead on Linear at the same
> time. **Next: the user's `/to-spec` and `/to-tickets` for decision 93.**
>
> **2026-11-24 — position, round 2's remaining items done**: `.scratch/frontend-review-round-2-remaining/` tickets 01
> to 11 landed on the integration branch `round-2-remaining`, ADR-0002 decision 93: an entered air speed and clothing
> insulation held to the model's row in both entry modes, the clothing axes 0–1.5 and 0–2 clo, no `wme` passed
> (`5bc98f8`, `31949dd`, `a727a36`); a cell a Comfort zone leaves out for a broken bound reads its Violation on hover
> (`a496332`); slot 1 in ink, a white edge on the slot button's swatch (`421b1de`, `cadbd62`); a rule between the
> legend's groups, on the page and in the Image (`2aa2eda`); a Violation's sentence in the library row's unit
> (`21b5d5a`); a scan without a Classifier, starting on one uncoloured band (`e210659`, `3c67f4c`); a Standard page
> without a Chart card where nothing is painted (`8f2c0c8`); an Option that is a choice (`a749273`); and five models,
> Heat Index (Schoen), UTCI and the Discomfort Index on Explore (`933987b`, `3858914`, `aec92e1`), Adaptive (EN
> 16798-1) under EN 16798-1:2019 (`27ad6bf`) and PHS under ISO 7933:2023 with its posture (`0dc423e`, `a749273`). The
> code review's fixes are `b5ab8e9` to `6525fdf`. Decision 93 carries a close-out note; GLOSSARY's **Band** and **Band
> list** are corrected. On `6525fdf` `npm test` passes at 1514 tests in 66 files, `npm run check` with 0 errors and 0
> warnings, `npm run lint` and `npm run build` clean, and `npm run test:browser` at 205. Walked at 1440 × 900
> (`.scratch/frontend-review-round-2-remaining/12-walk/`). Open for the user (`.scratch/open-points.md` D26–D32): PHS
> throws for a far-off mean radiant temperature or metabolic rate, entries with no bound; PHS's Explore scan at 295–304
> ms, decision 29's question; the one rule's hand-listed test tables and prerequisites outside `core/quantities.ts`; a
> link without PHS's posture refused, where the spec said it opens at standing; the EN page's words; the Image's legend
> rules taking a legend cell each. The three questions to the project lead (USYD-148, 151, 153) were unanswered on
> 2026-11-24. **Next: merge `round-2-remaining` into `dev`, the version bump and the deploy, then the replies on
> Linear (`.scratch/frontend-review/README.md`, steps 21 and 22).**
>
> **2026-11-27 — position, Explore's outputs and the default band done**: `.scratch/explore-outputs-and-default-band/`
> tickets 01 to 07 landed on the integration branch `explore-outputs-and-default-band` from `64c931a4`, ADR-0002
> decision 94: a scan declares a list of outputs (`9fd930bd`); the PMV models list PPD at 10 % and PHS its core and
> skin temperatures (`0d860f98`, `175faf82`); an output without a Classifier starts on one coloured band up to its
> declared Edge, and the band open above is gone (`381157b3`, `8ec1e8b8`); the Bands dialog's Output select picks the
> output Explore paints, each output keeping its own applied Band list, and a link from Explore carries them
> (`81fa1733`); the Bands dialog opens by itself where the painted output is unset (`117e913f`, `1cf1b25d`); the Bands
> table's row controls stand clear of its top edge (`3d178808`, `fe12b3f1`); Humidex joins Explore (`0a179049` and
> its prerequisites) and Sports heat stress risk joins under ISO 7933:2023 (`ce6d7de7` and its prerequisites).
> Decision 94 carries a close-out note; GLOSSARY's **Option** is corrected. On `1cf1b25d` `npm test` passes at 1616
> tests in 69 files, `npm run check` with 0 errors and 0 warnings, `npm run lint` and `npm run build` clean, and
> `npm run test:browser` at 226. Walked at 1440 × 900 (`.scratch/explore-outputs-and-default-band/08-walk/`). Open
> for the user (`.scratch/open-points.md` D33–D42): the sports scan at 576–603 ms; Humidex's "Heat stroke probable"
> for a `null` humidex; the sports model's throw at far-off inputs; the hand-listed ISO 7933 group in two tests; the
> air-speed group of a model that takes `vr` and no `met`; the Bands dialog opening over the Image dialog on back or
> forward; the choice labels "Mtb", "Oztag", "rana" and the label "Formula"; the 38 °C rectal Edge, which is the
> library's own limit; the Bands table's sideways scroll at 390 px; the names and the precision the code-quality
> checklist's human pass found. **Next: the code review of the integration
> branch and its fixes, the Image-dialog case among them, then the merge into `dev`; the version bump and the deploy
> are the user's call.**
>
> **2026-11-28 — position, the follow-up to Explore's outputs done**: `.scratch/explore-outputs-follow-up/` tickets
> 01 to 07 landed on the same integration branch from `7c997b47`, with the user's rulings of 2026-11-27 and 28: an
> output without a Classifier starts on one neutral grey band, the palette's `border` (`f94217a3`); the Bands table's
> Label column takes the rest and the Edge box is `6.5rem` (`32ba4124`), and UTCI's label is "UTCI" so its Edge
> heading fits one line (`69805391`); a select's list is held to the window's height (`998d3eb5`); a value list
> without a search box takes the arrow keys and Enter (`9e71117c`); the Sport, PHS's Posture and Humidex's Formula
> open the value list, searchable past 8 values, the chosen value checked, highlighted and scrolled to in the list
> (`0f0b5bca`, `38868989`, `da26917a`); the rulings recorded in ADR-0002 decisions 48 and 94 and three model
> files' comments (`f83de41b`, `b8ae9fe5`), and on decision 76 (`ca1e6060`, `66b0c20c`, `d94b5e5d`). The code
> review's three fix passes are `da26917a` to `02511b8e`. One draft issue text asking pythermalcomfort for input
> ranges for `sports_heat_stress_risk` and `phs` is in
> `.scratch/explore-outputs-follow-up/upstream-input-ranges-draft.md`, posted nowhere. Decision 94 carries a
> close-out note; GLOSSARY.md is unchanged. On the close-out's last commit `npm test` passes at 1619 tests in 69
> files, `npm run check` with 0 errors and 0 warnings, `npm run lint` and `npm run build` clean, and
> `npm run test:browser` at 243. Walked at 1440 × 900 (`.scratch/explore-outputs-follow-up/08-walk/`). Recorded
> (`.scratch/open-points.md` D43, ruled 2026-11-28): the rectal default Edge's `38`, a literal the library does not
> export, noted with no handoff yet. Open for the user (D44–D46): `phs` at `met` −500 returning numbers in
> pythermalcomfort 4.8.1 where the library throws; whether the draft goes up as a new issue or on #524; `phs`'s
> docstring naming the air-speed limit `vr` where its code checks `v`. **Next: the user's review of the draft with
> Federico, then the merge of
> `explore-outputs-and-default-band` into `dev`; the version bump and the deploy are the user's call.**
>
> **2026-11-30 — position, reviewed before the merge**: the net diff of `explore-outputs-and-default-band` against `dev`
> was checked against `.scratch/explore-outputs-and-default-band/spec.md` and
> `.scratch/explore-outputs-follow-up/spec.md`, and no requirement was found unmet. The fixes are the commits after
> `7e990d6a`: tests for the sports heat stress risk's recommendation as a Band badge, the Image after Apply on PPD, the
> default band's grey colour box, a choice opened by Enter with focus given back, and no page error on the Model select
> or a garment list; the select's unused `aria-label`, the one-caller `sequentialColors` and the chart builders'
> discarded `scanOutputOf` checks removed; an operative temperature for a model that takes no air speed throws; stale
> comments corrected, and the choices' lists read off the library in the unit tests. ADR-0002 decision 94 notes UTCI's
> label heading its Result table column, accepted by the user. D44 to D46 were ruled 2026-11-30
> (`.scratch/open-points.md`): the input-ranges draft was split and posted as pythermalcomfort issue #558 for
> `sports_heat_stress_risk` and a comment on pull request #549 for `phs`; `phs` at `met` −500 is not raised; the
> docstring's `vr` stays with the user's #529. `npm test` passes at 1621 tests in 69 files, `npm run check` with 0
> errors and 0 warnings, `npm run lint` and `npm run build` clean, and `npm run test:browser` at 244. **Next: the merge
> of `explore-outputs-and-default-band` into `dev`; the version bump and the deploy are the user's call.**
>
> **2026-12-02 — position, the temporary library retired**: the app is on jsthermalcomfort `2.0.0-next.5` on `dev`
> (`2c9a5df1`), and `.scratch/temporary-library-retirement/` tickets 01 to 05 landed on the integration branch
> `temporary-library-retirement` from it: ADR-0002 decision 95 revised in place to what the library shipped
> (`0740a503`); the three inverse functions imported from `jsthermalcomfort` (`2561c9ef`); the adaptive chart painting
> its Comfort zones with the scanned charts' painter (`b8c2494f`); Adaptive's Comfort zones declared as data,
> `comfortZones`, and traced by `core/charts/adaptiveZones.ts`, with the onset read off
> `ADAPTIVE_COOLING_EFFECT_ONSET` (`dbf0b1e0`); and `src/temporary-library/`'s lint boundary, GLOSSARY.md's
> **Temporary library** and AGENTS.md's clause removed (ticket 05). Nothing changes on screen. Decision 95 carries a
> close-out note. `npm test` passes at 1530 tests in 68 files, `npm run check` with 0 errors and 0 warnings,
> `npm run lint` and `npm run build` clean, and `npm run test:browser` at 244. The library session has a handoff
> (`../jsthermalcomfort/.scratch/comfort-tool-uses-2.0.0-next.5-exports-2026-12-02.md`). **Next: the user's review of
> the integration branch, then its merge into `dev`.**
>
> **2026-12-03 — position, every region's boundary bisected**: the integration branch is merged and `dev` is 0.6.0.
> ADR-0002 decision 96 (`538332c4`) has a limit and an Edge bisected on the run, as a bound already was, after two
> models were found to round their number; `.scratch/region-bisection/` ticket 01 built it
> (`1d329c49`, `3b9a568c`) and ticket 02 closed it out with a note under decision 96. Every Edge and limit is drawn
> where the model's own runs cross it, so Sports heat stress risk's Bands lose their staircases. The charts take
> longer: three slots of PMV (ASHRAE 55) now cross decision 29's 300 ms line on three of four charts, the psychrometric
> chart with local control on newly, and Sports heat stress risk's Explore chart takes about 1.2 s for one slot, from
> about 0.66 s; nothing was built to win the time back.
> `.scratch/tidy-later.md` gains T87 and T88. `npm test` passes at 1549 tests in 69 files, `npm run check` with 0
> errors and 0 warnings, `npm run lint` and `npm run build` clean, and `npm run test:browser` at 244. **Next: the
> user's call on the version bump and the deploy.**
>
> **2026-12-07 — position, round 3 of the frontend review built**: `dev` is 0.7.0 on jsthermalcomfort `2.0.0-next.6`
> (`5a1778a7`), and `.scratch/frontend-review-round-3/` tickets 01 to 03 landed on the integration branch `round-3`
> from it, ADR-0002 decision 98: in the result table a yes-or-no output's Yes is written in green, the palette's new
> `success`, and its No in red (`eb70a9e4`, `c540a4a5`); the two adaptive tables lead with their yes-or-no outputs,
> and Adaptive (ASHRAE 55)'s limits are labelled "80% lower limit" and so on, with which its table fits its card at
> 1440 px with Compare on, in SI and in IP (`531043e2`, `94a39395`, `8d6fadd0`); the Bands dialog's notice is the
> dialog's description under its title (`6774d7e7`). The code review's fix is `3d3f5dd0`. Decision 98 carries a
> close-out note; `docs/design.md` and ADR-0001 §4.3 follow, and GLOSSARY.md is unchanged. `npm test` passes at 1554
> tests in 69 files, `npm run check` with 0 errors and 0 warnings, `npm run lint` and `npm run build` clean, and
> `npm run test:browser` at 255. Walked at 1440 × 900 (`.scratch/frontend-review-round-3/04-walk/`). **Next:
> the user's merge of `round-3` into `dev`, the version bump and the deploy, then the replies on Linear.**
>
> **2026-12-16 — position, Documentation in the app built**: `.scratch/in-app-documentation/` tickets 01 to 08 landed
> on the integration branch `t3/svelte-in-app-docs` from `21a33282`, ADR-0003, Phase 5e: the header and the footer
> frame a screen without cards (`cad9e136`); `/documentation` draws one Markdown file, compiled by mdsvex 1.2.0
> (`a34b0fa3`, `befccb12`, `c7aa0f27`); the header and the phone's sheet lead to it inside the app, and
> `docs/user-guide.md` is deleted (`528a4e4a`); an input's name links to its quantity's Wikipedia article (`6a95fc5b`,
> `1e907c64`); the model reference (`206b1bf8`, `6e361418`); the figure, the tables and the screenshots of sections
> one to four, and `npm run screenshots` (`34c1723d`, `7bbe9e23`, `8d5c5a5a`). The close-out's fixes are `0e82c2aa` and
> `a9f8c803`. ADR-0003 carries a note per rule; ADR-0001 §5, `docs/design.md` and GLOSSARY's **Documentation** follow.
> `npm test` passes at 1576 tests in 71 files, `npm run check` with 0 errors and 0 warnings, `npm run lint` and
> `npm run build` clean; `npm run test:browser` passes 282 and fails 8, `tests/browser/layout.behaviour.ts:884` at its 8
> widths, which ticket 01 found failing with `21a33282`'s layout files too. Open for the user: a document load of
> `/documentation` in a tab last on Explore leads back to the model's Standard page; PHS's four outputs listed by
> library key. **Next: the user's review of the integration branch and its merge into `dev`.**
>
> **2026-12-17 — position, Documentation in topics built**: the single page of the note above was merged into `dev` on
> 2026-12-16 by pull request 54 (`b81e50be`). Yehui then split it into topics, starting from a meeting with Federico
> (ADR-0003's note on topics), and `.scratch/documentation-topics/` tickets 01 to 11 built that on
> `t3/multi-page-documentation`, Phase 5f: a frame shared with the Pages (`de56a96e`), nine topics with a sidebar
> (`347c52e9`, `a658d631`), a table of contents (`379af92f`), a search (`749f1a7c`, `9d316369`), links from a model to its
> pages (`39b219fa`), a test of the interface's names in the text (`e4354bca`), and the text itself (`2f140941`, `750d903a`,
> `150956d2`, `821a500d`). ADR-0003, ADR-0001 §5, `docs/design.md` and GLOSSARY's **Documentation** follow. `npm test`
> passes at 1640 tests in 80 files, `npm run check` with 0 errors and 0 warnings, `npm run lint` and `npm run build` clean;
> `npm run test:browser` passes 327 and fails 8, the widths of "the header and footer bands span the page's scroll
> width", which fail on `dev` too. **Next: Yehui reads the topics and opens the official links
> (`.scratch/documentation-topics/hand-over.md`), then one pull request into `dev`.**
>
> **2026-12-18 — position, Chart settings built**: ADR-0002 decision 102, proposed by Federico and reviewed by Yehui,
> gives each chart a Chart settings dialog behind a gear beside Export image. It sets each axis's Shown range, cut to
> the axis range, on both pages, and each slot's colour on the Standard page alone. A zoom writes the same range, the
> scan follows it, and the kept text, share links and images carry both. Built on `feat/chart-settings`, pull request
> #41. **Next: its text and screenshots in Documentation, then its merge into `dev`.**
>
> **2026-12-18 — position, a dynamic chart gives no number to air above saturation**: GitHub issue #57, decided by
> ADR-0002 decision 61's note of 2026-12-18. A dynamic chart that sweeps the air temperature and no humidity leaves a
> cell without a number where the slot's held humidity entry is above saturation at that temperature: no Band is painted
> there, a Comfort zone stops where that air begins, and the hover reads "—". `.scratch/issue-57-saturation/` tickets 01
> to 03 built it on `fix/dynamic-chart-above-saturation`: the slot module's `isAboveSaturation` (`22c5b625`), the scan
> (`8c01c759`), the fixes of two code reviews, one by Claude and one by Gemini (`e5821f3e`, `41cfa074`), the registry's
> test case narrowed (`262c356a`) and two paragraphs of Documentation written by Gemini (`65a803ca`, `bfb396dc`). `npm
> test` passes at 1879 tests in 84 files, `npm run check` with 0 errors and 0 warnings, `npm run lint` and `npm run
> build` clean; `npm run test:browser`, run at `bfb396dc`, passes 452 and fails 8, the widths of "the header and footer
> bands span the page's scroll width", as in the note of 2026-12-17. **Next: one pull request into `dev` that closes
> issue #57.**
>
> **2026-12-18 — position, the library's remaining models registered**: ADR-0002 decision 104, decided by Yehui on
> Federico's task "Add missing thermal comfort models to Comfort Tool", the step "The remaining models, the most
> differently shaped first". `.scratch/remaining-models/` tickets 01 to 25 built it on `feat/remaining-models`: twenty
> models are registered, each one declaration, its own test file and one registry line. Under ASHRAE 55 `ankle_draft`,
> `cooling_effect`, `solar_gain` and `vertical_tmp_grad_ppd`; under ISO 7730 `pmv_a` and `pmv_e`; under ISO 11079:2007
> `ireq`; under ISO 7243:2017 `wbgt`; on Explore alone `at`, `esi`, `heat_index_lu`, `net`, `pet_steady`, `pmv_athb`,
> `set_tmp`, `thi`, `two_nodes_gagge`, `use_fans_heatwaves`, `wci` and `wind_chill_temperature`. ISO 7243:2017 and ISO
> 11079:2007 each have a Documentation topic. Eight wait (decision 104, rule 10): `work_capacity_iso` and
> `work_capacity_niosh` take `met` in W, a second meaning for one key, and wait for the library to name that input
> apart (GitHub issue #60); `clo_tout`, `work_capacity_dunne` and `work_capacity_hothaps` have one numeric input, so no
> dynamic chart, and wait for a chart of one input (GitHub issue #61); `two_nodes_gagge_ji`,
> `ridge_regression_predict_t_re_t_sk` and `two_nodes_gagge_sleep` return or need a time course and wait for the
> Time-series page. `JOS3` is outside this work. `npm test` passes at 2656 tests in 104 files, `npm run check` with 0
> errors and 0 warnings, `npm run lint` and `npm run build` clean, and `npm run test:browser` at 481. **Next: two
> independent reviews of the branch, then one pull request into `dev`.**

and the one rule is "**adding a model = one declaration file + one registry line, zero other files change**".

The toolchain does not need to be rebuilt: the `refactor-draft` branch is already on the Vite 8 / TS 6 / Svelte 5.56 /
Tailwind 4 / Vitest 4 / sv-router 0.18 the ADR asks for, and `jsthermalcomfort` is `file:../jsthermalcomfort`, the main
repository, whose `lib/esm/` build output the app consumes (a library change needs `npm run build` there first).
What is unmaintainable is `src/`, not `package.json`.

### Decided

| Decision | Conclusion |
|---|---|
| Starting point | New branch in the same repository + `git rm -r src tests docs`, keeping build config and brand assets |
| v1 model scope | ADR §7: PMV (ISO 7730) + Adaptive (ASHRAE 55), with UTCI as architecture acceptance |
| Library branch | The fork's `typescript` (`for-new-CBE` and `Feature/export-model-metadata` were both branched from `main` before the TS rewrite and are abandoned) |
| Library / app boundary (2026-09-03) | The test: "would pythermalcomfort ship it?" (ADR §3). Applicability limits → library `reference/`; steps, unit conversion, default values, option copy, route path segments, `ModelDefinition` → app. Library-side work is done in a separate chat using the standalone prompt below |
| Second round (2026-09-03) | Limits are done as source in the library, not mirror; standard membership goes into the library as `reference.standards` + `model.standard`, the app only adds path segments; closed sets become `as const` object collections, not enum classes; operative mode uses the `t_o` quantity + `psychrometricZone.trFollowsDb`; quantity names come only from `Quantity.label` |
| Psychrometric chart geometry | Reproduce the chart already published by the old CBE tool; no defect is reproduced (ADR-0002 decision 24 as revised 2026-09-25) |
| Scope review (2026-09-04, after Phase 3) | PMV (ASHRAE 55) joins v1 — it is the deployed tool's main screen and was missing from every list by oversight; input calculators become Phase 5b, narrowed to custom ensemble + dynamic predictive clothing + solar gain; the ES5 summary page is downgraded to a static notice; the site shell joins Phase 6; `suppressWarnings` goes into the library; chart axis ranges and the dynamic zone source move into the model declaration; field charts never snap on hover; local discomfort is deferred with its direction recorded (standalone models under the ASHRAE tab, not the legacy button panel) |
| Visual design (2026-09-04) | It had no phase at all, and ADR §7.4 referred to a design mock-up no phase produced. Split in two: token and primitive groundwork in Phase 3.6, the design itself in a new Phase 5c after Compare / Explore settle the layout. The site shell moves from Phase 6 into 5c. Deferring is safe because ADR §2's utility-class ban keeps appearance out of business components |
| Code quality (2026-09-04) | Two audit passes against `docs/code-quality-checklist.md` — full before the Phase 4 acceptance, narrow after it. Anything mechanically checkable becomes a lint rule with a probe. *Clean Code* / *Clean Architecture* are not acceptance criteria; the verified sources are Svelte Best practices, the TypeScript handbook's Do's and Don'ts, the Google TypeScript Style Guide, and DRY as Hunt & Thomas state it |
| **Library interface (2026-09-13, with the lead)** | The app consumes the main repository's `ModelInfo` / `_INFO` / `ClassifierBins` / `Standard` from the package root; the fork is abandoned. Quantities become an app table keyed by `_INFO` keys; applicability is evaluated in the app until #199; axis ranges are declared, else applicability, else error; comfort-zone geometry moves into the app (since decision 24, `src/temporary-library/`); the four humidity inverses go upstream first; thin wrappers go; v1 = models with an `_INFO`, second-model acceptance on `heat_index_rothfusz`. All fourteen decisions in [ADR-0002](adr/0002-library-interface-model-info.md) |
| Dynamic chart, Worker, model name (2026-09-21) | The dynamic chart scans the numeric output on a 51×51 grid and the declaration pairs it with its classifier (`output` + `bands`); no Worker in v1; a model is named by the library's function name; a Band list is `ClassifierBins` plus colours, Standard draws the comfort zone and Explore the bands. ADR-0002 decisions 27–31 |

### Library inventory (`typescript` @ d57c456, runtime exports verified one by one)

> **Obsolete since 2026-09-13** (ADR-0002): this inventory describes the fork. Kept as history.

**Already there, directly usable:**

| ADR clause | Implementation in the library |
|---|---|
| §4.1.3 Measure | `io.pmvPpdIso/pmvPpdAshrae/adaptiveAshrae/adaptiveEn` → `.toMeasures()` → `Measure{quantity,value,unit,category,intervals}` |
| §4.1.2 Classification scale | `reference.{isoThermalSensation, ashraeThermalSensation, adaptiveAshraeOffsets, adaptiveEnOffsets, enCategoryPmvLimits}`, `IntervalScale.classify/labelFor` |
| §4.1.1 Quantity | `io.quantities` — 12 quantities, with `key/kind/label/siUnit/ipUnit`. Units are just symbol strings, and that is enough: conversion belongs to the app |
| **§4.7 boundary root-finding + §5 `zoneBoundary.ts`** | **`charts.psychrometricZone` (ported from the CBE original, `rhStep`/`saturationStep`/`epsilon` configurable) + `bisect`/`secant`** |
| §4.4 Adaptive real rendering | `charts.adaptiveAshraeZone` / `adaptiveEnZone` |
| Model metadata (partial) | `pmv_ppd_iso.{label,description,tsv}`, `pmv_ppd_ashrae.{label,description,tsv,compliance,COMPLIANCE_LIMIT}`, `adaptive_*.{label,description,offsets}` |
| Raw material for input calculators | `clo_dynamic_ashrae` / `clo_dynamic_iso`, `v_relative`, `running_mean_outdoor_temperature`, `met_typical_tasks`, `clo_individual_garments`. **Noted 2026-09-30** (ADR-0002 decision 54): the first two and `v_relative` are not calculator material but activity corrections derived under an entry mode, and the main repository has neither `clo_dynamic_*` |

> **Do not write `zoneBoundary.ts` (ADR §5)** — the library already has it; just pass `rhStep: 5`.

**Gaps (→ library prompt below):**
Applicability limits are only hard-coded inside the compliance functions, and also embedded in the warning copy, with no data export
(the comment near line 275 of `utilities.ts` already promises that `reference/limits.ts` records the ISO met lower-bound discrepancy,
but that file currently holds only the EN category limits); models do not declare their standard membership, the standard lives only
in the `label` string, the `standard` parameter of `pmv_ppd` is a calculation-variant selector and `utilities.Standard` is a compliance
dispatch key — neither is membership; `quantities` lacks `t_o` (operative temperature, the input quantity and chart axis of
operative mode) and `p_atm` (Phase 5 atmospheric pressure); `psychrometricZone` only accepts a fixed `tr` and cannot express
operative mode's `tr = db` (`psychrometricTrEqualsTdb` in the old prototype's `declarations/pmv/calculation.ts:77`);
the `Standard` constant is placed inside an `export type {}` block, and `valid_range` is not in the barrel.

The other gaps previously assumed (`Unit/toSi/fromSi/step`, the `ModelDefinition` registry, `OptionSpec`,
`defaultValue`, the `inputs/outputs` list, adding `id` to offsets) were all assigned to the app or found unnecessary
in the 2026-09-03 boundary review; see ADR §3 / §4.1.5. The decisive evidence: the library's IP air-speed unit is fps
while the CBE tool displays fpm — display units were never the library's business.

### Two ADR corrections (already applied to the ADR)

1. **`epsilon` is not a temperature tolerance.** `comfort_zone.ts` explicitly comments that it is the **PMV residual**;
   the CBE original's `"ta precision"` comment is wrong. ADR §1 / §2 / §4.7 have been changed.
2. **The §3 vs §4.6 conflict** is resolved: unit conversion belongs to the app's `core/units.ts`, the exception spelled out in ADR §3;
   the app calls the library with SI only.

---

## How to use this plan

Each Phase is designed to be executed in **its own new Claude chat**. When opening a new chat, start with:
"Read `docs/adr-0001-architecture.md` and `CLAUDE.md`, then execute Phase N".

**Model and effort.** Set once with `/model` at the start of each chat; do not change it mid-Phase
(switching models invalidates the prompt cache).

| Phase | Model | Effort |
|---|---|---|
| 0, 1, 4, 6 — execute a written checklist | Opus 5 | `high` |
| 2, 3, 5 — write new code | Opus 5 | `xhigh` |
| Plan mode, Phase 2 and Phase 5 only | Opus 5 | `max` |
| Read-only investigation subagents | Opus 5 | `low` |

Only Phases 2 and 5 repay plan mode — 2 because its ten steps are coupled and a wrong
`defineModel` field invalidates the Phase 4 acceptance, 5 because its five sub-features need an
order and a moment to freeze the share schema. Phase 4 must be executed directly: planning it
invites discovering "a third file also needs to change" and quietly changing it, which is exactly
what the acceptance exists to catch.

Escalate to Fable 5.1 (2x the token price) only if the Phase 4 acceptance fails. Reasoning backwards
from a third touched file to the wrong field in `defineModel` is the one piece of work in this plan
with no checklist to follow; everything else is execution precision, which Opus 5 at `xhigh` covers.

> **The most important step in Phase 0 is rewriting `CLAUDE.md` and `AGENTS.md`.**
> Right now they describe the old architecture item by item (`src/declarations/**`, `PointSession`,
> `defineModel(library, authoring)`, `state/modelRegistry` ...). If they are not changed,
> every subsequent new chat will be pulled off course by the old architecture — this is the most expensive pitfall in the whole process.

---

## Phase 0 · Starting point

**Goal**: an empty shell that starts with `npm run dev`, plus a set of AI context files pointing at the **new** architecture.
**Prerequisites**: none. Can run in parallel with or before/after Phase 1 (library); they do not depend on each other.

### Already done by hand by the user ✅

```bash
git switch -c rewrite/v1                              # now on rewrite/v1
git worktree add ../comfort-tool-old refactor-draft   # old code side by side for reference
git rm -r src tests docs
git rm postcss.config.cjs "CBE Thermal Comfort Tool.iml"
npm rm flowbite flowbite-svelte flowbite-svelte-icons plotly.js-dist-min
npm i plotly.js-cartesian-dist-min@4 comlink@4
npx shadcn-svelte@latest init     # → components.json / src/lib/utils.ts / src/app.css
```

Dependency state confirmed: `plotly.js-cartesian-dist-min@4`, `comlink@4`, `shadcn-svelte@1.6`,
`clsx` / `tailwind-merge` / `tailwind-variants` / `tw-animate-css` /
`@lucide/svelte` / `@fontsource-variable/geist`, `sv-router@0.18`, and
`jsthermalcomfort` still symlinked to the fork. `npm run check` / `npm run lint` currently pass
(check only reports a "no svelte input files" warning, because `src/` has no `.svelte` yet).

> ADR §2 says pnpm. npm already works and the symlink is in effect; pnpm is a preference, not a requirement.
> If you want to switch, switch only at this step (`rm package-lock.json && pnpm import && pnpm i`);
> switching midway touches both the lockfile and the `file:` symlink semantics at once.

### 0.1–0.4 completed ✅

- `svelte.config.js`: removed the SvelteKit fragment appended by init (now identical to HEAD)
- `$lib` uniformly points at `src/` (`tsconfig.json` + `vite.config.js`); in `components.json` the
  `ui` alias is changed to `$lib/ui/primitives` and `utils` to `$lib/ui/primitives/cn`;
  `src/lib/` has been deleted, so there is no second set of aliases
- **`src/app.css` completed**: init only wrote the `@apply` block and was missing `@import "tailwindcss"` and
  all the colour tokens (`shadcn-svelte/tailwind.css` contains only keyframes and the custom variant,
  no tokens), so the build reported `Cannot apply unknown utility class 'border-border'`.
  The full `:root` / `.dark` / `@theme inline` has been generated from the shadcn registry's neutral base color
- `vite.config.js`: removed the dead flowbite code, `manualChunks` now points at `plotly.js-cartesian-dist-min`
- `tsconfig.json`: added `erasableSyntaxOnly` + `verbatimModuleSyntax`
- `.nvmrc` → 24, `engines.node` → `>=24`
- `npm test`: added `--passWithNoTests` (no test files during the skeleton period; once Phase 2 lands real tests the flag has no practical effect)
- `eslint.config.js` rewritten in full as the new architecture boundaries
- `src/main.ts` / `src/App.svelte` / the ADR §5 directory skeleton have been created
- `docs/adr-0001-architecture.md`, `docs/rewrite-plan.md`, `CLAUDE.md`, `AGENTS.md`,
  `README.md` have been changed to point at the new architecture

**ESLint boundary rules have been tested in practice** (verified with deliberately violating probe files, deleted once run):

| Probe | Result |
|---|---|
| `src/core/*.ts` imports `svelte` | ✅ Error |
| `src/core/*.ts` contains the literal `"tdb"` / `"t_running_mean"` | ✅ Error (the key list is read from `io.quantities`; adding a quantity in the library needs no lint change) |
| `src/models/*.ts` imports `jsthermalcomfort/models` | ✅ No error (allowed since 2026-09-03: declaration files bind `run` and read metadata) |
| `src/state/*.ts` imports `jsthermalcomfort/models` | ✅ Error |
| `src/core/*.ts` imports `jsthermalcomfort/io` | ✅ No error (`io.quantities` is usable everywhere) |
| `src/ui/charts/*.svelte` imports a model | ✅ Error |
| `src/ui/outputs/*.svelte` uses `class="p-4 flex"` | ✅ Error |
| `src/ui/layout/*.svelte` uses `class="flex gap-2"` | ✅ No error (allowed) |
| `src/workers/*.ts` imports `jsthermalcomfort/models` | ✅ No error (allowed) |

> **ESLint flat config pitfall (hit once already)**: a rule of the same name in a later matching block **replaces** rather than merges.
> The first version wrote the `core/` boundary and the Tailwind restriction as separate blocks, and they were overwritten wholesale by the
> `no-restricted-imports` / `no-restricted-syntax` of a later block matching `src/**/*.{ts,svelte}`, **silently stopped working**, and the probes
> reported only 3 of 5. Now they are composed from fragment arrays, and every narrowing block repeats the fragments it still needs.
> **From now on, whenever a rule is added, write a probe first to verify it really errors**; do not assume it takes effect.

**Done criteria (met)**: all four of `npm run check` / `lint` / `build` / `test` pass.
`src/App.svelte` currently carries no Tailwind utility classes — it is a business component; spacing and the like
come from `Stack` / `Grid` / `Inline` once Phase 2's `ui/layout/` lands.

**Not yet done**: `git add` + commit (per the repository rules, git write operations are performed by you).

---

## Phase 1 · Library-side gaps (done in the fork repository, decoupled from the app)

> **Done in the fork, superseded by ADR-0002** (2026-09-13). The fork is abandoned; what the app still needs from this phase is re-homed by ADR-0002 decisions 2, 6, 9. History only.

**Goal**: fill the four gaps the app depends on: applicability-limit data (source, not mirror), standard membership,
the two missing quantities, and `psychrometricZone`'s operative mode. Only covers `pmv_ppd_iso` and `adaptive_ashrae`.
**Boundary**: the ADR §3 test. The library only adds things that "another tool would also need with exactly the same value"; steps, default values,
option copy, route path segments and `ModelDefinition` do not go into the library.
**Where**: `/Users/yehuihuang/SoftwareProjects/USYD/forked repo/jsthermalcomfort`,
branching `feat/applicability-limits` off `typescript`. The working tree has staged changes across 87 files
(deleting the docs theme, etc.); commit or stash first, then open the branch.
**Note**: the app consumes the build output `lib/esm/`, not `src/` — every library change needs
`npm run build` in the fork before the app sees it.

The whole block below can be pasted directly into a new chat (with cwd set to the fork repository):

````text
Repository: /Users/yehuihuang/SoftwareProjects/USYD/forked repo/jsthermalcomfort
Branch: open feat/applicability-limits from typescript (HEAD d57c456)
Reference: /Users/yehuihuang/SoftwareProjects/USYD/main repo/comfort-tool/docs/adr-0001-architecture.md, sections 3 and 4.1

Background: this library is a TypeScript port of pythermalcomfort and is a general-purpose library; the CBE Thermal
Comfort Tool being rewritten is only one of its consumers. The test: only add things that "another tool with a completely
different design, using the same model, would also need with exactly the same value". UI steps, default values, option copy, navigation grouping and registries do not go into the library.

[Already there, do not rebuild]
- src/io/quantity.ts        quantities (12 quantities, key/kind/label/siUnit/ipUnit), unitFor
- src/io/measure.ts         Measure / ComfortInterval
- src/io/classes_input.ts   BaseInputs / PmvPpdInputs / PmvPpdAshraeInputs / AdaptiveInputs
- src/io/classes_return.ts  *Outputs + .toMeasures()
- src/reference/            isoThermalSensation / ashraeThermalSensation /
                            adaptiveAshraeOffsets / adaptiveEnOffsets /
                            enCategoryPmvLimits / IntervalScale / LabeledInterval
- src/charts/               psychrometricZone / adaptiveAshraeZone / adaptiveEnZone /
                            bisect / secant
- Model function properties pmv_ppd_iso.{label,description,tsv},
                            pmv_ppd_ashrae.{label,description,tsv,compliance,COMPLIANCE_LIMIT},
                            adaptive_{ashrae,en}.{label,description,offsets}

[Five things to do]

1. Export the applicability limits as data, and make it the single source. Put it in src/reference/limits.ts
   (which currently holds only enCategoryPmvLimits).
   - Shape: readonly { quantity: Quantity; min: number; max: number }[],
     where quantity references the object in src/io/quantity.ts. Keyed by Quantity object, not by string.
   - Three tables:
     iso7730PmvLimits        tdb 10..30, tr 10..40, v and vr 0..1, met 0..4, clo 0..2
     ashrae55PmvLimits       tdb and tr 10..40, v and vr 0..2, met 1..4, clo 0..1.5
     ashrae55AdaptiveLimits  tdb and tr, v same as ASHRAE, t_running_mean 10..33.5
     Source of the numbers: _iso_compliance / _ashrae_compliance in src/utilities/utilities.ts,
     src/models/adaptive_ashrae.ts line 200. Do not write them from memory; check each one against the code.
   - Source, not mirror: change _iso_compliance / _ashrae_compliance and adaptive_ashrae line 200
     so they read min/max from the tables, and template the warning copy from the tables as well. Numeric results unchanged.
     First check whether tests/baseline.test.ts and tests/utilities/ pin the warning copy verbatim; if so, make the template
     reproduce it verbatim (the existing copy uses the character "ºC" and spellings like "10.0 and 33.5"; all of that must be preserved).
     This differs from the "Mirror, not source" of offsets.ts: offsets involve the t_cmf ± 3.5 inside the model kernel
     and are not touched this time; the limits live only in the check functions and can be made source.
   - ISO met lower bound: the code says 0, the docs say 0.8, the baseline pins 0. Write 0 in the table and record 0.8 in a comment.
     The comment near line 275 of utilities.ts already promises that limits.ts records this discrepancy; deliver on it this time.
   - Add assertions to tests/reference.test.ts: for every row of every table, feeding min - 0.01 and max + 0.01 to
     check_standard_compliance must produce a warning, and feeding min and max themselves must not.
   - Attach to the model functions: pmv_ppd_iso.limits, pmv_ppd_ashrae.limits, adaptive_ashrae.limits,
     the same pattern as .label / .tsv; the three tables are also exported from src/reference/index.ts.
   - Circular dependencies: models already import reference (bands / offsets), io/classes_return in turn
     imports models, and utilities is imported by models. limits.ts may only import the leaf module "../io/quantity.js",
     not "../io/index.js"; before utilities.ts imports limits.ts, first confirm that
     io/quantity.ts has only a type import of utilities (it does now), otherwise a cycle forms.

2. Export standard membership as data. Create src/reference/standards.ts:
   - export interface StandardRef { readonly id: string; readonly name: string }
   - export const standards = {
       iso7730:  { id: "iso7730",  name: "ISO 7730" },
       ashrae55: { id: "ashrae55", name: "ASHRAE 55" },
       en16798:  { id: "en16798",  name: "EN 16798-1" },
     } as const satisfies Record<string, StandardRef>
   - Attach to the model functions: pmv_ppd_iso.standard = standards.iso7730,
     pmv_ppd_ashrae.standard = standards.ashrae55, adaptive_ashrae.standard = standards.ashrae55,
     adaptive_en.standard = standards.en16798. Do not attach to set_tmp / two_nodes / cooling_effect / pmv_ppd.
   - Do not name it Standard: src/utilities/utilities.ts line 74 already has a Standard, which is
     the dispatch key of check_standard_compliance (including FAN_HEATWAVES, ANKLE_DRAFT); different semantics, do not merge.
   - Export standards and StandardRef from src/reference/index.ts.

3. Add two quantities to quantities in src/io/quantity.ts:
   - t_o: operative temperature, kind "temperature", key name aligned with the t_o of psychrometrics,
     label "Operative temperature", unit the same as tdb.
   - p_atm: atmospheric pressure, new kind "pressure" (add a member to the QuantityKind union type),
     label "Atmospheric pressure", siUnit "kPa"; ipUnit aligned with the existing pressure-branch convention in
     units_converter, or the same as SI if there is none.
   If the quantities count in the README is hard-coded, update it as well.

4. Add an operative mode to psychrometricZone. In src/charts/comfort_zone.ts, add
   readonly trFollowsDb?: boolean (default false) to PsychrometricZoneOptions.
   When true, the solver function calls pmv_ppd(db, db, vr, rh, met, clo, wme, standard, ...),
   i.e. tr follows db along the x axis; options.tr is ignored in that case, and the docs say so.
   This is the geometry of the CBE tool's psychtop chart; the old prototype's
   /Users/yehuihuang/SoftwareProjects/USYD/main repo/comfort-tool-old/src/declarations/pmv/calculation.ts
   line 77, psychrometricTrEqualsTdb, is exactly this switch.
   Add to tests/charts.test.ts: with trFollowsDb: true, recompute every solved vertex of the polygon with
   pmv_ppd(db, db, ...); the difference between |pmv| and pmvLimit must be within the order of epsilon.

5. Two pieces of housekeeping:
   - In src/utilities/index.ts, move Standard from the export type {} block to a value export
     (utilities.ts line 74 is a runtime constant; currently only the type escapes).
   - In src/utilities/index.ts, add the value export of valid_range (exported in the module, missing from the barrel).

[Do not do]
- Unit / step / toSi / fromSi, objectifying QuantityKind, InputSpec / OptionSpec / Band /
  OutputSpec, route path segments, ModelDefinition / models registry / evaluate(Map),
  defaultValue, adding id to offsets. All of these were assigned to the app in the 2026-09-03 boundary review (ADR §3 / §4.1.5).
- Do not change the signature or return value of any model function. tests/baseline.test.ts pins them byte for byte.
- Do not use enum / namespace / constructor parameter properties.

[Done criteria]
- npm run typecheck / lint / test all pass, and tests/baseline.test.ts passes with zero changes
- npm run build succeeds
- The boundary probe assertions in tests/reference.test.ts pass; the trFollowsDb assertion in tests/charts.test.ts passes;
  for every model with a standard attached, its standard is the same object as the member of reference.standards
- A 15-line node script can do: import { pmv_ppd_iso, io, charts } →
  read pmv_ppd_iso.standard.name → take the tdb range from pmv_ppd_iso.limits →
  io.pmvPpdIso({...}).toMeasures() → charts.psychrometricZone({ trFollowsDb: true, ... }),
  without a frontend existing at any point
````

---

## Phase 2 · Skeleton and the first usable screen

**Goal**: the Standard page, single slot, PMV (ISO 7730), input panel → result table, both SI/IP working. No charts.
**Prerequisites**: Phase 0 and Phase 1 both complete, and the fork has been through `npm run build`.

Build in order:

1. `src/core/` closed sets (ADR §4.2): `workspace.ts`, `chartType.ts` (both deferred to their first consumer, Phase 5 / Phase 3), `unitSystem.ts`,
   `entryModes.ts`. All are `as const` object collections + derived union types + plain `xxxFromId()` functions,
   written the same way as the library's `quantities`, with no classes. `temperatureMode` in `entryModes.ts` carries two
   Quantity fields, `panel` and `axis` (separate → `tdb`/`tr` and `tdb`, operative → `t_o` and `t_o`).
   `standard.ts`: a path-segment table keyed by the `reference.standards` objects + `pathSegmentFor` / `standardFromPath`.
2. `src/core/units.ts`: `DisplayUnit { symbol, step, toSi, fromSi }` +
   `displayUnitFor(quantity, unitSystem)`, looked up by `Quantity.kind`: temperature °C 0.1 / °F 0.1,
   airSpeed m/s 0.05 / fpm 10, percentage % 1, metabolicRate met 0.1, clothingInsulation clo 0.1,
   thermalSensation unitless 0.1, pressure kPa 0.1 / inHg 0.01. The conversion formulas are written here (the ADR §3 exception);
   `satisfies Record<QuantityKind, …>` guarantees a compile error here when the library adds a kind. Write the tests first: °C↔°F and m/s↔fpm round trips.
3. `src/core/modelDeclaration.ts`: `defineModel` + `RegisteredModel`. Fields: `run` (the library io wrapper),
   `model` (the library model function; reads label / description / standard / tsv / limits), `inputs` (order + default values),
   `table` (required), `charts`, `timeSeries`. The Standard capability is determined by whether `model.standard` exists.
4. `src/models/pmvIso.ts` (the shape from ADR §4.3) + `src/models/index.ts` (one registry line).
5. `src/core/numberFormat.ts`: at most two decimals, trailing zeros stripped (`26.0→26`, `78.80→78.8`). The only one in the whole project.
6. `src/core/libraryInputs.ts`: `toLibraryInputs(slot, model)` — converts the representations
   (Phase 2: relative humidity only — the other four need library-side inverses, see Phase 2b; operative mode) into the SI inputs the library wants, `Map<Quantity, number>` → library init
   (`Object.fromEntries` by `Quantity.key`, the only place in the app apart from shareLink that reads key),
   plus `v → vr` (whether to apply `v_relative`, checked against the old tool) and, under operative, expanding `t_o` into `tdb = tr = t_o`.
   Pure function; write the tests first.
7. `src/state/session.svelte.ts`: `Session` / `InputSlot` from ADR §4.5 (using only slot 0 for now).
8. `src/ui/inputs/` input panel + `src/ui/outputs/ResultTable.svelte` (the three sections of ADR §4.3:
   Input / Compliance / the outputs listed in the model's `table`). The panel shows the temperature rows according to `temperatureMode.panel`;
   labels are always `Quantity.label`, never copy such as "Air temperature".
9. `src/routes/navigation.ts` (the only place sv-router is used) + `/standard/iso-7730/pmv-iso/`.
10. SI/IP switching: the canonical stored state is always SI, only the displayed text is converted, and the step comes from the current display unit's `DisplayUnit.step`.

**Done criteria**
- Changing an input produces numbers immediately; no calculate button
- After an SI → IP → SI round trip the stored value is unchanged; the display shows at most two decimals and no trailing zeros
- Out of the hard range (`model.limits`): outlined in red, not calculated, last valid value kept
- Nothing in `core/` `import`s any `svelte` / `state` / `ui` (blocked by the lint rule)
- `numberFormat`, `units`, `toLibraryInputs` have unit tests

### Executed 2026-09-04 ✅

All done criteria met (`npm test` 21 tests, `check` / `lint` / `build` clean; verified in the browser against `io.pmvPpdIso` called directly). Decisions and findings made while executing:

| Item | Decision / finding |
|---|---|
| v → vr | **`v_relative(v, met)` is applied** (`relativeAirSpeed: true` in `models/pmvIso.ts`), matching the deployed CBE tool. `comfort-tool-old` passed the entered value straight through; enter `v_relative(v, met)` there when comparing numbers. **Superseded 2026-09-28 (ADR-0002 decision 48):** the field left the declaration; `v_relative` is applied when the model info's inputs name `vr` |
| Humidity | **RH only.** The library has no inverse conversions and no `hr` / `t_dp` / `t_wb` / `p_vap` quantities; `core/entryModes.ts` declares `humidityMode.rh` alone, `libraryInputs.ts` sets `rh` directly. The other four arrive with Phase 2b below |
| Compliance colour | `category` is drawn as a swatch coloured by **band position** from `core/bandPalette.ts` (the seven CBE fills `#0571b0 #4c78a8 #92c5de #f2f2f2 #f4a582 #e15759 #cc79a7`); `intervals` colour pass / fail. No label-string comparison anywhere |
| `limit_inputs` | Called with `false`: the app gates entered values against `model.limits` (red outline, no recompute, last valid result kept); the library then always returns numbers, as the deployed tool does |
| Range check | On the **entered** quantity only (`outOfRangeInputs`): `v` against its own row, not the derived `vr`; an operative `t_o` entry against the intersection of the `tdb` and `tr` rows |
| `$state.raw` | Identity-compared objects (model, unit system, entry modes, measures) must be `$state.raw`; a deep `$state` proxy made `session.unitSystem === unitSystem.si` false and the table show `—`. Now in ADR §6 / CLAUDE.md |
| Lint | `symbol:` properties are exempt from the wire-string rule (`met` / `clo` are unit symbols as well as keys); probe verified |
| Deferred | `workspace.ts`, `chartType.ts`, `xxxFromId()` wait for their first consumer (Phase 3 / Phase 5 shareLink); `environment` parameter of `toLibraryInputs` arrives with the humidity-ratio conversion |
| Library issue | `quantities.p_atm.siUnit` is `"kPa"` but `psy_ta_rh` and `psychrometricZone.p_atm` take Pa — resolve in the library before Phase 5 "Set pressure" (folded into Phase 2b) |
| Open, closed 2026-09-28 | `rh` has no applicability row, so 0..100 is not enforced. Decide with Phase 2b whether a physical range belongs on `Quantity` or in `core/units.ts` by kind. **Closed by ADR-0002 decision 46:** by kind, in `core/quantities.ts`'s `kindBounds` beside `QuantityKind`; the pre-call gate holds the humidity entry to it, converted into the entry's mode, wet bulb excepted |

---

## Phase 2b · Library: humidity representations (fork repository)

> **Done in the fork, superseded by ADR-0002** (2026-09-13). The four inverse functions are re-submitted as a PR to the main repository (ADR-0002 decision 10) and are the prerequisite for the switch. History only.

**Goal**: the four remaining humidity representations, so `humidityMode` can grow to five and `toLibraryInputs` can convert them without the app writing a formula or a root finder (ADR §3).
**Prerequisites**: none on the app side; run in a separate chat with cwd set to the fork. Afterwards `npm run build` in the fork, then in the app: add the four modes to `core/entryModes.ts`, the four conversions to `core/libraryInputs.ts`, a mode selector row to `ui/inputs/InputPanel.svelte`, and the `pressure` / `humidityRatio` display units in `core/units.ts` (the `satisfies Record<QuantityKind, …>` will demand them).

> **Library side done** (fork `43d7e92`). **App side outstanding**: Phase 3 added only the `humidityRatio` display unit,
> because without it `core/units.ts` no longer compiled — the `satisfies Record<QuantityKind, …>` did exactly its job. The
> other three items move to **Phase 3.6**.

````text
Repository: /Users/yehuihuang/SoftwareProjects/USYD/forked repo/jsthermalcomfort, branch typescript (HEAD 1f4df79)
Reference: comfort-tool/docs/adr-0001-architecture.md §3 / §4.1

Test as always: "would pythermalcomfort ship it?" Inverse psychrometric conversions are general-purpose; UI copy, steps and defaults are not.

1. Add four quantities to src/io/quantity.ts:
   hr    kind "humidityRatio" (new QuantityKind member), label "Humidity ratio", siUnit "kg/kg", ipUnit "kg/kg"
   t_dp  kind "temperature", label "Dew-point temperature", °C / °F
   t_wb  kind "temperature", label "Wet-bulb temperature", °C / °F
   p_vap kind "pressure", label "Water vapour partial pressure" — unit must match what the functions return/accept (see 3)
2. Add to src/psychrometrics/ (each a pure function, SI only, no rounding beyond what p_sat already does):
   rh_from_humidity_ratio(hr, tdb, p_atm)   inverse of psy_ta_rh().hr  (p_vap = hr·p_atm / (0.62198 + hr); rh = 100·p_vap / p_sat(tdb))
   rh_from_dew_point(t_dp, tdb)             rh = 100·p_sat(t_dp) / p_sat(tdb); t_dp ≥ tdb → 100
   rh_from_wet_bulb(t_wb, tdb, p_atm)       numeric inverse of psy_ta_rh().t_wb using the existing bisect in src/charts/root_finding.ts (move it to a shared internal module if importing across layers is awkward)
   rh_from_vapour_pressure(p_vap, tdb)      rh = 100·p_vap / p_sat(tdb)
   Clamp to [0, 100]. Export from src/psychrometrics/index.ts (named + default object).
3. Resolve the pressure unit inconsistency: quantities.p_atm.siUnit is "kPa" but psy_ta_rh and PsychrometricZoneOptions.p_atm take Pa. Pick one (recommend siUnit "Pa" so quantity and function agree) and apply it to p_vap too.
4. Tests (tests/psychrometrics.test.ts): for a grid of (tdb, rh, p_atm) round-trip every inverse through psy_ta_rh to within the precision p_sat's 1-dp rounding allows; document that bound.
5. Do not add: steps, defaults, labels for UI modes, anything keyed by string.
Done: npm run typecheck / lint / test / build pass; tests/baseline.test.ts unchanged.
````

---

## Phase 3 · Charts

**Goal**: both the psychrometric chart and the dynamic chart render, and Explore's 100×100 grid does not freeze the UI.
**Prerequisites**: Phase 2.

1. `src/core/charts/chartSpec.ts`: `ChartSpec { traces, layout, shapes, legend }`,
   `LegendEntry { label, swatch, color }`.
2. `src/ui/charts/PlotlyChart.svelte`: mounted via `{@attach}`, **consumes only a `ChartSpec`, imports no model**.
3. `src/ui/charts/ChartLegend.svelte`: **the whole chart has exactly one legend, always below the chart**;
   Plotly's built-in legend is turned off (`layout.showlegend = false`). When exporting an image, the same `legend` data
   generates a horizontal bottom Plotly legend, so screen and export stay consistent.
   **Noted 2026-11-02** (ADR-0002 decision 89, rule 3; ADR-0001 §4.4's note of that date): the legend stands above the
   plot, on the page and in the Image, so "below the chart" here, in the Done criteria and in the table below, and
   "bottom" legend, are history.
4. `src/core/charts/psychrometricChart.ts`: calls `charts.psychrometricZone` with
   `rhStep: 5` (Decided: reproduce the old chart). The x-axis quantity is taken from
   `temperatureMode.axis`, the axis label is `Quantity.label`; operative mode passes `trFollowsDb: true`.
   **Do not write your own root finder**.
5. `src/core/charts/dynamicChart.ts`: selectable x/y quantities, 100×100 grid.
6. `src/workers/compute.worker.ts` + Comlink; the main thread discards stale results by stamp.
   Trigger point: ADR §4.7's own data says PMV with cooling effect is 43 µs per call → 100×100 = 0.43 s,
   so run synchronously before this step and wire up the Worker only once it measurably stalls — first have a chart that draws, then talk about async.
7. Three things for plotly 4.0: `config.showSendToCloud = false` and a trimmed modebar;
   colours uniformly hex + `rgba()` (culori no longer accepts fractional `rgb()`); do not install `@types/plotly.js`.

**Done criteria**
- The PMV psychrometric chart's comfort-zone vertices differ from the old tool (`../comfort-tool-old/`) by ≤ 0.01 °C under the same inputs (the app applies `v_relative(v, met)`; enter that `vr` in the old tool first)
- Any chart has exactly one legend, below the chart; Plotly's built-in legend never appears
- Zoom/pan work; when the grid calculation takes > 300 ms, show "computing" and keep the old chart

### Executed 2026-09-04 ✅

Both charts render; `npm test` 43 tests, `check` / `lint` / `build` clean. Decisions and findings:

| Item | Decision / finding |
|---|---|
| Worker | **Skipped, as this phase's own step 6 instructs.** Measured: zone 1.7 ms, 100×100 ISO grid 21 ms, and 26–31 ms end to end in the browser from an input change to the redraw. Far under the 300 ms threshold, so the "computing" indicator never fires either. Both are reinstated in Phase 3.7 — see the ASHRAE measurement there |
| Vertex accuracy | Verified against an **independent bisection oracle written in the test**, not against the running old tool: every one of the 21 cool-edge vertices is within 0.01 °C, separate and operative alike. Running `comfort-tool-old` side by side is still outstanding and moves to Phase 3.5 |
| Oracle rounding | The first oracle used `io.pmvPpdIso`'s default `round_output: true` and reported 0.030 °C. A rounded PMV is a staircase of 0.01 steps ≈ a 0.03 °C plateau, so any point in it looks like a root. The library's solver calls with `round_output: false`; the oracle now does too. The result table shows the rounded PMV, the zone is solved unrounded — as the deployed tool does |
| Operative mode bug | A remembered `tdb` axis survived the switch to operative entry, where the slot only holds `t_o`: the axis select went blank and the whole field collapsed to one band. Fixed with `underTemperatureMode(quantity, mode)` in `core/entryModes.ts`, plus a regression test |
| Viewport | `layout.uirevision` keyed on axis titles and ranges: an input change redraws inside the zoom the user set, a unit or axis change resets it |
| Image export | Plotly's `toImage` button removed — its PNG would come out without the legend, which lives below the chart. Proper export is Phase 5 |
| Rendering | Shipped as a `heatmap`. **Wrong** — ADR §4.4 says contour, and it is why the bands look stepped. Corrected in Phase 3.5 |
| Axis ranges | Taken from `model.limits`, which clipped the ISO chart to 10–30 °C and left `rh` unable to carry an axis. **Wrong** — corrected in Phase 3.5 |

---

## Phases 3.5 – 3.7 · Contract freeze before the Phase 4 acceptance

Inserted 2026-09-04 after the post-Phase-3 scope review. The reasoning is one sentence: **Phase 4's acceptance asserts
that adding a model touches two files, which only means something once the contracts have stopped moving.** Every known
change to the shape of `RegisteredModel`, `ChartDeclaration` or `ChartSpec` therefore lands here, before the acceptance —
and after it, none should be needed. The three phases are split by the files they touch, so they barely overlap.

### Phase 3.5 · Chart contract and rendering

Everything in `core/charts/` and `ui/charts/`.

1. Axis ranges move into the model declaration, defaulting to the ranges the deployed tool draws; `model.limits` goes back
   to validating input only (ADR §4.4). The psychrometric viewport becomes 10–40 °C at 121 samples, matching
   `comfort-tool-old`'s `charts/psychrometric/humidity.ts:18`.
2. A `zones` source on the dynamic declaration, so a model can supply exact polygons. **This is the one field added before
   its consumer exists** — Phase 4's Adaptive is that consumer, and adding it here is what keeps Phase 4 at two files.
3. `ChartSpec` gains a per-trace hover mode and `annotations`; hover stops snapping (ADR §4.4), and the RH isolines get
   their 10 %–100 % labels back.
4. `heatmap` → `contour`.
5. Both axis selects offer every entered quantity and exclude the one the other holds.
6. Then run the deferred behaviour comparison: `cd ../comfort-tool-old && npm i && npm run dev`, and compare the result
   table, the zone vertices and an SI/IP round trip item by item. This is the moment for it — the geometry has just settled.

### Executed 2026-09-05 ✅

All six steps landed; `npm test` 49 tests, `check` / `lint` / `build` clean. Decisions and findings:

| Item | Decision / finding |
|---|---|
| Axis ranges | Moved to the model declaration, then **moved again to model level**: `RegisteredModel.axisRanges` is one `[quantity, min, max]` table both charts read. Per-chart ranges were implemented first, exactly as ADR §4.4 specified, and produced `10, 40` four times in one file for a flexibility nothing in v1 or in the deployed tool uses — `comfort-tool-old` feeds one `pmvIndoorTemperatureRangeSi` constant to the psychrometric chart, the field chart and the operative axis alike. Model level also makes the psychrometric x range follow the entry mode for free. ADR §4.4 was corrected to match |
| Viewport | 10–40 °C at 121 isoline samples, humidity ratio 0–0.03, matching `comfort-tool-old`'s `charts/psychrometric/humidity.ts:18`. `model.limits` no longer touches any chart |
| `zones` | `(request: ZoneRequest) => ZonePolygon[]` on the dynamic declaration, handed the slot's resolved SI values and the drawn x extent so Phase 4's Adaptive can call `charts.adaptiveAshraeZone({ v, trmRange })` without new plumbing. The one field added before its consumer exists; a synthetic declaration in `dynamicChart.test.ts` stands in for that consumer until Phase 4 |
| Hover | Per-trace `hover: "off" \| "field"` on `ChartSpec`. Chrome — isolines, zone outline, slot markers — stops capturing the pointer; the contour answers per cell and a zone polygon answers anywhere inside its fill (`hoveron: "fills"`). **The transparent probe layer ADR §4.4 asks for is deferred to Phase 5**, so the psychrometric chart currently has no cursor readout at all. Decided rather than drifted: the deployed tool's readout box is a Phase 5c interface concern |
| Annotations | `ChartSpec.annotations`; the RH isolines are labelled 10 %–100 % where each curve leaves the top of the viewport. The `%` comes from the display unit, not from a literal |
| `heatmap` → `contour` | Done, with `contours: { start: -0.5, end: n - 0.5, size: 1 }` so band index *k* owns its own step |
| Axis selects | Both offer every entered quantity (`rh` included, which the limits-derived version could not) and each excludes the quantity the other holds. A second collision path was found and fixed: the entry mode maps both `tdb` and `tr` onto `operative_tmp`, so a `tdb × tr` chart collapsed onto one quantity. `resolvedAxes()` is now the single place both the chart and the select resolve axes through |
| Step 6, the deferred comparison | **`comfort-tool-old` cannot run.** It resolves `jsthermalcomfort` through the same symlink as this app, and the fork's `typescript` branch no longer exports what it imports (`clo_tout`); the published 1.4.0 does not have what it needs either (`pmv_ppd_iso.tsv.bins`). Running it would mean rebuilding the fork on an older branch, which breaks this app. Compared against **the deployed tool's own `comfort-models.js`** instead — the draft was only ever its replica — with these results |
| Result table parity | `comf.pmvEN` vs `io.pmvPpdIso` over eight input sets including the app's defaults: worst \|Δpmv\| **2.6e-14**, worst \|Δppd\| **8.1e-13** |
| Zone parity | Every one of the 42 cool/warm-edge vertices, fed back through the deployed tool's own PMV: worst \|PMV − target\| **4.6e-4**, against the library's 1e-3 solver residual |
| SI/IP round trip | `units.test.ts` plus a browser pass: 25 °C → 77 °F, 0.1 m/s → 19.69 fpm, viewport 50–104 °F, ISO input range 50–86 °F |

---

## Library alignment with pythermalcomfort · 2026-09-05

Unplanned, inserted between 3.5 and 3.6. It began as one question about a single field and ended as the first full audit
of the fork against upstream.

**How it started.** Phase 3.5's psychrometric declaration carried `pmvVariant: "ISO"`, the string
`charts.psychrometricZone` needs to pick a PMV formulation. The question "why does the app have to say that, when
`pmv_ppd_iso` already hard-codes it?" traced back to upstream commit `61de959`, which **deleted** the combined
`pmv_ppd(…, standard)` and replaced the switch with two functions. The fork had followed that in its `io` layer and not
in `models/` or `charts/`, so `pmvVariant` was a legacy switch surfacing two layers up. The string
`standard: "ISO" | "ASHRAE"` turned out to be the probe: everywhere it survived, the same migration was unfinished.

**What the audit covered.** The fork's whole public surface — 8 models, 12 psychrometrics, 13 utilities, plus
`reference` / `io` / `charts` — compared against upstream on equations, parameters, applicability and naming. Confirmed
identical and not touched: `adaptive_ashrae` and `adaptive_en` (slopes, offsets, cooling effect, acceptability),
`cooling_effect` (brent 0–40, still-air 0.1), the three `airspeed_control` conditions, `v_relative`, `f_svv`,
`body_surface_area`, `running_mean_outdoor_temperature`, `units_converter`, and every psychrometric equation.

**What was wrong (fork commit `3292f0b`).**

| Finding | Fix |
|---|---|
| `clo_dynamic(clo, met, "ISO")` applied the ASHRAE formula with the threshold moved to met > 1. Upstream's `clo_dynamic_iso` is the ISO 9920:2007 Annex C correction and takes `v` and `i_a` — a different equation, not a different threshold | Split into `clo_dynamic_ashrae` / `clo_dynamic_iso` |
| ISO `met` lower limit was `0`; jsthermalcomfort 1.4.0 checked `value < 0` while printing "between 0.8 and 4.0", so it never fired | `0.8`, as upstream. The app's input panel now shows the real range |
| ISO applicability also bounds the **derived** `p_vap ≤ 2700 Pa` and the **output** `pmv ∈ [−2, 2]`. The library enforced both internally but `.limits` — the table every consumer reads — did not carry them | Both are rows now, and `io.quantities` gained `p_vap`. **The app still ignores them**: `outOfRangeInputs` only walks entered quantities. Carried into Phase 3.6 below |
| `ashraeThermalSensation` was right-closed while ISO's was left-closed, so the two standards would label PMV = −0.5 differently. Upstream publishes no ASHRAE sensation scale at all | Left-closed, with the reasoning recorded in the library |
| `pmv_ppd` still publicly exported; `psychrometricZone` still took a `standard` string defaulting to `"ASHRAE"` | `pmv_ppd` is internal; the zone takes the model function, required, no default. `pmvVariant` disappeared from the app |
| No edition concept. Upstream's `pmv_ppd_iso` defaults to **7730-2025** and also accepts 7730-2005 | Added as `edition` — not upstream's `model`, which already means something else here. Verified: upstream runs both editions through the same kernel, so no number moves |
| `two_nodes`, and the psychrometric function names, were 1.4.0's vocabulary tracking an older upstream | Renamed to `two_nodes_gagge`, `operative_tmp`, `mean_radiant_tmp`, `wet_bulb_tmp`, `dew_point_tmp`, `enthalpy_air`, `hr_to_rh`, occurrence by occurrence, and followed through this app |
| Only 2 of the shared `validation-data-comfort-models` fixtures were subscribed, for 8 shipped models; `set_tmp` and `two_nodes` had no upstream conformance check at all | Six fixtures now, `VALIDATION_DATA_REF` pinned to `v1.0.0`. 192 model tests pass |
| `set_tmp` carried a `units` parameter upstream had removed; `two_nodes` computed a percent-satisfied value it never returned; `psy_ta_rh`'s doc example showed a negative humidity ratio and a negative enthalpy | All three corrected |

**The rule this produced**, now ADR §3: the fork follows upstream's logic *and* naming by default, and deviates only
where TypeScript requires it, with the reason at the site. Kept deliberately: the kwargs object (TS has no keyword
arguments), `reference/` as public data, the `io` layer, `charts/`, and `psychrometrics/` as its own module.

Fork: 633 tests. App: 49 tests, `check` / `lint` / `build` clean, and the working brief is kept at the fork's
`ALIGNMENT-BRIEF.md`.

Since then (2026-09-06) the fork folded its pending breaking cleanups into the unreleased major (`46e8a0c`: ESM only;
`io` outcomes expose the raw values as `readonly result`). The app's one affected site, the `pmvAt()` oracle in
`psychrometricChart.test.ts`, followed.

---

### Phase 3.6 · Input contract and panel

Everything in `core/entryModes.ts`, `core/libraryInputs.ts`, `core/modelDeclaration.ts`, `ui/inputs/`.

1. Entry groups. Today `libraryInputs.ts` injects `rh` unconditionally,
   which would hand Adaptive — whose inputs are `tdb / tr / t_running_mean / v` — a quantity it does not take.
   **Decided 2026-09-08: no `entryGroups` field.** A model has the humidity group when its `inputs` name `q.rh`
   and the temperature group when they name `q.tdb` and `q.tr`; `InputSlot`'s constructor already reads the first,
   and every v1 model (PMV, Adaptive, UTCI) is covered. `RegisteredModel` does not change.
2. The four remaining humidity entry modes, finishing Phase 2b's app side. Decided 2026-09-08 with it: `p_atm` is
   omitted (library default 101325 Pa) until the "Set pressure" calculator brings `environment`; the SI pressure
   display unit becomes kPa via `/1000`, because the library's `p_vap` / `p_atm` are in Pa while `core/units.ts`
   had been treating its kPa symbol as identity — harmless while nothing displayed a pressure.
   Design: `docs/specs/2026-09-08-humidity-entry-modes-design.md`.
   **Decided 2026-09-28**: "Set pressure" and `environment` are Phase 4c; from then on these conversions read the
   session's pressure instead of the library's default.
   **Done 2026-09-29** (Phase 4c, `7239c30`): all five take the session's pressure; humidity ratio's pass it on as
   `p_atm`, and the other four do not use it.
3. `OptionSpec` / `OptionValue`, `RegisteredModel.options`, `InputSlot.options`. **Decided 2026-09-07: toggle only in
   v1.** The one consumer is Phase 3.7's ASHRAE `airspeed_control`; a `choice` kind waits for a second. The ISO
   **edition** the library gained on 2026-09-05 (`"7730-2005"` / `"7730-2025"`) is *not* an option: both editions run
   the same kernel over the same limits, so a selector would offer two names for one number. Instead
   `src/models/pmvIso.ts` pins `edition: "7730-2005"` in `run`, and the result table names it. 2005 rather than
   upstream's 2025 default because the kernel keeps the pre-2025 `t_cla` initial guess for parity with the deployed CBE
   tool (upstream's 2025 Annex D form moves PMV by up to 5.1e-3; `pmv_ppd.ts` says why), so 2005 is the edition the
   numbers actually follow; when the library one day implements a real 2025 difference, the app switches by an
   explicit diff instead of drifting under an unchanged label. Library side (L2): `PmvPpdInit` accepts `edition` and
   `PmvPpdIsoOutputs` echoes it, so a result can say which edition it was computed under.
   **Landed 2026-09-07 (fork c41bc95, app b2a9e1f): the edition half** — the fork's `PmvPpdIsoInit.edition` /
   `PmvPpdIsoOutputs.edition`, with `PMV_PPD_ISO_DEFAULT_EDITION` (`@internal`) and `assert_pmv_ppd_iso_edition`;
   the app's `RegisteredModel.edition`, `src/models/pmvIso.ts` pinning `"7730-2005"` in `run`, and the result table's
   edition caption. `OptionSpec` itself is still open.
   **2026-09-15: moved to Phase 4b.** The edition half now lives in ADR-0002's shape: `RegisteredModel.edition` went with
   C4, the declaration's `standard: Standard.iso_7730_2005` is the pin, and `core/standard.ts` generates the year the result
   table captions. `OptionSpec` / `RegisteredModel.options` / `InputSlot.options` wait for their first consumer,
   `airspeed_control`, which is Phase 4b item 1; building the field before it would contradict the rule this plan applies
   everywhere else (a field waits for its first consumer). Toggle-only stands and is re-checked with the model on screen.
   This item is no longer a Phase 4 prerequisite.
   **Corrected 2026-09-28 (review after Phase 4b, `P023`)**: the reason for 2005 above no longer holds. The library's kernel
   now follows ISO 7730:2025 Annex D, and the library lists 2025 first, so the declaration pins `Standard.iso_7730_2025`
   (Proposal 27; ADR-0002 decision 6 as amended) and the result table captions 2025.
   **Corrected 2026-10-29 (ADR-0002 decision 86; `.scratch/edition/`)**: no declaration pins an edition. A model's
   standard is the first its info lists, ISO 7730:2025 for PMV (ISO 7730), `run` passes none, and the result table has
   no caption: the year is in the standard's name and address.
4. **The three kinds of applicability** (handed over by the library alignment). `pmv_ppd_iso.limits` now carries rows for
   the derived `p_vap ≤ 2700 Pa` and the output `pmv ∈ [−2, 2]` beside the entered quantities, and `outOfRangeInputs`
   walks entered quantities only, so both are silently ignored — the same hole the library just closed. They cannot
   simply join the existing gate either: its semantics are "input out of range → do not calculate, keep the last valid
   result", which is wrong for an output bound. A PMV of 2.4 must be *shown*, flagged as outside ISO 7730's
   applicability. So: entered → correctable, blocks calculation; derived → reported against the inputs that produced it;
   output → shown with a caveat. This is the Compliance column's business as much as the input panel's.
   **Decided 2026-09-07: the library reports, the app only displays.** Library side (L1): `Outcome.violations:
   readonly ApplicabilityLimit[]` — every limit row the call broke, computed whatever `limit_inputs` says, input rows
   first and the ISO-only derived / output rows last (the order `tests/baseline.test.ts` already pins); `warnings`
   stays, as `violations.map((v) => v.warning)`, so no string moves; NaN-ing remains gated by `limit_inputs`; the
   public `pmv_ppd_iso` keeps returning `{ pmv, ppd }` as upstream's does, and the field lives on the fork's own `io`
   layer. App side: `outOfRangeInputs` keeps gating entered values *before* the call; after it, `violations` is split
   by `role` — `derived`, and an `input` row for a quantity the user did not enter (`v` in range while
   `vr = v + 0.3(met − 1)` is not), → one hint line under the input panel, `limit.warning` verbatim, which also retires
   the `ponytail:` note in `libraryInputs.ts`; `output` → the result is shown as it is and the Compliance column carries
   the caveat. Rejected: the app computing `rh × 10 × antoine(tdb)` itself (ADR §3, and `psy_ta_rh().p_vap` is a
   different equation from the one the check uses); `limit_inputs: true` plus string `warnings` (NaN as a sentinel,
   strings matched back to rows); leaving both rows unread until after the Phase 4 acceptance, which is meant to test
   a frozen `Outcome`.
   **Landed 2026-09-07 (fork c41bc95, app b2a9e1f):** the fork's `range_violations` (the `@internal` primitive
   `_range_warnings` now maps over), the kernel evaluating the ISO derived and output rows on every call with
   `limit_inputs` still gating only the NaN-ing, `Outcome.violations` on all four `io` outcomes, and
   `en16798AdaptiveLimits` published as `adaptive_en.limits` with `ComplianceKwargs.t_running_mean` to range-check it;
   the app's `Outputs.violations`, the input panel's hint line and the result table's caveat — both filtering by
   `role` inline, which also retired the `ponytail:` note in `libraryInputs.ts`. `standard_violations` was cut on
   2026-09-07 (a second dispatcher with one caller; the kernel now picks the table in one line), and so was
   `core/applicability.ts`: two one-line `.filter()` calls do not earn a module.
5. A free-entry input that also offers a searchable preset list, fed by the library's `met_typical_tasks` and, for `clo`,
   its typical ensembles.
   **Decided 2026-09-15** (spec `.scratch/presets-and-model-select/spec.md`; ADR-0002 decision 20):
   - *Data.* `met` offers the 31 typical tasks; `clo` offers the 9 ASHRAE typical ensembles — the deployed tool's two lists.
     `clo_individual_garments` is not a preset list: it is the data of the Phase 5b custom-ensemble calculator, and this item
     as first written named the wrong table.
   - *Home.* Presets hang off the Quantity, not the declaration. No model wants a different `met` list, so `core/presets.ts`
     binds `met` and `clo` to their library tables once and `presetsFor(quantity)` answers for every model; a declaration
     field (ADR-0001 §4.3's `presets`) would be copied verbatim into every PMV declaration. The binding reads the tables'
     keys, a §4.0 rule 2 boundary read like `core/standard.ts` reading `Object.keys(Standard)`.
   - *Control.* A searchable list composed from shadcn-generated primitives (`command`, `popover`; bits-ui is already installed),
     not a native `<datalist>`, which is unreliable on `type="number"`. The box always holds the number, converted with the unit system; a preset whose value
     matches is named beside it. Selecting a preset commits its number through the existing `oncommit(si)`. A preset is
     never state: the slot, the session and the share link know only the number.
   - *Labels.* The list shows the library's keys. Today those are identifiers (`Seated_Cquiet`, `Walking_2mph_3_2kmh`)
     where pythermalcomfort's are human strings ("Seated, quiet"), and `clo_typical_ensembles` is a `switch` function whose
     `.d.ts` omits the 0.57 ensemble. Both are fixed upstream, in the checkout the app links to: `met_typical_tasks` keys
     aligned with pythermalcomfort and typed; the ensembles exported as a table. The app transcribes no label and no number.
     pythermalcomfort keys all three tables with human strings and publishes the ensembles as a dict (verified 2026-09-15),
     so this is parity, not a design question; the rename is breaking for JS consumers and the PR says so. If rejected at
     review, the fallback is an upstream labelled export, not an app-side table; if that stalls too, this item moves behind
     Phase 4, which enters no `met` or `clo` and does not depend on it.
   **Landed 2026-09-17 (`1f0fa93` core presets, `984b30b` preset input).**
6. A model dropdown at the top of the input panel, listing only the models of the standard the page is on, sharing
   `navigateTo(model)` with the left navigation, which stays.
   **Decided 2026-09-15** (same spec). It lives in `StandardPage`, above `InputPanel`, which stays a slot editor with no
   knowledge of routes; `routes/navigation.ts` gains `modelsOf(standard)`, the one derivation the left navigation and the
   dropdown share; the generated `select` primitive is reused. Shown even when the list has one entry — ISO 7730 has one
   model for all of v1 — so the layout does not jump when Phase 4b puts two under ASHRAE 55. Acceptance: a unit test that
   `modelsOf` keeps a model with no `standard` out (Heat Index's shape), plus a browser pass. Heat Index is on no page in
   Phase 4 — it has no standard and Explore is Phase 5 — so the Phase 4 acceptance stays the four scripts and `git diff --stat`.
   **Landed 2026-09-16 (`77dbc07`).**
7. **Visual groundwork — not the design itself.** `app.css` gains the project's own tokens (a type scale, a spacing
   scale, a brand colour) instead of the shadcn neutral base it ships with today, and the primitives the app actually
   needs are generated: `select` (which replaces the native one Phase 3 hand-rolled in `ChartControls.svelte`), `card`,
   `separator`. Layout structure is deliberately untouched. Doing this here is what stops every later phase from
   improvising its own CSS: Phase 3 already had to, twice.
   **Landed 2026-09-08, narrower than written.** Tailwind 4 already ships a type scale and a spacing scale, so the
   app declares neither: `app.css` gains only what it lacked — `--brand`, a placeholder that `--primary` follows until
   Phase 5c picks the colour, and `--font-size-caption`, which the four business components that had each written
   `0.75rem` by hand now reference — and loses the `.dark` block and the `--sidebar-*` / `--chart-*` variables no v1
   code reads. Only `select` was generated (the CLI pulled `separator` in as its dependency); `card` waits for its
   first consumer, because wrapping the columns in one is a design decision and this item is not the design.

### Phase 3.7 · PMV (ASHRAE 55) + the Worker

> **Blocked since 2026-09-13**: the main repository has no `PMV_PPD_ASHRAE_INFO` yet (ADR-0002 decision 13). This phase moves behind the ADR-0002 migration and Phase 4 as **Phase 4b**; the Worker and the `compute.svelte.ts` rewrite (items 2–3) still belong to it.
>
> **2026-09-21**: item 2 is withdrawn and item 3 moves forward (ADR-0002 decision 29). At `GRID = 51` the ASHRAE scan below is 88 ms, so v1 has no Worker, Comlink, stamp or "computing" indicator. The `compute.svelte.ts` redesign is no longer tied to going async: it is Phase 4 prerequisite 4, as synchronous derivation.

1. `src/models/pmvAshrae.ts` + one registry line — **the first architecture acceptance**, and the thing that proves the
   `options` contract carries a real model.
2. The Worker becomes mandatory here. Measured 2026-09-04, 100×100 grid: ISO 21 ms, **ASHRAE 340 ms** — the cooling effect
   costs 16× per point. So this phase delivers ADR §4.7 in full: `workers/compute.worker.ts`, Comlink, the stale-result
   stamp, and the "computing" indicator past 300 ms.
3. `state/compute.svelte.ts` is rewritten in the same pass. It currently assigns to state inside an `$effect` and reaches
   for `untrack` to break the loop it thereby creates — the exact pattern Svelte's Best practices names ("avoid updating
   state inside effects"), and a violation of the ADR's own §6. Going async is the natural moment to fix it. Keeping the
   last valid result across an out-of-range input is genuinely stateful, so this is a redesign, not a substitution.
4. Library side, upstream in the main repository (the fork is gone): `suppressWarnings` on `BaseInputsInit`. **Still outstanding** — the 2026-09-05 alignment
   round did not cover it; `charts.psychrometricZone` has `suppressModelWarnings`, the `io` inputs do not. One ASHRAE grid scan logs 300 "Assuming cooling
   effect = 0" lines; `charts.psychrometricZone` already silences its own trace and any field-drawing consumer needs the
   same (ADR §3).

### Done criteria for 3.5 – 3.7

- The four scripts pass after each phase.
- After 3.7, a full pass over [code-quality-checklist.md](code-quality-checklist.md) — the last point at which a contract
  may still change shape.
- `RegisteredModel`, `ChartDeclaration` and `ChartSpec` are not expected to change again until Phase 5.

---

## Phase 4 · Second model ← architecture acceptance, do not proceed if it fails

**Passed 2026-09-22 (`e53a07a`) ✅ — acceptance: two files, test count unchanged (136).**

**Goal**: add **Heat Index (Rothfusz)** — `heat_index_rothfusz` with `HEAT_INDEX_ROTHFUSZ_INFO`, the one other model whose `_INFO` the main repository ships today (rewritten 2026-09-13, ADR-0002 decision 13; it was Adaptive (ASHRAE 55), which now waits for its `_INFO` in Phase 4b).
**Prerequisites**:
1. The ADR-0002 migration — **done 2026-09-15** (`9c6df55`; the app is on the main repository's interface, the four scripts green).
2. **The `ModelResult` contract — done 2026-09-15 (`c5f8ba6`).** The 2026-09-15 dry run (ticket 06) registered Heat Index with the straight declaration and one registry line: `test`, `lint` and `build` passed, `check` failed with three errors. `core/modelDeclaration.ts` types `run`'s return as `ModelResult = Readonly<Record<string, number | string>>`, and the library's `HeatIndexResult` is an `interface` with no index signature, so it is not assignable; `PmvPpdIso` only passes because it is a JSDoc typedef alias, which gets the implicit index signature. Separately, `src/models/index.ts` is an `as const` tuple, so `routes/navigation.ts`'s `standardModels()` reads `model.standard` off the element union and errors on a member without `standard`; the registry must be typed `readonly RegisteredModel[]`. Both are `core/` and registry changes and are made as their own commit *before* Phase 4, so the acceptance diff stays at two files. Spreading the result object in the declaration (`({ ...heat_index_rothfusz(...) })`) made all four scripts pass with two files touched — which proves every layer below the type boundary takes a second model unchanged — but it is a workaround and is rejected. Fixed by widening `ModelResult` to `object` with the single string-keyed read in `libraryInputs.resultValue`, and typing the registry `readonly RegisteredModel[]`; the dry run re-run touched only the two files.
3. **Phase 3.6 items 5 and 6 — done 2026-09-17.** Decided 2026-09-15, spec and tickets in `.scratch/presets-and-model-select/` (item 3 moved to Phase 4b the same day); items 5 and 6 landed as `1f0fa93`, `984b30b` and `77dbc07`. The Heat Index two-file dry run was re-run against the result: all four scripts green, `git diff --stat` at exactly two files.
4. **The numeric scan and the model name — added 2026-09-21, done 2026-09-22.** (ADR-0002 decisions 27–30; spec and tickets in `.scratch/numeric-scan-and-model-name/`). Both change the declaration's shape, which is cheapest while there is one model file. Seven tickets: (01) the route lookup moves out of the router module, a prefactor; (02) `name: "pmv_ppd_iso"` replaces `pathSegment`, the route segment is generated from it, `pmvIso` becomes `pmvPpdIso`, and tests prove the name against the package's exports and its uniqueness; (03) the dynamic chart's `output` names the number and `bands` its classifier, the grid keeps the number, and a drift test pins `classifyFromBins(result[output], bands)` to the kernel's category; (04) `GRID = 51`, blocked by 03; (05) `state/compute.svelte.ts` is redesigned as synchronous derivation under new state-level tests, and the unused `comlink` dependency goes; (07) the band-position remap of 03 is replaced by one constraint contour per Band on the number itself, written after 03 measured the remap's error at an Edge between unequal intervals; (06) the Heat Index dry run is re-run with the new shape and this prerequisite is marked done. 01, 03 and 05 start in parallel. The page looks as it does today, with smoother band edges. **Landed `f74ce9a`, `e137a65` + `1cd48bc`, `319c1af`, `042c0f7`, `b76bdba`, `19590ca` + `7651f06`; the dry run is the 2026-09-22 position above.**
5. **`run` reads its values by `Quantity` — added 2026-09-22, done 2026-09-22 (`1dfc37f`).** (ADR-0002 decision 34; ticket 12 in `.scratch/numeric-scan-and-model-name/`.) `run` is `(values) => result` with `values(...quantities)` spread at the head of the library's positional call; `Record<string, number>` and `core/libraryInputs.ts`'s `keyedInputs` are gone, the psychrometric chart's PMV closure passes a `Map<Quantity, number>`, and a registry-wide test proves the order of the quantities against the library function's parameter names — proven red by swapping `tdb` and `tr`, which `npm run check` does not see. `toLibraryInputs` keeps its name and returns the reader, so `state/compute.svelte.ts` and the dynamic chart needed no edit. The Heat Index dry run was repeated on the new shape (`heat_index_rothfusz(...values(q.tdb, q.rh), { round: false, … })`): four scripts green, `git diff --stat` at exactly the declaration file and the registry line.

Why this model is a fair test: two inputs (`tdb`, `rh`) so it has the humidity group without the temperature group; an output with a
`classifier` (`stress_category`, `HEAT_INDEX_STRESS_CATEGORY_BINS`) so the compliance column and the band palette run on bins; no
standard, so it appears only in Explore; a `min`-only applicability on `tdb` and none at all on `rh`, so the axis-range fallback
(declared, else applicability, else error) can answer for neither — both quantities must be declared. The dynamic chart is its only chart.

Only two files may be touched: create `src/models/heatIndexRothfusz.ts` (named after the library's `heat_index_rothfusz`, ADR-0002 decision 30; `heatIndex.ts` in the dry runs above), and add one line to `src/models/index.ts`.

**Done criteria (the hardest one in the whole plan)**
`git diff --stat` shows only `src/models/heatIndexRothfusz.ts` and `src/models/index.ts`.
**The moment a third file is touched, stop and fix the architecture** — fixing it in week four is an order of magnitude cheaper than in week ten.

Then a narrow pass over [code-quality-checklist.md](code-quality-checklist.md) covering **only those two files**: names,
declaration shape, no new mirrored value. Nothing in `core/` changes at this point — needing to change it means the
acceptance did not really pass.

---

## Phase 4b · PMV (ASHRAE 55) and Adaptive (ASHRAE 55) — when their `_INFO` lands upstream

**Passed 2026-09-27 (`58ba1bb`, `c1ef5e1`) ✅ — acceptance: two files each, test count unchanged (205, 211); PMV (ASHRAE 55)'s scan median 90.5 ms.**

**Prerequisites**: `PMV_PPD_ASHRAE_INFO` and `ADAPTIVE_ASHRAE_INFO` in the main repository. **Corrected 2026-09-27**: this
line asked for the first "with the compliance interval" and the second "with the `offsets` field of #184 §6". Both shipped
without them, and the app needs neither: the ±0.5 comfort zone is the library's `PMV_COMPLIANCE_INTERVAL_ASHRAE`
(library `fcd877e`), and Adaptive's bands come from the model function `adaptive_ashrae` itself, evaluated by the
temporary library's `adaptive_ashrae_zone`. Nothing goes upstream for either.
#203 item 3 schedules all-model metadata after #182; the app does not push on that (ADR-0002 decision 13).
Two app-side prerequisites, added 2026-09-22, because this is the phase where two models first share the Standard page:
**the model-switch dialog** (ADR-0002 decision 32, moved here from Phase 5 item 2; `.scratch/model-switch/`), including
the seeding of quantities the bag lacks — Adaptive's `t_running_mean` throws without it — and **the gate keeping the last
valid inputs of the current model** (decision 33; ticket 08 in `.scratch/numeric-scan-and-model-name/`), without which a
switch that breaks a bound shows one model's numbers under the other's name.
**Both are done, 2026-09-22**: the dialog as `9c67d63`, `0a35e39`, `6e6c36d` and `2ffddfe`, walked end to end in the
running app against a temporary second registered model (ticket 05, which also revises decision 32: every in-app way of
switching asks, the navigation links included); the gate as `6ad4caa`. This phase now waits on the two `_INFO`s alone.

1. PMV (ASHRAE 55): the former Phase 3.7 — `src/models/pmvPpdAshrae.ts` + one registry line, `options` (`airspeed_control`),
   and the ASHRAE cross-field air-speed rule's display. **Not the Worker, and not the `compute.svelte.ts` rewrite**
   (2026-09-21, ADR-0002 decision 29): the first is withdrawn, the second is Phase 4 prerequisite 4. What this model adds
   instead is a measurement: its 51×51 scan is timed in the browser, and decision 29 is reopened only past 300 ms. The rule arrives as `vr`
   rows on the result's `warnings` (ADR-0002 decision 23), up to three besides the 0–2 m/s one, all shown on the entered `v`;
   rows sharing a quantity read as one sentence over their `intersect`ed bound, a change in `core/applicability.ts` or
   `InputPanel.svelte`. The rule itself follows the library, not the deployed CBE (entered `v`, at `(tdb + tr) / 2`, against
   one limit clamped to 0.2–0.8 m/s); the difference is recorded, not ported.
   **Console logging (recorded 2026-09-15):** the migration dropped the fork's "writes nothing to the console" test, because the
   main repository's `cooling_effect` still logs "Assuming cooling effect = 0" per point and v1 calls no ASHRAE model. So
   `suppressWarnings` (Phase 3.7 item 4) must land upstream before the ASHRAE grid scan, and the silence test returns with it.
   **Done 2026-09-27 (`58ba1bb`).** As shipped: the switch is `suppress_warnings` (library `76abdab`), and the silence
   test is registry-wide (`acc6946`); the merge is in `core/applicability.ts` alone (`2ee5278`); the scan's median is
   90.5 ms, so decision 29 stands.
2. Adaptive (ASHRAE 55): `src/models/adaptiveAshrae.ts` + one registry line; locked axes `t_running_mean × operative_tmp`, exact
   band polygons from the adaptive bands in `src/temporary-library/`, `hasHumidityGroup` false because `rh` is not
   among its inputs. Same two-file rule as Phase 4. **The adaptive bands are ported here, not earlier** (ADR-0002 decision 9 as
   revised 2026-09-15): the migration ported only `psychrometricZone` and the root finders; the band geometry and the fork's
   adaptive `describe` blocks come with this model, reading labels and offsets from `ADAPTIVE_ASHRAE_INFO` rather than
   transcribing the fork's.
   **Done 2026-09-27 (`c1ef5e1`, with `0f8032c`).** As shipped: the geometry is `adaptive_ashrae_zone` (`b97194e`), which
   calls `adaptive_ashrae` at chosen points rather than reading offsets the Model info does not carry, and is tested
   against the deployed chart's vertices rather than the fork's `describe` blocks; the chart is a polygons chart on
   locked axes (decision 37), and the declaration gives ranges for those two axes only.

---

## Between Phase 4b and Phase 5 · Review the whole codebase and its architecture (added 2026-09-22)

**Why here and not on a calendar.** After Phase 4b three differently shaped declarations exist for the first time — ISO with no
options, ASHRAE with `options`, Adaptive with locked axes — so the shape of `RegisteredModel` can be judged on three points
instead of two. Compare then multiplies the slot state by three, after which `Session` and `InputSlot` are as good as
frozen. And it is the last time `git diff main...HEAD` equals the whole rewrite: once `rewrite/v1` merges, a change-based
review can no longer cover everything. **Not before Phase 4b's own close-out ticket has read the human half of the
checklist against the phase's diff**; that ticket's structure findings are this review's input. Nothing here runs mid-phase.

Four sessions, in this order, `/clear` between each:

1. **Code — `/code-review main`.** The spec is ADR-0001 + ADR-0002 + this plan; the standards are `docs/code-quality-checklist.md`
   + AGENTS.md. This is the first time the checklist is read across features rather than per feature diff, which is where
   duplicated definitions, two names for one thing, and a rule kept in one feature and not another show up. Findings go to
   `.scratch/review-after-4b/issues/`, one verifiable change per ticket, `/implement` each. A docs-versus-code disagreement is
   not fixed in code: it becomes an ADR-0002 decision plus an ADR-0001 marker, as the model-switch close-out did.
   **Done 2026-09-28** on `review/after-4b`: tickets 01 to 59, with the decisions in
   `.scratch/review-after-4b/decisions.md` and what was left in `deferred.md`.
2. **Architecture — `/improve-codebase-architecture`**, only after item 1's tickets are done, so that smells are not reported
   as structure. Scope given up front: the three declarations, `RegisteredModel`, Compare about to triple the slots. Pick
   zero to two; more than two means a rule was worked around during 4b, which is a 4b question, not a refactor. Each pick is
   an idea that enters the main flow at `/grill-with-docs`.
   **Done 2026-09-29** on `review/architecture`, decided in `.scratch/review-after-4b/decisions.md` round 16: two picks. The
   slot's shape (`.scratch/slot-shape/`, `5ddf4b3` to `12c7a1f`, ADR-0002 decision 47): the slot has its own module in
   core, may hold no humidity, and is written only through core. Whether a model takes the relative air speed
   (`.scratch/relative-air-speed/` 01, `4d7f74d`, decision 48): read from its model info. Three single-change tickets
   landed beside them, `.scratch/review-after-4b/issues/` 60 to 62 (`7a05cd3` with `bb29d22`, `db01284`, `8560b49`).
   The rest went elsewhere: entry modes carrying their own behaviour and the gate's wet-bulb check (`S018`'s temperature
   half, `BS04`) to Phase 4c, and a required dynamic chart in the declaration's type (from `S007`) was left, with the
   registry-wide test holding the rule.
3. **Vocabulary — `/domain-modeling` on `CONTEXT.md`, optional.** 4b brings `airspeed_control`, `t_running_mean`, the 80 % / 90 %
   acceptability limits, and a second model called PMV with different bands; the question is whether any term is now doing
   two jobs. Item 2's grilling usually pulls this in on its own; run it alone only for a term already felt to be fuzzy.
   **Done 2026-09-29**, decided in `.scratch/review-after-4b/decisions.md` round 17. `CONTEXT.md` (`20132a8`): Entry
   mode, Bound, Out of range and Violation are new, and Slot, Entry group, Applicability and Comfort zone are
   rewritten. One term was doing two jobs: Applicability stood for the bound tested before the call and for what the
   library reports after it. Three renames landed as tickets 01 to 03 of `.scratch/vocabulary/issues/`: the quantities
   out of range are `outOfRangeQuantities` (`S083`, `317c9e1`), the bound beside an input is a bound (`S079`,
   `7b835fd`), and a chart a declaration lists is a `DeclaredChart` (`S079`, `S106`, `7daa290`). `RegisteredModel` was
   left.
4. **Compare's `/grill-with-docs`** takes items 1–3's output as known input. **Not before Phase 4c is done** (added
   2026-09-28): Compare is grilled against a `Session` that already holds `environment`.
   **Phase 4c done 2026-09-29**: the session holds `atmosphericPressure`, with no `environment` around it (ADR-0002
   decision 49).
   **Done 2026-09-29**, ahead of the code: ADR-0002 decisions 50 to 53, and `CONTEXT.md`'s Compare. It answered the
   three rows `deferred.md` kept for it and the question `.scratch/atmospheric-pressure/issues/04` left open. The
   spec and the tickets go to `.scratch/compare/`.

---

## Phase 4c · Atmospheric pressure (added 2026-09-28)

> **Grilled 2026-09-29** (`.scratch/atmospheric-pressure/spec.md`, ADR-0002 decision 49). The title lost "and
> `environment`": the session holds `atmosphericPressure` directly. Both conflicts in item 1 are settled: atmospheric
> pressure is session state and not a calculator, and it is held and shared in Pa. The three rows this phase took from
> the review (`S018`'s temperature half, `BS04`, the gate's answer for a relative humidity that was not entered) are
> left as they are (`.scratch/review-after-4b/decisions.md`, round 18). The text below is kept as written, except the
> done criteria.
>
> **Done 2026-09-29**: `f34f05f`, `7239c30`, `00a81b8` and `39a748a` (tickets 01 to 04), then ticket 05's reading of
> the documents against the code. The done criteria below hold, with two qualifications. The first holds for every
> library call whose answer depends on the pressure: the dew-point, wet-bulb and vapour-pressure conversions call
> `psy_ta_rh` without it (ADR-0002 decision 49, noted 2026-09-29). The second holds for the default slot at both ends
> of the bound, not for every slot in range: the axis is scaled, not fitted. Saturated air at 30 °C, ISO 7730's upper
> bound, is 102.5 g/kg at 30 000 Pa against an axis of 101.3, as saturated air at 40 °C, ASHRAE 55's, is 48.9 g/kg at
> 101 325 Pa against 30 (`psy_ta_rh(tdb, 100, p).hr`). The input sits in the input panel's column of
> `routes/StandardPage.svelte`, above the `InputPanel` component rather than inside it: it is the session's, not the
> slot's.

**Goal**: "Set pressure" and `Session.environment` (ADR §4.5): the session holds one atmospheric pressure, so that
Phase 5's share link carries it (ADR §7.2).
**Prerequisites**: items 1–3 of the review above. It runs before that review's item 4.

**Why before Phase 5.** Compare multiplies the slots by three and the share link writes `Session`'s schema, so
`environment` has to exist before either, or both are reopened to add it. Kept in v1 on 2026-09-28 (Proposal 28 as
revised, in `.scratch/review-after-4b/decisions.md`): the v1 date no longer constrains scope.

1. The feature is grilled and specced in its own `.scratch/` folder, which the user starts; this section places it, it
   does not design it. The grilling starts from two conflicts it has to settle: ADR-0001 §4.1.5 (:181) lists "Set
   pressure" among the input calculators that stay out of the session and the share link, against §4.5 and §7.2; and
   §4.8's share-link example writes `p_atm` in kPa (`101.325`), where the library's `p_atm` is in Pa.
2. The humidity entry modes' conversions (`core/entryModes.ts`) read the session's pressure where they leave `p_atm` at
   the library's default today (Phase 3.6 item 2).

**Done criteria**
- `Session` holds one atmospheric pressure, and every library call that takes `p_atm` reads it: the humidity-ratio
  entry mode's two conversions, the psychrometric chart's relative-humidity curves and marker, and the zone solver.
  (Rewritten 2026-09-29: it named the entry modes only, which would leave the marker drawn at 101 325 Pa beside a
  humidity ratio entered at another pressure.)
- The psychrometric chart's humidity-ratio axis follows the pressure (ADR-0002 decision 45 as amended), so the
  marker of a slot in range is on the chart at every pressure in range.
- The pressure is entered in the input panel, outside every slot, in Pa or inHg; outside 30 000 to 110 000 Pa it is
  marked and nothing is calculated.
- No model's result changes with the pressure while the humidity is entered as relative humidity.

---

## Phase 5 · Compare / Explore / share and export

**Goal**: close out the ADR §7 first-stage feature set.
**Prerequisites**: Phase 4 passed, the review between Phase 4b and Phase 5 above done, and Phase 4c done.

1. Compare with three slots (rewritten 2026-09-29, ADR-0002 decisions 50 to 52; it read "three slots + baseline",
   with difference highlighting relative to the baseline): a Compare switch on the Standard page and a button per
   slot, slot 1 always enabled; three input columns of a third each while Compare is on; `ResultTable` has one row per
   compared slot; both charts draw every compared slot's comfort zones and marker at that slot's own values. A slot's
   name and hue follow its position and run through the input columns, the table and the chart. No baseline, no
   active slot, no difference highlighting. An entry mode is the session's and converts every slot. Each slot has its
   own gate and last valid run. Explore has no Compare and draws the bands of slot 1.
   **The first ticket measures three slots' scans of the dynamic chart** against decision 29's 300 ms line, before the
   rest is built. **Measured 2026-09-29**: 328.3 ms for PMV (ASHRAE 55)'s three, 98.0 ms for one; decision 29's line
   is one scan, so it stands, and v1 stays synchronous whatever three slots cost (decision 29 as amended).
   With it (decision 53): while the atmospheric pressure is out of range, a humidity-ratio entry has no bound.
   **Done 2026-09-30** (`.scratch/compare/` tickets 02 to 06 and 08: `bf85aec`, `ab47b68`, `f6b1e08`, `c5578d2`,
   `4d98cc0`, `43b9261`). As built it differs from the text above in three places, each a dated note under its
   decision: the charts draw every compared slot that has a last valid run; a scanned dynamic chart still draws the
   bands while one slot is drawn, and comfort zones as contours for two or more, until item 3's split; and an
   entry-mode change converts every slot that holds values, a slot never enabled holding none. Explore is item 3's.
2. Cross-model switch dialog (ADR §4.5): parameters for the same quantity are kept, and the
   "Boundary Range Warning" only pops up when a value exceeds the new model's hard range (table Input / Current / Allowed range,
   buttons "Yes, switch and adjust" / "No, stay here"); no out-of-range, no dialog.
   **Moved 2026-09-22 to a Phase 4b prerequisite** (ADR-0002 decision 32, which also settles what "hard range" is and the
   order of the switch). What stays here is its extension to all three slots, with item 1's Compare. Its look is Phase 5c item 5.
   **Settled 2026-09-29** (ADR-0002 decision 52): one dialog and one question. Its rows are the compared slots',
   grouped by slot with the slot's name in a column of its own; a yes adjusts every listed value and a no leaves all
   three slots untouched. A slot that is not compared is converted and seeded, not listed and not adjusted.
   **Done 2026-09-30** (`.scratch/compare/` ticket 07, `76c92f8`). The slot's column appears while more than one
   slot is compared; with one the dialog reads as before. The dialog's width with that column is Phase 5c item 5's.
3. Explore threshold editor (rewritten 2026-09-21, ADR-0002 decision 31): a Band list is the library's `ClassifierBins`
   plus a colour per band — contiguous edges, the classifier's own `right` inclusivity, the library's edges kept exactly.
   The editor moves, adds and removes Edges (removing one merges two bands; a band with no colour leaves a range
   uncoloured), Reset returns to the classifier, and the list is saved per (model, chart) and included in the link;
   colours are assigned from the fixed palette by band position, and are editable. Edited bands colour the chart and
   the hover readout only; the result table always shows the kernel's category.
   **The Standard / Explore split lands here**: Explore draws the bands, and Standard's dynamic chart switches to the
   comfort zone only, filled as the psychrometric chart fills it and blank outside, reading the one comfort-limit
   constant exported from `src/temporary-library/` beside the zone solver. **There is no "show zones" toggle.**
   **Grilled 2026-10-01** (ADR-0002 decisions 57 to 60; decisions 8, 27, 31, 37, 51, 52 and 53 carry dated notes;
   `CONTEXT.md` gains Page, Band list, Classifier, Palette and Scan). The deployed tool has no Explore and no
   threshold editor (its `/ranges` page overlays one PMV ±0.5 zone per step of one varied input), so the only reference
   is the `refactor-draft` prototype's `ChartBandEditor.svelte`, and decision 31's semantics win where they differ. As
   decided: Explore is a page, `/explore/:model`, `core/page.ts` the closed set (Standard, Explore, Time-series), one
   Session created in `App.svelte` for every page; navigation is a link per standard (opening its first model) and one
   Explore link (keeping the model), with the model select listing the standard's models or, on Explore, every model.
   Explore shows the session's controls, slot 1's panel without Compare, a one-row table, both charts and the **Bands**
   panel (its on-screen name; "threshold editor" above is history). The page decides what every chart paints: Standard
   paints Comfort zones (the dynamic chart for one slot too), Explore paints the model's one Band list on both charts,
   the psychrometric chart becoming a scan over its temperature axis and the humidity ratio, unpainted above
   saturation; the builders are given the list or not (`ChartRequest.bands`). The Band list is `core/bands.ts`'s,
   held by `ChartState`, edited inline and at once (no Apply), Add splitting a band at its midpoint, Remove merging
   upward, an Edge refused unless strictly between its neighbours, the last Edge editable. The palette is one colour
   family per classifier from a table keyed by the classifier object, ColorBrewer's arrays copied, closing `P004` and
   `.scratch/compliance-column/`. Explore's model switch lists slot 1 alone. Decided with it: `BS04` (the humidity mode
   says its own bound, a ticket before this item's) and the humidity axis (stays `rh`, out of v1). Suggested order:
   `BS04`; `core/page.ts`, the route, the session lifted, the navigation; Standard's one-slot zones; `core/bands.ts` and
   the palette table; the Explore page; the Bands panel; the psychrometric scan; the docs close-out.
   **Done 2026-10-02** (`.scratch/explore/` tickets 01 to 08: `d71f9a4`, `eb9ecd4`, `c6a38ae` + `e2877db` + `2ccbf7c`
   + `5e33d7e`, `2a397c4`, `e39791a`, `47498cb`, `9f95582`, `92d5408`; then `.scratch/one-scan/` tickets 01 to 04,
   ADR-0002 decision 61: `c5bcbf0` + `bbc7c08` + `21edd69` + `c6acfbc`, `d13fe36`, `76589c0`, `3e397c8`). Ticket 08
   left the psychrometric Bands stopping under the saturation line at cell resolution while Standard's solved zones
   met it, so decision 61 made every chart not declared polygons one scan, contoured, with a cover above saturation,
   and deleted the zone solver and the root finders. As built it differs from the text above where decisions 57 to
   61 carry a note of 2026-10-02: the session survives a page change made in the app, not a typed address; the
   navigation's standards come from an app table, ASHRAE 55 then ISO 7730; Explore paints Bands on a chart the model
   scans, and Adaptive's polygons stay Comfort zones there; the Bands panel sits under the legend, commits at every
   keystroke, and refuses an Edge at full precision, not at the shown one; the first band's Add splits halfway to the
   classifier's default Edge below; ISO's categories are coloured at four, "none" unpainted.
4. `src/core/shareLink.ts`: `?share=v1.<Base64URL(JSON)>`, schema in ADR §4.8.
   **This is the only file in the whole project that reads and writes string ids** (`Quantity.key`, each closed set's `.id` / `xxxFromId()`).
   On a parse failure, fall back to defaults and notify; no blank screen.
   **Added 2026-09-29** (ADR-0002 decision 49): the link carries the atmospheric pressure in Pa. A link without one
   means 101 325 Pa; one whose pressure is out of range shows it as out of range and does not replace it.
   Skipped: `migrate()` (v1 has no source to migrate from; write it in v2) and `v1z.` deflate + `fflate`
   (together with Time-series, see below).
   **Revised 2026-10-29** (ADR-0002 decision 88): every text is deflated by `fflate` now, the link and the kept text
   alike, and `v1z.` is withdrawn. Built 2026-10-29 (`.scratch/link/` tickets 01 to 04: `08b6a93`, `fd078ae`,
   `e3c3585`, `7ce0186`), with these sentences below withdrawn: "Where it can, what a text lacks starts at its default
   and a key the app does not read is dropped, and a link read so opens with a notice that says so" (a text that does
   not read back as written is refused), and the Done note's "a filled link's notice waits for the yes" (there is no
   filled notice). A link holding a value past its bound is refused, not cut. A three-slot link is 457 characters and
   an Explore link with an edited Band list 584, measured with the deployed origin.
   **Grilled 2026-10-06** (ADR-0002 decision 63; decisions 32, 49, 50, 57 and 59 carry notes of the same day;
   `CONTEXT.md` gains Share link). The item is three things on one format. The session is written out as one text,
   `v1.<Base64URL(JSON)>`, whose schema is decision 63's rule 1 and no longer ADR §4.8's example. The tab keeps the
   whole session in `sessionStorage`, written at every change, so a reload and an address typed into the tab keep
   it. A share link is the same text narrowed to what its page is computed from: the model, the compared slots, the
   chart type and axes, and the Band list on Explore alone. A document load reads the link's parameter, else the
   kept text, else the defaults, then follows the address; the parameter is removed once read. A text it
   cannot read is refused: a link refused shows a notice and restores the kept session, or else the defaults.
   Where it can, what a text lacks starts at its default and a key the app does not read is dropped, and a link
   read so opens with a notice that says so; a kept text read so, with none (rule 6 as amended the same day). A link
   opened in a tab that already holds a session asks before it replaces it, as Reset asks; a no drops the link. **Copy
   link** (the "Export Link" of item 5 and of ADR §7) and **Reset** are buttons among the session's controls,
   their look and place Phase 5c's; Reset asks first, then clears the kept text and runs the first address's load
   again, staying on the page and the model. Withdrawn from the text above: "a link without one means 101 325 Pa"
   (a text without a pressure is refused), and `xxxFromId()` (one private lookup in the file). The format is
   frozen when the app is deployed. Suggested order: the session read out and built from a text, with the codec
   and its registry-wide round trip; the kept session and the load order; the link, narrowed, with Copy link and
   the notice; Reset; the docs close-out.
   **Done 2026-10-06** (`.scratch/share-link/` tickets 01 to 06: `bdcc451`, `d68d4e8` + `cd3e560` + `12857d1`,
   `a9daa48`, `44e41e1`, `788d03c`, `fcb2ca8`). As built it differs from the text above where decision 63 carries a
   note of 2026-10-06: a chart entry may lack its Band list, as a Standard link writes it, and the session starts on
   the classifier's; a link meets a question only where the tab's kept text can be read, and a filled link's notice
   waits for the yes; Reset and a link's yes rebuild the pages by re-creating the router, with no reload; a reload
   while a link's question stands drops the link unasked. A link is 663 to 971 characters as measured.
5. Export Link + image export: editable title + input summary + tool name/version/date footer, PNG + SVG. The same
   `ChartSpec.legend` generates Plotly's horizontal bottom legend in the export layout, so screen and file agree — the
   modebar's own PNG button was removed in Phase 3 precisely because it could not do this.
   **Revised 2026-10-06** (ADR-0002 decision 63): Export Link is item 4's Copy link button; this item is the image
   export.
   **Grilled 2026-10-07** (ADR-0002 decision 64; ADR-0001 §4.4 and §7 carry notes of the same day; `CONTEXT.md`
   gains Image and Input summary). The deployed tool exports no image, so the reference is the prototype's
   `plotlyExport.ts`, and what publishers ask of a figure. An image is a Plotly figure built for the file from the
   page's `ChartSpec`, never the plot on screen: the same adapter without the hover grid, Plotly's own legend made
   from `ChartSpec.legend`, the spec's axis ranges and not the viewport. From the top it holds the title, the
   chart, the legend, the Input summary and the footer. The title starts as the model's name and the chart type's
   and may be emptied; one choice leaves out the summary and the footer, for a figure that goes into a paper. The
   Input summary says what the chart is computed from: the model and its standard, the pressure, the entry modes
   and the options, then each drawn slot's last valid run as the panel's rows, stacked, with no result, and on
   Explore the Band list's Edges. The footer is the tool's name, the app's and the library's versions and the date
   of the export. **Added to the scope the same day**: two printed sizes, a single column of 90 mm and a double
   column of 190 mm, 8 pt lettering at both, PNG at 600 dpi; no JPEG and no PDF. An **Export image** button by the
   chart on Standard and Explore opens a dialog (title, size, format, the choice, Download) whose choices are kept
   nowhere; the image is made at the click, by pure functions in core and one adapter in `ui/charts/`, and a
   failure is a notice. Suggested order: the measurement (how the legend's height is had, what a hover grid
   becomes in an SVG, the double column at 600 dpi); the adapter's conversion moved out of `PlotlyChart.svelte`,
   with `.scratch/tidy-later.md`'s T14; the image's description and its figure; the Input summary; the dialog and
   the download; the docs close-out.
   **Revised 2026-10-07, at the spec** (decision 64's note of the same day; `.scratch/image-export/spec.md`): the
   Input summary reads the runs alone. Above the slots it gives the model and its standard; each drawn slot's part
   gives its run's rows, whose labels say the entry mode, its options and the pressure it ran at.
   **Done 2026-10-07** (`.scratch/image-export/` tickets 02 to 06: `6e4f350` + `3155c02` + `6be8ae4` + `6204915`,
   `3e1623e`, `e6cfb63`, `b2143f9`, `84d3ca3`). As built it differs from the text above where decision 64 carries
   ticket 07's note of 2026-10-07: the title is lettered at 10 pt and the rest at 8 pt; the footer is two lines,
   since as one it is cut off in a single column.
   **Revised 2026-11-02** (ADR-0002 decision 89, rules 3 and 5; `c6000c1`): Plotly's horizontal legend stands above
   the plot, so from the top the Image holds the title, the legend, the chart, the Input summary and the footer, and
   its plot area is 4:3 in a single column and 16:9 in a double one.
6. `RegisteredModel.timeSeries` lands with `workspace.ts`, which is its first consumer.
   **Revised 2026-10-01** (ADR-0002 decision 57): Time-series is in v1, with PHS, and is scheduled later as a phase of
   its own. `core/page.ts` holds `page.timeSeries` from the start, and the field is optional, `timeSeries?: true`,
   written by no registered model until PHS lands; nothing else of Time-series is built with Phase 5 item 3.
   **Landed 2026-10-01** as far as decision 57 lands it: `page.timeSeries` (`core/page.ts:16`) and the optional field
   (`core/modelDeclaration.ts:232`), written by no registered model. The rest is Phase 5d (added 2026-10-07).
7. The `Proxy`-less fallback is a static notice in `index.html` naming the required browser versions (ADR §2 / §7.5,
   decided 2026-09-04). No second ES5 code path, no share decoding.
   **Done 2026-10-07** (`.scratch/proxy-notice/` ticket 01, `224ba0b`): `index.html` holds the notice, hidden, and an
   inline ES5 script that shows it when `typeof Proxy` is `"undefined"`; it names Chrome 87, Firefox 83 and Safari 14,
   and `src/` is untouched. The repository's first Playwright test, `tests/browser/proxyNotice.behaviour.ts`, removes
   `Proxy` before any page script runs and finds the notice shown and `#app` empty, with and without a share link, and
   with `Proxy` finds the notice hidden and the app drawn; `playwright.config.ts` matches `*.behaviour.ts` beside
   `*.visual.ts`. ADR-0001's four sentences on the summary page (§2's Links rationale, §4.8, §5's tree, §7's risk
   table) carry notes of the same day.
   **Revised 2026-10-07** (`.scratch/proxy-notice/` ticket 02, `c08739f`): the floor rose to Chrome 111, Firefox 115 and
   Safari 16.4, which `vite.config.js` names as `build.target` and the notice names in its text. Chrome 87–109, Firefox 83–114
   and Safari 14–15 have `Proxy` and got a blank page: sv-router calls `Array.prototype.toSorted` on every route match, Vite 8's default target
   was already that baseline with Firefox 114, and the build carries class fields and private methods. The check also
   shows the notice when `toSorted` is missing, and the browser test, renamed `tests/browser/browserNotice.behaviour.ts`,
   removes it in two more cases. ADR-0001 §2's
   Browsers row, §7 criterion 5 and the risk table carry notes of the same day.
8. The psychrometric chart answers the pointer (added 2026-09-28) through a hover grid over its axes, as the polygons
   chart has since `88f179d`. This is the probe layer ADR-0001 §4.4 deferred here on 2026-09-05. What the readout
   reports is settled in this phase's grilling; the deployed tool's reports t, rh and hr. Where it sits is Phase 5c
   item 6.
   **Done 2026-10-02** with `.scratch/one-scan/` ticket 03 (`76589c0`, ADR-0002 decision 61 rule 4). The hover grid
   both scanned charts share reads, on Standard, the temperature on the drawn axis, the humidity ratio and each drawn
   slot's number labelled by slot, and "—" above the saturation line; on Explore it reads the same two axis values,
   slot 1's number and its band. It reports no relative humidity. Where it sits is still Phase 5c item 6.
9. Activity-adjusted inputs (added 2026-09-30, ADR-0002 decision 54; `.scratch/activity-adjusted-inputs/`). Air speed
   and clothing are each an entry group with two entry modes: the first, the default, enters the uncorrected value
   and the model gets the corrected one (`vr = v_relative(v, met)`; the dynamic clo by the model's standard's rule,
   from a table in core keyed by standard); the second enters the corrected value. One control per group, the
   session's, converting every slot; the link writes the four entry modes once (decision 51 as amended). Every
   call takes the corrected value; switching into the corrected mode derives, switching back keeps the number; no
   output row shows a derived value. **The library first** (decision 22): `clo_dynamic_ashrae` / `clo_dynamic_iso`
   are ported into the main repository, which has neither. **Built before items 3 and 4**, so the link's schema is
   written once.
   **Done 2026-10-01** (`.scratch/activity-adjusted-inputs/` tickets 01 to 04 and 06 to 09: the library's `76a570d`,
   then `150fae9`, `4610891`, `6ea791b`, `6267385`, `a0c7e16`, `edcf6f2`, `dcc2909`, `60f088f`). As built it differs
   from the text above in four places, each written under decision 54, in its revisions of 2026-09-30 or its note of
   2026-10-01: switching back inverts the correction in both groups, so the model is given the same value either
   way, where the text says it keeps the number; the entry of the uncorrected mode is held to the model's bound
   converted into it; PMV (ISO 7730) corrects the clothing at every metabolic rate, so its default PMV is −0.41
   (walked, ticket 05's Comments); and the ISO correction is called at the relative air speed,
   `clo_dynamic_iso_vr` (`core/clothingCorrection.ts:37`). The link's schema is item 4's.

**Done criteria** (the first revised 2026-10-06 and the next three added, ADR-0002 decision 63; the first read "Export
Link → open in a new tab → the state is identical (three slots, whether Compare is on and which slots are enabled,
units, chart type, thresholds, atmospheric pressure, numbers)")
- From any state, Copy link → open in a new tab → the page shows what it showed: the model, the compared slots' numbers, the units, the atmospheric pressure, the chart type and axes and, on Explore, the Band list
- From any state, a reload, or an address typed into the tab, keeps the whole session: three slots, whether Compare is on and which slots are enabled, every model's chart settings and Band list
- Reset, confirmed, shows what a new tab at the same address shows, and a reload after it does too
- A share link opened in a tab that holds a session asks first: a yes shows the link's page, a no keeps the session
- Export image, at either size and in either format, gives a file whose chart and legend are the page's and whose input summary lists the values that chart is drawn from (added 2026-10-07, ADR-0002 decision 64)
- Opening a share link in an environment with `Proxy` disabled does not crash

**Added 2026-10-07, when Phase 5 closes**: the first run of the UTCI acceptance, Phase 6 item 2, before Phase 5b adds a
field to the declaration; the second, final run stays in Phase 6, so the two runs bracket every change the declaration's
shape takes after this phase. The main repository already ships UTCI in TypeScript with `UTCI_INFO`, `UTCI_LIMITS` and
`UTCI_STRESS_CATEGORY_BINS` (`../jsthermalcomfort/src/models/utci.ts:66-111`, `standards: []`; `utci`, `UTCI_INFO` and
`UTCI_STRESS_CATEGORY_BINS` exported from the root and pinned by the lock, `UTCI_LIMITS` deliberately not, as
`HEAT_INDEX_ROTHFUSZ_LIMITS` is not; corrected 2026-10-07, it read "exported from the root"), so by decision 13 UTCI is
in v1 today. No planning: as Phase 4's, the acceptance is executed directly and judged by `git diff --stat`, one ticket
holding the record.
**First run done 2026-10-07** (`.scratch/utci-acceptance/` ticket 01, whose Comments keep the declaration's text).
Preconditions, each its own commit with a pinning test: `7b7c55e` the `utci` quantity; `63a3b7b` `tr_minus_tdb`, the
`derived` key the drift test reads too, of a new kind `temperatureDifference`, so its violation row reads −54 – 126 °F
in IP; `5b2f152` UTCI's stress categories in the band palette, which decision 60 rule 4 lands ahead as it lands a
quantity. Then, after `git add -N`:

```
 src/models/index.ts |  3 ++-
 src/models/utci.ts  | 38 ++++++++++++++++++++++++++++++++++++++
 2 files changed, 40 insertions(+), 1 deletion(-)
```

887 tests as at HEAD, the four scripts green, UTCI in Explore's model select alone. Three findings, none fixed:
the declaration writes `{ quantity: q.operative_tmp, min: -50, max: 50 }`, `tdb`'s bound restated, because
`axisRangeFor`'s fallback reads `info.inputs` alone and under operative entry the `tdb` axis is `operative_tmp`; a
follow-up lets the fallback answer it, so the final run drops the row. The declaration's constant `utci` collides with
the library function's name and imports it as `utciFunction`. Its `inputs` defaults are numbers, as every
declaration's are; `UTCI_INFO` publishes none.

---

## Phase 5b · Input calculators

**Goal**: the calculator buttons of the old tool's input panel, with the semantics ADR §4.1.5 already fixed — a one-shot
Apply that writes into a target input, never entering the session or the share link.
**Prerequisites**: Phase 5 (they write into slots, and Compare decides which slot), and Phase 5c (revised 2026-10-07:
the calculators' buttons and dialogs are built on the design system, so they are built once; the design reserves their
place, which the deployed tool fixes).
**Process (2026-10-07)**: a short grilling, opening with `.scratch/open-points.md`'s rows marked ★5b, then spec and
tickets. Settled already: the one-shot Apply (ADR §4.1.5), the slot named at Apply (decision 50), and `D1` (a calculator
writes in the session's clothing mode). Open: the declaration field below, `solar_gain`'s inputs, and the library work.
A library function the app is about to call is ported to TypeScript first, with what the library's `GLOSSARY.md` asks of
it (`../jsthermalcomfort/CLAUDE.md:3`, "migrating to TypeScript one module at a time"; its JavaScript modules ship no
`.d.ts`), so `clo_tout`, `solar_gain` and `clo_individual_garments` are ported ahead of their tickets, and `B13`'s two
ensemble functions are written.
**Grilled 2026-10-12** (ADR-0002 decision 75, ahead of the code). The ★5b rows: `D1`'s (b) is generalised to every
target (rule 3); `B13` closes, its two functions not ported, since an ensemble is ASHRAE 55 §5.2.2.2's sum and ISO
9920's regression a different method (rule 1); `D6` is not this phase's. The open points: the declaration field is
`calculators` on the declared quantity it writes (rule 2); `solar_gain`'s dialog asks ASHRAE 55 Appendix C's eight
inputs, the floor reflectance left at the library's default, the air and mean radiant temperatures neither asked nor
duplicated (rule 4); and the library work is `clo_tout` and `solar_gain` ported from pythermalcomfort 4.6.1's
signatures as one params object each, with their `_INFO` carrying the bounds the app reads (rules 5 and 8), and a
grouped garment export, `CLO_INDIVIDUAL_GARMENT_GROUPS`, for the ensemble dialog (rule 7). Two sentences above are
corrected: the library's JavaScript modules do ship a generated `.d.ts`, weakly typed, so the port's reason is the
params object and the types; and `clo_individual_garments` is not ported, being a typed frozen table already. The
library's three tickets live in `../jsthermalcomfort/.scratch/`, each ahead of the app ticket that calls it and the
lock moved to it; the app's spec and tickets in `.scratch/input-calculators/`. Every calculator's own numeric input
is a quantity in `core/quantities.ts`, landed ahead (rule 4).
**Done 2026-10-13** (decision 75's note): the library's three tickets are resolved at `535bf48`; the upstream issues
are pythermalcomfort#476 to #478.
**Done 2026-10-16** (decisions 75 and 76's notes; the position note of that date): `.scratch/input-calculators/`
landed, `abbca8f` to `3f70329`. The three calculators are entered from one button at the Inputs card's foot and
written by one Apply into each slot "Apply to" checks. B16, the window helper for `f_svv`, stays deferred.
**Noted 2026-09-29** (ADR-0002 decision 50): Compare has no active slot, so a calculator names the slot it writes
into when it is applied. **Decided 2026-10-12** (decision 75 rule 6): the slot is the one whose box opened the
dialog, named in its title; no picker. **Revised 2026-10-14** (decision 75's note): the calculators are one "Input
calculators" button in the Inputs card's heading row, opening one tabbed dialog in which the slot is chosen while the
slots are named. **Revised 2026-10-15** (decision 75's note, after the prototype): one button at the Inputs
card's foot naming the calculators; the dialog has a fixed height and a result dock and writes every slot chosen by
its checkboxes; decision 76 added for the app's switches, segmented groups and checkboxes.

Scope was narrowed on 2026-09-04 to exactly three; `Globe temp` is explicitly out:

1. **Custom clothing ensemble** — build a garment list from the library's `clo_individual_garments`, Apply writes `clo`.
   **Decided 2026-10-12** (decision 75 rules 1 and 7): the clo is the sum of the chosen garments' values, the chairs
   among them; the list is a searchable checklist grouped under ASHRAE 55 Table 5-3's headings, the groups from the
   library's `CLO_INDIVIDUAL_GARMENT_GROUPS`, with chips of the chosen garments and the running sum.
2. **Predicted clothing from outdoor temperature** — `clo_tout`, the clo people wear at a given 6 a.m. outdoor
   temperature; Apply writes `clo`. **Rewritten 2026-09-30** (ADR-0002 decision 54): it read "Dynamic predictive
   clothing — `clo_dynamic_ashrae` / `clo_dynamic_iso` (split 2026-09-05; the ISO one also takes `v` and `i_a`),
   Apply writes `clo`", the deployed button's name wired to the activity correction. The button is `clo_tout`
   (`static/js/ASHRAE/ashrae.js:384-389` at `e809c96`). The activity correction is Phase 5 item 9's, not a
   calculator: its input is its target.
   **Noted 2026-10-01** (`.scratch/activity-adjusted-inputs/` ticket 05): what ticket 04 left for it is that `clo`
   stays the entered clothing insulation, the one the presets hang off, and the dynamic value is a separate entry,
   `clo_dynamic`. So "Apply writes `clo`" holds under clothing insulation entry. Under dynamic clothing entry the slot
   holds no `clo` and the panel shows no clothing insulation row; whether the calculator is offered there, writes
   the entry in the session's mode, or switches the mode first, is this item's to decide, and item 1's too.
   **Decided 2026-10-12** (decision 75 rule 3): offered there, and the written `clo` is converted by the clothing
   group's switch into the slot's mode; one input, the outdoor temperature at 6 a.m., in the session's unit system,
   with no bound.
3. **Solar gain on occupants** — confirm first whether the fork already ports it; if not, that is a library task, since
   the formula is general (ADR §3).
   **Confirmed 2026-10-07**: the main repository ships it as JavaScript, `src/models/solar_gain.js`, exported from the
   root (`src/models/index.js:20`); its TypeScript port is the library work above.
   **Decided 2026-10-12** (decision 75 rules 3 to 5): Apply writes `tr + delta_mrt` into the slot's `tr`, folded
   back to the operative temperature under operative entry; the dialog asks the standard's eight inputs, shows ERF,
   ΔMRT and the mean radiant temperature before and after, and takes its bounds from `SOLAR_GAIN_INFO` (Table C-2's
   ranges of inputs, two of them stricter than upstream's code, revised in place the same day) and, for the three
   fractions, from the `fraction` kind's definitional 0 to 1.

The declaration field that says which model offers which calculator is added here, not earlier: Phase 4's acceptance is
already past, and an optional field with no consumer would be exactly the speculative abstraction the ADR forbids.
**Decided 2026-10-12** (decision 75 rule 2): `calculators` on the declared quantity; PMV (ASHRAE 55) lists all three,
PMV (ISO 7730) the ensemble, Adaptive and Heat Index none.

---

## Phase 5c · The interface, designed

**Goal**: stop looking like a wireframe. Everything before this phase was correctness; this one is the product.
**Prerequisites**: Phase 5. That is the point — Compare's three slots, the Explore workspace and the threshold editor
all change the layout, so a design drawn before them would be redrawn after them.
**Brought forward 2026-10-07**, ahead of Phase 5b and Phase 5d: the prerequisite is met at Phase 5's close, and the
argument now runs the other way. Visual change reaches the app through tokens, primitives and the layout components
(below), so a feature built after the design lands on them, and one built before it is converted later; the
calculators' buttons and dialogs and the Time-series page are additions under the system, not changes to a drawn
layout. The design reserves a place for the calculator buttons, which the deployed tool fixes, and for the Time-series
link in the navigation (decision 57). It also gives a place and a look to what the decisions left to it: Copy link,
Reset and Export image among the controls (decisions 63 and 64), the pressure input (decision 49), the Bands panel
(decision 59's note) and item 6's readout.
**Process (2026-10-07)**: a grilling first, as every phase's, opening with `.scratch/open-points.md`'s rows marked ★5c,
then spec and tickets. Inside the phase the system layer first (item 3 the palette, item 2 the header and footer, item
5 the dialog), which Phase 5b and Phase 5d consume, then the layout layer (items 1, 4 and 6), which touches the pages
that exist. The phase stops at its Done criteria, not at taste.
**Grilled 2026-10-08** (ADR-0002 decisions 65 to 70): appearance lives in tokens, primitives and layout components and a
business component carries no `<style>` (65); one palette in `core/palette.ts`, with D15's reading rules and the slot hues
(66); the page's header, left column of navigation and session controls, input column and result column, its footer,
its breakpoints, one dialog width, the readout on the pointer and, revised the same day, layout stability: no control changes a region's width, Compare reflows inside a constant `24rem` input column, Presets and the calculators are a menu inside the box, the notice sits in the header (67); an entry mode chosen on the row it changes (68; its control reshaped the same day by 72, after ticket 07 landed: a menu button beside a plain label, named for the group, listing every mode with a description);
several slots' Comfort zones as outlines, the phase's one `core/charts` change (69, withdrawn the same day by 71 after its ticket landed: nested fills however many slots, the outermost no fainter than 0.2); the result table's overflow rules
(70). The design plan — principles, named palette, type roles, wireframes — goes into the spec, not here. Process, as
agreed: the seven `<style>` blocks each go in the ticket that redesigns their component, not in one sweep; the lint rule
that bans `<style>` outside `ui/primitives/` and `ui/layout/` is the last ticket, which proves the first Done criterion;
the second is checked on each ticket's diff — no change under `src/state/`, under `src/core/` only `palette.ts`,
`bandPalette.ts`, `slotBadge.ts`, decision 68's reader in `slot.ts` and decision 71's fill in `charts/specParts.ts`, and
no test lost — and by a Chrome screenshot walk per ticket; no visual snapshot test (ADR-0001's Testing row). Of the ★5c
rows: B4, B10 and D15 are the phase's; B6 is placed and reserved only, its dialog a ticket of its own after the phase
(decision 59's note); B7 and B9 are triage tickets, B7 ahead of item 1; D11 is Phase 6's, the focus to land on the `h1`.
**Noted 2026-10-09** (ticket 13): the second criterion's check is of source; three state tests changed their read of
the slot's hue (`04eb13d`), and in `src/core/` `adaptiveChart.ts` changed its read of the hue and paints its zones
through `zoneInkFor` (`96eb9f8`), `psychrometricChart.ts` changed a comment, and `slot.ts` gained
`ValueEntryGroup.field` beside the reader. The written test cases went from 780 to 805, none lost.

1. The three columns as designed rather than as stacked: real proportions, real density, a considered
   information hierarchy. The architecture is fixed (ADR §1), the execution is not.
   **Added 2026-09-30** (`.scratch/compare/` ticket 09): Compare's three input columns and slot buttons, the hues
   of slots 2 and 3, which are placeholders in `core/slotBadge.ts`, how nine comfort zones read on one chart
   (decision 50 is what reopens if they do not), the not-calculated note, a caption line today, and the swatch rule
   written in both `StandardPage.svelte` and `ResultTable.svelte`.
2. Header and footer — title, unit switch, Documentation link, version / date / licence, Reset. **Moved here from
   Phase 6** on 2026-09-04: they are design work, not wrap-up chores.
   **Added 2026-09-29** (ADR-0002 decision 49): Reset returns the atmospheric pressure to 101 325 Pa, and this phase
   gives the pressure's input, which Phase 4c puts in the input panel outside every slot, its place and look.
   **Revised 2026-10-06** (ADR-0002 decision 63): Reset is built in Phase 5 item 4, among the session's controls;
   this phase gives it and Copy link their place and look.
   **Added 2026-10-07** (ADR-0002 decision 64, rule 5; `.scratch/image-export/` ticket 07): the documentation the
   link leads to says that Export image writes PNG and SVG alone, so a person asked for EPS or PDF converts the SVG
   once, and that the SVG names Arial but does not embed it, which that conversion does. The app has no other place
   a person would read it.
3. One palette across UI and charts. `core/bandPalette.ts`'s `chartInk` is currently hand-picked hex against the CBE
   fills; it becomes part of the design system rather than a chart-local constant.
4. Responsive behaviour, and the result table's horizontal overflow — legible since Phase 2, never designed.
5. The model-switch dialog mock-up ADR §7.4 refers to. It is produced here; until then that criterion is judged on
   content, not appearance.
   **Added 2026-09-30** (`.scratch/compare/` ticket 09): with the slot's column its default width clips "Allowed
   range" behind a horizontal scrollbar; it is to be as wide with that column as without it (the user).
6. Where the psychrometric chart's readout sits (added 2026-09-28): on the pointer, as the dynamic chart's does, or in
   a box, as the deployed tool's. The readout itself is Phase 5 item 8. **Decided 2026-10-08** (ADR-0002 decision 67,
   rule 5): on the pointer.

**Why not earlier**: the lint rule that bans Tailwind utilities outside `ui/primitives/` and `ui/layout/` (ADR §2) is
what makes deferring safe. Visual change reaches the app through tokens, primitives and the three layout components —
business components never encode appearance, so redesigning them is not a rewrite of them.
The same rule, read forward on 2026-10-07, is why the phase now comes before Phase 5b and Phase 5d: building on the
finished system is cheaper than converting to it.

**Done criteria** (met 2026-10-09, ticket 13)
- [x] No hand-written CSS left in business components that a token or a primitive should be carrying. `b373ccc`
  makes it a lint rule; a business component's one inline style is a data colour, `style:--swatch-color`.
- [x] The four scripts still pass, and no business component's logic changed to accommodate the design. Read as the
  check above, of `src/state/` and `src/core/`: the components themselves were recomposed, `InputPanel` taking a
  column per slot and `QuantityInput` a row's entries (`b0db574`).

**Landed sizes** (2026-10-09): every size as built, those the design plan named and those it left open; where one
moved from the plan, the plan's is named beside it. columns `13rem | 24rem | 1fr` from 1280 px, `24rem
| 1fr` from 1024 px, one column below; Compare's slot columns 106 px each, not the plan's `7.3rem`, the column's padding
and gaps taken first; the chart `26rem`, and `65cqw` of the result column below 1024 px; every dialog `40rem`, less
2rem margin on a narrower window; a dropdown menu as wide as its items, at most `24rem`; the header one row of 57 px
from 1280 px, two rows of 92 px below, so a notice wraps without moving the page; the hover readout 12 px; type at
the design plan's four sizes, line height 1.5.

**The shell (grilled 2026-10-09, ADR-0002 decision 73)**: the landed page is rebuilt from the registry's parts, a frame
from the `sidebar-16` block, three `Card` modules on a `ground`, bands of the one blue for header and footer, the plot
at the exported image's 4:3 capped at `24rem` with the legend beside it, a sidebar menu without icons, and one spacing
value for the page (`0.75rem`) with `0.25rem` inside a field; the look is `docs/design.md`. Process: the same as the
phase's, a spec and tickets in a new folder; the prototype branch is the reference and nothing is cherry-picked, since
every generated part is regenerated by the CLI on `rewrite/v1` and the use-site changes are ported by hand; a Chrome
screenshot walk per ticket at 1440, 1366, 1280, 1024 and 768 px; the palette test gains `ground` and `--brand`'s new value; the one
`core/charts` change is the relative-humidity labels' crowding at the `24rem` plot, a ticket of its own. Done when the
four scripts and `npm run test:browser` pass, no change under `src/state/`, and under `src/core/` only `palette.ts` and
the labels' ticket.
**Done 2026-10-12** (`.scratch/shell/` ticket 11): a commit per ticket. The first pass: 01 `bac8e61` the one blue
and the ground, 02 `d8a2869` the generated primitives, 03 `f95df51` the frame, header, sidebar and footer, 04
`a324626` three cards on the ground, 05 `1131827` rows and controls from the registry, 06 `2570c8f` the kept row, 07
`61c0060` the chart card's 4:3 plot and the legend beside it, 08 `4128fc0` Bands as a dialog, 09 `c7831e7` the five
widths and the layout test, 10 `367277d` the relative-humidity labels. The second grilling's revisions of decisions
36, 63 and 73 (`5a952cc`, `cebd554`, `5049630`, `80eddb9`) and its tickets: 12 `e7e55cb` an option where its
declaration lists it, 13 `1906b86` the header's mark an in-app switch, 14 `47950cd` one radius, 15 `371699a` the
chart card's view row, 16 `ff3c06a` the frame centred, 17 `5038513` and `4e90e16` Presets as a word, 18 `b365056`
the small fixes; 11 the documents. Read as a check of source: under `src/core/` the palette, the psychrometric builder
and decision 36's panel list with its readers, the slot's, the gate's, the input summary's and the share link's
(`e7e55cb`), changed, which the spec revised 2026-10-12 names (story 62); under `src/state/` no source changed, but
five tests changed their read of an option, past the spec's "no change under the state layer", since decision 36's
revision removed the field they read. The four scripts pass at 959 tests and `npm run test:browser` at 28.
**Revised 2026-11-02** (ADR-0002 decision 89, rules 3, 4 and 6; `09f314f`, `2fbab59`): the plot is no longer the
exported image's 4:3 with the legend beside it; it fills the card's width at `min(width × 3/4, 24rem)` with the legend
above it, and the chart type stands in the heading row.

---

## Phase 5d · Time-series with PHS (added 2026-10-07)

**Goal**: the Time-series page of ADR-0002 decision 57, with PHS as the first model that writes `timeSeries: true`.
**Prerequisites**: Phase 5b. The user, 2026-10-07: the calculators come first, Time-series is not urgent. Phase 5c is
behind it, so the page is built on the design system.
**Process**: the grilling decision 57 rule 6 asks for (the page, its own session, the PHS declaration, what the share
link's text carries for it, and whether `v1z.` deflate is needed, measured first on a link that holds a time series);
then the library; then spec and tickets. **Revised 2026-10-29** (ADR-0002 decision 88): every text is deflated
already and `v1z.` is withdrawn, so the grilling decides only what the text carries for the page.
**Revised 2026-11-23** (ADR-0002 decision 93, rules 12 and 13): `phs` is registered in the frontend review's round 2,
with a Standard page and an Explore page, and the library already ships `PHS_INFO`, so item 1's port and the "one
declaration file + one registry line" criterion leave this phase. It keeps the Time-series page, its session, what a
share link carries for it, and PHS's chart over time. The library's `phs` returns no series, but one can be had
today by calling it at each `duration` from 1 to 480 minutes (27 ms for the 480 calls in node, measured 2026-11-23);
whether the page does that or the library gains a series output is the grilling's first question. The user's preference for the sidebar: Time-series stands under Explore, apart
from Standard and Explore.

1. Library side, first (decision 22): `phs` is 719 lines of JavaScript in the main repository (`src/models/phs.js`)
   with no `_INFO`; it is ported to TypeScript with `PHS_INFO` and what the grilling finds the page needs of it. With
   it the library's open rows, so the library is visited once: `B12` (`t_dp` / `t_wb` rounded, a parity gap), `D17`
   (the `ClassifierBins` sentinel edge, `rh_from_dew_point`, `pmv_ppd_iso`'s JSDoc) and `T22` (`docs/` regenerated,
   old prose, three spellings of 58.15). Tickets live in this phase's folder, as the activity-adjusted inputs' ticket
   01 did.
2. App side: the page, its session and the PHS declaration as the grilling decides them. The one rule holds: PHS
   enters as one declaration file and one registry line, and a third file changed is an architecture fault to fix,
   not to work around.
3. The share link: what a Time-series page is computed from (decision 63 rule 1 extended), and `v1z.` only if the
   measured link needs it (decision 63's note: `v1z.` waits for Time-series).
   **Withdrawn 2026-10-29** (ADR-0002 decision 88): `v1z.` is gone; a Time-series text is `v1.`, deflated as
   every text is.

**Done criteria**
- PHS enters as one declaration file + one registry line, judged by `git diff --stat`.
- A share link from a Time-series page opens it as it was shown, and a reload keeps it (Phase 5's criteria, on this page).
- The four scripts pass.

---

## Phase 5e · Documentation in the app (added 2026-12-16)

**Goal**: ADR-0003: Documentation is a screen of the app at `/documentation`, in place of `docs/user-guide.md` on GitHub.
**Prerequisites**: none of the phases still open; it comes before the formal release (Phase 6 item 6).
**Position**: built 2026-12-16 on the integration branch `t3/svelte-in-app-docs` and merged into `dev` the same day by
pull request 54 (`b81e50be`). Phase 5f replaces its one screen of five sections with topics.

1. The header and the footer frame a screen without cards.
2. `/documentation` draws one Markdown file in five sections, and the header and the phone's sheet lead to it.
3. An input's name links to its quantity's Wikipedia article.
4. A figure, tables and screenshots explain the tool; `npm run screenshots` retakes the screenshots.
5. The model reference has a block for every registered model, derived from the registry.

**Done criteria**
- A new model appears in the model reference with no file of Documentation changed.
- Reading Documentation and coming back leaves the session as it was.
- The four scripts pass, and `npm run test:browser` fails nothing it did not fail before this phase.

---

## Phase 5f · Documentation in topics (added 2026-12-17)

**Goal**: ADR-0003's note on topics: a person finds one answer without scrolling past the others, and a high school student
reaches a first result.
**Prerequisites**: Phase 5e, merged.
**Position**: built 2026-12-17 on `t3/multi-page-documentation`, local until Yehui has read the topics and opened the official
links (the position note of 2026-12-17 at the top).

1. The sidebar's frame is shared by the Pages and Documentation.
2. A topic per feature of the tool, per standard and for the other models, each with its address, in a sidebar.
3. A table of contents per topic, and one search over all of them.
4. A model's block links to the Pages it is on, and asks before it changes a value.
5. A standard is introduced and linked to its publisher's page.
6. The text is rewritten for a high school student; a test holds its interface names to the code, and an Image's printed facts
   are read from it.

**Left**: the review prompt's sentence on topics, on `main` and `dev` together after the merge, on Yehui's word.

**Done criteria**
- A new model, under a standard of its own too, has its topic, its entry in the table of contents and its search result with
  no file of Documentation changed.
- A renamed control fails a test where the text has the old name.
- Reading Documentation leaves the session as it was, and a model's link asks before it changes a value.
- The four scripts pass, and `npm run test:browser` fails nothing it did not fail before this phase.

---

## Phase 6 · UTCI acceptance + v1 wrap-up

**Goal**: ADR §7 acceptance #1, then close out.
**Prerequisites**: Phase 5d (revised 2026-10-07; it read "Phase 5". The order after Phase 5 is the position note of
2026-10-07 at the top).

1. Library side: nothing (noted 2026-10-07; it read "port `utci` from the JS on the `main` branch into the TS on
   `typescript`, add `io.utci`, attach `label` / `description` / `limits` / classification scale, and add the missing
   quantities to `quantities`"). The main repository ships `utci` in TypeScript with `UTCI_INFO`, `UTCI_LIMITS` and
   `UTCI_STRESS_CATEGORY_BINS` (`src/models/utci.ts:66-111`), pinned by the lock; the root exports all but
   `UTCI_LIMITS`, which the declaration does not need (corrected 2026-10-07, it read "exported from the root").
   Noted 2026-11-05 (ADR-0002 decision 90 rule 5): at `88015e5` the root exports neither `UTCI_LIMITS` nor
   `UTCI_STRESS_CATEGORY_BINS` (`Object.keys(await import("jsthermalcomfort"))` holds `UTCI_INFO` alone of the three);
   the stress-category classifier is `UTCI_INFO.outputs.stress_category.classifier`, which the band palette already
   reads (`src/core/bandPalette.ts:89`).
2. App side: **add only `src/models/utci.ts` + one registry line**, zero other files change, and it appears only in the
   Explore navigation (no `standard` attached in the library). `table` is required, so UTCI declares it too.
   **Runs twice (2026-10-07)**: first when Phase 5 closes, on the declaration as it is then; finally here, after
   Phases 5c, 5b and 5d changed what they changed. Both runs are judged by `git diff --stat`.
   **First run done 2026-10-07**: `src/models/index.ts | 3 ++-`, `src/models/utci.ts | 38 +++…`, 2 files changed, 40
   insertions, 1 deletion, after three preconditions (Phase 5's paragraph). The final run starts from the declaration
   in `.scratch/utci-acceptance/` ticket 01's Comments.
3. Run all nine ADR §7 acceptance items (item 3 compares vertex geometry).
4. One line of gtag; send `page_view` manually on route change, with the query string stripped from `page_location`
   (do not send the share payload to Google).
5. Freeze the share format (ADR-0002 decision 63, rule 9; added 2026-10-06, `.scratch/share-link/` ticket 07): a test
   decodes a text the deployed build wrote, kept as a fixture, so a renamed key or member fails it. Until then no
   expected text is written as a literal.
   **Order (2026-10-07)**: the fixture needs a deployed build's text and the merge is item 6, so a preview is deployed
   before the freeze; the exact order is this phase's to settle.
6. Merge `dev` back into `main` and move the version check to `main` (Version bump and deploy,
   "At the formal release"). Documentation needs no step here: it is a part of the app (Phases 5e and 5f).
7. Visual close-out (added 2026-10-07), before item 6: every page and dialog built after Phase 5c (the calculators,
   Time-series) is read against Phase 5c's Done criteria. Not a second design: the criteria are the stop.

The site shell (header, footer, Reset) was briefly assigned here on 2026-09-04 and moved to Phase 5c the same day:
it is design work, and doing it apart from the design would mean doing it twice. `Save` / `Reload` are not built at
all — Export Link covers them.

> **Noted 2026-10-06** (ADR-0002 decision 63; `.scratch/share-link/` ticket 07): Reset left the shell for Phase 5
> item 4, where it is built beside Copy link; its look and place are still Phase 5c's. Export Link is that Copy link,
> and the deployed tool's `Save` / `Reload`, which keep the inputs in `localStorage` across visits, are covered within
> a tab by the session it keeps across a reload. Nothing is kept beyond the tab (decision 63's Rejected list:
> `localStorage`), so `Save` / `Reload` stay unbuilt.

> **Amended 2026-10-01** (ADR-0002 decision 57): Time-series with PHS is in v1 and will be given a phase of its own; the
> line below keeps it as written, and the rest of the line stays after v1.
> **Scheduled 2026-10-07** as Phase 5d; the line below is rewritten without Time-series and PHS, and `v1z.` goes to
> Phase 5d's grilling (it read "the remaining 5 models (heat_index / humidex / wind_chill / PHS / adaptive_en, …) →
> Time-series + PHS + `v1z.` compression → ES5 summary page …").
> **Noted 2026-10-29** (ADR-0002 decision 88): `v1z.` is withdrawn; every text is deflated.
> **Noted 2026-11-23** (ADR-0002 decision 93, rule 12): `adaptive_en` joins in the frontend review's round 2, with
> `heat_index_schoen`, `utci`, `discomfort_index` and `phs`. Humidex waits for a Classifier from the library, wind
> chill and the other models without a classified output for the round after; the library ships an `_INFO` for each,
> so none needs a port.

**After v1**: local discomfort (ankle draft, vertical air temperature difference) as standalone models under the ASHRAE tab; the remaining models (heat_index / humidex / wind_chill / adaptive_en,
each = library port + one declaration file + one registry line)
→ ES5 summary page (depends on the share schema being frozen, hence last) → UI/e2e/visual tests.

---

## Key constraints (bring these into every new chat)

**Import direction (made into ESLint rules, configured in Phase 0)**
- `src/core/**` must not import `svelte` / `src/state` / `src/ui` — pure TS, runnable under node
- `src/ui/charts/PlotlyChart.svelte` must not import any model; it consumes only a `ChartSpec`
- Tailwind utility classes are **allowed only** in `src/ui/primitives/` (generated by the shadcn CLI, not edited)
  and `src/ui/layout/` (`Stack`/`Grid`/`Inline`, gap via props); their appearance in any other directory is an error

**Single entry points** (rewritten 2026-09-13, ADR-0002 decisions 2, 3, 12; corrected 2026-09-28, review after Phase 4b, `P032`)
- Everything comes from the `jsthermalcomfort` package root; there are no subpaths. The library's **model functions** are
  imported only in `src/models/` (the declaration's `run`, called synchronously: v1 has no Worker, ADR-0002 decision 29)
  and `src/temporary-library/` (library code, which calls a model as the library's own functions do, decision 24),
  enforced by `no-restricted-imports` `importNames`; `_INFO`, `Standard`, `classifyFromBins` and the psychrometrics can be imported anywhere
- `src/core/quantities.ts` is the single definition of quantities (`{ key, kind, label }`); `key` is the `_INFO` key
- String ids appear in only two places: `Quantity.key` at the library boundary (a declaration's `run` naming each params
  key, which the compiler checks; `core/applicability.ts` indexing `_INFO`, `core/standard.ts` reading `Standard`'s keys), and `src/core/shareLink.ts`
- Unit conversion only in `src/core/units.ts`, with the formulas written in the app (the ADR §3 exception); the canonical stored state is always SI
- Number formatting only in `src/core/numberFormat.ts`

**Syntax**
- Runes only; ESLint forbids `export let` / `$:` / `on:` / `<slot>` / `<svelte:component>`
- No `enum` / `namespace` / constructor parameter properties (`erasableSyntaxOnly`)
- Closed sets are `as const` object collections + derived union types; behaviour is written as plain functions, not `switch`ed on everywhere, and no enum classes
- Quantity names come only from `Quantity.label`; hard-coded names such as "Air temperature" do not appear in the app
- Run generated `.svelte` files through `svelte-autofixer` (the Svelte MCP is installed)

**Things not to write** (rewritten 2026-09-13, ADR-0002; corrected 2026-09-28, review after Phase 4b, `P032`)
Any transcribed applicability or classification number (they are read from `_INFO`), a root finder or zone solver written
outside `src/temporary-library/` (written to the library's conventions, ADR-0002 decision 24: the PMV zone solver and its
root finders came from the fork, the solver with its tests, and Adaptive's band solver was written there, calling `adaptive_ashrae`),
a `Measure` / `Outcome` / `io` layer over the model's own result object, a hand-written name or route segment per standard (generated from `Standard`'s key), `defineModel`,
`InputCalculator`, `sequentialSimulation`, `evaluateMany`, `migrate()`, `fflate` (withdrawn 2026-10-29 by ADR-0002 decision 88: the codec deflates by it, `fd078ae`); on the library side, `Unit` / `InputSpec` /
`OptionSpec` / `ModelDefinition` / the `models` registry / a quantities table with labels (they belong to the app); on the app
side, enum classes.

## Verification

Run at the end of every Phase:

```bash
npm run check && npm run lint && npm run build && npm test && npm run test:browser
```

Behaviour comparison (from Phase 3 on):

```bash
cd ../comfort-tool-old && npm i && npm run dev   # the old tool runs on another port
```

Compare item by item under the same inputs: result-table values, psychrometric chart comfort-zone vertices (per model,
against the deployed tool's fixture: ≤ 0.02 °C for PMV (ISO 7730), ≤ 0.03 °C for PMV (ASHRAE 55), ADR-0002 decision 61
rule 6, on the fixture's conditions only; corrected 2026-10-17 from the older 0.01 and 0.02 °C), Adaptive band boundaries, SI/IP round trip. The ASHRAE 55
bound is needed against the deployed tool's published vertices (`chart-online.json`), whose cooling effect is unrounded;
the library rounds it to two decimals, as pythermalcomfort does, and so does the old tool's vendored copy. Over the
fixture's four ASHRAE 55 zones the worst vertex is 0.0143 °C off, and the worst is 0.0093 °C with only that rounding
removed (measured 2026-09-28; Proposal 35, `P031`).

Phase 4's architecture acceptance is judged by `git diff --stat`, and so are the UTCI acceptance's two runs, at
Phase 5's close and in Phase 6, and Phase 5d's PHS entry (2026-10-07).
If either fails, stop and fix the architecture; do not work around it.

## Version bump and deploy (added 2026-10-27)

Pushes to `dev` (named `rewrite/v1` until 2026-11-12) are not checked; the version is raised for a deploy only. The development deploy runs from the
fork `yehui-h/comfort-tool`, whose `main` is this branch plus `firebase.json`, `.firebaserc` and
`.github/workflows/firebase-hosting-merge.yml`: every push to the fork's `main` builds and deploys to
https://comfort-tool-demo.web.app/ (Firebase project `yehui-comfort-tool`, site `comfort-tool-demo`). To deploy:

1. Run `npm version patch|minor|major`, the author choosing the level, commit `package.json` and `package-lock.json`
   as a Conventional Commit, and push to `dev`. `.npmrc` sets `git-tag-version=false`, so `npm version` neither
   commits nor tags.
2. On GitHub, sync the fork's `dev` with this repository's.
3. Merge the fork's `dev` into the fork's `main`.

The footer shows `package.json`'s version (ADR-0002 decision 64, rule 4), so a deploy without a bump would show an
old version. Before the build, the fork's workflow runs `node scripts/versionBump.ts "$BEFORE"`, `$BEFORE` being the
fork `main`'s head before the push, the last deployed state; a version that is not a MAJOR.MINOR.PATCH above it stops
the run, its message names `npm version patch|minor|major`, and nothing deploys. A run that fails after the check is
re-run from the fork's Actions page, which compares against the same head.

**At the formal release** (Phase 6 item 6): pull requests into `main` get the check as a required status check,
`node scripts/versionBump.ts <base ref>`, and the owner sets the branch protection. An automated deploy, if wanted, is
built then for the formal deploy.
