<!--
  Documentation (ADR-0003 rules 1 and 6): a screen and no Page, the frame's
  header and footer around one reading column, which holds Documentation's text,
  one Markdown file compiled when the app is built. It reads the session and
  changes nothing in it: the header's marks and the column's link lead to the
  page and model the session is on, which is no model switch, so the address
  is told and nothing is asked. An address with a fragment opens at the
  section or the block it names.
-->
<script lang="ts">
  import { onMount } from "svelte";
  import { getOpenSession } from "$lib/state/openSession";
  import { copy } from "$lib/text/copy";
  import DocumentationText from "$lib/text/documentation.md";
  import SiteFrame from "$lib/ui/layout/SiteFrame.svelte";
  import { inAppLinkTo } from "./inAppNavigation";
  import { documentationPath, navigateTo } from "./navigation";

  const { session } = getOpenSession();
  const tool = $derived(inAppLinkTo({ page: session.page, model: session.model }, navigateTo));

  // The browser scrolls to the element a fragment names only in the document it parsed, and the router draws this
  // screen after that.
  onMount(() => {
    const named = document.getElementById(window.location.hash.slice(1));
    named?.scrollIntoView();
    // A browser without scroll anchoring (Safari before 27) lets an image that loads above the element push it away.
    if (!CSS.supports("overflow-anchor", "auto")) {
      for (const image of document.images) {
        image.addEventListener("load", () => named?.scrollIntoView(), { once: true });
      }
    }
  });
</script>

<SiteFrame mark={tool} documentation={{ href: documentationPath, current: "page" }}>
  <main class="prose">
    <p><a href={tool.href} onclick={tool.onclick}>{copy.toTheTool}</a></p>
    <DocumentationText />
  </main>
</SiteFrame>
