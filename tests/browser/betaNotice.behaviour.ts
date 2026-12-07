import { expect, test } from "@playwright/test";

/**
 * The beta notice (ADR-0002 decision 97): a band above the header on the
 * Standard and the Explore page, at every width, that says the tool is a beta
 * and holds the link to the feedback survey; nothing closes it.
 */

const NOTICE = "This is a beta version. Not all results may be accurate.";
/** The feedback survey's public address, as the project lead published it. */
const SURVEY_ADDRESS = "https://sydney.au1.qualtrics.com/jfe/form/SV_1WZGK6DtM4G6sAu";
/**
 * A desktop; a window narrower than the page, which then scrolls sideways; and a phone, where the header's own link
 * leaves for the sidebar's sheet.
 */
const WIDTHS = [1920, 768, 390];
const ADDRESSES = ["/standard/ashrae-55-2023/pmv-ppd-ashrae", "/explore/pmv-ppd-ashrae"];

for (const address of ADDRESSES) {
  for (const width of WIDTHS) {
    test(`at ${width} px, ${address} shows the beta notice above the header, with the survey's link`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(address);

      const notice = page.getByRole("complementary");
      await expect(notice).toContainText(NOTICE);
      const link = notice.getByRole("link", { name: "Send feedback (opens in a new tab)", exact: true });
      // Whole in the window with the page at its start, not out to the side of a page wider than the window.
      await expect(link).toBeInViewport({ ratio: 1 });
      await expect(link).toHaveAttribute("href", SURVEY_ADDRESS);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(notice.getByRole("button")).toHaveCount(0);
      // The warning's tint, with the link in the brand's blue.
      await expect(notice).toHaveCSS("background-color", "rgb(254, 243, 199)");
      await expect(link).toHaveCSS("color", "rgb(0, 50, 98)");

      const noticeBox = (await notice.boundingBox())!;
      const headerBox = (await page.getByRole("banner").boundingBox())!;
      expect(noticeBox.y).toBe(0);
      expect(noticeBox.y + noticeBox.height).toBeLessThanOrEqual(headerBox.y);
    });
  }
}
