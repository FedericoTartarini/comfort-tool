import { flushSync, mount, unmount } from "svelte";
import { afterEach, expect, it, vi } from "vitest";
import { imageFormat, imageSize, type ImageDescription } from "$lib/core/image";
import { downloadImage } from "$lib/ui/charts/plotlyImage";
import ImageTable from "./ImageTable.svelte";

/** The figure the chart adapter builds, as far as this file reads it. */
interface PlotlyFigure {
  layout: { width: number; font: { size: number }; annotations: { text: string; font: { size: number } }[] };
}

/** What the adapter handed Plotly, one entry per Image made. */
const drawn = vi.hoisted((): { figure: PlotlyFigure; scale: number }[] => []);

vi.mock("plotly.js-cartesian-dist-min", () => ({
  default: {
    toImage: (figure: PlotlyFigure, { scale }: { scale: number }) => {
      drawn.push({ figure, scale });
      return Promise.resolve("data:,");
    },
  },
}));

let table: ReturnType<typeof mount> | undefined;

afterEach(() => {
  if (table) void unmount(table);
  vi.unstubAllGlobals();
});

/** The table's rows, each its name and its value. */
function rowsOfTable(): Record<string, string> {
  table = mount(ImageTable, { target: document.body });
  flushSync();
  return Object.fromEntries([...document.querySelectorAll("tbody tr")].map((row) => [...row.children].map((cell) => cell.textContent.trim())));
}

it("shows the widths, the resolution, the formats and the lettering an Image is drawn with", async () => {
  // jsdom makes no object URL and follows no download.
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => "blob:", revokeObjectURL: () => {} }));
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  const rows = rowsOfTable();

  for (const size of Object.values(imageSize)) {
    // No legend, as its height is read off a drawing, which jsdom does not make.
    const image: ImageDescription = {
      chart: { traces: [], layout: { x: { title: "x", range: [0, 1] }, y: { title: "y", range: [0, 1] } }, legend: [], annotations: [], notes: [] },
      title: "A title",
      summaryAndFooter: { summary: [["A line"]], footer: ["A footer"] },
      size,
    };
    await downloadImage(image, imageFormat.png, "chart.png");
    const { figure, scale } = drawn[drawn.length - 1];

    // Plotly's px is the CSS px: 96 to the inch, where an inch is 25.4 mm and 72 pt.
    const points = (px = 0) => `${Math.round((px * 72) / 96)} pt`;
    expect(rows[`Width, ${size.label}`]).toBe(`${Math.round((figure.layout.width / 96) * 25.4)} mm`);
    expect(rows["PNG resolution"]).toBe(`${Math.round(scale * 96)} dpi`);
    expect(rows["Lettering, title"]).toBe(points(figure.layout.annotations.find(({ text }) => text === "A title")?.font.size));
    expect(rows["Lettering, all other text"]).toBe(points(figure.layout.font.size));
  }
  expect(rows["Formats"]).toBe("PNG, SVG");
});
