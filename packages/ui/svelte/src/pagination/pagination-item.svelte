<!--
  @component
  One entry in the pagination list, an `<li>`. It holds a link or an
  ellipsis. Look-only: no machine.
-->
<script lang="ts">
  import type { HTMLLiAttributes } from "svelte/elements";
  import { paginationItemAttrs } from "./pagination-attrs.js";

  /** Props of `PaginationItem`: the host element's attributes and `as`. */
  export interface PaginationItemProps extends HTMLLiAttributes {
    /**
     * Host tag.
     * @default "li"
     */
    as?: string;
  }

  let { children, as = "li", ...props }: PaginationItemProps = $props();
  const look = paginationItemAttrs();
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
