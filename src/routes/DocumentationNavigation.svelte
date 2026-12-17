<!--
  Documentation's sidebar (ADR-0003's note on topics): every topic `topicsOf`
  gives, in its order. How it works stands first, under Documentation's name,
  which tells this sidebar from a Page's wherever a topic is scrolled to, and
  while the sidebar is the sheet the link to the tool, which the header holds
  at a desktop, stands after it; then a group
  of the topics on using the tool, then one of the topics drawn from the
  registry, the standards' in a list that opens and closes. Each is a link to
  the topic's address, which the router follows; on a phone it first closes
  the sheet it is in.
-->
<script module lang="ts">
  // Kept by the module, as the sheet builds its content again each time it opens.
  let standardsOpen = $state(true);

  /** Opens the list, which the screen calls as it arrives at a standard's topic, so the topic one is on is in view. */
  export function openStandards() {
    standardsOpen = true;
  }
</script>

<script lang="ts">
  import { copy } from "$lib/text/copy";
  import NavGroup, { type InAppItem, type InAppLink } from "$lib/ui/layout/NavGroup.svelte";
  import * as Sidebar from "$lib/ui/primitives/sidebar";
  import { topicsOf, type ModelTopic, type Topic } from "./topics";

  interface Props {
    /** The topic the address names. */
    current: Topic;
    /** The link back to the tool, which the screen writes and follows. */
    tool: InAppLink;
  }

  let { current, tool }: Props = $props();

  const sidebar = Sidebar.useSidebar();

  const topics = topicsOf();
  const [howItWorks, ...usingTheTool] = topics.filter((topic) => !("models" in topic));
  const modelTopics = topics.filter((topic): topic is ModelTopic => "models" in topic);

  function itemTo({ label, path }: Topic): InAppItem {
    return {
      label,
      href: path,
      current: path === current.path ? "page" : undefined,
      onclick: () => sidebar.setOpenMobile(false),
    };
  }
</script>

<nav aria-label={copy.topics}>
  <NavGroup
    label={copy.documentation}
    items={[itemTo(howItWorks), ...(sidebar.isMobile ? [{ label: copy.toTheTool, current: undefined, ...tool }] : [])]}
  />
  <NavGroup label={copy.usingTheTool} items={usingTheTool.map(itemTo)} />
  <NavGroup
    label={copy.models}
    items={[
      {
        label: copy.standards,
        items: modelTopics.filter(({ standard }) => standard).map(itemTo),
        open: standardsOpen,
        onOpenChange: (open) => (standardsOpen = open),
      },
      ...modelTopics.filter(({ standard }) => !standard).map(itemTo),
    ]}
  />
</nav>
