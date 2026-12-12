<!--
  @component
  The link to the previous page. It shows "Previous" after a chevron; pass
  children to change the text. Pass `disabled` on the first page. Look-only:
  no machine.
-->
<script lang="ts">
  import LinkBase from "./link-base.svelte";
  import { paginationPreviousAttrs } from "./pagination-attrs.js";
  import type { PaginationDirectionProps } from "./types.js";

  let { disabled, ...props }: PaginationDirectionProps = $props();
  const look = $derived(paginationPreviousAttrs({ disabled }));
</script>

<LinkBase {look} {disabled} fallback="Previous" {...props} />
