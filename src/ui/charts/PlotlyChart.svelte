<script module lang="ts">
  import type { PlotlyConfig, PlotlyElement, PlotlyIcon, PlotlyLayout } from "plotly.js-cartesian-dist-min";

  const plotlyConfig: PlotlyConfig = {
    responsive: true,
    displaylogo: false,
    // plotly 4 shows the Chart Studio upload button by default (ADR §2.1).
    showSendToCloud: false,
    // A double click autoscales, which the chart reads as a reset to its whole axis ranges, rather than returning to
    // the Shown range it was drawn on (ADR-0002 decision 101, rule 3).
    doubleClick: "autosize",
    // `toImage` goes too: Plotly's own PNG would come out without the legend,
    // which is markup of its own above the plot. Export image draws a figure of its own,
    // legend included (`plotlyImage.ts`).
    modeBarButtonsToRemove: [
      "toImage",
      // Plotly's Reset axes returns to the range the plot was drawn on, its Shown range, and its Autoscale to the
      // traces' extent; the chart's own Reset axes, added below, returns to the whole axis ranges (ADR-0002 decision
      // 101, rule 3).
      "resetScale2d",
      "autoScale2d",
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
  import { tick } from "svelte";
  import { copy } from "$lib/text/copy";
  import { leavesSpec, plotZoomOf, toPlotlyData, toPlotlyLayout } from "./plotlyFigure";

  interface Props {
    spec: ChartSpec;
    /** A zoom, a pan or a double click the person made on the plot, which the page writes as the Shown range (ADR-0002 decision 101, rule 3). */
    onzoom?: (zoom: PlotZoom) => void;
  }

  let { spec, onzoom }: Props = $props();

  /**
   * The modebar's Reset axes: the chart back on its whole axis ranges, the
   * Shown range cleared, as a double click does (ADR-0002 decision 101, rule 3).
   */
  function resetAxesButton(icon: PlotlyIcon) {
    return { name: "resetShownRanges", title: copy.resetAxes, icon, click: () => followZoom("reset") };
  }

  /**
   * `zoom` handed to the page; then, once the session has answered, a zoom it
   * did not follow, a pan or a zoom out past an axis range's end or a reset
   * with no Shown range set, puts the plot back on the ranges the spec draws,
   * whose own relayout then matches the spec and stops there. A new Shown
   * range has drawn a new figure by then, on its own revision.
   */
  function followZoom(zoom: PlotZoom) {
    onzoom?.(zoom);
    void tick().then(() => {
      const node = element;
      const api = plotly;
      if (node && api && toPlotlyLayout(spec).uirevision === drawnRevision && leavesSpec(zoom, spec)) {
        void api.relayout(node, { "xaxis.range": [...spec.layout.x.range], "yaxis.range": [...spec.layout.y.range] });
      }
    });
  }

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

  // The viewport revision of the figure on the node; read by the effect only,
  // so not state.
  let drawnRevision: unknown;
  // The modebar's drag mode the person last chose, Zoom or Pan, which a figure drawn on an emptied node keeps; read by
  // the effect only, so not state.
  let dragMode: unknown;

  // Plotly is an external system, so synchronising it is what $effect is for
  // (ADR §6). `react` draws the plot on a node that holds none (plotly.js
  // 4.0.0 hands it to `newPlot`), and afterwards diffs against the drawn
  // figure and keeps the viewport: an input changed redraws in the window the
  // person zoomed to. A figure with a new viewport revision, which a new Shown
  // range is, is drawn on an emptied node, so Plotly keeps no viewport of the
  // figure before it.
  $effect(() => {
    const data = toPlotlyData(spec);
    const layout: PlotlyLayout = { ...toPlotlyLayout(spec), ...(dragMode !== undefined && { dragmode: dragMode }) };
    const node = element;
    const api = plotly;
    if (!node || !api) {
      return;
    }
    if (layout.uirevision !== drawnRevision) {
      api.purge(node);
      drawnRevision = layout.uirevision;
    }
    // `purge` drops the node's listeners, so the one listener is laid again on every figure drawn; it and the Reset
    // axes button read `onzoom` when they are used, not when they are laid.
    const config = { ...plotlyConfig, modeBarButtonsToAdd: [resetAxesButton(api.Icons.home)] };
    void api.react(node, data, layout, config).then(() => {
      const drawn = node as PlotlyElement;
      drawn.removeAllListeners("plotly_relayout");
      drawn.on("plotly_relayout", (attributes) => {
        if (attributes.dragmode !== undefined) {
          dragMode = attributes.dragmode;
        }
        const zoom = plotZoomOf(attributes);
        if (zoom) {
          followZoom(zoom);
        }
      });
    });
  });
</script>

<div class="chart-plot" {@attach mount}></div>
