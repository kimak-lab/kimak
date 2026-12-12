<!--
  @component
  A link to one page, an `<a>` in the look of a ghost icon button. Mark the
  current page with `active`; pass `disabled` to make it unavailable.
  Look-only: no machine.

  ```svelte
  <PaginationLink href="?page=2" active>2</PaginationLink>
  ```
-->
<script lang="ts">
  import LinkBase from "./link-base.svelte";
  import { paginationLinkAttrs } from "./pagination-attrs.js";
  import type { PaginationLinkProps } from "./types.js";

  let { active, disabled, ...props }: PaginationLinkProps = $props();
  const look = $derived(paginationLinkAttrs({ active, disabled }));
</script>

<LinkBase {look} {active} {disabled} {...props} />
