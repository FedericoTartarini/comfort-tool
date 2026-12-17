<!--
  Documentation (ADR-0003 rules 1 and 6, and its note on topics): a screen and
  no Page, which draws the topic the address names beside the sidebar that
  lists them all. It stays mounted from topic to topic. A written topic is its
  Markdown file, compiled when the app is built; a topic under Models is
  titled and drawn from the registry, and opens with its introduction and its
  standard's official link where it has them. Reading changes nothing in the
  session: the header's marks and its link to the tool lead to the page
  and model the session is on, which is no model switch, so the address is
  told and nothing is asked. A model's links to the pages it is on may be one,
  so the session is asked first, and its question stands over the topic.
-->
<script lang="ts">
  import type { TocData, TocHeading } from "@mdsvex/plugin-toc";
  import { onMount, tick, type Component } from "svelte";
  import { getOpenSession } from "$lib/state/openSession";
  import { copy } from "$lib/text/copy";
  import ModelReference from "$lib/ui/documentation/ModelReference.svelte";
  import ModelSwitchDialog from "$lib/ui/inputs/ModelSwitchDialog.svelte";
  import ExternalLink from "$lib/ui/layout/ExternalLink.svelte";
  import TopicFrame from "$lib/ui/layout/TopicFrame.svelte";
  import DocumentationNavigation, { openStandards } from "./DocumentationNavigation.svelte";
  import DocumentationSearch from "./DocumentationSearch.svelte";
  import { inAppLinkTo, inAppNavigation } from "./inAppNavigation";
  import { followAddress, navigateTo, topicFromRoute } from "./navigation";

  /** A compiled Markdown file: its text, and its headings as `@mdsvex/plugin-toc` lists them. */
  interface TopicText {
    default: Component;
    plugin_data?: { toc?: TocData };
  }

  /** A written topic's text, or the introduction a topic under Models may have, each file named for its topic's segment. */
  const texts: Partial<Record<string, TopicText>> = import.meta.glob<TopicText>("../text/documentation/*.md", { eager: true });

  const { session } = getOpenSession();
  const inApp = inAppNavigation(session);
  const tool = $derived(inAppLinkTo({ page: session.page, model: session.model }, navigateTo));
  const topic = $derived(topicFromRoute());
  const text = $derived(texts[`../text/documentation/${topic.segment}.md`]);
  // The plugin lists no heading a component draws, so a topic under Models lists them from the data that draws them.
  const headings = $derived<TocHeading[]>(
    "models" in topic
      ? [
          { depth: 1, id: topic.segment, text: topic.label },
          ...topic.models.map(({ info }) => ({ depth: 2, id: info.name, text: info.label })),
        ]
      : (text?.plugin_data?.toc?.headings ?? []),
  );

  /**
   * Go to the heading or the block the address's fragment names, if any. The
   * browser does it only in the document it parsed, the router draws a topic
   * after that, and it scrolls to the top after every navigation.
   */
  function goToFragment() {
    const named = document.getElementById(window.location.hash.slice(1));
    named?.scrollIntoView();
    // A browser without scroll anchoring (Safari before 27) lets an image that loads above the element push it away.
    if (!CSS.supports("overflow-anchor", "auto")) {
      for (const image of document.images) {
        image.addEventListener("load", () => named?.scrollIntoView(), { once: true });
      }
    }
  }

  /** The topic last arrived at: a fragment followed on it leaves the sidebar's list as the reader has it. */
  let arrivedAt: string | undefined;

  /** What each navigation does once its topic is drawn. */
  function arrive() {
    if (topic.path !== arrivedAt && "models" in topic && topic.standard) openStandards();
    arrivedAt = topic.path;
    goToFragment();
  }

  onMount(() => {
    arrive();
    // Heard once the router has scrolled, and before the topic it moved to is drawn.
    return followAddress(
      () => {},
      () => void tick().then(arrive),
    );
  });
</script>

<TopicFrame mark={tool} {headings}>
  {#snippet search()}
    <DocumentationSearch />
  {/snippet}
  {#snippet navigation()}
    <DocumentationNavigation current={topic} {tool} />
  {/snippet}

  {#if "models" in topic}
    <h1 id={topic.segment}>{topic.label}</h1>
  {/if}
  {#if text}
    <text.default />
  {/if}
  {#if "models" in topic}
    {#if topic.standard?.officialAddress}
      <p><ExternalLink href={topic.standard.officialAddress}>{copy.officialPageOf(topic.label)}</ExternalLink></p>
    {/if}
    <ModelReference models={topic.models} linkTo={(target) => inAppLinkTo(target, inApp.follow)} />
    <ModelSwitchDialog
      pending={session.pendingSwitch}
      unitSystem={session.unitSystem}
      onaccept={inApp.accept}
      ondecline={() => session.declineSwitch()}
    />
  {/if}
</TopicFrame>
