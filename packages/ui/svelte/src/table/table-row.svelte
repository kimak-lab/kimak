<!--
  @component
  A table row, a `<tr>`. It highlights on hover and while `selected`.
  Look-only: no machine.
-->
<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { tableRowAttrs } from "./table-attrs.js";

  /** Props of `TableRow`: the `<tr>` attributes, `selected`, and `as`. */
  export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
    /**
     * Marks the row as selected for styling and writes `data-selected`. It is
     * not announced: put a checkbox in the row to convey the selection.
     * @default false
     */
    selected?: boolean;
    /**
     * Host tag.
     * @default "tr"
     */
    as?: string;
  }

  let { children, selected, as = "tr", ...props }: TableRowProps = $props();
  const look = $derived(tableRowAttrs({ selected }));
</script>

<svelte:element this={as} {...look} {...props}>{@render children?.()}</svelte:element>
