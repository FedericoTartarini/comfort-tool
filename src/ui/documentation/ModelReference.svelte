<!--
  Documentation's model reference on one topic (ADR-0003 rule 4 and its note on
  topics): one block per model it is handed, in their order, each drawn from
  `core/modelReference.ts`'s plain data in the session's unit system. It names
  no model: a model registered tomorrow has its block. A block's id is its
  model name, so an address whose fragment is a model name opens at it. Under
  the model's name stand links to the pages it is on, and to the model in
  pythermalcomfort's documentation.
-->
<script lang="ts">
  import type { ModelDeclaration } from "$lib/core/modelDeclaration";
  import { modelReferenceOf, type ReferenceInput } from "$lib/core/modelReference";
  import { pagesOf, type Address } from "$lib/core/page";
  import { getOpenSession } from "$lib/state/openSession";
  import { copy } from "$lib/text/copy";
  import ExternalLink from "$lib/ui/layout/ExternalLink.svelte";
  import type { InAppLink } from "$lib/ui/layout/NavGroup.svelte";

  interface Props {
    models: readonly ModelDeclaration[];
    /** The in-app link to a page of the tool, which the screen writes and follows. */
    linkTo: (target: Address) => InAppLink;
  }

  let { models, linkTo }: Props = $props();

  const { session } = getOpenSession();
  const blocks = $derived(
    models.map((model) => ({
      ...modelReferenceOf(model, session.unitSystem),
      pages: pagesOf(model).map((page) => ({ label: page.label, ...linkTo({ page, model }) })),
    })),
  );

  const boundSources = ["library", "app", "none"] as const;
</script>

<!-- A row's bar: the span of its bound or axis range, in its bound's source's colour, and a dot at the default. The
     drawing is hidden from a screen reader, which reads the two ends under it. -->
{#snippet rangeBar(row: ReferenceInput)}
  {#if row.bar}
    <div class="range-bar" data-set-by={row.setBy} aria-hidden="true">
      <span class="range-span" data-open={row.bar.open}></span>
      <span class="range-default" style:inset-inline-start="{row.bar.defaultAt * 100}%"></span>
    </div>
    <div class="range-ends"><span>{row.bar.from}</span><span>{row.bar.to}</span></div>
  {/if}
{/snippet}

<ul class="reference-key">
  {#each boundSources as source (source)}
    <li><span class="range-bar" data-set-by={source} aria-hidden="true"><span class="range-span"></span></span>{copy.referenceKey[source]}</li>
  {/each}
  <li><span class="range-bar" data-set-by="library" aria-hidden="true"><span class="range-span" data-open="max"></span></span>{copy.referenceKey.open}</li>
  <li><span class="range-bar" aria-hidden="true"><span class="range-default"></span></span>{copy.referenceKey.default}</li>
</ul>

{#each blocks as block (block.id)}
  <section id={block.id}>
    <h2>{block.label}</h2>
    <ul>
      {#each block.pages as page (page.href)}
        <li><a href={page.href} onclick={page.onclick}>{copy.onPage(block.label, page.label)}</a></li>
      {/each}
      <li><ExternalLink href={block.address}>{copy.inPythermalcomfort(block.label)}</ExternalLink></li>
    </ul>

    <!-- A table wider than the column scrolls inside its region, by keyboard too, as the Result table does. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class="table-scroll" role="region" tabindex="0" aria-label="{block.label}, {copy.inputs}">
      <table>
        <caption>{copy.inputs}</caption>
        <thead>
          <tr>
            <th scope="col">{copy.referenceInput}</th>
            <th scope="col">{copy.referenceDefault}</th>
            <th scope="col">{copy.referenceBound}</th>
            <th scope="col">{copy.referenceBoundSetBy}</th>
            <th scope="col">{copy.referenceRange}</th>
          </tr>
        </thead>
        <tbody>
          {#each block.inputs as row (row.quantity)}
            <tr>
              <th scope="row">
                {#if row.quantity.wikipediaAddress}
                  <ExternalLink href={row.quantity.wikipediaAddress}>{row.quantity.label}</ExternalLink>
                {:else}
                  {row.quantity.label}
                {/if}
              </th>
              <td class="reference-number">{row.default}</td>
              <td class="reference-number">{row.bound ?? copy.referenceNoBound}</td>
              <td><span class="bound-source" data-set-by={row.setBy}>{copy.boundSetBy[row.setBy]}</span></td>
              <td class="range-cell">{@render rangeBar(row)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
      <span class="scroll-fade" aria-hidden="true"></span>
    </div>

    {#if block.options.length > 0}
      <table>
        <caption>{copy.referenceOptions}</caption>
        <thead>
          <tr>
            <th scope="col">{copy.referenceOption}</th>
            <th scope="col">{copy.referenceDefault}</th>
          </tr>
        </thead>
        <tbody>
          {#each block.options as option (option)}
            <tr>
              <th scope="row">{option.label}</th>
              <td>{option.default}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}

    <table>
      <caption>{copy.referenceOutputs}</caption>
      <thead>
        <tr>
          <th scope="col">{copy.referenceOutput}</th>
          <th scope="col">{copy.referenceUnit}</th>
          <th scope="col">{copy.referenceBands}</th>
        </tr>
      </thead>
      <tbody>
        {#each block.outputs as output (output)}
          <tr>
            <th scope="row">{output.name}</th>
            <td class="reference-number">{output.unit}</td>
            <td>{output.bands.join(", ")}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </section>
{/each}
