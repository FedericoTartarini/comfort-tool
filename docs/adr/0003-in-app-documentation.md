# ADR-0003 · Documentation is a screen of the app

- Status: accepted (2026-12-16, with the user in a grilling, ahead of the code)
- Supersedes: ADR-0002 decision 67 rule 7 and decision 89 rule 1, which put Documentation in `docs/user-guide.md` on
  GitHub

Documentation moves into the app. Its text is one Markdown file, its figures and tables are Svelte components, and
its model reference is generated from the registry. What another site already explains is linked, not written again:
a quantity on Wikipedia, a model in pythermalcomfort's documentation.

## Rules

1. **A screen, not a Page.** Documentation has the address `/documentation` and its sections are reached by fragment.
   It paints no chart, holds no Session and is in no Share link, so the page set of ADR-0002 decision 57 is
   unchanged. Opening it and going back leaves the session as it was. The Documentation entries in the header and in
   the mobile sheet become in-app links.
   *Superseded in part by the note on topics: each topic has its own address.*
2. **Five sections**: how the tool runs (what the app decides and what the library decides); choosing a model,
   entering inputs, reading the chart and the Result table; Compare and Explore; Input calculators, units, the Share
   link and Export image; the model reference. A section leads with a figure or a table, and its prose is three
   sentences at most.
   *Superseded by the note on topics.*
3. **Linked, not restated.** No sentence describing an input or an output is written in the app or added to the
   library's model info. A model's link is its entry in pythermalcomfort's documentation, built from the model's name.
   A link to jsthermalcomfort's documentation is added when its site has a stable address per model.
4. **The model reference reads the registry.** For each registered model: every input's name, default, bound, who
   sets the bound (the library, the app, or nobody) and a bar of its range; every output's name, unit and the
   categories of its classifier. Its units follow the unit system. A new model changes no file of Documentation.
5. **A quantity's Wikipedia address** is an optional field of the quantity in `core/quantities.ts`. In the Input panel
   the input's name is that link: in the ink colour, underlined on hover, opening a new tab. The model reference
   uses the same address. A quantity without a fitting article has none.
6. **The text is one Markdown file under `src/text/`**, compiled at build time by mdsvex; figures and generated
   tables are Svelte components placed in it. The paragraph in `docs/user-guide.md` moves into it and that file is
   deleted.
   *Superseded in part by the note on topics: one Markdown file per topic.*
7. **Figures.** A diagram is an SVG drawn by hand. A section on using the tool may carry one screenshot, cropped,
   produced by a Playwright script and not by hand.

## Considered options

- **GitBook, or the students' static HTML on `documentation-site`**: a second site to write and keep in step with
  the app.
- **A description field in model info**: pythermalcomfort has no object like model info and describes an input in
  its docstring by name and unit, which the app's quantity label and unit already say. The field would be
  JavaScript-only.
- **The whole screen as Svelte components**: no new dependency, but prose would live in markup. Kept as the fallback
  if mdsvex does not build on this project's Vite.
- **A Markdown parser in the browser**: ships the parser to every user, and a figure could only be an image file.
- **Mermaid for the diagrams**: a runtime dependency for two or three diagrams that rarely change.
- **An information icon beside each input's name**: declined as one more symbol on every row.

## Consequences

- mdsvex is a new build-time dependency, and Markdown's bare elements need one set of prose rules in `app.css`.
- A device without hover shows no sign that an input's name is a link. The same links are visible in the model
  reference.
- The rewrite plan's instruction to point the Documentation link back at `blob/main/docs/user-guide.md` at the
  formal release no longer applies.
- Checked while it was built, 2026-12-16, in place of the three questions this line left open. mdsvex 1.2.0 builds on
  this project's Vite 8.2.2, as a Vite plugin before the Svelte one (`vite.config.js`, `a34b0fa3`). No lint boundary
  reads a `.md` file: every block of `eslint.config.js` names `.js`, `.ts` or `.svelte` files, and svelte-check does not
  read one either, so the Markdown file holds text and component tags and no logic. A number box is named by its own
  `aria-label`, the label text alone, so the link's words about the new tab are not in its name; this was read in
  Chromium's accessibility tree (`tests/browser/inputNameLink.behaviour.ts`), and no screen reader was run.

## Notes

**Noted 2026-12-16 (close-out; `.scratch/in-app-documentation/` ticket 08).** The rules hold of the code as built, except
where a note below says more or other. The header and the footer were first made a frame without cards (`cad9e136`).

- **Rule 1** (`c7aa0f27`, `befccb12`, `528a4e4a`). "Holds no Session": Documentation changes nothing in the Session and
  reads two things from it, the unit system and the page and model its links lead back to. A document load of
  `/documentation` opens the session the tab kept, or the defaults, and "leaves the session as it was" is then of the
  session and not of the page: the tab keeps no page, so the links lead to the model's first page, Standard, or Explore
  for a model with no standard, and a kept value past its bound is cut as at any load. The header's marks lead to the
  session's page here, where on a Page they lead to the default model's. A fragment names a section or a model's block;
  in a browser without scroll anchoring it is scrolled to again as the screenshots above it load (`0e82c2aa`).
- **Rule 2** (`8d5c5a5a`, `7bbe9e23`, `6e361418`). Section one leads with the figure, sections two to four with a table.
  The model reference leads with the key to its bars and has no prose. The three sentences are counted outside the
  tables, whose cells hold sentences too.
- **Rule 4** (`206b1bf8`, `6e361418`). A block also lists the model's options with their defaults. Its inputs are the rows
  the Input panel first shows, so another entry mode's quantity has no row. "Who sets the bound" is the library wherever
  its model info publishes one for what the entry is held to. An input with neither a bound nor an axis range has no bar.
  Four outputs of PHS have no row in `core/quantities.ts` (`t_cr_eq`, `t_sk_t_cr_wg`, `sweat_rate_watt`,
  `evap_load_wm2_min`), so each is listed by its library key, its unit the model info's in SI and in IP alike. "A new
  model changes no file of Documentation" holds since `a9f8c803`, before which a table cell named Humidex.
  On screen the categories of a classifier are its "Bands", GLOSSARY.md's word, as they are in the code
  (`ReferenceOutput.bands`).
- **Rule 5** (`6a95fc5b`, `1e907c64`). Seven quantities have an address, three of them a section of the article "Thermal
  comfort". In the Input panel the link is the whole label, its unit included, and is also underlined while focused from
  the keyboard.
- **Rule 6** (`c7aa0f27`, `528a4e4a`, `7bbe9e23`). The Markdown file holds the sections' headings, tables and prose. The
  figure's words are in `ui/documentation/ValuePathFigure.svelte` and the model reference's headings in `text/copy.ts`.
  The guide's paragraph became section four's second table.
- **Rule 7** (`34c1723d`, `7bbe9e23`). Sections two, three and four carry one screenshot each, which `npm run screenshots`
  takes and writes to `src/text/screenshots/`. Each text alternative is in the Markdown file and is edited by hand when
  its screenshot changes. The script wrote the same files on every run on one machine; no other machine was tried.

**Noted 2026-12-16 (topics; ahead of the code).** Documentation is split into topics, with a sidebar, a table of
contents and a search. Yehui decided it on 2026-12-16, starting from the notes of a meeting with Federico. The note
supersedes rule 2, and rules 1 and 6 where they speak of one address and one file. It also brings in the search and the
table of contents that the first spec left out.

```
How it works
Using the tool
  Standard page (with Compare)
  Explore page
  Calculators, units, sharing and export
Models
  Standards: ASHRAE 55, ISO 7730, EN 16798-1, ISO 7933
  Other models: the models with no standard
```

1. **Features first, then models.** Each entry above is a topic with its own address under `/documentation`, which
   itself opens How it works. A fragment still names a place within a topic. How it works ends with what the app
   decides and what the library decides.
2. **A model is documented once**, on the topic of its standard or under Other models. Its block is rule 4's, with links
   to the pages the model is on. A topic about a feature does not describe models.
3. **The topics under Models come from the registry**: one per standard a registered model belongs to, and Other models.
   A standard's topic introduces the standard in a short text written by hand and links to the official standard, then
   lists its models. The text and the link are optional, so a model under a new standard still changes no file of
   Documentation. No introduction to a model is written: rule 3 stands.
4. **Written for a high school student.** Rule 2's limit of three sentences goes, and the model reference stands only in
   the topics under Models.
5. **Assembled from installed parts and two packages.** The sidebar and the search dialog are the `sidebar` and
   `command` primitives. The table of contents is `@mdsvex/plugin-toc`'s, from a topic's H1 and H2 headings; a heading a
   component draws is not in it and is added from the data that draws it. MiniSearch does the searching. The app's own
   code is the list of topics, their layout and the search records.
6. **The search covers Documentation only**, the model reference included. Its records are the Markdown's text, which
   mdsvex gives per heading (`?text`), and one record per model from `core/modelReference.ts`.
7. **The text follows the code in four ways.**
   - A fact the code holds is read from it. The Export image sizes and resolution, written by hand today, join the model
     reference in this.
   - A name the interface shows is bold in the Markdown, and one test checks that each bold name is in `text/copy.ts` or
     the registry. It is written as text, not as `{copy.share}`, because `?text` leaves out an expression and a
     component's text, so the search would miss it.
   - AGENTS.md's "Done when" gains: a change to behaviour a person sees updates its topic in the same pull request.
   - The review prompt in `.github/workflows/claude-review.yml` gains: flag a behaviour change that leaves its topic as
     it was. The file must be identical on `main` and `dev`.

It departs from the meeting's notes in two points: the notes asked for an existing Svelte documentation library, and put
Explore before Standards and How the tool works last. Considered:

- **A Svelte documentation library**: Sveltepress, `@svecodocs/kit` and `fumadocs-svelte` need SvelteKit.
  `@phoenix-assets/doc-shell` does not, but draws a JSON format of its own and not mdsvex's output.
- **Moving the app to SvelteKit**: a copy of the app was moved and builds, but the move changes the whole app for one
  screen.
- **Astro Starlight in this repository**: it drew the model reference and the figure unchanged, and brings a sidebar, a
  table of contents and a search. It is a second framework and a second look to keep, and does not have the session's
  unit system. It is the fallback if Documentation must be found by search engines, which is not asked for now.
- **Docusaurus on a subdomain**: the figures rewritten in React, a second deploy, and no search of its own.
- **remark and rehype plugins for the table of contents**: mdsvex 1.x has a parser of its own and runs none.
- **An agent that updates Documentation after a merge**: a second pull request to review, with Documentation wrong until
  it lands.

Not yet built or tried: the sidebar, the dialog and the table of contents on screen, and the test of bold names. Left to
the spec: what a link from a model's block does with a value that model does not accept.

**Noted 2026-12-17 (close-out of topics; `.scratch/documentation-topics/` ticket 11).** The note on topics above holds of
the code as built, except where a point below says more or other. The packages it names work as it says.

- **Topics and addresses** (`347c52e9`, `a658d631`). `topicsOf` in `routes/topics.ts` is the one list, which the sidebar,
  the routes and the search read; its topics under Models come from the grouping by standard that the model select uses. A
  standard's topic is at `/documentation/standards/<route segment>`, every other one but How it works directly below
  `/documentation`. An address below it that names no topic is replaced by `/documentation`. The screen stays mounted from
  topic to topic and goes to the fragment itself after every navigation.
- **The sidebar** (`de56a96e`, `a5226aef`). The provider, the toggle and the column's state are shared with a Page's frame, so
  a collapsed sidebar stays collapsed from the tool to Documentation. The Standards list starts open and is kept as the
  reader left it until a reload. It is not opened again when one of its topics is reached by a link.
- **The table of contents** (`6db69c6f`, `379af92f`). At the right on a desktop, in view as the topic scrolls; on a phone a
  closed line above the topic, which stays open after an entry is followed. The component is imported from
  `@mdsvex/plugin-toc/directives`: imported as `Toc.svelte`, it makes the dependency scan of Vite 8.2.2 fail.
- **The search** (`749f1a7c`, `9d316369`). A button in Documentation's header alone. A word matches one it starts and, when it
  is longer than three letters, one a fifth of its letters away. The generated `command` list has no viewport part, and
  without it the search box does not name its chosen result to a screen reader, so the dialog takes that part from `bits-ui`.
- **A model's links** (`39b219fa`). A link to another model asks through the model-switch dialog where a value is past that
  model's limit; no leaves the topic and the values, and so does leaving the topic by back. Rule 1's "leaves the session as
  it was" is then of reading: following a model's link to another model switches the session to it.
- **A standard's topic** (`8e301f75`, `2f140941`). The official address is an optional field of the standard in
  `core/standard.ts`. The introduction is the Markdown file named for the standard's route segment, and says only what the
  publisher's page supports. Other models has one sentence of its own, found the same way.
- **Read from the code** (`e55d05e1`, `150956d2`). The Image's printed facts did not join the model reference: they are a
  table on Calculators, units, sharing and export, `ui/documentation/ImageTable.svelte`, with a record in the search. The
  chart adapter draws with the numbers the table shows, from `core/image.ts`.
- **Bold names** (`e4354bca`, `d755168f`). mdsvex 1.2.0's bold is one asterisk. The test, `text/documentation.test.ts`, accepts
  a name that `copy`, a `core` table, a topic or a registered model holds whole; one the interface builds from parts is
  written plain. AGENTS.md's "Done when" has its sentence. The review prompt does not have its own yet: that change is made
  on `main` and `dev` together after this one is merged, on Yehui's word.
- **Rule 7**. A heading of a topic may carry one screenshot, as a section might; six are taken.

Not tried: a screen reader, and any browser but Chromium.

**Noted 2026-12-17 (the sidebar stays in view).** Yehui read Documentation on screen and found that the table of contents
stayed in view while the sidebar scrolled away, so a reader in the middle of a long topic had to go back to its top to
choose another. On a desktop Documentation's sidebar now stays in view too. A Page's sidebar still scrolls with the page.

**Noted 2026-12-17 (Documentation says where one is).** Yehui found that Documentation's sidebar could be taken for the
tool's: the two list the same standards, look alike and stand under one header, and an item opens a topic in one and a page
of the tool in the other. The sidebar is kept, and the screen names itself:

- The header's title ends with "Documentation". It is no heading there, so a topic's title is the screen's one `h1`.
- The sidebar's first group is "Documentation" and holds How it works, so the name stays in view with the sidebar.
- "Go to the tool" moves from above each topic to the header, in the place of the Documentation entry, which led to the
  screen it stood on and is no longer drawn there. On a phone it is in the sheet.

It supersedes the topics spec where that has the link at the top of every topic, the entry current on Documentation and How
it works under no label. Considered: a second look for Documentation, such as a white header, which is one more set of styles
to keep; and a landing page in place of the sidebar, from which every change of topic goes back first.

**Noted 2026-12-17 (three open questions of the topics, decided by Yehui).**

- The Standards list opens as a standard's topic is reached, by a link, a search result or back, so the sidebar shows the
  topic one is on. Closed on that topic, it stays closed until another is reached. This replaces "It is not opened again" in
  the close-out note above.
- Every output of PHS has a row in `core/quantities.ts`, so the four that rule 4's note lists by library key now have a name,
  in the words of the library's docstring. The accumulated evaporative load is a kind of its own, in W·min/m² in both unit
  systems.
- The operative temperature, the humidity ratio and the dew-point temperature have a Wikipedia address (rule 5), so the topic
  on the Standard page names and links them. The humidity ratio's is the terminology of the article "Psychrometrics", as
  Wikipedia has no article of that name.

**Noted 2026-12-18 (figures and tables first).** Yehui asked for Documentation to explain with figures and tables first, with
short text beside them, for high school and university students, and for Gemini to write it. The text is about a quarter
shorter. Four figures join the one there was: the factors of comfort and the two pages on How it works, the marker and the
comfort zone on Standard page, and the bands on Explore page. The bands and their colours are read from `core/`. What a
figure says in words is not in the search, so a list a reader would look for, such as what a Share link holds, is a table
in the Markdown. Each standard's introduction is one sentence and a table, with the statements it had.
