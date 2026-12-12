<!--
  @component
  A data cell, a `<td>`. Look-only: no machine.
-->
<script lang="ts">
  import type { HTMLTdAttributes, HTMLThAttributes } from "svelte/elements";
  import { tableCellAttrs } from "./table-attrs.js";

  /** Props of `TableCell`: the host element's attributes and `as`. */
  export interface TableCellProps extends HTMLTdAttributes, Pick<HTMLThAttributes, "scope"> {
    /**
     * Host tag.
     * @default "td"
     */
    as?: string;
  }

  let { children, as = "td", ...props }: TableCellProps = $props();
  const look = tableCellAttrs();
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
