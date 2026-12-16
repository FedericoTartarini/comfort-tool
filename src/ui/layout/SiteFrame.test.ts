import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import type { InAppLink } from "./NavGroup.svelte";
import SiteFrame from "./SiteFrame.svelte";

/**
 * The frame a screen without a sidebar stands in (ADR-0003 rule 1): mounted
 * alone, with no sidebar provider around it, as Documentation mounts it.
 */

const content = createRawSnippet(() => ({ render: () => "<main>The screen's own content</main>" }));

let mounted: ReturnType<typeof mount> | undefined;

function mountFrame(mark: InAppLink = { href: "/standard/a-standard/a-model", onclick: () => {} }) {
  mounted = mount(SiteFrame, { target: document.body, props: { mark, documentation: { href: "/documentation" }, children: content } });
  flushSync();
}

afterEach(() => {
  if (mounted) {
    void unmount(mounted);
    mounted = undefined;
  }
});

describe("a frame with no sidebar handed to it", () => {
  it("draws the header, the screen's content and the footer, in that order, and no sidebar toggle, navigation, Settings or card", () => {
    mountFrame();

    const header = document.querySelector("header");
    const main = document.querySelector("main");
    const footer = document.querySelector("footer");
    expect(header?.querySelector("h1")?.textContent).toBe("CBE Thermal Comfort Tool");
    expect(main?.textContent).toBe("The screen's own content");
    expect(header && main && header.compareDocumentPosition(main) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(main && footer && main.compareDocumentPosition(footer) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    expect(document.querySelectorAll("button")).toHaveLength(0);
    expect(document.querySelectorAll("nav, [data-slot^='sidebar'], [data-slot='card'], h2")).toHaveLength(0);
  });

  it("gives the header's marks the link the screen hands it: its address, and its click", () => {
    const clicks: MouseEvent[] = [];
    mountFrame({
      href: "/explore/another-model",
      onclick: (event) => {
        event.preventDefault();
        clicks.push(event);
      },
    });

    const link = document.querySelector<HTMLAnchorElement>("header a:has(img)");
    expect(link?.getAttribute("href")).toBe("/explore/another-model");
    expect([...(link?.querySelectorAll("img") ?? [])].map((image) => image.alt)).toEqual([
      "The University of Sydney",
      "University of California, Berkeley",
    ]);

    link?.click();
    expect(clicks).toHaveLength(1);
  });
});
