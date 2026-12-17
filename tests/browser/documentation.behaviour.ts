import { existsSync, readFileSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { howItWorks, topicsOf } from "../../src/routes/topics";

/**
 * Documentation, the app's screen at its own addresses (ADR-0003 and its note
 * on topics): its topics and the sidebar that lists them, where an address and
 * a fragment of it open, and where its links lead. No test asserts
 * Documentation's prose. The blocks stand apart, each about one part of the
 * screen, with what only it uses inside it.
 */

const DOCUMENTATION = "/documentation";
const STANDARD_PAGE_TOPIC = "/documentation/standard-page";
const EXPORT_TOPIC = "/documentation/calculators-units-sharing-and-export";
const ASHRAE_TOPIC = "/documentation/standards/ashrae-55-2023";
const ISO_TOPIC = "/documentation/standards/iso-7730-2025";
const OTHER_MODELS = "/documentation/other-models";
/** The default model's Standard page, where a tab that kept no session is: PMV (ASHRAE 55)'s. */
const DEFAULT_ADDRESS = "/standard/ashrae-55-2023/pmv-ppd-ashrae";

/** The last heading of a written topic, and the id made from its words. */
const LAST_HEADING = { path: EXPORT_TOPIC, id: "export-image", heading: "Export image" };

/** The last heading of the Standard page's topic, which stands below its screenshots. */
const HEADING_BELOW_SCREENSHOTS = { id: "compare-inputs", heading: "Compare inputs" };

/** PMV (ISO 7730)'s Standard page: a model that is not the default. */
const ISO_ADDRESS = "/standard/iso-7730-2025/pmv-ppd-iso";

/** The screen's `main`, which holds the topic. */
function column(page: Page) {
  return page.getByRole("main");
}

const topicTitle = (page: Page) => column(page).getByRole("heading", { level: 1 });
/** The sidebar's topics, in the column on a desktop and in the sheet on a phone. */
const sidebar = (page: Page) => page.getByRole("navigation", { name: "Topics", exact: true });
/** The sidebar's link to the topic at `address`. */
const topicLink = (page: Page, address: string) => sidebar(page).locator(`a[href="${address}"]`);
const standardsButton = (page: Page) => sidebar(page).getByRole("button", { name: "Standards", exact: true });
/** Documentation's entry in `region`, by its whole name: no words about a new tab end it. */
const entryIn = (region: Locator) => region.getByRole("link", { name: "Documentation", exact: true });
/** The link to the page the session is on: in the header, and on a phone in the sheet. */
const toolLink = (page: Page) => page.getByRole("link", { name: "Go to the tool", exact: true });
/** Follows it, at a desktop's width or a phone's. */
async function goToTool(page: Page) {
  if (await toolLink(page).isHidden()) await page.getByRole("button", { name: "Sidebar" }).click();
  await toolLink(page).click();
}
/** The header's marks' link, which holds the two universities' marks. */
const marksLink = (page: Page) => page.getByRole("banner").getByRole("link").filter({ has: page.getByRole("img") });
const dryBulbTemperature = (page: Page) => page.getByRole("spinbutton", { name: /^Dry-bulb air temperature/ });
/** The toasts standing. */
const toasts = (page: Page) => page.locator("li[data-sonner-toast]");

/** Opens `address` by a document load, and waits for its topic's title. */
async function load(page: Page, address: string) {
  await page.goto(address);
  await expect(topicTitle(page)).toBeVisible();
}

const pathOf = (page: Page) => new URL(page.url()).pathname;
const scrollTopOf = (page: Page) => page.evaluate(() => window.scrollY);

/** Marks the document, so a later look tells whether the same one still stands: a document load makes a new one. */
async function markDocument(page: Page) {
  await page.evaluate(() => Reflect.set(window, "markedDocument", true));
}

const isMarkedDocument = (page: Page) => page.evaluate(() => Reflect.get(window, "markedDocument") === true);

test.describe("the sidebar", () => {
  test("lists How it works, then the topics on using the tool, then the standards in their list and Other models, with no Session controls", async ({ page }) => {
    await load(page, DOCUMENTATION);

    await expect(sidebar(page).getByRole("link").first()).toHaveText("How it works");
    const groups = sidebar(page).getByRole("group");
    await expect(groups.getByRole("heading", { level: 2 })).toHaveText(["Documentation", "Using the tool", "Models"]);
    await expect(groups.nth(1).getByRole("link")).toHaveText(["Standard page", "Explore page", "Calculators, units, sharing and export"]);
    const modelTopics = groups.nth(2).getByRole("link");
    await expect(modelTopics.first()).toHaveText("ASHRAE 55:2023");
    await expect(modelTopics.last()).toHaveText("Other models");
    await expect(sidebar(page).getByRole("link")).toHaveText(topicsOf().map(({ label }) => label));

    await expect(page.getByRole("banner").getByText("CBE Thermal Comfort Tool · Documentation", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(["How it works"]);
    await expect(entryIn(page.getByRole("banner"))).toHaveCount(0);
    await expect(page.getByRole("contentinfo")).toBeVisible();
    await expect(page.getByRole("group", { name: "Settings" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Inputs", exact: true })).toHaveCount(0);
    await expect(page.getByRole("spinbutton")).toHaveCount(0);
  });

  // A window too short to show a whole topic, so each is scrolled before the next is chosen.
  test("each item opens its topic at its address and its top without a document load, and is the one marked current", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 500 });
    await load(page, OTHER_MODELS);
    await markDocument(page);

    for (const { label, path } of topicsOf()) {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      // By keyboard, as a click would first scroll the sidebar's item into view.
      await topicLink(page, path).evaluate((link: HTMLElement) => link.focus({ preventScroll: true }));
      await page.keyboard.press("Enter");

      await expect(page).toHaveURL(path);
      await expect(topicTitle(page)).toHaveText(label);
      await expect.poll(() => scrollTopOf(page)).toBe(0);
      await expect(sidebar(page).locator("[aria-current]")).toHaveText([label]);
      await expect(topicLink(page, path)).toHaveAttribute("aria-current", "page");
    }
    expect(await isMarkedDocument(page)).toBe(true);
  });

  test("at 1440 and 768 px stays in view as the topic scrolls, and scrolls inside itself in a window too short for it", async ({ page }) => {
    for (const { width, height } of [{ width: 1440, height: 900 }, { width: 768, height: 900 }, { width: 1440, height: 300 }]) {
      await page.setViewportSize({ width, height });
      await load(page, OTHER_MODELS);
      await column(page).getByRole("heading", { name: "UTCI", exact: true }).evaluate((heading) => heading.scrollIntoView());
      const scrolled = await scrollTopOf(page);
      expect(scrolled).toBeGreaterThan(0);

      await expect(topicLink(page, DOCUMENTATION)).toBeInViewport();
      await topicLink(page, OTHER_MODELS).scrollIntoViewIfNeeded();
      await expect(topicLink(page, OTHER_MODELS)).toBeInViewport({ ratio: 1 });
      expect(await scrollTopOf(page)).toBe(scrolled);
    }
  });

  test("a topic's name is whole in the column, on more than one line where it is long", async ({ page }) => {
    await load(page, DOCUMENTATION);

    for (const label of await sidebar(page).locator("a > span").all()) {
      expect(await label.evaluate((element) => element.scrollWidth <= element.clientWidth && element.scrollHeight <= element.clientHeight)).toBe(true);
    }
  });

  test("the Standards list starts open, closes and opens by mouse and by keyboard, says which it is, and stays closed on another topic", async ({ page }) => {
    await load(page, DOCUMENTATION);
    await expect(standardsButton(page)).toHaveAttribute("aria-expanded", "true");
    await expect(topicLink(page, ISO_TOPIC)).toBeVisible();

    await standardsButton(page).click();
    await expect(standardsButton(page)).toHaveAttribute("aria-expanded", "false");
    await expect(topicLink(page, ISO_TOPIC)).toBeHidden();

    await topicLink(page, OTHER_MODELS).click();
    await expect(topicTitle(page)).toHaveText("Other models");
    await expect(standardsButton(page)).toHaveAttribute("aria-expanded", "false");

    await standardsButton(page).focus();
    await page.keyboard.press("Enter");
    await expect(standardsButton(page)).toHaveAttribute("aria-expanded", "true");
    await expect(topicLink(page, ISO_TOPIC)).toBeVisible();
    await page.keyboard.press("Space");
    await expect(standardsButton(page)).toHaveAttribute("aria-expanded", "false");
    await expect(topicLink(page, ISO_TOPIC)).toBeHidden();
  });

  test("the Standards list, closed, opens as a standard's topic is reached by a link, a search result or back, and closed there stays so as a heading of it is followed", async ({ page }) => {
    const arrivals = [
      () => column(page).getByRole("link", { name: "ASHRAE 55:2023", exact: true }).first().click(),
      async () => {
        await page.getByRole("button", { name: "Search", exact: true }).click();
        await page.keyboard.type("PMV / PPD (ASHRAE 55)");
        await page.getByRole("option", { name: "PMV / PPD (ASHRAE 55)" }).first().click();
      },
      () => page.goBack(),
    ];
    for (const arrive of arrivals) {
      await load(page, ASHRAE_TOPIC);
      await topicLink(page, DOCUMENTATION).click();
      await expect(topicTitle(page)).toHaveText("How it works");
      await standardsButton(page).click();
      await expect(topicLink(page, ASHRAE_TOPIC)).toBeHidden();

      await arrive();

      await expect(topicTitle(page)).toHaveText("ASHRAE 55:2023");
      await expect(standardsButton(page)).toHaveAttribute("aria-expanded", "true");
      await expect(topicLink(page, ASHRAE_TOPIC)).toBeVisible();
    }

    await standardsButton(page).click();
    await page.getByRole("navigation", { name: "On this topic" }).getByRole("link", { name: "PMV / PPD (ASHRAE 55)", exact: true }).click();
    await expect(page).toHaveURL(`${ASHRAE_TOPIC}#pmv_ppd_ashrae`);
    await expect(standardsButton(page)).toHaveAttribute("aria-expanded", "false");
  });

  test("back and forward move between the topics read", async ({ page }) => {
    await load(page, DOCUMENTATION);
    await topicLink(page, STANDARD_PAGE_TOPIC).click();
    await expect(topicTitle(page)).toHaveText("Standard page");
    await topicLink(page, ISO_TOPIC).click();
    await expect(topicTitle(page)).toHaveText("ISO 7730:2025");

    await page.goBack();
    await expect(page).toHaveURL(STANDARD_PAGE_TOPIC);
    await expect(topicTitle(page)).toHaveText("Standard page");
    await page.goBack();
    await expect(page).toHaveURL(DOCUMENTATION);
    await expect(topicTitle(page)).toHaveText("How it works");
    await page.goForward();
    await expect(page).toHaveURL(STANDARD_PAGE_TOPIC);
    await expect(topicTitle(page)).toHaveText("Standard page");
    await expect(topicLink(page, STANDARD_PAGE_TOPIC)).toHaveAttribute("aria-current", "page");
  });

  test("at 375 px stands in the sheet the header opens, which closes when a topic is chosen, the one it is on too, and keeps the Standards list as it was left", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await load(page, DOCUMENTATION);
    await expect(sidebar(page)).toHaveCount(0);
    const toggle = page.getByRole("button", { name: "Sidebar" });
    const sheet = page.getByRole("dialog", { name: "Sidebar" });

    await toggle.click();
    await expect(sheet.getByRole("link")).toHaveText(["How it works", "Go to the tool", ...topicsOf().slice(1).map(({ label }) => label)]);
    await topicLink(page, ISO_TOPIC).click();
    await expect(page).toHaveURL(ISO_TOPIC);
    await expect(sheet).toHaveCount(0);
    await expect(topicTitle(page)).toHaveText("ISO 7730:2025");
    expect(await scrollTopOf(page)).toBe(0);

    await toggle.click();
    await expect(topicLink(page, ISO_TOPIC)).toHaveAttribute("aria-current", "page");
    await standardsButton(page).click();
    await topicLink(page, OTHER_MODELS).click();
    await expect(sheet).toHaveCount(0);
    await expect(topicTitle(page)).toHaveText("Other models");

    await toggle.click();
    await expect(standardsButton(page)).toHaveAttribute("aria-expanded", "false");
    await topicLink(page, OTHER_MODELS).click();
    await expect(sheet).toHaveCount(0);
  });
});

test.describe("the table of contents", () => {
  /** The list of what the topic holds: a landmark beside the topic, or inside the disclosure on a phone. */
  const contents = (page: Page) => column(page).getByRole("navigation", { name: "On this topic", exact: true });
  const contentsButton = (page: Page) => column(page).getByRole("button", { name: "On this topic", exact: true });
  const entry = (page: Page, name: string) => contents(page).getByRole("link", { name, exact: true });

  test("lists a written topic's title and its headings, in their order", async ({ page }) => {
    await load(page, EXPORT_TOPIC);

    const headings = await column(page).getByRole("heading").allTextContents();
    expect(headings[0]).toBe("Calculators, units, sharing and export");
    expect(headings.length).toBeGreaterThan(2);
    await expect(contents(page).getByRole("link")).toHaveText(headings);
  });

  test("lists a topic under Models by its title and its models", async ({ page }) => {
    for (const topic of topicsOf()) {
      if (!("models" in topic)) continue;
      await load(page, topic.path);

      await expect(contents(page).getByRole("link")).toHaveText([topic.label, ...topic.models.map(({ info }) => info.label)]);
    }
  });

  test("an entry goes to its place and puts its fragment in the address, by mouse and by keyboard, with no document load", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 300 });
    await load(page, LAST_HEADING.path);
    await markDocument(page);

    await entry(page, LAST_HEADING.heading).click();
    await expect(page).toHaveURL(`${LAST_HEADING.path}#${LAST_HEADING.id}`);
    await expect(column(page).getByRole("heading", { name: LAST_HEADING.heading, exact: true })).toBeInViewport();

    await topicLink(page, OTHER_MODELS).click();
    await expect(topicTitle(page)).toHaveText("Other models");
    await entry(page, "UTCI").focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(`${OTHER_MODELS}#utci`);
    await expect(column(page).getByRole("heading", { name: "UTCI", exact: true })).toBeInViewport();
    expect(await isMarkedDocument(page)).toBe(true);
  });

  test("at 1440 and 768 px stands open to the right of the topic, inside the window, and stays in view as the topic scrolls", async ({ page }) => {
    for (const width of [1440, 768]) {
      await page.setViewportSize({ width, height: 900 });
      await load(page, OTHER_MODELS);
      await expect(contentsButton(page)).toHaveCount(0);

      for (const scrolled of [false, true]) {
        if (scrolled) await column(page).getByRole("heading", { name: "UTCI", exact: true }).evaluate((heading) => heading.scrollIntoView());
        const list = await contents(page).boundingBox();
        const block = await column(page).locator("#utci").boundingBox();
        expect(list?.x).toBeGreaterThanOrEqual((block?.x ?? Infinity) + (block?.width ?? 0));
        expect((list?.x ?? 0) + (list?.width ?? Infinity)).toBeLessThanOrEqual(width);
        await expect(entry(page, "UTCI")).toBeInViewport();
      }
    }
  });

  test("at 375 px is one line above the topic until it is opened, by mouse or by keyboard, and is closed again on the next topic", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await load(page, OTHER_MODELS);
    await expect(contentsButton(page)).toHaveAttribute("aria-expanded", "false");
    await expect(contents(page)).toHaveCount(0);
    expect((await contentsButton(page).boundingBox())?.y).toBeLessThan((await topicTitle(page).boundingBox())?.y ?? 0);

    await contentsButton(page).focus();
    await page.keyboard.press("Enter");
    await expect(contentsButton(page)).toHaveAttribute("aria-expanded", "true");
    await entry(page, "UTCI").click();
    await expect(page).toHaveURL(`${OTHER_MODELS}#utci`);
    await expect(column(page).getByRole("heading", { name: "UTCI", exact: true })).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);

    await page.getByRole("button", { name: "Sidebar" }).click();
    await topicLink(page, ISO_TOPIC).click();
    await expect(topicTitle(page)).toHaveText("ISO 7730:2025");
    await expect(contentsButton(page)).toHaveAttribute("aria-expanded", "false");
    await contentsButton(page).click();
    await expect(contents(page)).toBeVisible();
    await contentsButton(page).click();
    await expect(contents(page)).toHaveCount(0);
  });
});

test.describe("every topic", () => {
  test("draws its screenshots, each with a text alternative, and no id twice", async ({ page }) => {
    let drawn = 0;
    for (const { path } of topicsOf()) {
      await load(page, path);

      for (const screenshot of await column(page).locator("img").all()) {
        await expect(screenshot).toHaveAccessibleName(/\S/);
        // A file that did not load has no width of its own.
        await expect.poll(() => screenshot.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
        drawn += 1;
      }
      const ids = await page.locator("[id]").evaluateAll((elements) => elements.map(({ id }) => id));
      expect(ids.filter((id, index) => ids.indexOf(id) !== index), path).toEqual([]);
    }
    expect(drawn).toBeGreaterThan(0);
  });

  test("leads by the links in its text to topics and headings that are there", async ({ page }) => {
    const addresses = new Set<string>();
    for (const { path } of topicsOf()) {
      await load(page, path);
      // The table of contents has tests of its own, and the link to the tool leads out of Documentation.
      const links = column(page).locator(`.prose a[href^="${DOCUMENTATION}"], .prose a[href^="#"]`);
      for (const address of await links.evaluateAll((elements) => elements.map((element) => (element as HTMLAnchorElement).href))) {
        addresses.add(address);
      }
    }
    expect(addresses.size).toBeGreaterThan(0);

    for (const address of addresses) {
      const { pathname, hash } = new URL(address);
      await page.goto("about:blank");
      await load(page, address);
      await page.waitForLoadState("networkidle");

      // An address that names no topic is corrected to How it works'.
      expect(pathOf(page), address).toBe(pathname);
      if (hash) {
        await expect(page.locator(hash), address).toBeInViewport();
      }
    }
  });

  test("at 375 px fills the window, which does not scroll sideways, its tables and screenshots inside it", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    for (const { path } of topicsOf()) {
      await load(page, path);

      expect((await column(page).boundingBox())?.width, path).toBe(375);
      for (const figure of await column(page).locator("table:not(.table-scroll table), img").all()) {
        const box = await figure.boundingBox();
        expect(box?.x, path).toBeGreaterThanOrEqual(0);
        expect((box?.x ?? 0) + (box?.width ?? Infinity), path).toBeLessThanOrEqual(375);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(375);
    }
  });

  test("at 1440 and 768 px stands beside the sidebar, its text at most 48rem wide, and the window does not scroll sideways", async ({ page }) => {
    for (const { path, width } of topicsOf().flatMap(({ path }) => [1440, 768].map((width) => ({ path, width })))) {
      await page.setViewportSize({ width, height: 900 });
      await load(page, path);

      const topics = await sidebar(page).boundingBox();
      const title = await topicTitle(page).boundingBox();
      expect(title?.x, path).toBeGreaterThan((topics?.x ?? Infinity) + (topics?.width ?? 0));
      // 48rem at the root's 16 px.
      expect(title?.width, path).toBeLessThanOrEqual(768);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), path).toBe(true);
    }
  });
});

test.describe("How it works' steps to a first result", () => {
  // The values to enter and the results to read are the topic's words: a change here changes them there.
  for (const { width, height } of [
    { width: 1440, height: 900 },
    { width: 375, height: 800 },
  ]) {
    test(`at ${width} px give the results they name, from a tab that kept no session`, async ({ page }) => {
      const airSpeed = page.getByRole("spinbutton", { name: /^Air speed/ });
      // The one row below the headings: the thermal sensation first, the compliance last.
      const results = page.getByRole("row").last();
      await page.setViewportSize({ width, height });
      await load(page, DOCUMENTATION);

      await goToTool(page);
      await expect(page).toHaveURL(DEFAULT_ADDRESS);
      await expect(dryBulbTemperature(page)).toHaveValue("25");
      await expect(airSpeed).toHaveValue("0.1");
      await expect(results).toHaveText(/^\s*Neutral.*Yes\s*$/);

      await dryBulbTemperature(page).fill("30");
      await expect(results).toHaveText(/^\s*Slightly Warm.*No\s*$/);

      await airSpeed.fill("0.5");
      await expect(results).toHaveText(/^\s*Neutral.*Yes\s*$/);
    });
  }
});

test.describe("How it works' figure", () => {
  /** The figure of a typed value's path, the one drawing in the topic. */
  const figure = (page: Page) => column(page).locator("svg[role='img']");

  test("has a text alternative that says what it shows", async ({ page }) => {
    await load(page, DOCUMENTATION);

    await expect(figure(page)).toHaveCount(1);
    await expect(figure(page)).toHaveAccessibleName(/\S/);
  });

  test("at 375 px is drawn wider than the window inside a box that scrolls sideways, and the page does not", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await load(page, DOCUMENTATION);

    expect((await figure(page).boundingBox())?.width).toBeGreaterThan(375);
    const box = figure(page).locator("..");
    expect(await box.evaluate((element) => element.scrollWidth > element.clientWidth && getComputedStyle(element).overflowX)).toBe("auto");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  });
});

test.describe("a wide figure's clipped-edge fade", () => {
  /** Mean and peak RGB brightness along the vertical column `xFromRight` pixels inside `shot`'s right edge. */
  async function columnBrightness(page: Page, shot: Buffer, xFromRight: number) {
    return page.evaluate(
      async ([encoded, offset]) => {
        const image = new Image();
        await new Promise<void>((resolve, reject) => {
          image.onload = () => resolve();
          image.onerror = () => reject(new Error("Could not decode figure screenshot"));
          image.src = `data:image/png;base64,${encoded}`;
        });
        const canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;
        const context = canvas.getContext("2d")!;
        context.drawImage(image, 0, 0);
        const x = Math.max(0, image.width - offset);
        // Stay clear of any horizontal scrollbar at the bottom of the scroll box.
        const top = Math.floor(image.height * 0.1);
        const height = Math.max(1, Math.floor(image.height * 0.7));
        const pixels = context.getImageData(x, top, 1, height).data;
        let sum = 0;
        let max = 0;
        for (let i = 0; i < pixels.length; i += 4) {
          const brightness = (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;
          sum += brightness;
          if (brightness > max) max = brightness;
        }
        return { mean: sum / height, max };
      },
      [shot.toString("base64"), xFromRight] as const,
    );
  }

  test("shades the clipped right edge over opaque panels at 375 px (start and middle) and disappears at the end and at 1440 px", async ({ page }) => {
    const figures = [
      column(page).locator(".documentation-figure").first(),
      column(page).locator(".value-path-figure").first(),
    ];

    await page.setViewportSize({ width: 375, height: 900 });
    await load(page, DOCUMENTATION);

    for (const box of figures) {
      await box.scrollIntoViewIfNeeded();
      const maxScroll = await box.evaluate((element) => element.scrollWidth - element.clientWidth);
      expect(maxScroll).toBeGreaterThan(100);

      for (const scrollLeft of [0, Math.round(maxScroll / 2)]) {
        await box.evaluate((element, x) => { element.scrollLeft = x; }, scrollLeft);
        const fadedShot = await box.screenshot();
        const faded = await columnBrightness(page, fadedShot, 4);

        // Scroll past the 24 px fade so the exact same slice of the figure stands unshaded.
        const shift = 48;
        await box.evaluate((element, x) => { element.scrollLeft = x; }, scrollLeft + shift);
        const unshadedShot = await box.screenshot();
        const unshaded = await columnBrightness(page, unshadedShot, 4 + shift);

        expect(unshaded.mean - faded.mean).toBeGreaterThan(15);
        expect(faded.max).toBeLessThan(235);
      }

      await box.evaluate((element, x) => { element.scrollLeft = x; }, maxScroll);
      const endShot = await box.screenshot();
      expect((await columnBrightness(page, endShot, 4)).max).toBeGreaterThanOrEqual(253);
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    for (const box of figures) {
      await box.scrollIntoViewIfNeeded();
      expect(await box.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
      const wideShot = await box.screenshot();
      expect((await columnBrightness(page, wideShot, 4)).max).toBeGreaterThanOrEqual(253);
    }
  });
});

test.describe("a document load", () => {
  test("of a topic's address stays there and draws it, with and without a trailing slash and in any letter case", async ({ page }) => {
    for (const { label, path } of topicsOf()) {
      for (const pathname of [path, `${path}/`, path.toUpperCase()]) {
        await page.goto(pathname);
        // A correction is one more navigation, which loads the topic it lands on: wait for the network to rest.
        await page.waitForLoadState("networkidle");

        await expect(topicTitle(page)).toHaveText(label);
        expect(pathOf(page)).toBe(pathname);
        await expect(topicLink(page, path)).toHaveAttribute("aria-current", "page");
      }
    }
  });

  test("of an address below it that names no topic ends on How it works, and back does not return to it", async ({ page }) => {
    for (const address of ["/documentation/no-such-topic", "/documentation/standards", "/documentation/standards/no-such-standard#utci"]) {
      await page.goto(DEFAULT_ADDRESS);
      await expect(dryBulbTemperature(page)).toBeVisible();

      await page.goto(address);

      await expect(page).toHaveURL(DOCUMENTATION);
      await expect(topicTitle(page)).toHaveText(howItWorks.label);
      await page.goBack();
      await expect(page).toHaveURL(DEFAULT_ADDRESS);
      await expect(dryBulbTemperature(page)).toBeVisible();
    }
  });

  test("does not read a share parameter: nothing is refused, no toast is raised, and the session is the defaults", async ({ page }) => {
    for (const path of [DOCUMENTATION, ISO_TOPIC]) {
      await load(page, `${path}?share=not-a-share-link`);

      await expect(toolLink(page)).toHaveAttribute("href", DEFAULT_ADDRESS);
      await expect(toasts(page)).toHaveCount(0);
      expect(pathOf(page)).toBe(path);
    }
  });
});

// A window too short to show a topic's last part from its top, so only the fragment brings it in.
test.describe("an address's fragment", () => {
  test.use({ viewport: { width: 1440, height: 300 } });

  /** A heading of a written topic, a topic's own title, and a model's block. */
  const PLACES = [
    LAST_HEADING,
    { path: ISO_TOPIC, id: "iso-7730-2025", heading: "ISO 7730:2025" },
    { path: OTHER_MODELS, id: "utci", heading: "UTCI" },
  ];
  const headingOf = (page: Page, heading: string) => column(page).getByRole("heading", { name: heading, exact: true });

  /** Follows a link to `href` standing in the topic, as one in its text does. */
  async function followLinkInTopic(page: Page, href: string) {
    await column(page).evaluate((main, address) => {
      const link = document.createElement("a");
      link.href = address;
      main.append(link);
      link.click();
      link.remove();
    }, href);
  }

  test("opens at the heading or the model it names, by a document load, with a trailing slash too", async ({ page }) => {
    await load(page, OTHER_MODELS);
    await expect(headingOf(page, "UTCI")).not.toBeInViewport();

    for (const { path, id, heading } of PLACES) {
      for (const address of [`${path}#${id}`, `${path}/#${id}`]) {
        // A fragment alone is no document load, so the screen is left for a blank one first.
        await page.goto("about:blank");
        await load(page, address);

        await expect(headingOf(page, heading)).toBeInViewport();
        expect(new URL(page.url()).hash).toBe(`#${id}`);
      }
    }
  });

  test("opens there by a link from another topic, by one from the same topic, and by that link again, with no document load", async ({ page }) => {
    await load(page, STANDARD_PAGE_TOPIC);
    await markDocument(page);

    for (const { path, id, heading } of PLACES) {
      for (const href of [`${path}#${id}`, `${path}#${id}`, `#${id}`]) {
        await followLinkInTopic(page, href);

        await expect(page).toHaveURL(`${path}#${id}`);
        await expect(headingOf(page, heading)).toBeInViewport();
        await page.evaluate(() => window.scrollTo(0, 0));
      }
    }
    expect(await isMarkedDocument(page)).toBe(true);
  });

  test("is gone to again by back and forward", async ({ page }) => {
    await load(page, `${OTHER_MODELS}#utci`);
    await topicLink(page, STANDARD_PAGE_TOPIC).click();
    await expect(topicTitle(page)).toHaveText("Standard page");
    await page.goBack();

    await expect(page).toHaveURL(`${OTHER_MODELS}#utci`);
    await expect(headingOf(page, "UTCI")).toBeInViewport();
  });

  // Safari has scroll anchoring from 27, and the app's floor is 16.4: Chromium is made a browser without it.
  test("in a browser without scroll anchoring, a heading is still where the address opened once the screenshots above it have loaded", async ({ page }) => {
    await page.addInitScript(() => {
      const supports = CSS.supports.bind(CSS) as (...query: string[]) => boolean;
      CSS.supports = (...query: string[]) => query[0] !== "overflow-anchor" && supports(...query);
      document.addEventListener("DOMContentLoaded", () => {
        const style = document.createElement("style");
        style.textContent = "* { overflow-anchor: none !important; }";
        document.head.append(style);
      });
    });
    let letScreenshotsLoad = () => {};
    const screenshotsMayLoad = new Promise<void>((resolve) => (letScreenshotsLoad = resolve));
    await page.route("**/screenshots/*.png", async (route) => {
      await screenshotsMayLoad;
      await route.continue();
    });

    await page.goto(`${STANDARD_PAGE_TOPIC}#${HEADING_BELOW_SCREENSHOTS.id}`, { waitUntil: "commit" });
    await expect(headingOf(page, HEADING_BELOW_SCREENSHOTS.heading)).toBeInViewport();

    letScreenshotsLoad();
    const screenshots = column(page).locator("img");
    await expect(screenshots).not.toHaveCount(0);
    for (const screenshot of await screenshots.all()) {
      await expect.poll(() => screenshot.evaluate((image: HTMLImageElement) => image.complete && image.height)).toBeGreaterThan(0);
    }
    await expect(headingOf(page, HEADING_BELOW_SCREENSHOTS.heading)).toBeInViewport();
  });
});

test.describe("the model reference", () => {
  /** pythermalcomfort's models page, which every block links to at its model's anchor. */
  const PYTHERMALCOMFORT_MODELS = "https://pythermalcomfort.readthedocs.io/en/latest/documentation/models.html";
  /** The words a link to another site ends in, for a screen reader. */
  const NEW_TAB = "(opens in a new tab)";

  /** The block of the model named `name`, whose id is that model name. */
  const block = (page: Page, name: string) => column(page).locator(`#${name}`);

  test("a topic under Models holds its models' blocks alone, each under its model's name", async ({ page }) => {
    for (const topic of topicsOf()) {
      await load(page, topic.path);

      const models = "models" in topic ? topic.models : [];
      await expect(column(page).locator("section[id]")).toHaveCount(models.length);
      for (const { info } of models) {
        await expect(block(page, info.name).getByRole("heading", { level: 2 })).toHaveText(info.label);
      }
    }
  });

  test("a topic under Models opens with its introduction and its standard's official link, where it has them, and its key to the bars once, above the first block", async ({ page }) => {
    for (const topic of topicsOf()) {
      if (!("models" in topic)) continue;
      await load(page, topic.path);

      const file = `src/text/documentation/${topic.segment}.md`;
      if (existsSync(file)) {
        // Its first words alone: the source's own marks and line breaks are not on the screen.
        const firstWords = readFileSync(file, "utf8").split(/\s+/).slice(0, 4).join(" ");
        await expect(column(page).locator("h1 ~ p").first()).toContainText(firstWords);
      }
      const official = column(page).getByRole("link", { name: `Official page of ${topic.label} ${NEW_TAB}`, exact: true });
      await expect(official).toHaveCount(topic.standard?.officialAddress ? 1 : 0);
      if (topic.standard?.officialAddress) {
        await expect(official).toHaveAttribute("href", topic.standard.officialAddress);
        await expect(official).toHaveAttribute("target", "_blank");
      }
      const key = column(page).getByRole("listitem").filter({ hasText: "Default" });
      await expect(key).toHaveCount(1);
      const [keyBox, blockBox] = [await key.boundingBox(), await block(page, topic.models[0].info.name).boundingBox()];
      expect(keyBox && blockBox && keyBox.y < blockBox.y, topic.path).toBe(true);
    }
  });

  test("a model's block links to pythermalcomfort's documentation at that model's anchor, in a new tab", async ({ page }) => {
    await load(page, ISO_TOPIC);

    const link = block(page, "pmv_ppd_iso").getByRole("link", { name: /pythermalcomfort/ });
    await expect(link).toHaveAttribute("href", `${PYTHERMALCOMFORT_MODELS}#pythermalcomfort.models.pmv_ppd_iso.pmv_ppd_iso`);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAccessibleName(new RegExp(`${NEW_TAB.replace(/[()]/g, "\\$&")}$`));
  });

  test("an input's name in a block is a link to the address its name carries in the Input panel, in a new tab", async ({ page }) => {
    await page.goto(DEFAULT_ADDRESS);
    const address = await page.getByRole("link", { name: /^Dry-bulb air temperature/ }).getAttribute("href");
    expect(address).toMatch(/^https:\/\/en\.wikipedia\.org\//);

    await load(page, ASHRAE_TOPIC);

    const name = block(page, "pmv_ppd_ashrae").getByRole("link", { name: `Dry-bulb air temperature ${NEW_TAB}`, exact: true });
    await expect(name).toHaveAttribute("href", address ?? "");
    await expect(name).toHaveAttribute("target", "_blank");
  });

  test("a block's numbers are in the unit system the session is in", async ({ page }) => {
    await page.goto(DEFAULT_ADDRESS);
    await page.getByRole("radio", { name: "IP" }).click();

    await load(page, ASHRAE_TOPIC);

    const row = block(page, "pmv_ppd_ashrae").getByRole("row").filter({ hasText: "Dry-bulb air temperature" });
    await expect(row).toContainText("77 °F");
    await expect(row).not.toContainText("°C");
  });
});

test.describe("a model's links to the pages it is on", () => {
  /** The link in the block of the model named `name` to the page labelled `label`. */
  const pageLink = (page: Page, name: string, label: "Standard" | "Explore") =>
    column(page).locator(`#${name}`).getByRole("link", { name: new RegExp(` on the ${label} page$`) });
  const airSpeed = (page: Page) => page.getByRole("spinbutton", { name: /^Air speed/ });
  const question = (page: Page) => page.getByRole("dialog", { name: "Values outside the new model's limits" });

  /** A session on PMV (ASHRAE 55) with the air speed at 1.5 m/s: inside that model's 2, past PMV (ISO 7730)'s 1. */
  async function enterAirSpeedPastIso(page: Page) {
    await page.goto(DEFAULT_ADDRESS);
    await airSpeed(page).fill("1.5");
    await airSpeed(page).press("Enter");
    await expect(airSpeed(page)).toHaveValue("1.5");
  }

  test("are the Standard page's and the Explore page's, or the Explore page's alone for a model with no standard", async ({ page }) => {
    for (const topic of topicsOf()) {
      if (!("models" in topic)) {
        continue;
      }
      await load(page, topic.path);
      for (const { info } of topic.models) {
        const pages = topic.standard ? ["Standard", "Explore"] : ["Explore"];
        await expect(column(page).locator(`#${info.name}`).getByRole("link", { name: / page$/ })).toHaveText(
          pages.map((label) => `${info.label} on the ${label} page`),
        );
      }
    }
    await expect(pageLink(page, "utci", "Explore")).toHaveAttribute("href", "/explore/utci");
    await load(page, ISO_TOPIC);
    await expect(pageLink(page, "pmv_ppd_iso", "Standard")).toHaveAttribute("href", ISO_ADDRESS);
    await expect(pageLink(page, "pmv_ppd_iso", "Explore")).toHaveAttribute("href", "/explore/pmv-ppd-iso");
  });

  for (const width of [1440, 375]) {
    test.describe(`at ${width} px`, () => {
      test.use({ viewport: { width, height: 900 } });

      test("open the page on the model with the values it accepts, with no question and no document load, and back returns to the topic", async ({ page }) => {
        await page.goto(DEFAULT_ADDRESS);
        await dryBulbTemperature(page).fill("27.3");
        await dryBulbTemperature(page).press("Enter");

        for (const { label, address } of [{ label: "Standard", address: ISO_ADDRESS }, { label: "Explore", address: "/explore/pmv-ppd-iso" }] as const) {
          await load(page, ISO_TOPIC);
          await markDocument(page);
          await pageLink(page, "pmv_ppd_iso", label).click();

          await expect(page).toHaveURL(address);
          await expect(dryBulbTemperature(page)).toHaveValue("27.3");
          await expect(question(page)).toHaveCount(0);
          expect(await isMarkedDocument(page)).toBe(true);
          await page.goBack();
          await expect(page).toHaveURL(ISO_TOPIC);
          await expect(topicTitle(page)).toHaveText("ISO 7730:2025");
        }
      });

      test("ask on the topic where a value is past the model's limit, and No, Escape and a click outside leave the topic, the model and the value", async ({ page }) => {
        await enterAirSpeedPastIso(page);
        await load(page, ISO_TOPIC);
        const link = pageLink(page, "pmv_ppd_iso", "Explore");

        const answers = [
          () => question(page).getByRole("button", { name: "No, stay here", exact: true }).click(),
          () => page.keyboard.press("Escape"),
          // Clicked until heard: the dialog listens outside itself from a moment after it is drawn.
          () =>
            expect(async () => {
              await page.mouse.click(5, 5);
              await expect(question(page)).toHaveCount(0, { timeout: 1000 });
            }).toPass(),
        ];
        for (const answerNo of answers) {
          await link.click();
          await expect(question(page).getByRole("row").filter({ hasText: "Air speed" })).toContainText("1.5 m/s");
          const box = await question(page).boundingBox();
          expect(box?.x).toBeGreaterThanOrEqual(0);
          expect((box?.x ?? 0) + (box?.width ?? Infinity)).toBeLessThanOrEqual(width);
          expect(pathOf(page)).toBe(ISO_TOPIC);

          await answerNo();

          await expect(question(page)).toHaveCount(0);
          expect(pathOf(page)).toBe(ISO_TOPIC);
          await expect(link).toBeFocused();
          await expect(link).toBeInViewport();
        }
        // The session's broken limit stands as a toast, over the header on a phone, until it is closed.
        await toasts(page).getByRole("button", { name: "Close" }).click();
        await goToTool(page);
        await expect(page).toHaveURL(DEFAULT_ADDRESS);
        await expect(airSpeed(page)).toHaveValue("1.5");
      });

      test("open the page asked for with the value cut once the question is answered yes", async ({ page }) => {
        for (const { label, address } of [{ label: "Standard", address: ISO_ADDRESS }, { label: "Explore", address: "/explore/pmv-ppd-iso" }] as const) {
          await enterAirSpeedPastIso(page);
          await load(page, ISO_TOPIC);
          await pageLink(page, "pmv_ppd_iso", label).click();
          await question(page).getByRole("button", { name: "Yes, cut and switch", exact: true }).click();

          await expect(page).toHaveURL(address);
          await expect(question(page)).toHaveCount(0);
          // The dialog went with the topic: the page takes a click and a value, and scrolls.
          await expect(airSpeed(page)).toHaveValue("1");
          await airSpeed(page).click();
          await expect(airSpeed(page)).toBeFocused();
          expect(await page.evaluate(() => getComputedStyle(document.body).overflowY)).toBe("visible");
        }
      });

      test("to the model the session is on open the page with its values and no question", async ({ page }) => {
        await enterAirSpeedPastIso(page);
        for (const { label, address } of [{ label: "Explore", address: "/explore/pmv-ppd-ashrae" }, { label: "Standard", address: DEFAULT_ADDRESS }] as const) {
          await load(page, ASHRAE_TOPIC);
          await pageLink(page, "pmv_ppd_ashrae", label).click();

          await expect(page).toHaveURL(address);
          await expect(airSpeed(page)).toHaveValue("1.5");
          await expect(question(page)).toHaveCount(0);
        }
      });
    });
  }

  test("a question left by back is answered no: the topic gone to does not ask it", async ({ page }) => {
    await enterAirSpeedPastIso(page);
    await load(page, STANDARD_PAGE_TOPIC);
    await topicLink(page, ISO_TOPIC).click();
    await pageLink(page, "pmv_ppd_iso", "Standard").click();
    await expect(question(page)).toBeVisible();

    await page.goBack();

    await expect(page).toHaveURL(STANDARD_PAGE_TOPIC);
    await expect(topicTitle(page)).toHaveText("Standard page");
    await expect(question(page)).toHaveCount(0);
    await expect(toolLink(page)).toHaveAttribute("href", DEFAULT_ADDRESS);
  });
});

test.describe("the way back to the tool", () => {
  test("in a tab that kept no session, the header's link and its marks lead to the default model's page", async ({ page }) => {
    await load(page, DOCUMENTATION);
    await expect(marksLink(page)).toHaveAttribute("href", DEFAULT_ADDRESS);

    await toolLink(page).click();

    await expect(page).toHaveURL(DEFAULT_ADDRESS);
    await expect(page.getByRole("heading", { name: "Inputs", exact: true })).toBeVisible();
    await expect(dryBulbTemperature(page)).toHaveValue("25");
  });

  test("in a tab that kept a session, a document load opens that session, and the header's link leads to its model with its value and no question", async ({ page }) => {
    await page.goto(ISO_ADDRESS);
    await dryBulbTemperature(page).fill("27.3");
    await dryBulbTemperature(page).press("Enter");

    await load(page, DOCUMENTATION);
    await expect(marksLink(page)).toHaveAttribute("href", ISO_ADDRESS);
    await toolLink(page).click();

    await expect(page).toHaveURL(ISO_ADDRESS);
    await expect(dryBulbTemperature(page)).toHaveValue("27.3");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("alertdialog")).toHaveCount(0);
  });

  test("the header's marks lead there too, by a click", async ({ page }) => {
    await page.goto(ISO_ADDRESS);
    await expect(dryBulbTemperature(page)).toBeVisible();

    await load(page, DOCUMENTATION);
    await marksLink(page).click();

    await expect(page).toHaveURL(ISO_ADDRESS);
    await expect(dryBulbTemperature(page)).toBeVisible();
  });
});

test.describe("the entries that lead to it from a Page", () => {
  const ipUnits = (page: Page) => page.getByRole("radio", { name: "IP" });

  test("the header's entry leads to Documentation without a document load or a question, and after several topics are read their numbers are in the session's units and back shows the same model, the changed value, the compared slots and the unit system", async ({ page }) => {
    await page.goto(ISO_ADDRESS);
    await page.getByRole("switch", { name: "Compare", exact: true }).click();
    await ipUnits(page).click();
    const slots = await dryBulbTemperature(page).count();
    expect(slots).toBeGreaterThan(1);
    await dryBulbTemperature(page).first().fill("80.5");
    await dryBulbTemperature(page).first().press("Enter");
    await expect(dryBulbTemperature(page).first()).toHaveValue("80.5");

    const entry = entryIn(page.getByRole("banner"));
    await expect(entry).not.toHaveAttribute("target");
    await markDocument(page);
    await entry.click();

    await expect(page).toHaveURL(DOCUMENTATION);
    await expect(topicTitle(page)).toHaveText(howItWorks.label);
    expect(await isMarkedDocument(page)).toBe(true);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("alertdialog")).toHaveCount(0);
    const read = [STANDARD_PAGE_TOPIC, ASHRAE_TOPIC, OTHER_MODELS];
    for (const path of read) {
      await topicLink(page, path).click();
      await expect(page).toHaveURL(path);
      await expect(toolLink(page)).toHaveAttribute("href", ISO_ADDRESS);
    }
    await expect(column(page).getByRole("row").filter({ hasText: "Dry-bulb air temperature" }).first()).toContainText("°F");

    for (const path of [...read.slice(0, -1).reverse(), DOCUMENTATION]) {
      await page.goBack();
      await expect(page).toHaveURL(path);
    }
    await page.goBack();

    await expect(page).toHaveURL(ISO_ADDRESS);
    await expect(dryBulbTemperature(page)).toHaveCount(slots);
    await expect(dryBulbTemperature(page).first()).toHaveValue("80.5");
    await expect(ipUnits(page)).toBeChecked();
    expect(await isMarkedDocument(page)).toBe(true);
    await expect(page.getByRole("alertdialog")).toHaveCount(0);
  });

  test("at 375 px the navigation sheet's entry leads to Documentation without a document load, and Documentation does not scroll sideways", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto(DEFAULT_ADDRESS);
    await page.getByRole("button", { name: "Sidebar" }).click();
    const sheet = page.getByRole("dialog", { name: "Sidebar" });
    const entry = entryIn(sheet);
    await expect(entry).not.toHaveAttribute("target");
    await markDocument(page);
    await entry.click();

    await expect(page).toHaveURL(DOCUMENTATION);
    await expect(topicTitle(page)).toHaveText(howItWorks.label);
    expect(await isMarkedDocument(page)).toBe(true);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  });
});
