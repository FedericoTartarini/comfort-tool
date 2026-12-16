import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import type { StandardEntry } from "$lib/core/standard";
import { registeredModels } from "$lib/models";
import { copy } from "$lib/text/copy";
import { modelGroupsOf } from "./routeModels";

/*
 * Documentation's topics (ADR-0003's note on topics): which there are, their
 * order and their addresses. Router-free, as `routeModels.ts` is, and free of
 * the topics' text, which loads with Documentation and not with a Page.
 */

/** Documentation's address, which is its first topic's: every other topic's is below it. */
export const DOCUMENTATION_PATH = "/documentation";

interface TopicAddress {
  /** Names the topic's Markdown file under `src/text/documentation/`, and ends its address, except How it works'. */
  readonly segment: string;
  /** As the sidebar writes it. */
  readonly label: string;
  readonly path: string;
}

/** A topic on the tool. Its title is its Markdown file's. */
export type WrittenTopic = TopicAddress;

/** A topic under Models, drawn from the registry: a standard's, or, with no `standard`, Other models. */
export interface ModelTopic extends TopicAddress {
  readonly standard: StandardEntry | undefined;
  readonly models: readonly ModelDeclaration[];
}

export type Topic = WrittenTopic | ModelTopic;

/** Where an address that names no topic is corrected to. */
export const howItWorks: WrittenTopic = { segment: "how-it-works", label: copy.topicLabels.howItWorks, path: DOCUMENTATION_PATH };

/** The topic whose Markdown file draws the table of an Image's printed facts. */
export const calculatorsUnitsSharingAndExport = topicBelow(
  "calculators-units-sharing-and-export",
  copy.topicLabels.calculatorsUnitsSharingAndExport,
);

const usingTheTool: readonly WrittenTopic[] = [
  topicBelow("standard-page", copy.topicLabels.standardPage),
  topicBelow("explore-page", copy.topicLabels.explorePage),
  calculatorsUnitsSharingAndExport,
];

function topicBelow(segment: string, label: string): WrittenTopic {
  return { segment, label, path: `${DOCUMENTATION_PATH}/${segment}` };
}

/**
 * Every topic, in the sidebar's order: How it works, the topics on using the
 * tool, then one per group the navigation and the model select read, the
 * standards in the registry's order and Other models last.
 */
export function topicsOf(models: readonly ModelDeclaration[] = registeredModels): readonly Topic[] {
  const modelTopics = modelGroupsOf(models).map(({ standard, models }): ModelTopic =>
    standard
      ? {
          segment: standard.routeSegment,
          label: standard.label,
          path: `${DOCUMENTATION_PATH}/standards/${standard.routeSegment}`,
          standard,
          models,
        }
      : { ...topicBelow("other-models", copy.topicLabels.otherModels), standard, models },
  );
  return [howItWorks, ...usingTheTool, ...modelTopics];
}

/** The topic `pathname` names, with or without a trailing slash and in any letter case, as the router matches a route. */
export function topicAt(pathname: string): Topic | undefined {
  const path = pathname.replace(/\/$/, "").toLowerCase();
  return topicsOf().find((topic) => topic.path === path);
}
