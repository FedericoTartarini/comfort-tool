import type { TextSection } from "mdsvex";
import MiniSearch from "minisearch";
import { imageReference } from "$lib/core/image";
import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { modelReferenceOf } from "$lib/core/modelReference";
import { unitSystem } from "$lib/core/unitSystem";
import { calculatorsUnitsSharingAndExport, type Topic } from "./topics";

/*
 * Documentation's search (ADR-0003's note on topics, rule 6): the records it
 * reads, made of plain data, and MiniSearch over them.
 */

/** One place in Documentation the search can lead to. */
export interface SearchRecord {
  /** The topic's address, with the fragment that names the place. No two records have the same. */
  readonly address: string;
  /** The topic's name, as the sidebar writes it. */
  readonly topic: string;
  /** The heading or the model the address opens at. */
  readonly heading: string;
  /** The words under the heading. It holds no converted number, so no unit system changes it. */
  readonly text: string;
}

/**
 * Every record of `topics`, in their order: one per heading of a topic's
 * Markdown, whose text mdsvex's `?text` gives as `sectionsOf`, then one per
 * model on it. That text leaves out what a component draws, so a component
 * whose words a reader would look for, such as the table of an Image's printed
 * facts, has its record added here.
 */
export function searchRecordsOf(topics: readonly Topic[], sectionsOf: (topic: Topic) => readonly TextSection[]): readonly SearchRecord[] {
  return topics.flatMap((topic) => [
    ...sectionsOf(topic).map((section) => sectionRecord(topic, section)),
    ...(topic === calculatorsUnitsSharingAndExport ? [imageRecord(topic)] : []),
    ...("models" in topic ? topic.models.map((model) => modelRecord(topic, model)) : []),
  ]);
}

/** A heading's record. Text before a topic's first heading has no heading and no id: the topic's name and address stand for them. */
function sectionRecord({ path, label }: Topic, { id, heading, text }: TextSection): SearchRecord {
  return { address: id ? `${path}#${id}` : path, topic: label, heading: heading || label, text };
}

/** The record of the table of an Image's printed facts. */
function imageRecord({ path, label }: Topic): SearchRecord {
  const { id, label: heading, rows } = imageReference;
  return { address: `${path}#${id}`, topic: label, heading, text: rows.map(({ name, value }) => `${name}: ${value}`).join("\n") };
}

/** `model`'s record: the names its block of the model reference shows. */
function modelRecord(topic: Topic, model: ModelDeclaration): SearchRecord {
  const { id, label, inputs, options, outputs } = modelReferenceOf(model, unitSystem.si);
  return {
    address: `${topic.path}#${id}`,
    topic: topic.label,
    heading: label,
    text: [
      ...inputs.map(({ quantity }) => quantity.label),
      ...options.map((option) => option.label),
      ...outputs.flatMap(({ name, bands }) => [name, ...bands]),
    ].join("\n"),
  };
}

/**
 * The search over `records`: those that have a word of the query, the best
 * match first. A word matches one it starts, and, longer than three letters,
 * one a fifth of its letters away, so a misspelt word is found.
 */
export function searchOver(records: readonly SearchRecord[]): (query: string) => readonly SearchRecord[] {
  const byAddress = new Map(records.map((record) => [record.address, record]));
  const index = new MiniSearch<SearchRecord>({
    idField: "address",
    fields: ["heading", "topic", "text"],
    searchOptions: { prefix: true, fuzzy: (word) => word.length > 3 && 0.2, boost: { heading: 2 } },
  });
  index.addAll(records);
  return (query) => index.search(query).flatMap(({ id }) => byAddress.get(id) ?? []);
}
