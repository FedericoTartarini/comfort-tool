import type { TextSection } from "mdsvex";
import { describe, expect, it } from "vitest";
import { modelReferenceOf } from "$lib/core/modelReference";
import { unitSystem } from "$lib/core/unitSystem";
import { registeredModels } from "$lib/models";
import { searchOver, searchRecordsOf } from "./documentationSearch";
import { topicsOf } from "./topics";

// Registry-wide: a model's record is read off the registry here, so a new model edits no test in this file.

const noText = () => [];

describe("searchRecordsOf", () => {
  it("gives every registered model one record, under its topic's name and at its block, holding the names of all its inputs, options, outputs and bands", () => {
    const records = searchRecordsOf(topicsOf(), noText);

    expect(records).toHaveLength(registeredModels.length);
    for (const model of registeredModels) {
      const topic = topicsOf().find((topic) => "models" in topic && topic.models.includes(model));
      const own = records.filter(({ address }) => address === `${topic?.path}#${model.info.name}`);
      const { inputs, options, outputs } = modelReferenceOf(model, unitSystem.si);

      expect(own, model.info.name).toHaveLength(1);
      expect(own[0]).toMatchObject({ topic: topic?.label, heading: model.info.label });
      for (const name of [
        ...inputs.map(({ quantity }) => quantity.label),
        ...options.map(({ label }) => label),
        ...outputs.flatMap(({ name, bands }) => [name, ...bands]),
      ]) {
        expect(own[0].text, model.info.name).toContain(name);
      }
    }
  });

  it("gives one record per heading of a topic's Markdown, at the heading, and names the text before the first heading by its topic", () => {
    const [first, second] = topicsOf();
    const standard = topicsOf().filter((topic) => "models" in topic)[0];
    const sections: Record<string, readonly TextSection[]> = {
      [second.path]: [{ id: "a-title", heading: "A title", depth: 1, text: "" }, { id: "a-part", heading: "A part", depth: 2, text: "Some words." }],
      [standard.path]: [{ heading: "", depth: 0, text: "An introduction." }],
    };

    const records = searchRecordsOf([first, second, { ...standard, models: [] }], ({ path }) => sections[path] ?? []);

    expect(records).toEqual([
      { address: `${second.path}#a-title`, topic: second.label, heading: "A title", text: "" },
      { address: `${second.path}#a-part`, topic: second.label, heading: "A part", text: "Some words." },
      { address: standard.path, topic: standard.label, heading: standard.label, text: "An introduction." },
    ]);
  });
});

describe("searchOver", () => {
  const recordOf = (heading: string, text: string) => ({ address: `/documentation#${heading}`, topic: "A topic", heading, text });
  const humidity = recordOf("Humidity", "How moist the air is, beside its temperature.");
  const temperature = recordOf("Temperature", "The mean radiant temperature of a room.");
  const sharing = recordOf("Sharing", "A link that opens the page.");
  const find = searchOver([humidity, temperature, sharing]);

  it("finds a record by a word of its text, by the start of one and by a word of its heading, in any letter case", () => {
    expect(find("radiant")).toEqual([temperature]);
    expect(find("radi")).toEqual([temperature]);
    expect(find("SHARING")).toEqual([sharing]);
  });

  it("finds a misspelt word, and holds a short one, which is near too many others, to its letters", () => {
    expect(find("radient")).toEqual([temperature]);
    expect(find("aid")).toEqual([]);
  });

  it("finds a record by its topic's name, so a standard's number leads to its models", () => {
    const model = { ...recordOf("Predicted Heat Strain", "Sweat rate"), topic: "ISO 7933:2023" };

    expect(searchOver([humidity, model])("7933")).toEqual([model]);
  });

  it("puts a word in a heading before the same word in a text", () => {
    expect(find("temperature")).toEqual([temperature, humidity]);
  });

  it("finds nothing for a word no record has, and for no word", () => {
    expect(find("xylophone")).toEqual([]);
    expect(find("  ")).toEqual([]);
  });
});
