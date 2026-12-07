import { deflateRawSync } from "node:zlib";
import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * Every toast the app gives stands at the window's top right, over the
 * header's right end while the page is at its top, kept until its close
 * button closes it, and the header holds none (ADR-0002 decision 84, rule 7).
 * Each toast is raised where the page raises it: a link at the first address,
 * refused where it does not read back as written or holds a value out of
 * range (decision 88, rules 4 and 5); Share's clipboard; the Image's
 * download. A toast raised again replaces itself, and Reset takes the toasts
 * standing with it.
 */

const PMV_ADDRESS = "/standard/ashrae-55-2023/pmv-ppd-ashrae";
const ISO_ADDRESS = "/standard/iso-7730-2025/pmv-ppd-iso";

/** PMV (ISO 7730) as Share writes it, slot 1 holding `values` alone, deflated by Node's own zlib. */
function isoLinkWith(values: Record<string, number>): string {
  return `v1.${deflateRawSync(
    JSON.stringify({
      model: "pmv_ppd_iso",
      unitSystem: "si",
      p_atm: 101325,
      compare: false,
      enabled: [false, false],
      entryModes: { temperature: "separate", airSpeed: "air-speed", clothing: "clothing-insulation", humidity: "relative-humidity" },
      slots: [{ values, options: {} }, null, null],
      charts: { pmv_ppd_iso: { type: "psychrometric", axes: { x: "tdb", y: "v" } } },
    }),
  ).toString("base64url")}`;
}

/** PMV (ISO 7730) at its defaults, with slot 1's metabolic rate taken out: it does not read back as written. */
const LACKING_LINK = isoLinkWith({ tdb: 25, tr: 25, v: 0.1, clo: 0.5, rh: 50 });

/** PMV (ISO 7730) at its defaults, exactly. */
const EXACT_LINK = isoLinkWith({ tdb: 25, tr: 25, v: 0.1, met: 1.1, clo: 0.5, rh: 50 });

/** {@link EXACT_LINK} with a dry-bulb temperature past PMV (ISO 7730)'s 30 °C. */
const OUT_OF_RANGE_LINK = isoLinkWith({ tdb: 35, tr: 25, v: 0.1, met: 1.1, clo: 0.5, rh: 50 });

const WIDTH = 1440;

async function open(page: Page, address: string) {
  await page.setViewportSize({ width: WIDTH, height: 900 });
  await page.goto(address);
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();
}

/** The toasts standing: a closed one stays a moment for Sonner's exit animation, marked `data-removed`. */
function toasts(page: Page) {
  return page.getByRole("region", { name: /^Notifications/ }).locator('li[data-sonner-toast]:not([data-removed="true"])');
}

/** Share, with a clipboard that refuses: raises copyRefused. */
async function shareRefused(page: Page) {
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("Refused for the test"));
  });
  await page.getByRole("group", { name: "Settings" }).getByRole("button", { name: "Share" }).click();
}

/** Export an Image whose file cannot be fetched: raises imageFailed. */
async function failImage(page: Page) {
  // The Image's file is fetched from the URL plotly made; a fetch that rejects fails the Image.
  await page.evaluate(() => {
    window.fetch = () => Promise.reject(new Error("Refused for the test"));
  });
  await page.getByRole("button", { name: "Export image" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Download" }).click();
}

async function boundingBoxOf(locator: Locator) {
  const box = await locator.boundingBox();
  if (box === null) {
    throw new Error(`${locator} has no box`);
  }
  return box;
}

test("a refused share link raises a toast at the window's top right, over the header, that stays until its close button closes it, and the header itself holds none", async ({ page }) => {
  await page.clock.install();
  await open(page, `${ISO_ADDRESS}?share=v1.not-base64-json`);

  const toast = toasts(page);
  await expect(toast).toHaveCount(1);
  await expect(toast).toContainText("The shared link could not be read, so nothing was opened from it.");
  const box = await boundingBoxOf(toast);
  const banner = page.getByRole("banner");
  const header = await boundingBoxOf(banner);
  // From the page's right edge, the header band's: the window less the scrollbar's gutter the root keeps.
  expect(header.x + header.width - (box.x + box.width)).toBeLessThanOrEqual(32);
  // Over the header band: its top is at Sonner's offset from the window's, in the beta notice above the header
  // (decision 97), and its bottom is past the header's top.
  expect(box.y).toBeLessThan(header.y + header.height);
  expect(box.y + box.height).toBeGreaterThan(header.y);

  // Past Sonner's own four seconds, which a toast that times out would not outlive.
  await page.clock.fastForward(10_000);
  await expect(toast).toBeVisible();

  await expect(banner.getByRole("alert")).toHaveCount(0);
  await expect(banner.getByRole("status")).toHaveCount(0);

  await toast.getByRole("button", { name: "Close" }).click();
  await expect(toast).toHaveCount(0);
});

test("a link with a value out of range opens nothing: the number box shows the model's default, one toast says the link could not be read, and no dialog", async ({ page }) => {
  await open(page, `${ISO_ADDRESS}?share=${OUT_OF_RANGE_LINK}`);

  await expect(page.getByRole("spinbutton", { name: /^Dry-bulb air temperature/ })).toHaveValue("25");
  await expect(toasts(page)).toHaveCount(1);
  await expect(toasts(page)).toContainText("The shared link could not be read, so nothing was opened from it.");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("a link with every value within its bound raises no toast", async ({ page }) => {
  await page.clock.install();
  await open(page, `${ISO_ADDRESS}?share=${EXACT_LINK}`);

  // Past the moment a toast raised by the load would have shown.
  await page.clock.runFor(1000);
  await expect(toasts(page)).toHaveCount(0);
});

test("a clipboard that refuses the link raises its toast, refusing again replaces it, and another toast stacks", async ({ page }) => {
  await open(page, PMV_ADDRESS);

  await shareRefused(page);
  await expect(toasts(page)).toContainText("The link could not be copied.");

  await shareRefused(page);
  // Another toast after the second refusal: once it stands, the refusal's has had its turn.
  await failImage(page);
  await expect(toasts(page)).toHaveCount(2);
  await expect(toasts(page).filter({ hasText: "The link could not be copied." })).toHaveCount(1);
});

test("Reset, answered yes, closes every toast standing", async ({ page }) => {
  await open(page, PMV_ADDRESS);
  await shareRefused(page);
  await expect(toasts(page)).toHaveCount(1);

  await page.getByRole("group", { name: "Settings" }).getByRole("button", { name: "Reset" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Yes, reset" }).click();

  await expect(toasts(page)).toHaveCount(0);
});

test("a link that does not read back as written, over a kept session, asks nothing and raises the one toast that it could not be read", async ({ page }) => {
  // The first visit leaves the tab a kept session, which a link that can be read would ask to replace.
  await open(page, PMV_ADDRESS);
  await open(page, `${ISO_ADDRESS}?share=${LACKING_LINK}`);

  await expect(toasts(page)).toHaveCount(1);
  await expect(toasts(page)).toContainText("The shared link could not be read, so nothing was opened from it.");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("an Image that could not be made raises its toast", async ({ page }) => {
  await open(page, PMV_ADDRESS);

  await failImage(page);

  await expect(toasts(page)).toContainText("The image could not be made.");
});
