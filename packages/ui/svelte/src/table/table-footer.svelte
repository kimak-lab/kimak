<!--
  @component
  The group of summary rows, such as totals, a `<tfoot>`. Look-only: no machine.
-->
<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { tableFooterAttrs } from "./table-attrs.js";

  /** Props of `TableFooter`: the host element's attributes and `as`. */
  export interface TableFooterProps extends HTMLAttributes<HTMLTableSectionElement> {
    /**
     * Host tag.
     * @default "tfoot"
     */
    as?: string;
  }

  let { children, as = "tfoot", ...props }: TableFooterProps = $props();
  const look = tableFooterAttrs();
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
