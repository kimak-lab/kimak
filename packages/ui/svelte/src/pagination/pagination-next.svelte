<!--
  @component
  The link to the next page. It shows "Next" before a chevron; pass children
  to change the text. Pass `disabled` on the last page. Look-only: no
  machine.
-->
<script lang="ts">
  import LinkBase from "./link-base.svelte";
  import { paginationNextAttrs } from "./pagination-attrs.js";
  import type { PaginationDirectionProps } from "./types.js";

  let { disabled, ...props }: PaginationDirectionProps = $props();
  const look = $derived(paginationNextAttrs({ disabled }));
</script>

<LinkBase {look} {disabled} fallback="Next" {...props} />
