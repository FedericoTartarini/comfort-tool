import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * Documentation, the app's screen at its own address (ADR-0003): what stands
 * on it, where its address and a fragment of it open, and where its links
 * lead. No test asserts Documentation's prose. The blocks stand apart, each
 * about one part of the screen, with what only it uses inside it.
 */

const DOCUMENTATION = "/documentation";
/** The default model's Standard page, where a tab that kept no session is: PMV (ASHRAE 55)'s. */
const DEFAULT_ADDRESS = "/standard/ashrae-55-2023/pmv-ppd-ashrae";

/** The five sections in order (ADR-0003 rule 2): the id its fragment names, and its heading. */
const SECTIONS = [
  { id: "how-the-tool-runs", heading: "How the tool runs" },
  { id: "inputs-chart-results", heading: "Choosing a model, entering inputs, reading the chart and the Result table" },
  { id: "compare-and-explore", heading: "Compare and Explore" },
  { id: "calculators-units-share-export", heading: "Input calculators, units, the Share link and Export image" },
  { id: "model-reference", heading: "Model reference" },
] as const;

/** PMV (ISO 7730)'s Standard page: a model that is not the default. */
const ISO_ADDRESS = "/standard/iso-7730-2025/pmv-ppd-iso";

/** Documentation's reading column, the screen's `main`. */
function column(page: Page) {
  return page.getByRole("main");
}

const sectionHeading = (page: Page, heading: string) => column(page).getByRole("heading", { level: 2, name: heading, exact: true });
/** The column's link to the page the session is on. */
const toolLink = (page: Page) => column(page).getByRole("link", { name: "Go to the tool", exact: true });
/** The header's marks' link, which holds the two universities' marks. */
const marksLink = (page: Page) => page.getByRole("banner").getByRole("link").filter({ has: page.getByRole("img") });
const dryBulbTemperature = (page: Page) => page.getByRole("spinbutton", { name: /^Dry-bulb air temperature/ });
/** The toasts standing. */
const toasts = (page: Page) => page.locator("li[data-sonner-toast]");

/** Opens `address` by a document load, and waits for Documentation's first section. */
async function load(page: Page, address: string) {
  await page.goto(address);
  await expect(sectionHeading(page, SECTIONS[0].heading)).toBeVisible();
}

test.describe("the sections on using the tool", () => {
  /** Sections two to four (ADR-0003 rule 2), each led by a table and holding one screenshot at most (rule 7). */
  const USING = SECTIONS.slice(1, 4);
  const section = (page: Page, id: string) => column(page).locator(`section#${id}`);

  test("each leads with a table and holds one screenshot at most, which is drawn and has a text alternative", async ({ page }) => {
    await load(page, DOCUMENTATION);

    let drawn = 0;
    for (const { id } of USING) {
      // What stands directly under the heading.
      await expect(section(page, id).locator("h2 + *")).toHaveRole("table");

      const screenshots = section(page, id).getByRole("img");
      expect(await screenshots.count()).toBeLessThanOrEqual(1);
      for (const screenshot of await screenshots.all()) {
        await expect(screenshot).toHaveAccessibleName(/\S/);
        // A file that did not load has no width of its own.
        await expect.poll(() => screenshot.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
        drawn += 1;
      }
    }
    // The three hold a screenshot between them, so the loop above read one.
    expect(drawn).toBeGreaterThan(0);
  });

  test("at 375 px every table and screenshot stands inside the window and the page does not scroll sideways", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await load(page, DOCUMENTATION);

    for (const { id } of USING) {
      const figures = section(page, id).locator("table, img");
      await expect(figures).not.toHaveCount(0);
      for (const figure of await figures.all()) {
        const box = await figure.boundingBox();
        expect(box?.x).toBeGreaterThanOrEqual(0);
        expect((box?.x ?? 0) + (box?.width ?? Infinity)).toBeLessThanOrEqual(375);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  });
});

test.describe("the screen at its address", () => {
  test("draws the header, five sections under their headings in one column and the footer, and no Input panel, navigation, Settings or sidebar toggle", async ({ page }) => {
    await page.goto(DOCUMENTATION);

    const headings = column(page).getByRole("heading", { level: 2 });
    await expect(headings).toHaveText(SECTIONS.map((section) => section.heading));
    for (const { id, heading } of SECTIONS) {
      await expect(column(page).locator(`section#${id}`).getByRole("heading", { level: 2 })).toHaveText(heading);
    }

    await expect(page.getByRole("banner").getByRole("heading", { level: 1 })).toHaveText("CBE Thermal Comfort Tool");
    await expect(page.getByRole("contentinfo")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Inputs", exact: true })).toHaveCount(0);
    await expect(page.getByRole("navigation")).toHaveCount(0);
    await expect(page.getByText("Settings", { exact: true })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Sidebar" })).toHaveCount(0);
    await expect(page.getByRole("spinbutton")).toHaveCount(0);
  });

  test("at 1440 px its column is 48rem wide and centred in the window, and at 375 px it is the window's width and the page does not scroll sideways", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await load(page, DOCUMENTATION);
    const wide = await column(page).boundingBox();
    // 48rem at the root's 16 px.
    expect(wide?.width).toBe(768);
    expect((wide?.x ?? 0) + 768 / 2).toBeCloseTo((await page.evaluate(() => document.documentElement.clientWidth)) / 2, 0);

    await page.setViewportSize({ width: 375, height: 900 });
    await load(page, DOCUMENTATION);
    expect((await column(page).boundingBox())?.width).toBe(375);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  });

});

test.describe("the first section's figure", () => {
  /** The figure of a typed value's path, the one image of the section "How the tool runs". */
  const figure = (page: Page) => column(page).locator(`section#${SECTIONS[0].id}`).getByRole("img");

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

test.describe("a document load of its address", () => {
  test("stays on the address, where an address that names no model is corrected to the default model's", async ({ page }) => {
    await load(page, DOCUMENTATION);
    // A correction is one more navigation, which loads the page it lands on: wait for the network to rest.
    await page.waitForLoadState("networkidle");

    expect(new URL(page.url()).pathname).toBe(DOCUMENTATION);
    await expect(sectionHeading(page, SECTIONS[0].heading)).toBeVisible();
  });

  // A window too short to show the last section from the top of the screen, so only the fragment brings it in.
  test("opens at the section its fragment names", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 300 });
    const last = SECTIONS[SECTIONS.length - 1];

    await load(page, DOCUMENTATION);
    await expect(sectionHeading(page, last.heading)).not.toBeInViewport();

    for (const { id, heading } of SECTIONS.slice(1)) {
      // A fragment alone is no document load, so the screen is left for a blank one first.
      await page.goto("about:blank");
      await load(page, `${DOCUMENTATION}#${id}`);

      await expect(sectionHeading(page, heading)).toBeInViewport();
      expect(new URL(page.url()).hash).toBe(`#${id}`);
    }
  });

  test("with a trailing slash stays too, its entry in the header marked current, and opens at the section its fragment names", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 300 });
    const last = SECTIONS[SECTIONS.length - 1];

    for (const { hash, heading } of [
      { hash: "", heading: SECTIONS[0].heading },
      { hash: `#${last.id}`, heading: last.heading },
    ]) {
      await page.goto("about:blank");
      await page.goto(`${DOCUMENTATION}/${hash}`);
      // A correction is one more navigation, which loads the page it lands on: wait for the network to rest.
      await page.waitForLoadState("networkidle");

      await expect(sectionHeading(page, heading)).toBeInViewport();
      expect(new URL(page.url()).pathname).toBe(`${DOCUMENTATION}/`);
      expect(new URL(page.url()).hash).toBe(hash);
      await expect(page.getByRole("banner").getByRole("link", { name: "Documentation", exact: true })).toHaveAttribute("aria-current", "page");
    }
  });

  test("does not read a share parameter: nothing is refused, no toast is raised, and the session is the defaults", async ({ page }) => {
    await load(page, `${DOCUMENTATION}?share=not-a-share-link`);

    await expect(toolLink(page)).toHaveAttribute("href", DEFAULT_ADDRESS);
    await expect(toasts(page)).toHaveCount(0);
    expect(new URL(page.url()).pathname).toBe(DOCUMENTATION);
  });
});

test.describe("the model reference", () => {
  /** pythermalcomfort's models page, which every block links to at its model's anchor. */
  const PYTHERMALCOMFORT_MODELS = "https://pythermalcomfort.readthedocs.io/en/latest/documentation/models.html";
  /** The words a link to another site ends in, for a screen reader. */
  const NEW_TAB = "(opens in a new tab)";

  /** The block of the model named `name`, whose id is that model name. */
  const block = (page: Page, name: string) => column(page).locator(`#${name}`);
  const blockHeading = (page: Page, name: string, label: string) => block(page, name).getByRole("heading", { name: label, exact: true });

  // A window too short to show a block from the top of the screen, so only the fragment brings it in.
  test("an address whose fragment names a model opens at that model's block", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 300 });

    await load(page, DOCUMENTATION);
    await expect(blockHeading(page, "utci", "UTCI")).not.toBeInViewport();

    await page.goto("about:blank");
    await load(page, `${DOCUMENTATION}#utci`);

    await expect(blockHeading(page, "utci", "UTCI")).toBeInViewport();
  });

  // Safari has scroll anchoring from 27, and the app's floor is 16.4: Chromium is made a browser without it.
  test("in a browser without scroll anchoring, that block is still where the address opened once the screenshots above it have loaded", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 300 });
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

    await page.goto(`${DOCUMENTATION}#utci`, { waitUntil: "commit" });
    await expect(blockHeading(page, "utci", "UTCI")).toBeInViewport();

    letScreenshotsLoad();
    const screenshots = column(page).locator("img");
    await expect(screenshots).not.toHaveCount(0);
    for (const screenshot of await screenshots.all()) {
      await expect.poll(() => screenshot.evaluate((image: HTMLImageElement) => image.complete && image.height)).toBeGreaterThan(0);
    }
    await expect(blockHeading(page, "utci", "UTCI")).toBeInViewport();
  });

  test("a model's block links to pythermalcomfort's documentation at that model's anchor, in a new tab", async ({ page }) => {
    await load(page, DOCUMENTATION);

    const link = block(page, "pmv_ppd_iso").getByRole("link", { name: /pythermalcomfort/ });
    await expect(link).toHaveAttribute("href", `${PYTHERMALCOMFORT_MODELS}#pythermalcomfort.models.pmv_ppd_iso.pmv_ppd_iso`);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAccessibleName(new RegExp(`${NEW_TAB.replace(/[()]/g, "\\$&")}$`));
  });

  test("an input's name in a block is a link to the address its name carries in the Input panel, in a new tab", async ({ page }) => {
    await page.goto(DEFAULT_ADDRESS);
    const address = await page.getByRole("link", { name: /^Dry-bulb air temperature/ }).getAttribute("href");
    expect(address).toMatch(/^https:\/\/en\.wikipedia\.org\//);

    await load(page, DOCUMENTATION);

    const name = block(page, "pmv_ppd_ashrae").getByRole("link", { name: `Dry-bulb air temperature ${NEW_TAB}`, exact: true });
    await expect(name).toHaveAttribute("href", address ?? "");
    await expect(name).toHaveAttribute("target", "_blank");
  });

  test("a block's numbers are in the unit system the session is in", async ({ page }) => {
    await page.goto(DEFAULT_ADDRESS);
    await page.getByRole("radio", { name: "IP" }).click();

    await load(page, DOCUMENTATION);

    const row = block(page, "pmv_ppd_ashrae").getByRole("row").filter({ hasText: "Dry-bulb air temperature" });
    await expect(row).toContainText("77 °F");
    await expect(row).not.toContainText("°C");
  });
});

test.describe("the way back to the tool", () => {
  test("in a tab that kept no session, the column's link and the header's marks lead to the default model's page", async ({ page }) => {
    await load(page, DOCUMENTATION);
    await expect(marksLink(page)).toHaveAttribute("href", DEFAULT_ADDRESS);

    await toolLink(page).click();

    await expect(page).toHaveURL(DEFAULT_ADDRESS);
    await expect(page.getByRole("heading", { name: "Inputs", exact: true })).toBeVisible();
    await expect(dryBulbTemperature(page)).toHaveValue("25");
  });

  test("in a tab that kept a session, a document load opens that session, and the column's link leads to its model with its value and no question", async ({ page }) => {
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
  /** Documentation's entry, by its whole name: no words about a new tab end it. */
  const entryIn = (region: Locator) => region.getByRole("link", { name: "Documentation", exact: true });
  const ipUnits = (page: Page) => page.getByRole("radio", { name: "IP" });

  /** Marks the document, so a later look tells whether the same one still stands: a document load makes a new one. */
  async function markDocument(page: Page) {
    await page.evaluate(() => Reflect.set(window, "markedDocument", true));
  }

  const isMarkedDocument = (page: Page) => page.evaluate(() => Reflect.get(window, "markedDocument") === true);

  test("the header's entry leads to Documentation without a document load or a question and is current there, and back shows the same model, the changed value, the compared slots and the unit system", async ({ page }) => {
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
    await expect(entry).not.toHaveAttribute("aria-current");
    await markDocument(page);
    await entry.click();

    await expect(page).toHaveURL(DOCUMENTATION);
    await expect(sectionHeading(page, SECTIONS[0].heading)).toBeVisible();
    expect(await isMarkedDocument(page)).toBe(true);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("alertdialog")).toHaveCount(0);
    await expect(entry).toHaveAttribute("aria-current", "page");
    await expect(toolLink(page)).toHaveAttribute("href", ISO_ADDRESS);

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
    await expect(sectionHeading(page, SECTIONS[0].heading)).toBeVisible();
    expect(await isMarkedDocument(page)).toBe(true);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  });
});
