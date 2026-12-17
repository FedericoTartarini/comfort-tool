import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import type { InAppLink } from "./NavGroup.svelte";
import SiteFrame from "./SiteFrame.svelte";

/**
 * The frame every screen stands in (ADR-0003 rule 1): mounted alone, with no
 * sidebar provider around it.
 */

const content = createRawSnippet(() => ({ render: () => "<main>The screen's own content</main>" }));
const sidebarToggle = createRawSnippet(() => ({ render: () => "<button>The sidebar's toggle</button>" }));

let mounted: ReturnType<typeof mount> | undefined;

function mountFrame(mark: InAppLink = { href: "/standard/a-standard/a-model", onclick: () => {} }, documentation?: string) {
  mounted = mount(SiteFrame, {
    target: document.body,
    props: { mark, documentation, sidebarToggle, children: content },
  });
  flushSync();
}

afterEach(() => {
  if (mounted) {
    void unmount(mounted);
    mounted = undefined;
  }
});

describe("the frame", () => {
  it("draws the header, the screen's content and the footer, in that order, the toggle it is handed first in the header, and no navigation, Settings or card", () => {
    mountFrame(undefined, "/documentation");

    const header = document.querySelector("header");
    const main = document.querySelector("main");
    const footer = document.querySelector("footer");
    expect(header?.querySelector("h1")?.textContent).toBe("CBE Thermal Comfort Tool");
    expect(main?.textContent).toBe("The screen's own content");
    expect(header && main && header.compareDocumentPosition(main) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(main && footer && main.compareDocumentPosition(footer) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    expect(header?.firstElementChild?.firstElementChild?.textContent).toBe("The sidebar's toggle");
    expect(document.querySelectorAll("button")).toHaveLength(1);
    expect(document.querySelectorAll("nav, [data-slot^='sidebar'], [data-slot='card'], h2")).toHaveLength(0);
  });

  it("ends the header with Documentation's entry on a Page, and on Documentation, which hands no address, with the link back to the tool, its own name in the title and no heading", () => {
    const lastLink = () => document.querySelector("header a:last-of-type");
    mountFrame(undefined, "/documentation");
    expect(lastLink()?.textContent.trim()).toBe("Documentation");
    expect(lastLink()?.getAttribute("href")).toBe("/documentation");

    if (mounted) void unmount(mounted);
    let clicks = 0;
    mountFrame({ href: "/explore/another-model", onclick: () => (clicks += 1) });
    expect(lastLink()?.textContent.trim()).toBe("Go to the tool");
    expect(lastLink()?.getAttribute("href")).toBe("/explore/another-model");
    lastLink()?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    expect(clicks).toBe(1);
    expect(document.querySelector("h1")).toBeNull();
    expect(document.querySelector("header p")?.textContent).toBe("CBE Thermal Comfort Tool ·\u00a0Documentation");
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
