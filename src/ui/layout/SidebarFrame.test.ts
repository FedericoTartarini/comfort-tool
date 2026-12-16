import { createRawSnippet, flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import SidebarFrame from "./SidebarFrame.svelte";

/**
 * The frame a screen with a sidebar stands in (ADR-0002 decisions 73 and 87),
 * mounted alone at a desktop's width, as a Page mounts it and as a screen with
 * no Session controls does.
 */

const snippetOf = (html: string) => createRawSnippet(() => ({ render: () => html }));

const screen = {
  mark: { href: "/standard/a-standard/a-model", onclick: () => {} },
  documentation: { href: "/documentation" },
  navigation: snippetOf("<nav>The screen's navigation</nav>"),
  children: snippetOf("<main>The screen's own content</main>"),
};

let mounted: ReturnType<typeof mount> | undefined;

function mountFrame(sessionControls?: ReturnType<typeof snippetOf>) {
  mounted = mount(SidebarFrame, { target: document.body, props: { ...screen, sessionControls } });
  flushSync();
}

function unmountFrame() {
  if (mounted) {
    void unmount(mounted);
    mounted = undefined;
  }
}

function toggle(): HTMLButtonElement {
  const button = document.querySelector<HTMLButtonElement>("header button[aria-label='Sidebar']");
  if (!button) {
    throw new Error("The header has no toggle of the sidebar");
  }
  return button;
}

function clickToggle() {
  toggle().click();
  flushSync();
}

afterEach(unmountFrame);

describe("a frame with a sidebar", () => {
  it("draws the navigation, then the Settings group with the Session controls it is handed", () => {
    mountFrame(snippetOf("<p>The session's controls</p>"));

    const navigation = document.querySelector("nav");
    const controls = document.querySelector("[role='group']");
    expect(controls?.querySelector("h2")?.textContent).toBe("Settings");
    expect(controls?.textContent).toContain("The session's controls");
    expect(navigation && controls && navigation.compareDocumentPosition(controls) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(document.querySelectorAll("[data-slot='sidebar-separator']")).toHaveLength(1);
  });

  it("handed no Session controls, draws the navigation and the toggle, and no Settings group and no rule above one", () => {
    mountFrame();

    expect(document.querySelector("nav")?.textContent).toBe("The screen's navigation");
    expect(document.querySelector("main")?.textContent).toBe("The screen's own content");
    expect(toggle().getAttribute("aria-expanded")).toBe("true");
    expect(document.querySelectorAll("[role='group'], h2, [data-slot='sidebar-separator']")).toHaveLength(0);
  });

  it("collapsed on one screen, stays collapsed on the next, with or without Session controls, and writes no cookie", () => {
    mountFrame(snippetOf("<p>The session's controls</p>"));
    clickToggle();
    expect(toggle().getAttribute("aria-expanded")).toBe("false");
    expect(document.querySelector("nav")).toBeNull();

    unmountFrame();
    mountFrame();
    expect(toggle().getAttribute("aria-expanded")).toBe("false");
    expect(document.querySelector("nav")).toBeNull();

    clickToggle();
    expect(document.querySelector("nav")).not.toBeNull();
    expect(document.cookie).toBe("");
  });

  it("stops Cmd/Ctrl+B, so the sidebar stays and no cookie is written", () => {
    mountFrame();

    for (const modifier of [{ ctrlKey: true }, { metaKey: true }]) {
      document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "b", bubbles: true, cancelable: true, ...modifier }));
      flushSync();
    }

    expect(document.querySelector("nav")).not.toBeNull();
    expect(document.cookie).toBe("");
  });
});
