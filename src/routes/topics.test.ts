import { Standard } from "jsthermalcomfort";
import { describe, expect, it } from "vitest";
import { standardOf } from "$lib/core/modelDeclaration";
import { standardEntryFor } from "$lib/core/standard";
import { registeredModels } from "$lib/models";
import { pmvPpdIso } from "$lib/models/pmvPpdIso";
import { topicAt, topicsOf, type ModelTopic, type Topic } from "./topics";

// Registry-wide: which topics stand under Models is read off the registry here, so a new model edits no test in this file.

/** A test model under a standard no registered model has, and with nothing written about that standard. */
const modelOfNewStandard = {
  ...pmvPpdIso,
  info: { ...pmvPpdIso.info, name: "fixture_iso_2005", standards: [Standard.iso_7730_2005] },
};

const modelTopicsIn = (topics: readonly Topic[]) => topics.filter((topic): topic is ModelTopic => "models" in topic);
const everyStandardOf = (models: typeof registeredModels) => [...new Set(models.map(standardOf))].filter((id) => id !== undefined);

describe("topicsOf", () => {
  it("lists the written topics first, each at its own address, How it works at Documentation's", () => {
    const written = topicsOf().filter((topic) => !("models" in topic));

    expect(topicsOf().slice(0, written.length)).toEqual(written);
    expect(written.map(({ label, path }) => [label, path])).toEqual([
      ["How it works", "/documentation"],
      ["Standard page", "/documentation/standard-page"],
      ["Explore page", "/documentation/explore-page"],
      ["Calculators, units, sharing and export", "/documentation/calculators-units-sharing-and-export"],
    ]);
  });

  it("puts every registered model on exactly one topic", () => {
    for (const model of registeredModels) {
      expect(
        modelTopicsIn(topicsOf()).filter((topic) => topic.models.includes(model)),
        model.info.name,
      ).toHaveLength(1);
    }
  });

  it("gives every standard with a registered model one topic, in the registry's order, under the standard's label and route segment, and holding its models alone", () => {
    const ofStandards = modelTopicsIn(topicsOf()).filter((topic) => topic.standard);

    expect(ofStandards.map((topic) => topic.standard?.id)).toEqual(everyStandardOf(registeredModels));
    for (const { standard, label, path, models } of ofStandards) {
      expect(label).toBe(standard?.label);
      expect(path).toBe(`/documentation/standards/${standard?.routeSegment}`);
      expect(models).toEqual(registeredModels.filter((model) => standardOf(model) === standard?.id));
    }
  });

  it("ends with Other models, which holds the models with no standard, and has none where every model has one", () => {
    const last = topicsOf().slice(-1)[0];

    expect(last).toMatchObject({ label: "Other models", path: "/documentation/other-models", standard: undefined });
    expect(last && "models" in last && last.models).toEqual(registeredModels.filter((model) => standardOf(model) === undefined));
    expect(modelTopicsIn(topicsOf([pmvPpdIso])).map(({ label }) => label)).toEqual([standardEntryFor(Standard.iso_7730_2025).label]);
  });

  it("gives a model under a standard of its own that standard's topic", () => {
    const topic = modelTopicsIn(topicsOf([...registeredModels, modelOfNewStandard])).filter(({ models }) => models.includes(modelOfNewStandard));

    expect(topic).toEqual([
      {
        segment: "iso-7730-2005",
        label: "ISO 7730:2005",
        path: "/documentation/standards/iso-7730-2005",
        standard: standardEntryFor(Standard.iso_7730_2005),
        models: [modelOfNewStandard],
      },
    ]);
  });

  it("names each topic by a segment and a path no other has", () => {
    const topics = topicsOf();

    expect(new Set(topics.map(({ segment }) => segment)).size).toBe(topics.length);
    expect(new Set(topics.map(({ path }) => path)).size).toBe(topics.length);
  });
});

describe("topicAt", () => {
  it("finds every topic by its address, with and without a trailing slash and in any letter case", () => {
    for (const topic of topicsOf()) {
      for (const pathname of [topic.path, `${topic.path}/`, topic.path.toUpperCase()]) {
        expect(topicAt(pathname)?.label, pathname).toBe(topic.label);
      }
    }
  });

  it("finds none at an address that names no topic", () => {
    for (const pathname of [
      "/documentation/no-such-topic",
      "/documentation/how-it-works",
      "/documentation/standards",
      "/documentation/standards/iso-7730-2005",
      "/documentation/standard-page/more",
      "/documentation//",
      "/documentation/%",
      "/explore/utci",
    ]) {
      expect(topicAt(pathname), pathname).toBeUndefined();
    }
  });
});
