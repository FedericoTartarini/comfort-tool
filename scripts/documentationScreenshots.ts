/**
 * Documentation's screenshots (ADR-0003 rule 7), each named for its topic and
 * cropped to the part of the screen the text beside it is about, written
 * to the folder beside the topics' Markdown files. Run as `npm run screenshots`
 * after the interface changes, and commit the files it rewrites.
 *
 * It starts a development server of its own on the first free port from 5192,
 * so it never meets the browser tests' 5191, and closes it when it is done.
 */
import { fileURLToPath } from "node:url";
import { chromium, type Browser, type Locator, type Page } from "@playwright/test";
import { createServer } from "vite";

const OUT = new URL("../src/text/screenshots/", import.meta.url);
/** The default model's Standard page, where a tab that kept no session is. */
const STANDARD_PAGE = "/standard/ashrae-55-2023/pmv-ppd-ashrae";
/** The default model on Explore. */
const EXPLORE_PAGE = "/explore/pmv-ppd-ashrae";
/** PMV / PPD (ISO 7730) on Explore, whose psychrometric bands have smooth edges. */
const EXPLORE_ISO_PAGE = "/explore/pmv-ppd-iso";
/**
 * A phone's one column, so a crop is narrow enough to read in Documentation's
 * column at a phone's width: the Input panel's 28.75rem with the page's
 * spacing on each side. Tall enough that no page scrolls, so a box read off
 * the window is the box in the screenshot.
 */
const VIEWPORT = { width: 484, height: 2000 };

const card = (page: Page, heading: string) =>
  page.locator('[data-slot="card"]').filter({ has: page.getByRole("heading", { name: heading, exact: true }) });

/** Writes `name`.png: the window from `first`'s top to `last`'s bottom, at `first`'s width. */
async function crop(page: Page, name: string, first: Locator, last: Locator = first) {
  // Nothing is under the pointer or holds the focus, so no hover fill and no focus ring is drawn.
  await page.mouse.move(0, 0);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  // A dialog is measured where it stands once it has opened, not part-way through its opening.
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)));
  const from = await first.boundingBox();
  const to = await last.boundingBox();
  if (!from || !to) {
    throw new Error(`${name}: a part to crop to is not on the screen.`);
  }
  await page.screenshot({
    path: fileURLToPath(new URL(`${name}.png`, OUT)),
    clip: { x: from.x, y: from.y, width: from.width, height: to.y + to.height - from.y },
    animations: "disabled",
    caret: "hide",
  });
  console.log(`Wrote ${name}.png`);
}

/** Loads the Page at `address` of the tool, with its chart and its lettering drawn. */
async function load(page: Page, address: string) {
  await page.goto(address);
  await page.locator(".chart-plot.js-plotly-plot .main-svg").first().waitFor();
  await page.evaluate(() => document.fonts.ready);
}

/** A new tab, which keeps no session, on the default model's Standard page. */
async function openStandardPage(browser: Browser, origin: string): Promise<Page> {
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 2,
    colorScheme: "light",
    locale: "en-US",
    reducedMotion: "reduce",
    baseURL: origin,
  });
  const page = await context.newPage();
  await load(page, STANDARD_PAGE);
  return page;
}

/** Each screenshot is named for what it shows; a topic's file under `src/text/documentation/` names it. */
const screenshots: Record<string, (page: Page) => Promise<void>> = {
  // The Input panel of one input.
  "standard-page-inputs": async (page) => {
    await crop(page, "standard-page-inputs", card(page, "Inputs"));
  },
  // The Result table and the chart of one input.
  "standard-page-results-and-chart": async (page) => {
    await crop(page, "standard-page-results-and-chart", card(page, "Results"), card(page, "Chart"));
  },
  // The Chart settings dialog, with Compare on and a narrowed temperature range typed in.
  "standard-page-chart-settings": async (page) => {
    await page.getByRole("switch", { name: "Compare", exact: true }).click();
    await page.getByRole("button", { name: "Chart settings", exact: true }).click();
    const dialog = page.getByRole("dialog");
    const from = dialog.getByRole("spinbutton", { name: /temperature.*, From$/ });
    const to = dialog.getByRole("spinbutton", { name: /temperature.*, To$/ });
    await from.fill("15");
    await from.press("Tab");
    await to.fill("35");
    await to.press("Tab");
    await crop(page, "standard-page-chart-settings", dialog);
  },
  // Compare on with the three inputs enabled: the head of the Input panel, down to its first row of boxes.
  "standard-page-compare": async (page) => {
    await page.getByRole("switch", { name: "Compare", exact: true }).click();
    await page.getByRole("button", { name: "Input 3", exact: true }).click();
    const firstRow = page.locator('[data-slot="field"]').filter({ hasText: "Dry-bulb air temperature" }).first();
    await crop(page, "standard-page-compare", card(page, "Inputs"), firstRow);
  },
  // Explore's chart, painted with PMV / PPD (ISO 7730)'s bands.
  "explore-page-chart": async (page) => {
    await load(page, EXPLORE_ISO_PAGE);
    await crop(page, "explore-page-chart", card(page, "Chart"));
  },
  // The Bands dialog on the model's own bands, in a window wide enough for its whole table.
  "explore-page-bands": async (page) => {
    await page.setViewportSize({ ...VIEWPORT, width: 800 });
    await load(page, EXPLORE_PAGE);
    await page.getByRole("button", { name: "Bands", exact: true }).click();
    await crop(page, "explore-page-bands", page.getByRole("dialog"));
  },
  // The Export image dialog.
  "calculators-units-sharing-and-export": async (page) => {
    await page.getByRole("button", { name: "Export image", exact: true }).click();
    await crop(page, "calculators-units-sharing-and-export", page.getByRole("dialog"));
  },
};

const server = await createServer({ server: { host: "127.0.0.1", port: 5192 } });
await server.listen();
const browser = await chromium.launch();
try {
  const origin = server.resolvedUrls?.local[0];
  if (!origin) {
    throw new Error("The development server gave no address.");
  }
  for (const take of Object.values(screenshots)) {
    const page = await openStandardPage(browser, origin);
    await take(page);
    await page.context().close();
  }
} finally {
  await browser.close();
  await server.close();
}
