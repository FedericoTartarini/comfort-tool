<script module lang="ts">
  import type { PlotlyConfig, PlotlyElement } from "plotly.js-cartesian-dist-min";
  import { copy } from "$lib/text/copy";

  const plotlyConfig: PlotlyConfig = {
    responsive: true,
    displaylogo: false,
    // plotly 4 shows the Chart Studio upload button by default (ADR §2.1).
    showSendToCloud: false,
    // A double click and the modebar's Autoscale both autoscale, which the chart reads as a reset to its whole axis
    // ranges (ADR-0002 decision 102, rule 3), so Autoscale is named for it. Plotly's own Reset axes, removed below,
    // returns to the range the plot was first drawn on.
    doubleClick: "autosize",
    locales: { "en-US": { dictionary: { Autoscale: copy.resetAxes } } },
    // `toImage` goes too: Plotly's own PNG would come out without the legend,
    // which is markup of its own above the plot. Export image draws a figure of its own,
    // legend included (`plotlyImage.ts`).
    modeBarButtonsToRemove: [
      "toImage",
      "resetScale2d",
      "select2d",
      "lasso2d",
      "toggleSpikelines",
      "hoverClosestCartesian",
      "hoverCompareCartesian",
    ],
  };
</script>

<script lang="ts">
  import type { ChartSpec } from "$lib/core/charts/chartSpec";
  import type { PlotZoom } from "$lib/core/charts/shownRanges";
  import { plotZoomOf, toPlotlyData, toPlotlyLayout } from "./plotlyFigure";

  interface Props {
    spec: ChartSpec;
    /** A zoom, a pan or a double click the person made on the plot, which the page writes as the Shown range (ADR-0002 decision 102, rule 3). */
    onzoom?: (zoom: PlotZoom) => void;
  }

  let { spec, onzoom }: Props = $props();

  /**
   * Counts the zooms handed to the page, so the figure is drawn after each: a
   * zoom the session did not follow, a pan past an axis range's end or a reset
   * with no Shown range set, changes no spec, and the plot goes back to it.
   */
  let zooms = $state(0);

  type Plotly = typeof import("plotly.js-cartesian-dist-min").default;

  let element = $state.raw<HTMLElement | undefined>(undefined);
  let plotly = $state.raw<Plotly | undefined>(undefined);

  // The bundle is 3 MB, so it loads with the first chart rather than with the
  // app. The attachment deliberately reads no chart data: it must not tear the
  // plot down and rebuild it every time an input changes.
  function mount(node: HTMLElement) {
    element = node;
    void import("plotly.js-cartesian-dist-min").then((module) => {
      plotly = module.default;
    });
    // `responsive` follows the window alone, and the chart's column also
    // narrows with the window unchanged: when the page's scrollbar appears.
    // Only a drawn plot is resized.
    const observer = new ResizeObserver(() => {
      if (node.classList.contains("js-plotly-plot")) {
        void plotly?.Plots.resize(node);
      }
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      plotly?.purge(node);
      element = undefined;
    };
  }

  // Plotly is an external system, so synchronising it is what $effect is for
  // (ADR §6). `react` draws the plot on a node that holds none (plotly.js
  // 4.0.0 hands it to `newPlot`), and afterwards diffs against the drawn
  // figure; the layout has no `uirevision`, so the plot always shows the
  // spec's ranges, the Shown range a zoom wrote among them.
  $effect(() => {
    void zooms;
    const data = toPlotlyData(spec);
    const layout = toPlotlyLayout(spec);
    const node = element;
    const api = plotly;
    if (!node || !api) {
      return;
    }
    const isFirstDraw = !node.classList.contains("js-plotly-plot");
    void api.react(node, data, layout, plotlyConfig).then(() => {
      if (isFirstDraw) {
        (node as PlotlyElement).on("plotly_relayout", (attributes) => {
          const zoom = plotZoomOf(attributes);
          if (zoom) {
            onzoom?.(zoom);
            zooms += 1;
          }
        });
      }
    });
  });
</script>

<div class="chart-plot" {@attach mount}></div>
