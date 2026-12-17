import { expect, test } from "@playwright/test";

/**
 * In the Input panel the name of an input whose quantity has a Wikipedia
 * address is a link to it (ADR-0003 rule 5): drawn as the name is without
 * the link until it is hovered or focused, and leaving the box's accessible
 * name as it is without the link.
 */

const PMV_ADDRESS = "/standard/ashrae-55-2023/pmv-ppd-ashrae";
/** The name the dry-bulb box has without the link: the quantity's label and its unit. */
const DRY_BULB = "Dry-bulb air temperature (°C)";

test("an input's name links to its quantity's Wikipedia article in a new tab, and its box keeps its name", async ({ page }) => {
  await page.goto(PMV_ADDRESS);

  const link = page.getByRole("link", { name: `${DRY_BULB} (opens in a new tab)`, exact: true });
  await expect(link).toHaveAttribute("href", "https://en.wikipedia.org/wiki/Dry-bulb_temperature");
  await expect(link).toHaveAttribute("target", "_blank");

  await expect(page.getByRole("spinbutton", { name: /^Dry-bulb air temperature/ })).toHaveAccessibleName(DRY_BULB);
});

test("a linked input name is in the ink colour, and underlined only while hovered or focused", async ({ page }) => {
  await page.goto(PMV_ADDRESS);

  const link = page.getByRole("link", { name: `${DRY_BULB} (opens in a new tab)`, exact: true });
  const label = link.locator("xpath=..");
  await expect(link).toHaveCSS("color", await label.evaluate((element) => getComputedStyle(element).color));
  await expect(link).toHaveCSS("text-decoration-line", "none");

  await link.hover();
  await expect(link).toHaveCSS("text-decoration-line", "underline");

  await page.mouse.move(0, 0);
  await expect(link).toHaveCSS("text-decoration-line", "none");

  // Tab from the box before it, so the focus is the keyboard's.
  await link.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(link).toBeFocused();
  await expect(link).toHaveCSS("text-decoration-line", "underline");
});
