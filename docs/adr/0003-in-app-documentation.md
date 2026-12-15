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
2. **Five sections**: how the tool runs (what the app decides and what the library decides); choosing a model,
   entering inputs, reading the chart and the Result table; Compare and Explore; Input calculators, units, the Share
   link and Export image; the model reference. A section leads with a figure or a table, and its prose is three
   sentences at most.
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
- Not checked when this was written: whether mdsvex builds on Vite 8, whether the lint boundaries accept a `.md`
  file under `src/text/`, and what a screen reader calls an input whose label holds the link.
