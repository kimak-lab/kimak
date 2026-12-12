<!--
  @component
  The list of pagination items, a `<ul>` laid out in a row. Look-only: no
  machine.
-->
<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { paginationContentAttrs } from "./pagination-attrs.js";

  /** Props of `PaginationContent`: the host element's attributes and `as`. */
  export interface PaginationContentProps extends HTMLAttributes<HTMLUListElement> {
    /**
     * Host tag.
     * @default "ul"
     */
    as?: string;
  }

  let { children, as = "ul", ...props }: PaginationContentProps = $props();
  const look = paginationContentAttrs();
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
