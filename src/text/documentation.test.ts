import type { DocumentText } from "mdsvex";
import { compile } from "mdsvex/compile";
import { describe, expect, it } from "vitest";
import { chartType } from "$lib/core/chartType";
import { imageFormat, imageSize } from "$lib/core/image";
import { choiceLabelOf, choiceValuesOf, optionsOf } from "$lib/core/modelDeclaration";
import { pagesOf } from "$lib/core/page";
import { presetsFor } from "$lib/core/presets";
import { quantities } from "$lib/core/quantities";
import { slotLabels } from "$lib/core/slotAppearance";
import { unitSystem } from "$lib/core/unitSystem";
import { registeredModels } from "$lib/models";
import { topicsOf } from "$lib/routes/topics";
import { copy } from "./copy";

// Every Markdown file of Documentation, found by its place, so a new one edits no test here.
const sources = import.meta.glob<string>("./documentation/**/*.md", { eager: true, query: "?raw", import: "default" });
const searchedTexts = import.meta.glob<DocumentText>("./documentation/**/*.md", { eager: true, query: "?text", import: "default" });

/** Every `label`, and every list of `labels` a classifier gives its bands, at any depth of `held`. */
function labelsIn(held: unknown): string[] {
  if (typeof held !== "object" || held === null) {
    return [];
  }
  return Object.entries(held).flatMap(([key, value]) => (key === "label" || key === "labels" ? value : labelsIn(value)));
}

/** Every name a table holds whole. One the interface builds from parts, as `copy`'s functions do, is not here and is written plain. */
const shownNames = new Set<string>([
  ...Object.values(copy).flatMap((entry) => (typeof entry === "string" ? entry : Object.values(entry))),
  ...slotLabels,
  ...labelsIn([quantities, Object.values(quantities).map(presetsFor), chartType, unitSystem, imageSize, imageFormat]),
  ...labelsIn([topicsOf(), registeredModels.map(pagesOf)]),
  ...registeredModels.flatMap((model) =>
    optionsOf(model).flatMap((option) => (option.kind === "choice" ? choiceValuesOf(model, option).map((value) => choiceLabelOf(option, value)) : [])),
  ),
]);

/** `source` as mdsvex compiles it, so a name is bold here where it is bold on screen. */
const compiled = (source: string) => new DOMParser().parseFromString(compile(source).code, "text/html");
const boldNamesIn = (source: string) => [...compiled(source).querySelectorAll("strong")].map((bold) => bold.textContent);

/** What is wrong with the bold names of `source`, each line naming `file` and the name. */
function wrongNamesIn(file: string, source: string): string[] {
  const twiceBold = [...compiled(source).querySelectorAll("strong > strong")].map(
    (bold) => `${file}: "${bold.textContent}" is written with two asterisks, and bold is one`,
  );
  const unknown = boldNamesIn(source)
    .filter((name) => !shownNames.has(name))
    .map((name) => `${file}: "${name}" is bold, and no table of the interface's names holds it`);
  return [...twiceBold, ...unknown];
}

describe("a Markdown file of Documentation", () => {
  it("is named for a topic's segment, as one that is not is never drawn", () => {
    const segments = topicsOf().map(({ segment }) => segment);

    for (const file of Object.keys(sources)) {
      expect(segments).toContain(file.replace(/^\.\/documentation\/|\.md$/g, ""));
    }
  });
});

describe("a bold name in Documentation's Markdown", () => {
  it("is one the interface shows, written with one asterisk, in every file", () => {
    expect(Object.keys(sources)).not.toEqual([]);
    expect(Object.entries(sources).flatMap(([file, source]) => wrongNamesIn(file, source))).toEqual([]);
  });

  it("is refused where it is invented or has two asterisks, by its file and itself, and taken from copy, a core table and the registry", () => {
    const source =
      `Press *Teleport*, then **${copy.share}**.\n\n` +
      `| *${copy.exportImage}* | *${imageSize.singleColumn.label}* |\n| --- | --- |\n| *${registeredModels[0].info.label}* | \`*code*\` |\n`;

    expect(wrongNamesIn("a.md", source)).toEqual([
      `a.md: "${copy.share}" is written with two asterisks, and bold is one`,
      `a.md: "Teleport" is bold, and no table of the interface's names holds it`,
    ]);
  });

  it("is in the text the search reads", () => {
    for (const [file, source] of Object.entries(sources)) {
      for (const name of boldNamesIn(source)) {
        expect(searchedTexts[file].text, file).toContain(name);
      }
    }
  });
});
