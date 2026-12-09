import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * The marks on the header's and the footer's bands (ADR-0002 decision 99):
 * which stand where and in what order, what they are named, where their links
 * lead, and that each is drawn at its file's own proportion. Sizes are read
 * off the page; a file's own size is the one the file states.
 */

/** The default model's Standard page, where the header's link goes: PMV (ASHRAE 55)'s. */
const DEFAULT_ADDRESS = "/standard/ashrae-55-2023/pmv-ppd-ashrae";
const SYDNEY = "The University of Sydney";
const BERKELEY = "University of California, Berkeley";
const CBE = "Center for the Built Environment";
const IEQ_LAB = "IEQ+ Lab";
const IEQ_LAB_ADDRESS =
  "https://www.sydney.edu.au/architecture/our-research/research-labs-and-facilities/indoor-environmental-quality-lab.html";

async function open(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(DEFAULT_ADDRESS);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox();
  if (box === null) {
    throw new Error(`${locator} has no box`);
  }
  return box;
}

const middleOf = (box: { y: number; height: number }) => box.y + box.height / 2;

for (const width of [768, 1440]) {
  test(`at ${width} px, the header's link to the default model holds The University of Sydney's mark then UC Berkeley's, 44 px high and 160 px wide, 20 px apart in the band's middle, and no CBE mark`, async ({ page }) => {
    await open(page, width);
    const banner = page.getByRole("banner");
    const images = banner.locator(`a[href="${DEFAULT_ADDRESS}"]`).getByRole("img");

    await expect(images).toHaveCount(2);
    await expect(images.nth(0)).toHaveAccessibleName(SYDNEY);
    await expect(images.nth(1)).toHaveAccessibleName(BERKELEY);
    await expect(banner.getByRole("img", { name: CBE })).toHaveCount(0);
    await expect(banner.getByRole("separator")).toHaveCount(1);
    await expect(page.locator("body")).not.toContainText("USYD");

    // Each file's own size: 168 × 64 and 225 × 42.
    const sydney = await boxOf(images.nth(0));
    const berkeley = await boxOf(images.nth(1));
    expect(sydney.height).toBe(44);
    expect(sydney.width).toBeCloseTo((44 * 168) / 64, 1);
    expect(berkeley.width).toBe(160);
    expect(berkeley.height).toBeCloseTo((160 * 42) / 225, 1);
    expect(berkeley.x - (sydney.x + sydney.width)).toBeCloseTo(20, 1);

    // The band keeps its height, `--header-height`'s 3.5rem.
    const band = await boxOf(banner);
    expect(band.height).toBe(56);
    expect(middleOf(sydney)).toBeCloseTo(middleOf(band), 0);
    expect(middleOf(berkeley)).toBeCloseTo(middleOf(band), 0);
  });

  test(`at ${width} px, each of the header's two marks has loaded, and the server answers its address as an SVG image`, async ({ page }) => {
    await open(page, width);
    const images = page.getByRole("banner").getByRole("img");
    await expect(images).toHaveCount(2);

    for (const [index, ownWidth] of [168, 225].entries()) {
      const image = images.nth(index);
      // A path the dev server does not know answers 200 with the page, which decodes to no image.
      await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBe(ownWidth);
      const response = await page.request.get(await image.evaluate((element: HTMLImageElement) => element.currentSrc));
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toBe("image/svg+xml");
    }
  });
}

for (const width of [767, 375]) {
  test(`at ${width} px, the header holds no mark, no link to the default model and no separator, and the title stands inside the band and the window`, async ({ page }) => {
    await open(page, width);
    const banner = page.getByRole("banner");

    await expect(banner.getByRole("img")).toHaveCount(0);
    await expect(banner.locator(`a[href="${DEFAULT_ADDRESS}"]`)).toHaveCount(0);
    await expect(banner.getByRole("separator")).toHaveCount(0);

    const band = await boxOf(banner);
    const title = await boxOf(banner.getByRole("heading", { level: 1 }));
    expect(title.x).toBeGreaterThanOrEqual(band.x);
    expect(title.x + title.width).toBeLessThanOrEqual(width);
    expect(title.y).toBeGreaterThanOrEqual(band.y);
    expect(title.y + title.height).toBeLessThanOrEqual(band.y + band.height);
  });
}

test("at 1440 px, the footer's marks are the IEQ+ Lab's then the CBE's, each 44 px high, each a link to its laboratory that opens a new tab and says so, and no link is named for UC Berkeley", async ({ page }) => {
  await open(page, 1440);
  const footer = page.getByRole("contentinfo");
  const images = footer.getByRole("img");
  await expect(images).toHaveCount(2);

  // Each file's own size: the IEQ+ Lab's 535 × 256, the CBE's 1598 × 554.
  const laboratories = [
    { name: IEQ_LAB, address: IEQ_LAB_ADDRESS, ownWidth: 535, ownHeight: 256 },
    { name: CBE, address: "https://cbe.berkeley.edu/", ownWidth: 1598, ownHeight: 554 },
  ];
  for (const [index, { name, address, ownWidth, ownHeight }] of laboratories.entries()) {
    const image = images.nth(index);
    await expect(image).toHaveAccessibleName(name);
    // A path the dev server does not know answers 200 with the page, which decodes to no image.
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBe(ownWidth);
    const mark = await boxOf(image);
    expect(mark.height).toBe(44);
    expect(mark.width).toBeCloseTo((44 * ownWidth) / ownHeight, 1);

    const link = footer.getByRole("link", { name: `${name} (opens in a new tab)`, exact: true });
    await expect(link.getByRole("img")).toHaveCount(1);
    await expect(link).toHaveAttribute("href", address);
    await expect(link).toHaveAttribute("target", "_blank");
  }
  await expect(footer.getByRole("link", { name: BERKELEY })).toHaveCount(0);
});

test("at 375 px, the IEQ+ Lab's mark stands under the footer's text, 44 px high, and inside the window", async ({ page }) => {
  await open(page, 375);
  const footer = page.getByRole("contentinfo");
  const text = await boxOf(footer.getByRole("paragraph").last());
  const mark = await boxOf(footer.getByRole("img", { name: IEQ_LAB }));

  expect(mark.y).toBeGreaterThanOrEqual(text.y + text.height);
  expect(mark.x).toBeGreaterThanOrEqual(0);
  expect(mark.x + mark.width).toBeLessThanOrEqual(375);
  expect(mark.height).toBe(44);
});
