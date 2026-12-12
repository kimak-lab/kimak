<!--
  @component
  A header cell, a `<th>`. Pass `scope="row"` when it heads a body row.
  Look-only: no machine.
-->
<script lang="ts">
  import type { HTMLThAttributes } from "svelte/elements";
  import { tableHeadAttrs } from "./table-attrs.js";

  /** Props of `TableHead`: the host element's attributes and `as`. */
  export interface TableHeadProps extends HTMLThAttributes {
    /**
     * Host tag.
     * @default "th"
     */
    as?: string;
  }

  let { children, as = "th", ...props }: TableHeadProps = $props();
  const look = tableHeadAttrs();
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
