import { expect, test, type Page } from "@playwright/test";

/**
 * Documentation's search (ADR-0003's note on topics, rule 6): the header's
 * button, the dialog it opens, what is found and where a result leads, at a
 * desktop's width and a phone's.
 */

const HOW_IT_WORKS = "/documentation";
const STANDARD_PAGE_TOPIC = "/documentation/standard-page";
const EXPLORE_PAGE_TOPIC = "/documentation/explore-page";
const OTHER_MODELS = "/documentation/other-models";
const STANDARD_PAGE = "/standard/ashrae-55-2023/pmv-ppd-ashrae";

const searchButton = (page: Page) => page.getByRole("banner").getByRole("button", { name: "Search", exact: true });
const dialog = (page: Page) => page.getByRole("dialog", { name: "Search Documentation", exact: true });
/** The dialog's title, seen or not. */
const dialogTitle = (page: Page) => page.getByRole("heading", { name: "Search Documentation", includeHidden: true });
const searchBox = (page: Page) => dialog(page).getByRole("combobox", { name: "Search Documentation", exact: true });
/** The results under the topic `name`. */
const resultsUnder = (page: Page, name: string) => dialog(page).getByRole("group", { name, exact: true }).getByRole("option");
const topicTitle = (page: Page) => page.getByRole("main").getByRole("heading", { level: 1 });
const heading = (page: Page, name: string) => page.getByRole("main").getByRole("heading", { name, exact: true });

async function load(page: Page, address: string) {
  await page.goto(address);
  await expect(topicTitle(page)).toBeVisible();
}

async function search(page: Page, words: string) {
  await searchButton(page).click();
  await searchBox(page).fill(words);
}

/** Each window is too short to show a topic's last part from its top, so only the result's address brings it in. */
for (const { width, height } of [
  { width: 1440, height: 400 },
  { width: 375, height: 500 },
]) {
  test.describe(`at ${width} px`, () => {
    test.use({ viewport: { width, height } });

    test("finds a word of the text, a model by its name and by an output's, and a misspelt word, each under its topic's name", async ({ page }) => {
      await load(page, HOW_IT_WORKS);
      await search(page, "inkscape");
      await expect(resultsUnder(page, "Calculators, units, sharing and export")).toHaveCount(1);
      await expect(dialog(page).getByRole("option")).toHaveCount(1);

      await searchBox(page).fill("humidex");
      await expect(resultsUnder(page, "Other models")).toHaveText(["Humidex"]);

      await searchBox(page).fill("sweat");
      await expect(resultsUnder(page, "ISO 7933:2023")).toHaveText(["Predicted Heat Strain (PHS)"]);

      await searchBox(page).fill("radient");
      await expect(resultsUnder(page, "Other models").filter({ hasText: "UTCI" })).toHaveCount(1);
    });

    test("says so when it finds nothing, and says nothing before a word is typed", async ({ page }) => {
      await load(page, HOW_IT_WORKS);
      await searchButton(page).click();
      const status = dialog(page).getByRole("status");
      await expect(searchBox(page)).toBeFocused();
      await expect(status).toBeEmpty();

      await searchBox(page).fill("xylophone");
      await expect(status).toHaveText("Nothing found.");
      await expect(dialog(page).getByRole("option")).toHaveCount(0);

      await searchBox(page).fill("sweat");
      await expect(status).toBeEmpty();
    });

    test("a result opens its place from another topic and from the topic it is on, closes the dialog and loads no document", async ({ page }) => {
      await load(page, EXPLORE_PAGE_TOPIC);
      await page.evaluate(() => Reflect.set(window, "markedDocument", true));

      for (const { words, topic, result, address } of [
        { words: "utci", topic: "Other models", result: "UTCI", address: `${OTHER_MODELS}#utci` },
        { words: "humidex", topic: "Other models", result: "Humidex", address: `${OTHER_MODELS}#humidex` },
        { words: "compare", topic: "Standard page", result: "Compare inputs", address: `${STANDARD_PAGE_TOPIC}#compare-inputs` },
      ]) {
        await search(page, words);
        await resultsUnder(page, topic).getByText(result, { exact: true }).click();

        await expect(page).toHaveURL(address);
        await expect(dialog(page)).toHaveCount(0);
        // Read once the dialog has given the focus back, which must not scroll the page to the header.
        await expect(searchButton(page)).toBeFocused();
        await expect(heading(page, result)).toBeInViewport();
      }
      expect(await page.evaluate(() => Reflect.get(window, "markedDocument"))).toBe(true);
    });

    test("finds the table of an Image's printed facts by dpi, and opens at it", async ({ page }) => {
      await load(page, HOW_IT_WORKS);
      await search(page, "dpi");
      await dialog(page).getByRole("option", { name: "Sizes, resolution and lettering", exact: true }).click();

      await expect(page).toHaveURL("/documentation/calculators-units-sharing-and-export#image-sizes");
      await expect(page.getByRole("table", { name: "Sizes, resolution and lettering", exact: true })).toBeInViewport();
    });

    test("is opened, used and closed by keyboard alone", async ({ page }) => {
      await load(page, EXPLORE_PAGE_TOPIC);
      await searchButton(page).focus();
      await page.keyboard.press("Enter");
      await expect(searchBox(page)).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(dialog(page)).toHaveCount(0);
      await expect(searchButton(page)).toBeFocused();

      await page.keyboard.press("Enter");
      await expect(searchBox(page)).toBeFocused();
      await page.keyboard.type("heat index");
      const results = resultsUnder(page, "Other models");
      await expect(results.nth(0)).toHaveAttribute("aria-selected", "true");
      await page.keyboard.press("ArrowDown");
      await expect(results.nth(0)).toHaveAttribute("aria-selected", "false");
      await expect(results.nth(1)).toHaveAttribute("aria-selected", "true");
      // What a screen reader reads as the one chosen, while the focus stays in the box.
      await expect(searchBox(page)).toHaveAttribute("aria-activedescendant", (await results.nth(1).getAttribute("id")) ?? "");
      const second = (await results.nth(1).textContent())?.trim() ?? "";
      await page.keyboard.press("Enter");

      await expect(dialog(page)).toHaveCount(0);
      await expect(topicTitle(page)).toHaveText("Other models");
      await expect(heading(page, second)).toBeInViewport();
    });

    test("nothing of the dialog is in the screen while it is closed, and it opens empty each time", async ({ page }) => {
      await load(page, HOW_IT_WORKS);
      await expect(dialogTitle(page)).toHaveCount(0);

      await search(page, "sweat");
      await expect(dialog(page).getByRole("option")).not.toHaveCount(0);
      await page.keyboard.press("Escape");
      await expect(dialogTitle(page)).toHaveCount(0);

      await searchButton(page).click();
      await expect(searchBox(page)).toHaveValue("");
      await expect(dialog(page).getByRole("option")).toHaveCount(0);
    });

    test("a Page's header has no search, and a Page loads nothing of it", async ({ page }) => {
      const loaded: string[] = [];
      page.on("request", (request) => loaded.push(request.url()));
      await page.goto(STANDARD_PAGE);
      await page.waitForLoadState("networkidle");

      await expect(page.getByRole("heading", { name: "Inputs", exact: true })).toBeVisible();
      await expect(searchButton(page)).toHaveCount(0);
      expect(loaded.filter((url) => url.includes("minisearch"))).toEqual([]);

      // The search is loaded with Documentation, so the look above would have found it.
      await page.goto(HOW_IT_WORKS);
      await page.waitForLoadState("networkidle");
      expect(loaded.filter((url) => url.includes("minisearch"))).not.toEqual([]);
    });
  });
}
