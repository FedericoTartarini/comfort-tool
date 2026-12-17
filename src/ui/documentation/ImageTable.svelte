<!--
  Documentation's table of an Image's printed facts (ADR-0003's note on topics,
  rule 7): `core/image.ts`'s, which the chart adapter draws an Image with, so
  the table is right when they change. Its id is what the search's record of it
  opens at.
-->
<script lang="ts">
  import { imageReference } from "$lib/core/image";
</script>

<table id={imageReference.id}>
  <caption>{imageReference.label}</caption>
  <tbody>
    {#each imageReference.rows as { name, value } (name)}
      <tr>
        <th scope="row">{name}</th>
        <td>{value}</td>
      </tr>
    {/each}
  </tbody>
</table>
