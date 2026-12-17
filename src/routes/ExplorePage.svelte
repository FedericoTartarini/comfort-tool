<!--
  Explore (ADR-0002 decision 57): the session's controls as the Standard page
  has them, slot 1's inputs with no Compare, the result table and the charts of
  slot 1 alone. Which page is current is the session's, set by the address;
  the session compares slot 1 alone here, whatever Compare holds, so a switch
  asks about slot 1 alone. The model select offers every registered model, and
  the Bands dialog picks the output the charts paint and edits its Band list
  (decisions 59 and 94), opened from the chart card's heading row (decision
  73, rule 8), and by itself where the painted output is unset (decision 94,
  rule 6).
-->
<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import { page } from "$lib/core/page";
  import { getOpenSession, getTabControls } from "$lib/state/openSession";
  import ChartLegend from "$lib/ui/charts/ChartLegend.svelte";
  import PlotlyChart from "$lib/ui/charts/PlotlyChart.svelte";
  import BandsDialog from "$lib/ui/inputs/BandsDialog.svelte";
  import ChartControls from "$lib/ui/inputs/ChartControls.svelte";
  import ChartSettingsDialog from "$lib/ui/inputs/ChartSettingsDialog.svelte";
  import ChartTypeSelect from "$lib/ui/inputs/ChartTypeSelect.svelte";
  import ExportImageDialog from "$lib/ui/inputs/ExportImageDialog.svelte";
  import InputCalculators from "$lib/ui/inputs/InputCalculators.svelte";
  import InputPanel, { type ComparedSlot } from "$lib/ui/inputs/InputPanel.svelte";
  import ModelSelect from "$lib/ui/inputs/ModelSelect.svelte";
  import ModelSwitchDialog from "$lib/ui/inputs/ModelSwitchDialog.svelte";
  import SessionControls from "$lib/ui/inputs/SessionControls.svelte";
  import Inline from "$lib/ui/layout/Inline.svelte";
  import PageFrame from "$lib/ui/layout/PageFrame.svelte";
  import Stack from "$lib/ui/layout/Stack.svelte";
  import { raiseToast } from "$lib/ui/layout/toasts";
  import ResultTable from "$lib/ui/results/ResultTable.svelte";
  import { Separator } from "$lib/ui/primitives/separator";
  import { inAppLinkTo, inAppNavigation } from "./inAppNavigation";
  import { defaultModel, documentationPath, followAddress, modelChoicesOn } from "./navigation";
  import PageNavigation from "./PageNavigation.svelte";

  // The app's one session, which the address moves (`App.svelte`).
  const { session, computation } = getOpenSession();
  const tab = getTabControls();
  const inApp = inAppNavigation(session);

  /** Explore compares slot 1 alone: its column, for the input panel and the input calculators. */
  const columns = $derived<readonly [ComparedSlot]>([{ inputSlot: session.slots[0], computation: computation.slots[0] }]);

  let bandsDialog = $state<ReturnType<typeof BandsDialog>>();
  let imageDialogOpen = $state(false);
  /** The model's chart this page shows: plain, as only a change of it at an address is news. */
  let shownChart = session.chart;

  /**
   * The Bands dialog opened by itself at a showing of a model whose painted
   * output is unset (decision 94, rule 6), unless another dialog is open. A
   * link's question: its yes builds the page again, which is a showing, and
   * its no shows nothing new. The Image dialog, open over a back or forward:
   * that showing is dropped, as a link's no drops one, and the next opens
   * it. A Close holds until the next showing; inputs and Apply are none.
   */
  function showBandsIfUnset() {
    if (session.chart.bandsUnset && !tab.isLinkQuestionOpen() && !imageDialogOpen) {
      bandsDialog?.show();
    }
  }

  // The page's first showing, on coming from Standard too: the address has
  // moved the session before a page is drawn (`navigation.ts`).
  onMount(showBandsIfUnset);
  // Each later showing is an address on Explore that lands another model: a
  // switch from this page tells the address once landed, after its question's
  // yes, and back and forward move it themselves. An address on Standard
  // shows nothing here. The app hears every address first, so the session has
  // moved by now. A Bands dialog left open over a back or forward holds a
  // draft of the chart that was left, so it is closed first, its draft dropped
  // as its Close drops one, and the model now shown is judged like any other.
  onDestroy(
    followAddress((address) => {
      if (address.page !== page.explore || session.chart === shownChart) {
        return;
      }
      shownChart = session.chart;
      bandsDialog?.close();
      showBandsIfUnset();
    }),
  );
</script>

<PageFrame
  mark={inAppLinkTo({ page: page.standard, model: defaultModel() }, inApp.follow)}
  documentation={{ href: documentationPath }}
>
  {#snippet navigation()}
    <PageNavigation {session} onfollow={inApp.follow} />
  {/snippet}

  {#snippet sessionControls()}
    <SessionControls
      {session}
      onreset={tab.reset}
      link={tab.link}
      onsharerefused={() => raiseToast("copyRefused")}
    />
  {/snippet}

  {#snippet inputs()}
    <!-- What the card computes, the model, ruled off from the values it computes from (decision 73, rule 8). -->
    <Stack gap="4">
      <ModelSelect
        choices={modelChoicesOn(session)}
        model={session.model}
        onchoose={(model) => inApp.follow({ page: session.page, model })}
      />
      <Separator />
      <InputPanel
        model={session.model}
        {columns}
        unitSystem={session.unitSystem}
        atmosphericPressure={session.atmosphericPressure}
        entryModeSetters={session}
        entryWriter={session}
      />
      <InputCalculators
        model={session.model}
        {columns}
        unitSystem={session.unitSystem}
        atmosphericPressure={session.atmosphericPressure}
        calculatorWriter={session}
      />
      <ModelSwitchDialog
        pending={session.pendingSwitch}
        unitSystem={session.unitSystem}
        onaccept={inApp.accept}
        ondecline={() => session.declineSwitch()}
      />
    </Stack>
  {/snippet}

  {#snippet results(headingId)}
    <ResultTable
      model={session.model}
      rows={computation.slots}
      unitSystem={session.unitSystem}
      labelledby={headingId}
    />
  {/snippet}

  {#snippet chartType()}
    <ChartTypeSelect model={session.model} chart={session.chart} />
  {/snippet}

  {#snippet chartActions()}
    <Inline gap="2" align="center">
      <BandsDialog bind:this={bandsDialog} model={session.model} chart={session.chart} unitSystem={session.unitSystem} />
      <!-- Made anew for another model, so one left open over a back or forward closes, its draft of the chart left dropped. -->
      {#key session.model}
        <ChartSettingsDialog {session} sweeps={computation.axisSweeps} unitSystem={session.unitSystem} />
      {/key}
      <ExportImageDialog
        bind:open={imageDialogOpen}
        chart={computation.chart}
        model={session.model}
        chartType={session.chart.type}
        runs={computation.drawnRuns}
        unitSystem={session.unitSystem}
        output={session.chart.output}
        bands={session.chart.bands}
        onfailed={() => raiseToast("imageFailed")}
      />
    </Inline>
  {/snippet}

  {#snippet chart()}
    <Stack gap="4">
      <ChartControls chart={session.chart} drawnAxes={computation.drawnAxes} />
      {#if computation.chart}
        <div class="chart-area">
          <ChartLegend groups={computation.chart.legend} />
          <PlotlyChart
            spec={computation.chart}
            onzoom={(zoom) => {
              if (computation.axisSweeps) {
                session.chart.zoomTo(zoom, computation.axisSweeps, session.unitSystem);
              }
            }}
          />
        </div>
      {/if}
    </Stack>
  {/snippet}
</PageFrame>
