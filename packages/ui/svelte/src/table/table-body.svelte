<!--
  @component
  The group of data rows, a `<tbody>`. Look-only: no machine.
-->
<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { tableBodyAttrs } from "./table-attrs.js";

  /** Props of `TableBody`: the host element's attributes and `as`. */
  export interface TableBodyProps extends HTMLAttributes<HTMLTableSectionElement> {
    /**
     * Host tag.
     * @default "tbody"
     */
    as?: string;
  }

  let { children, as = "tbody", ...props }: TableBodyProps = $props();
  const look = tableBodyAttrs();
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
